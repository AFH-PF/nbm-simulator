// Saving, opening and importing. The views call only this interface.
//
// - The open Study is saved in the browser (localStorage) after every change,
//   and restored the next time the app is opened.
// - saveFile and openFile write and read the same state as a JSON file.
// - forget removes everything the app has stored in this browser: in
//   localStorage, and in the sessionStorage of the tab.
// - importParadigm adds a Paradigm from a CSV file or a spreadsheet in NBM
//   layout, and exportParadigm writes a CSV file.
//
// Files and stored data are untrusted and are validated in full before they
// reach the store. Methods reject with a FileError, whose code the views
// translate. A file that is rejected changes nothing.

import { csvFileName, paradigmCsv } from './csv-export.js';
import { readParadigmCsv } from './csv.js';
import { isCurrency } from './currency.js';
import { evaluate } from './evaluate.js';
import { FileError } from './file-error.js';
import { SPREADSHEET_EXTENSIONS, readParadigmSpreadsheet } from './spreadsheet.js';
import { MAX_PARADIGMS, parseStudy, validateStudy } from './study-file.js';

export const STORAGE_KEY = 'nbm.study';
/** Every key the app writes in the browser starts with this: the Study, the settings and a tab's place. */
export const STORAGE_PREFIX = 'nbm.';
export const MAX_STUDY_BYTES = 5 * 1024 * 1024;
export const MAX_CSV_BYTES = 1024 * 1024;
/** A spreadsheet to import a Paradigm from may be as large as a CSV file may be. */
export const MAX_SPREADSHEET_BYTES = MAX_CSV_BYTES;
export const FILE_NAME = 'nbm-study.json';

function browserStorage(area) {
  try {
    return globalThis[area] ?? null;
  } catch {
    return null; // storage is blocked
  }
}

/** Remove every key of the app's from one storage area. Throws if the browser refuses. */
function removeOwnKeys(area) {
  const keys = Array.from({ length: area.length }, (_, i) => area.key(i));
  for (const key of keys.filter((k) => k.startsWith(STORAGE_PREFIX))) area.removeItem(key);
}

/**
 * A Study as the text of a Study file, which must not be larger than `openFile`
 * will read. It is indented, unless only the text without indentation fits.
 * @throws {FileError} `study-too-large-to-save`
 */
function studyFileText(state) {
  for (const indent of [2, 0]) {
    const text = `${JSON.stringify(state, null, indent)}\n`;
    if (new TextEncoder().encode(text).length <= MAX_STUDY_BYTES) return text; // the size of a file is in bytes
  }
  throw new FileError('study-too-large-to-save');
}

function browserDownload(text, name, type = 'application/json') {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url));
}

async function readText(file, extension, maxBytes, prefix) {
  if (!file.name.toLowerCase().endsWith(extension)) throw new FileError(`${prefix}-file-type`);
  if (file.size > maxBytes) throw new FileError(`${prefix}-too-large`);
  try {
    return await file.text();
  } catch {
    throw new FileError('file-unreadable');
  }
}

/** What `readParadigmCsv` or `readParadigmSpreadsheet` finds in the file, by what its name ends in. */
async function readParadigmFile(file) {
  const name = file.name.toLowerCase();
  if (name.endsWith('.csv')) return readParadigmCsv(await readText(file, '.csv', MAX_CSV_BYTES, 'csv'));
  if (!SPREADSHEET_EXTENSIONS.some((extension) => name.endsWith(extension))) throw new FileError('paradigm-file-type');
  if (file.size > MAX_SPREADSHEET_BYTES) throw new FileError('sheet-too-large');
  let buffer;
  try {
    buffer = await file.arrayBuffer();
  } catch {
    throw new FileError('file-unreadable');
  }
  return readParadigmSpreadsheet(new Uint8Array(buffer));
}

/** A Paradigm's name from its file name: printable, and not too long. */
export function nameFromFile(fileName) {
  return fileName.replace(/\.(csv|xls|xlsx|ods)$/i, '').replace(/\p{C}/gu, '').trim().slice(0, 200).trim();
}

/**
 * @param {ReturnType<import('./store.js').createStore>} store
 * @param {object} [env] replaced in tests
 */
export function createPersistence(store, {
  storage = browserStorage('localStorage'),
  session = browserStorage('sessionStorage'), // of this tab
  download = browserDownload,
  events = globalThis.window ?? null,
  reload = () => globalThis.location.reload(),
} = {}) {
  // 'on': changes are saved in this browser. 'unavailable': the browser does not
  // let us. 'unreadable': something is saved that we cannot read, and it is left
  // untouched until a Study file is opened.
  let status = storage ? 'on' : 'unavailable';
  let last = null; // what we know is in storage
  let forgotten = false; // the data was removed, and nothing may be written back
  const listeners = new Set();
  const setStatus = (next) => {
    if (next === status) return;
    status = next;
    listeners.forEach((listener) => listener());
  };

  function load(text) {
    const state = parseStudy(text);
    last = JSON.stringify(state);
    store.replace(state);
  }

  function autosave() {
    if (!storage || forgotten || status === 'unreadable') return;
    const text = JSON.stringify(store.get());
    if (text === last) return;
    try {
      storage.setItem(STORAGE_KEY, text);
      last = text;
      setStatus('on');
    } catch {
      setStatus('unavailable');
    }
  }

  let restored = false; // something was saved here when the app started
  if (storage) {
    let saved = null;
    try {
      saved = storage.getItem(STORAGE_KEY);
      restored = saved !== null;
    } catch {
      status = 'unavailable';
    }
    if (saved !== null) {
      try {
        load(saved);
      } catch {
        status = 'unreadable';
      }
    }
  }
  store.subscribe(autosave);

  // Another tab saved the Study. Follow it, so this tab does not later
  // overwrite that work with an older state.
  // Only `forget` removes a key, so a removal means that the person chose it in
  // another tab. This tab must then not write its Study back, and starts again.
  events?.addEventListener('storage', (event) => {
    if (event.newValue === null && event.key?.startsWith(STORAGE_PREFIX) && !forgotten) {
      forgotten = true;
      // This tab's place is its own to remove: the other tab cannot.
      try {
        if (session) removeOwnKeys(session);
      } catch {
        // The browser refuses. The Study and the settings are gone all the same.
      }
      reload();
    }
    if (forgotten || event.key !== STORAGE_KEY || event.newValue === null || event.newValue === last) return;
    try {
      load(event.newValue);
      setStatus('on');
    } catch {
      // Written by something we do not understand. Stop saving over it.
      setStatus('unreadable');
    }
  });

  return {
    can: { save: true, open: true, importParadigm: true },

    /** Whether a Study was saved in this browser when the app started. A first visit has none. */
    restored: () => restored,

    /** 'on', 'unavailable' or 'unreadable': whether changes are saved in this browser. */
    status: () => status,

    /** Called when `status()` changes. */
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },

    async saveFile() {
      // Never write a file that would not reopen: it must be valid, and not too large.
      download(studyFileText(validateStudy(store.get())), FILE_NAME);
    },

    /**
     * Remove the Study, every setting and this tab's place that the app has
     * stored in this browser. Nothing is saved after this, so the caller reloads
     * the page.
     * @returns {boolean} false if it could not be removed
     */
    forget() {
      try {
        for (const area of [storage, session]) if (area) removeOwnKeys(area);
      } catch {
        return false;
      }
      forgotten = true;
      return true;
    },

    /** Whether the data has been removed, so that nothing may be written back. */
    forgotten: () => forgotten,

    async openFile(file) {
      const state = parseStudy(await readText(file, '.json', MAX_STUDY_BYTES, 'study'));
      if (status === 'unreadable') setStatus('on'); // the person chose to replace it
      store.replace(state);
    },

    /**
     * Delete a Paradigm as confirmed (see `store.removeParadigm`).
     * @returns {boolean} false if what is saved in this browser could not be
     *   brought up to date, so the Paradigm may come back on the next visit
     */
    removeParadigm(confirmed) {
      store.removeParadigm(confirmed); // autosave runs as part of this
      if (!storage) return true;
      try {
        const saved = storage.getItem(STORAGE_KEY);
        return saved === null || saved === JSON.stringify(store.get());
      } catch {
        return false;
      }
    },

    /**
     * Save a Paradigm's inputs and results as a CSV file in NBM layout.
     * @param {string} id
     * @param {object} about `name`, what the Paradigm is called, and `workbook`,
     *   the `labels` and `units` of the workbooks by cell
     */
    async exportParadigm(id, { name, workbook }) {
      const paradigm = store.get().paradigms.find((p) => p.id === id && !p.draft);
      const run = paradigm && evaluate(paradigm.inputs);
      if (!run?.ok) throw new Error('unknown-paradigm');
      download(paradigmCsv({ ...paradigm, results: run.results }, workbook), csvFileName(name, id), 'text/csv');
    },

    /**
     * @param {File} file
     * @param {(question: {unknown: boolean}) => Promise<string|null>} askCurrency
     *   called if the file does not say which currency its amounts are in.
     *   `unknown` is true if it says something that is not a code the app knows.
     *   Resolves to the code the person chose, or to null to import nothing.
     * @param {(report: {id: string, inputs: Object<string, number>, status: string,
     *   differences: object[]}) => void} [report] called after the import with
     *   how the file's stored results compare with those of its inputs, see
     *   `compareResults` in nbm-sheet.js
     * @returns {Promise<string|null>} the id of the new Paradigm, or null if the
     *   person chose not to import the file
     */
    async importParadigm(file, askCurrency, report = () => {}) {
      const { currency: stated, unknownCurrency = false, check, ...read } = await readParadigmFile(file);
      const checkRoom = (state) => {
        if (state.paradigms.length >= MAX_PARADIGMS) throw new FileError('too-many-paradigms');
      };
      checkRoom(store.get()); // before asking anything
      const currency = stated ?? await askCurrency({ unknown: unknownCurrency });
      if (currency === null) return null;
      if (!isCurrency(currency)) throw new Error('unknown-currency');
      // Read now: the question can stay open for as long as another tab likes.
      const state = store.get();
      checkRoom(state);
      const taken = new Set([...state.paradigms, ...state.scenarios].map((item) => item.id));
      let n = 1;
      while (taken.has(`P${n}`)) n += 1;
      const id = `P${n}`;
      store.addParadigm({ id, name: nameFromFile(file.name) || id, ...read, currency });
      report({ id, inputs: read.inputs, ...check });
      return id;
    },
  };
}
