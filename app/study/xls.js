// Reading sheet `NBM` of a .xls file (BIFF8, Excel 97 to 2003): the list of
// sheets, the shared strings, and the records that hold a cell. Of a formula
// only what is stored is read: its result, or, where the whole formula is one
// quoted text, that text. Nothing is evaluated, and macros are never looked at.
// Every other record is passed over.
//
// The stream is untrusted: every record's length is checked against what is
// there before anything in it is read.

import { openCompoundFile } from './cfb.js';
import { FileError } from './file-error.js';
import { SHEET_COLUMNS, SHEET_ROWS, address } from './nbm-sheet.js';

const BOF = 0x0809;
const EOF = 0x000a;
const BOUNDSHEET = 0x0085;
const FILEPASS = 0x002f;
const SST = 0x00fc;
const CONTINUE = 0x003c;
const LABELSST = 0x00fd;
const LABEL = 0x0204;
const NUMBER = 0x0203;
const RK = 0x027e;
const MULRK = 0x00bd;
const FORMULA = 0x0006;
const STRING = 0x0207;
/** Records that can stand between a formula and the text that it gave. */
const BETWEEN = [0x04bc, 0x0221, 0x0236];

const MAX_RECORD = 8224;
const MAX_CHARACTERS = 32767;

const fail = (code) => {
  throw new FileError(code);
};

const viewOf = (bytes) => new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

/** The records from `from` on. The caller stops at the end of its part; a stream that ends first is damaged. */
function* records(stream, from) {
  const view = viewOf(stream);
  for (let at = from; at + 4 <= stream.length;) {
    const id = view.getUint16(at, true);
    const length = view.getUint16(at + 2, true);
    if (length > MAX_RECORD || at + 4 + length > stream.length) fail('sheet-bad-length');
    yield { id, data: stream.subarray(at + 4, at + 4 + length) };
    at += 4 + length;
  }
  fail('sheet-damaged');
}

// A record and the CONTINUE records after it, read as one. A string whose
// characters run over into the next record begins that part with a byte that
// says again how wide they are.
function reader(parts) {
  let part = 0;
  let at = 0;
  const next = () => {
    part += 1;
    at = 0;
    if (part >= parts.length) fail('sheet-bad-length');
  };
  const byte = () => {
    while (at >= parts[part].length) next();
    at += 1;
    return parts[part][at - 1];
  };
  const u16 = () => byte() + byte() * 0x100;
  const u32 = () => u16() + u16() * 0x10000;
  const skip = (count) => {
    let left = count;
    while (left > 0) {
      if (at >= parts[part].length) next();
      const step = Math.min(left, parts[part].length - at);
      at += step;
      left -= step;
    }
  };
  const characters = (count, wide) => {
    if (count > MAX_CHARACTERS) fail('sheet-bad-length');
    let twoBytes = wide;
    let text = '';
    for (let i = 0; i < count; i += 1) {
      if (at >= parts[part].length) {
        next();
        twoBytes = (byte() & 1) === 1;
      }
      text += String.fromCharCode(twoBytes ? u16() : byte());
    }
    return text;
  };
  return {
    u16,
    u32,
    /** A string with its length before it, with or without formatting and phonetic text. */
    string() {
      const count = u16();
      const flags = byte();
      const runs = flags & 8 ? u16() : 0;
      const extra = flags & 4 ? u32() : 0;
      const text = characters(count, (flags & 1) === 1);
      skip(runs * 4 + extra);
      return text;
    },
  };
}

/** A number stored in four bytes: an integer or the top of a double, perhaps to be divided by 100. */
function fromRk(rk) {
  let value;
  if (rk & 2) {
    value = rk >> 2;
  } else {
    const view = new DataView(new ArrayBuffer(8));
    view.setUint32(4, rk & 0xfffffffc, true);
    value = view.getFloat64(0, true);
  }
  return rk & 1 ? value / 100 : value;
}

/**
 * The text of a formula that is nothing but a quoted text, like B14 of the
 * workbooks, or null. LibreOffice writes 0 as the result of such a formula when
 * it saves a .xls, and the text is then in the formula only. `data` is the
 * record: the length of the formula at 20, and from 22 the formula, here the
 * single token for a text (0x17), its length, its width and its characters.
 */
function quotedText(data) {
  if (data.length < 25 || data[22] !== 0x17) return null;
  const size = data[20] + data[21] * 0x100;
  const count = data[23];
  const width = data[24] & 1 ? 2 : 1;
  if (size !== 3 + count * width || 22 + size > data.length) return null;
  let text = '';
  for (let at = 25; at < 22 + size; at += width) {
    text += String.fromCharCode(data[at] + (width === 2 ? data[at + 1] * 0x100 : 0));
  }
  return text;
}

/** The list of sheets and the shared strings, from the start of the stream. */
function globals(stream) {
  const sheets = [];
  let strings = [];
  let collecting = false;
  let first = true;
  for (const { id, data } of records(stream, 0)) {
    const view = viewOf(data);
    if (first) {
      if (id !== BOF || data.length < 4 || view.getUint16(0, true) !== 0x0600) fail('sheet-old-format');
      first = false;
      continue;
    }
    if (id === CONTINUE && collecting) {
      strings.push(data);
      continue;
    }
    collecting = false;
    if (id === EOF) break;
    if (id === FILEPASS) fail('sheet-encrypted');
    if (id === SST) {
      strings = [data];
      collecting = true;
    } else if (id === BOUNDSHEET) {
      if (data.length < 8) fail('sheet-bad-length');
      const count = data[6];
      const wide = data[7] & 1;
      if (8 + count * (wide ? 2 : 1) > data.length) fail('sheet-bad-length');
      let name = '';
      for (let i = 0; i < count; i += 1) name += String.fromCharCode(wide ? view.getUint16(8 + 2 * i, true) : data[8 + i]);
      sheets.push({ name, offset: view.getUint32(0, true), kind: data[5] });
    }
  }
  return { sheets, strings };
}

/** The shared strings at the places `wanted`, read no further than the last of them. */
function sharedStrings(parts, wanted) {
  if (wanted.size === 0) return new Map();
  const size = parts.reduce((sum, part) => sum + part.length, 0);
  if (size < 8) fail('sheet-bad-length');
  const read = reader(parts);
  read.u32(); // how often the strings are used
  const count = read.u32();
  // Each string takes three bytes at the least.
  const last = [...wanted].reduce((a, b) => Math.max(a, b), 0);
  if (count > size / 3 || last >= count) fail('sheet-bad-length');
  const found = new Map();
  for (let i = 0; i <= last; i += 1) {
    const text = read.string();
    if (wanted.has(i)) found.set(i, text);
  }
  return found;
}

/** The cells of the sheet that begins at `offset`, as far as the NBM layout goes. */
function sheetCells(stream, offset) {
  const cells = new Map();
  const put = (row, column, value) => {
    if (row < SHEET_ROWS && column < SHEET_COLUMNS) cells.set(address(row, column), value);
  };
  let depth = 0; // a chart inside the sheet has its own beginning and end
  let formula = null; // the cell whose formula gave a text, which follows
  let text = null; // that text, over one or more records

  for (const { id, data } of records(stream, offset)) {
    if (text !== null) {
      if (id === CONTINUE) {
        text.parts.push(data);
        continue;
      }
      put(...text.cell, reader(text.parts).string());
      text = null;
    }
    if (depth === 0 && id !== BOF) fail('sheet-damaged');
    if (id === BOF) {
      depth += 1;
      continue;
    }
    if (id === EOF) {
      depth -= 1;
      if (depth === 0) return cells;
      continue;
    }
    if (depth !== 1 || BETWEEN.includes(id)) continue;
    if (id === STRING) {
      if (formula !== null) text = { cell: formula, parts: [data] };
      formula = null;
      continue;
    }
    if (![NUMBER, RK, MULRK, LABELSST, LABEL, FORMULA].includes(id)) continue;

    formula = null;
    const view = viewOf(data);
    const need = (length) => data.length >= length || fail('sheet-bad-length');
    need(6);
    const row = view.getUint16(0, true);
    const column = view.getUint16(2, true);
    if (id === NUMBER) {
      need(14);
      put(row, column, view.getFloat64(6, true));
    } else if (id === RK) {
      need(10);
      put(row, column, fromRk(view.getUint32(6, true)));
    } else if (id === MULRK) {
      // Several numbers in a row, and at the end the column of the last one.
      const count = (data.length - 6) / 6;
      if (!Number.isInteger(count) || count < 1) fail('sheet-bad-length');
      for (let i = 0; i < count; i += 1) put(row, column + i, fromRk(view.getUint32(6 + 6 * i, true)));
    } else if (id === LABELSST) {
      need(10);
      put(row, column, { shared: view.getUint32(6, true) });
    } else if (id === LABEL) {
      need(9);
      put(row, column, reader([data.subarray(6)]).string());
    } else {
      need(20);
      if (view.getUint16(12, true) !== 0xffff) put(row, column, quotedText(data) ?? view.getFloat64(6, true));
      else if (data[6] === 0) formula = [row, column];
      else if (data[6] !== 3) put(row, column, '#'); // a truth value or an error: not a number
    }
  }
  return fail('sheet-damaged');
}

/**
 * @param {Uint8Array} bytes the whole file
 * @returns {Map<string, number|string>} the cells of sheet `NBM`, by address
 * @throws {FileError} with a `sheet-*` code
 */
export function readXls(bytes) {
  const file = openCompoundFile(bytes);
  const stream = file('Workbook');
  if (stream === null) {
    // A protected .xlsx is kept in this container too, and BIFF5 called its stream `Book`.
    if (file('EncryptedPackage') !== null) fail('sheet-encrypted');
    fail(file('Book') !== null ? 'sheet-old-format' : 'sheet-damaged');
  }
  const { sheets, strings } = globals(stream);
  const sheet = sheets.find((s) => s.kind === 0 && s.name.toUpperCase() === 'NBM') ?? fail('sheet-no-nbm');
  if (sheet.offset >= stream.length) fail('sheet-bad-length');
  const cells = sheetCells(stream, sheet.offset);
  const wanted = new Set([...cells.values()].filter((v) => typeof v === 'object').map((v) => v.shared));
  const texts = sharedStrings(strings, wanted);
  for (const [cell, value] of cells) {
    if (typeof value === 'object') cells.set(cell, texts.get(value.shared));
  }
  return cells;
}
