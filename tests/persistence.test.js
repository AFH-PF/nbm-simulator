/* global File */
import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { INPUT_CELLS } from '../app/engine/nbm.js';
import { LABELS, readParadigmCsv } from '../app/study/csv.js';
import { evaluate } from '../app/study/evaluate.js';
import { FILE_ERROR_CODES } from '../app/study/file-error.js';
import {
  MAX_CSV_BYTES, MAX_STUDY_BYTES, STORAGE_KEY, createPersistence, nameFromFile,
} from '../app/study/persistence.js';
import { createStore, defaultStudy } from '../app/study/store.js';
import { MAX_PARADIGMS, MAX_SCENARIOS, VERSION, parseStudy, validateStudy } from '../app/study/study-file.js';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const fixture = (id) => JSON.parse(read(`./fixtures/${id}.json`)).inputs;
const example = read('../docs/examples/paradigm-nbm1.csv');

function fakeStorage(initial = {}) {
  const items = new Map(Object.entries(initial));
  return {
    items,
    getItem: (key) => (items.has(key) ? items.get(key) : null),
    setItem: (key, value) => { items.set(key, String(value)); },
  };
}

function setup({ storage = fakeStorage(), events = null } = {}) {
  const store = createStore(defaultStudy());
  const downloads = [];
  const persistence = createPersistence(store, {
    storage, events, download: (text, name) => downloads.push({ text, name }),
  });
  return { store, storage, persistence, downloads };
}

const jsonFile = (text, name = 'study.json') => new File([text], name);
const csvFile = (text, name = 'Greece 2025.csv') => new File([text], name);

/** A Study with everything in it that the app can produce. */
async function workedOn() {
  const app = setup();
  const id = await app.persistence.importParadigm(csvFile(read('./fixtures/csv/NBM2.csv')), async () => 'SEK');
  const scenario = app.store.addScenario(id, 'Høyere rente «test»');
  app.store.setChange(scenario, 'A27', 0.0512345678901234);
  app.store.setChange(scenario, 'A10', -0);
  const noResult = app.store.addScenario('NBM1', 'No result');
  app.store.setChange(noResult, 'A29', 1.4);
  app.store.renameScenario('s1', 'Renamed');
  app.store.setComparisonColumn(scenario, true);
  app.store.setComparisonColumn('s2', false);
  app.store.setIncluded('comparison', false);
  return app;
}

function assertSameStudy(actual, expected) {
  assert.deepStrictEqual(actual.get(), expected.get());
  const { paradigms, scenarios } = expected.get();
  for (const { id } of [...paradigms, ...scenarios]) {
    assert.deepStrictEqual(actual.inputsOf(id), expected.inputsOf(id), id);
    assert.deepStrictEqual(evaluate(actual.inputsOf(id)), evaluate(expected.inputsOf(id)), id);
  }
}

describe('Study file: save, close, reopen', () => {
  it('gives identical inputs and identical results', async () => {
    const first = await workedOn();
    await first.persistence.saveFile();
    const second = setup();
    await second.persistence.openFile(jsonFile(first.downloads[0].text));
    assertSameStudy(second.store, first.store);
  });

  it('saving the reopened Study writes the same bytes', async () => {
    const first = await workedOn();
    await first.persistence.saveFile();
    const second = setup();
    await second.persistence.openFile(jsonFile(first.downloads[0].text));
    await second.persistence.saveFile();
    assert.deepEqual(second.downloads, first.downloads);
  });

  it('a Scenario with no result (1 - (c - b) = 0) still reopens', async () => {
    const first = await workedOn();
    const state = parseStudy(JSON.stringify(first.store.get()));
    const scenario = state.scenarios.find((s) => s.name === 'No result');
    assert.equal(scenario.changes.A29, 1.4);
  });
});

describe('Study file: never larger than the app will open', () => {
  const bytes = (text) => Buffer.byteLength(text, 'utf8');
  const everyInput = Object.fromEntries(INPUT_CELLS.map((cell) => [cell, 0.123456]));

  /** A Study with as many Scenarios as there can be, all with this name and these changes. */
  function large(name, changes) {
    const study = defaultStudy();
    study.comparison.columns = [];
    study.scenarios = Array.from({ length: MAX_SCENARIOS }, (_, i) => (
      { id: `s${i + 1}`, paradigmId: 'NBM1', name, changes: { ...changes } }));
    return study;
  }

  /** A Study that takes exactly `size` bytes as a file without indentation. */
  function ofSize(size) {
    const study = large('x', everyInput);
    let short = size - bytes(`${JSON.stringify(study)}\n`);
    assert.ok(short >= 0);
    for (const scenario of study.scenarios) {
      const more = Math.min(short, 199);
      scenario.name += 'x'.repeat(more);
      short -= more;
    }
    assert.equal(short, 0);
    return study;
  }

  async function save(study) {
    const app = setup();
    app.store.replace(study);
    await app.persistence.saveFile();
    return app.downloads[0].text;
  }

  it('a file is indented when there is room for that', async () => {
    assert.equal(await save(defaultStudy()), `${JSON.stringify(defaultStudy(), null, 2)}\n`);
  });

  it('a file is written without indentation when only that fits, and opens again', async () => {
    const study = large('x', everyInput);
    assert.ok(bytes(JSON.stringify(study, null, 2)) > MAX_STUDY_BYTES, 'too large when indented');
    const text = await save(study);
    assert.ok(bytes(text) <= MAX_STUDY_BYTES);
    const reopened = setup();
    await reopened.persistence.openFile(jsonFile(text));
    assert.deepEqual(reopened.store.get(), study);
  });

  it('a file of exactly the largest size is saved, and opens again', async () => {
    const study = ofSize(MAX_STUDY_BYTES);
    const text = await save(study);
    assert.equal(bytes(text), MAX_STUDY_BYTES);
    const reopened = setup();
    await reopened.persistence.openFile(jsonFile(text));
    assert.deepEqual(reopened.store.get(), study);
  });

  it('one byte more: study-too-large-to-save, no file, and the Study is as it was', async () => {
    const study = ofSize(MAX_STUDY_BYTES + 1);
    const app = setup();
    app.store.replace(study);
    await assert.rejects(app.persistence.saveFile(), { code: 'study-too-large-to-save' });
    assert.deepEqual(app.downloads, []);
    assert.deepEqual(app.store.get(), study);
  });

  it('the size is counted in bytes, as a file is, and not in characters', async () => {
    const study = large('€'.repeat(200), {});
    const text = JSON.stringify(study);
    assert.ok(text.length < MAX_STUDY_BYTES && bytes(text) > MAX_STUDY_BYTES);
    const app = setup();
    app.store.replace(study);
    await assert.rejects(app.persistence.saveFile(), { code: 'study-too-large-to-save' });
    assert.deepEqual(app.downloads, []);
  });
});

describe('Study file: rejected', () => {
  const edited = (change) => {
    const state = defaultStudy();
    change(state);
    return JSON.stringify(state);
  };
  const custom = (over = {}) => ({ id: 'P1', name: 'X', baseYear: 2025, currency: 'SEK', inputs: fixture('NBM2'), ...over });
  const cases = {
    'not JSON': ['{ nope', 'study-not-json'],
    'empty': ['', 'study-not-json'],
    'null': ['null', 'study-invalid'],
    'an array': ['[]', 'study-invalid'],
    'a newer version': [edited((s) => { s.version = VERSION + 1; }), 'study-version'],
    'version 0': [edited((s) => { s.version = 0; }), 'study-invalid'],
    'no version': [edited((s) => { delete s.version; }), 'study-invalid'],
    'version as text': [edited((s) => { s.version = '1'; }), 'study-invalid'],
    'an unknown top-level key': [edited((s) => { s.extra = 1; }), 'study-invalid'],
    '__proto__ as a key': [`{"__proto__": {}, "version": ${VERSION}}`, 'study-invalid'],
    'no Paradigms': [edited((s) => { s.paradigms = []; s.scenarios = []; s.comparison.columns = []; }), 'study-invalid'],
    'too many Paradigms': [edited((s) => {
      s.paradigms = Array.from({ length: MAX_PARADIGMS + 1 }, (_, i) => custom({ id: `P${i}` }));
    }), 'study-invalid'],
    'altered numbers under a built-in id': [edited((s) => { s.paradigms[0].inputs.A28 = 0.09; }), 'study-invalid'],
    'a workbook name on an imported Paradigm': [edited((s) => { s.paradigms.push(custom({ workbook: 'NBM1.xls' })); }), 'study-invalid'],
    'a nameKey on an imported Paradigm': [edited((s) => {
      const p = custom({ nameKey: 'paradigm.NBM1' }); delete p.name; s.paradigms.push(p);
    }), 'study-invalid'],
    'an input missing': [edited((s) => {
      const p = custom(); delete p.inputs.A9; s.paradigms.push(p);
    }), 'study-invalid'],
    'an input as text': [edited((s) => { const p = custom(); p.inputs.A9 = '1'; s.paradigms.push(p); }), 'study-invalid'],
    'an input that overflows': [edited((s) => { s.paradigms.push(custom()); }).replace('"A9":936308', '"A9":1e999'), 'study-invalid'],
    'a Paradigm with a near-zero divisor': [edited((s) => { const p = custom(); p.inputs.A29 = 1.4; s.paradigms.push(p); }), 'study-invalid'],
    'a base year that is not a year': [edited((s) => { s.paradigms.push(custom({ baseYear: 25 })); }), 'study-invalid'],
    'an empty name': [edited((s) => { s.paradigms.push(custom({ name: '  ' })); }), 'study-invalid'],
    'a name that is too long': [edited((s) => { s.paradigms.push(custom({ name: 'x'.repeat(201) })); }), 'study-invalid'],
    'an id with markup': [edited((s) => { s.paradigms.push(custom({ id: '<b>' })); }), 'study-invalid'],
    'the reserved id': [edited((s) => { s.paradigms.push(custom({ id: 'comparison' })); }), 'study-invalid'],
    'a duplicate id': [edited((s) => { s.scenarios[1].id = 's1'; }), 'study-invalid'],
    'a Scenario with a Paradigm id': [edited((s) => { s.scenarios[0].id = 'NBM2'; }), 'study-invalid'],
    'a Scenario on nothing': [edited((s) => { s.scenarios[0].paradigmId = 'gone'; }), 'study-invalid'],
    'a change to a result cell': [edited((s) => { s.scenarios[0].changes.C46 = 1.5; }), 'study-invalid'],
    'a change that is text': [edited((s) => { s.scenarios[0].changes.A27 = '0.05'; }), 'study-invalid'],
    'a change that is null': [edited((s) => { s.scenarios[0].changes.A27 = null; }), 'study-invalid'],
    'a nameKey the app does not use': [edited((s) => { s.scenarios[0].nameKey = 'app.loadError'; }), 'study-invalid'],
    'a nameKey that does not exist': [edited((s) => { s.study.nameKey = 'toString'; }), 'study-invalid'],
    'both name and nameKey': [edited((s) => { s.scenarios[0].name = 'x'; }), 'study-invalid'],
    'an unknown column': [edited((s) => { s.comparison.columns.push('gone'); }), 'study-invalid'],
    'a repeated column': [edited((s) => { s.comparison.columns.push('s1'); }), 'study-invalid'],
    'an unknown excluded id': [edited((s) => { s.study.excluded.push('gone'); }), 'study-invalid'],
    'results in the file': [edited((s) => { s.scenarios[0].results = { C46: 0 }; }), 'study-invalid'],
  };
  for (const [what, [text, code]] of Object.entries(cases)) {
    it(`${what}: ${code}, and nothing changes`, async () => {
      const app = setup();
      app.store.renameScenario('s1', 'Mine');
      const before = app.store.get();
      const stored = app.storage.getItem(STORAGE_KEY);
      await assert.rejects(app.persistence.openFile(jsonFile(text)), { code });
      assert.deepEqual(app.store.get(), before);
      assert.equal(app.storage.getItem(STORAGE_KEY), stored);
    });
  }

  it('the wrong extension', async () => {
    await assert.rejects(setup().persistence.openFile(jsonFile('{}', 'study.txt')), { code: 'study-file-type' });
  });
  it('a file that is too large, without reading it', async () => {
    const file = { name: 'big.json', size: MAX_STUDY_BYTES + 1, text: () => assert.fail('was read') };
    await assert.rejects(setup().persistence.openFile(file), { code: 'study-too-large' });
  });
  it('a file the browser cannot read', async () => {
    const file = { name: 'x.json', size: 1, text: () => Promise.reject(new Error('io')) };
    await assert.rejects(setup().persistence.openFile(file), { code: 'file-unreadable' });
  });
  it('validateStudy returns a copy, not the object it was given', () => {
    const state = defaultStudy();
    const clean = validateStudy(state);
    clean.scenarios[0].changes.A27 = 1;
    assert.equal(state.scenarios[0].changes.A27, 0.0688);
  });
});

describe('CSV import', () => {
  const rows = () => example.split('\n');
  const withRow = (number, line) => {
    const all = rows();
    all[number - 1] = line;
    return all.join('\n');
  };
  const margin = (value) => withRow(28, `${value},<-- PROFITTMARGIN,`);

  it('the example file gives exactly the inputs of NBM1, in kroner', () => {
    assert.deepStrictEqual(readParadigmCsv(example), {
      inputs: fixture('NBM1'), baseYear: 1985, year: 1990, currency: 'NOK', check: { status: 'none', differences: [] },
    });
  });

  // Saved by LibreOffice from the workbooks in data/workbooks/, "as shown" off.
  for (const [id, year, baseYear] of [['NBM1', 1990, 1985], ['NBM2', 2026, 2025], ['NBM2025', 2025, 2025]]) {
    it(`reads ${id}.xls as LibreOffice saves it`, () => {
      const read_ = readParadigmCsv(read(`./fixtures/csv/${id}.csv`));
      assert.equal(read_.year, year);
      assert.equal(read_.baseYear, baseYear);
      for (const cell of INPUT_CELLS) {
        // LibreOffice writes 15 significant digits.
        const expected = fixture(id)[cell];
        assert.ok(Math.abs(read_.inputs[cell] - expected) <= Math.abs(expected) * 1e-15, cell);
      }
    });
  }

  it('refuses the same workbook saved "as shown", where 0.0874576 has become 0.09', () => {
    assert.throws(() => readParadigmCsv(read('./fixtures/csv/NBM1-as-shown.csv')), { code: 'csv-as-shown' });
  });

  it('every label it checks for is in the model spec', () => {
    const spec = read('../docs/model-spec.md');
    for (const label of Object.values(LABELS)) assert.ok(spec.includes(label), label);
  });

  const semicolons = example.split('\n').map((line) => {
    const [, value, label, rest] = /^([^,]*),("[^"]*"|[^,]*),(.*)$/.exec(line) ?? [null, '', '', ''];
    return `${value};${label};${rest.replaceAll(',', ';')}`;
  }).join('\n');
  it('reads a semicolon file', () => {
    assert.deepStrictEqual(readParadigmCsv(semicolons).inputs, fixture('NBM1'));
  });
  it('reads a semicolon file with decimal commas', () => {
    const text = semicolons.replace(/^(-?\d+)\.(\d+);/gm, '$1,$2;');
    assert.deepStrictEqual(readParadigmCsv(text).inputs, fixture('NBM1'));
  });
  it('reads CRLF line endings and a byte order mark', () => {
    assert.deepStrictEqual(readParadigmCsv(`\uFEFF${example.replaceAll('\n', '\r\n')}`).inputs, fixture('NBM1'));
  });

  it('imports implausible values: they are warned about, not blocked', () => {
    const text = withRow(29, '1.6,<-- (c) MARGINAL KONSUMTILBØYELIGHET,');
    assert.equal(readParadigmCsv(text).inputs.A29, 1.6);
  });

  const rejected = {
    'an empty file': ['', 'csv-not-nbm', {}],
    'some other CSV': ['name,age\nA,3\n', 'csv-not-nbm', {}],
    'a row too many at the top': [`,,\n${example}`, 'csv-wrong-row', { row: 6, cell: 'A6' }],
    'a truncated file': [rows().slice(0, 28).join('\n'), 'csv-wrong-row', { row: 29, cell: 'A29' }],
    'a wrong label': [withRow(23, '1,<-- SOMETHING ELSE,'), 'csv-wrong-row', { row: 23, cell: 'A23' }],
    'an unclosed quote': [`${example}"oops`, 'csv-malformed', {}],
    'an empty value': [margin(''), 'csv-missing-value', { cell: 'A28' }],
    'text': [margin('abc'), 'csv-not-a-number', { cell: 'A28' }],
    'a formula': [margin('=1+1'), 'csv-not-a-number', { cell: 'A28' }],
    'an Excel error value': [margin('#DIV/0!'), 'csv-not-a-number', { cell: 'A28' }],
    'NaN': [margin('NaN'), 'csv-not-a-number', { cell: 'A28' }],
    'Infinity': [margin('Infinity'), 'csv-not-a-number', { cell: 'A28' }],
    'hexadecimal': [margin('0x10'), 'csv-not-a-number', { cell: 'A28' }],
    'scientific notation': [margin('8.7E-02'), 'csv-not-a-number', { cell: 'A28' }],
    'a number too large to hold': [margin('9'.repeat(400)), 'csv-not-a-number', { cell: 'A28' }],
    'a percent sign': [margin('8.7%'), 'csv-as-shown', {}],
    'thousands with commas': [margin('"1,234,567"'), 'csv-as-shown', {}],
    'thousands with spaces': [margin('1 234'), 'csv-as-shown', {}],
    'a negative in parentheses': [margin('(123)'), 'csv-as-shown', {}],
    'a decimal comma in a comma file': [margin('"0,087"'), 'csv-decimal-comma', { cell: 'A28' }],
    'both decimal signs in a semicolon file': [semicolons.replace('0.7;', '0,7;'), 'csv-decimal-comma', { cell: 'A29' }],
    'a near-zero divisor': [withRow(29, '1.4,<-- (c) MARGINAL KONSUMTILBØYELIGHET,'), 'csv-near-zero', { cell: '' }],
    'no base year': [withRow(5, '1990,<-- PERIODE,'), 'csv-base-year', {}],
  };
  for (const [what, [text, code, params]] of Object.entries(rejected)) {
    it(`rejects ${what}: ${code}`, () => {
      assert.throws(() => readParadigmCsv(text), { code, params });
    });
  }
});

describe('importing a Paradigm', () => {
  it('adds it under a new id, named after the file', async () => {
    const app = setup();
    const ask = () => assert.fail('the file says which currency it is in');
    assert.equal(await app.persistence.importParadigm(csvFile(example, 'Norge 1990.CSV'), ask), 'P1');
    assert.equal(await app.persistence.importParadigm(csvFile(example, 'again.csv'), ask), 'P2');
    assert.deepEqual(app.store.get().paradigms.slice(3).map((p) => p.name), ['Norge 1990', 'again']);
  });

  it('a rejected file changes nothing', async () => {
    const app = setup();
    await assert.rejects(app.persistence.importParadigm(csvFile('nope')), { code: 'csv-not-nbm' });
    assert.deepEqual(app.store.get(), defaultStudy());
    assert.equal(app.storage.getItem(STORAGE_KEY), null);
  });

  it('checks the extension and the size', async () => {
    const { persistence } = setup();
    await assert.rejects(persistence.importParadigm(csvFile(example, 'x.txt')), { code: 'paradigm-file-type' });
    // The ending of the name says how the file is read.
    await assert.rejects(persistence.importParadigm(csvFile(example, 'x.xls')), { code: 'sheet-damaged' });
    const big = { name: 'big.csv', size: MAX_CSV_BYTES + 1, text: () => assert.fail('was read') };
    await assert.rejects(persistence.importParadigm(big), { code: 'csv-too-large' });
  });

  it('stops at the limit a Study file may hold', async () => {
    const app = setup();
    const state = app.store.get();
    while (state.paradigms.length < MAX_PARADIGMS) {
      state.paradigms.push({ id: `X${state.paradigms.length}`, name: 'x', baseYear: 2025, currency: 'NOK', inputs: fixture('NBM2') });
    }
    app.store.replace(state);
    await assert.rejects(app.persistence.importParadigm(csvFile(example)), { code: 'too-many-paradigms' });
  });

  it('cleans up the name taken from the file name', () => {
    assert.equal(nameFromFile('  a\u0000b‮.csv'), 'ab');
    assert.equal(nameFromFile(`${'x'.repeat(300)}.csv`).length, 200);
    assert.equal(nameFromFile('.csv'), '');
  });
});

describe('saving in the browser', () => {
  it('writes nothing until something changes', () => {
    assert.equal(setup().storage.items.size, 0);
  });

  it('a later visit gets identical inputs and results', async () => {
    const first = await workedOn();
    const second = setup({ storage: first.storage });
    assertSameStudy(second.store, first.store);
    assert.equal(second.persistence.status(), 'on');
  });

  for (const [what, text] of [['garbage', 'garbage'], ['a newer version', `{"version": ${VERSION + 1}}`], ['an invalid Study', `{"version": ${VERSION}}`]]) {
    it(`leaves ${what} in storage untouched, and says so`, () => {
      const app = setup({ storage: fakeStorage({ [STORAGE_KEY]: text }) });
      assert.equal(app.persistence.status(), 'unreadable');
      assert.deepEqual(app.store.get(), defaultStudy());
      app.store.renameScenario('s1', 'Mine');
      assert.equal(app.storage.getItem(STORAGE_KEY), text);
    });
  }

  it('starts saving again once a Study file is opened', async () => {
    const app = setup({ storage: fakeStorage({ [STORAGE_KEY]: 'garbage' }) });
    await app.persistence.openFile(jsonFile(JSON.stringify(defaultStudy())));
    assert.equal(app.persistence.status(), 'on');
    assert.deepEqual(JSON.parse(app.storage.getItem(STORAGE_KEY)), defaultStudy());
  });

  it('a rejected file does not re-enable saving over unreadable data', async () => {
    const app = setup({ storage: fakeStorage({ [STORAGE_KEY]: 'garbage' }) });
    await assert.rejects(app.persistence.openFile(jsonFile('nope')));
    assert.equal(app.persistence.status(), 'unreadable');
  });

  it('reports a browser that refuses to store, and recovers', () => {
    const storage = fakeStorage();
    const { setItem } = storage;
    storage.setItem = () => { throw new Error('QuotaExceededError'); };
    const app = setup({ storage });
    let told = 0;
    app.persistence.subscribe(() => { told += 1; });
    app.store.renameScenario('s1', 'One');
    assert.equal(app.persistence.status(), 'unavailable');
    assert.equal(told, 1);
    storage.setItem = setItem;
    app.store.renameScenario('s1', 'Two');
    assert.equal(app.persistence.status(), 'on');
  });

  it('works with no storage at all', () => {
    const app = setup({ storage: null });
    assert.equal(app.persistence.status(), 'unavailable');
    app.store.renameScenario('s1', 'Mine');
  });

  it('follows a change saved by another tab', () => {
    let handler;
    let reloads = 0;
    const app = setup({ events: { addEventListener: (type, fn) => { handler = fn; } }, reload: () => { reloads += 1; } });
    const other = defaultStudy();
    other.scenarios[0].changes.A27 = 0.07;
    handler({ key: STORAGE_KEY, newValue: JSON.stringify(other) });
    assert.deepEqual(app.store.get(), other);
    handler({ key: 'something-else', newValue: 'x' });
    handler({ key: 'something-else', newValue: null });
    assert.equal(reloads, 0);
    assert.deepEqual(app.store.get(), other);
    handler({ key: STORAGE_KEY, newValue: 'garbage' });
    assert.deepEqual(app.store.get(), other);
    assert.equal(app.persistence.status(), 'unreadable');
  });
});

describe('file errors', () => {
  it('every code has a message in the English language file', () => {
    const en = JSON.parse(read('../app/i18n/en.json'));
    for (const code of FILE_ERROR_CODES) assert.ok(Object.hasOwn(en, `file.error.${code}`), code);
  });
});

describe('Study saved before the app took INDECO’s NBM2025', () => {
  const earlier = (change = () => {}, version = VERSION) => {
    const state = defaultStudy();
    state.version = version;
    if (version === 1) state.paradigms.forEach((p) => { delete p.currency; });
    state.paradigms.find((p) => p.id === 'NBM2025').inputs.A28 = 0.2977;
    state.scenarios.push({ id: 's9', paradigmId: 'NBM2025', name: 'Kept', changes: { A27: 0.0423 } });
    change(state.paradigms.find((p) => p.id === 'NBM2025'), state);
    return JSON.stringify(state);
  };
  const marginOf = (store) => store.get().paradigms.find((p) => p.id === 'NBM2025').inputs.A28;

  for (const version of [1, VERSION]) {
    it(`opens with INDECO’s margin and keeps its Scenarios (version ${version})`, async () => {
      const app = setup();
      await app.persistence.openFile(jsonFile(earlier(undefined, version)));
      assert.equal(marginOf(app.store), 0.2977343506);
      assert.deepEqual(app.store.get().scenarios.find((s) => s.id === 's9').changes, { A27: 0.0423 });
      assert.equal(app.store.inputsOf('s9').A28, 0.2977343506);
    });
  }

  it('is restored from the browser, with INDECO’s margin', () => {
    const app = setup({ storage: fakeStorage({ [STORAGE_KEY]: earlier() }) });
    assert.equal(app.persistence.status(), 'on');
    assert.equal(marginOf(app.store), 0.2977343506);
    assert.ok(app.store.get().scenarios.some((s) => s.id === 's9'));
  });

  const refused = {
    'another margin': (p) => { p.inputs.A28 = 0.29773; },
    'the earlier margin and another altered input': (p) => { p.inputs.A27 = 0.05; },
    'an input missing': (p) => { delete p.inputs.A9; },
    'an extra input': (p) => { p.inputs.C46 = 1; },
  };
  for (const [what, change] of Object.entries(refused)) {
    it(`is still refused with ${what}`, () => {
      assert.throws(() => parseStudy(earlier(change)), { code: 'study-invalid' });
    });
  }
});
