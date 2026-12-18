// Spreadsheets made for the tests: sheet NBM of a built-in Paradigm as .xls,
// .xlsx or .ods, as small as the format allows, and with whatever is to be
// wrong with it. Numbers are written with every digit, as Excel writes them.

import { Buffer } from 'node:buffer';
import { crc32, deflateRawSync } from 'node:zlib';
import { BUILTIN_PARADIGMS } from '../../app/study/builtin.js';
import { evaluate } from '../../app/study/evaluate.js';
import { LABELS } from '../../app/study/nbm-sheet.js';

/** The cells of sheet NBM for a built-in Paradigm, by address: labels, inputs, results and row 5. */
export function nbmCells(id = 'NBM1') {
  const paradigm = BUILTIN_PARADIGMS.find((p) => p.id === id);
  const cells = new Map([['A5', paradigm.year], ['B5', '<-- PERIODE (Basisår 1985)'], ['C5', paradigm.baseYear]]);
  for (const [cell, label] of Object.entries(LABELS)) {
    cells.set(`B${cell.slice(1)}`, `<-- ${label}`);
    cells.set(cell, paradigm.inputs[cell]);
  }
  const { results } = evaluate(paradigm.inputs);
  for (const [cell, value] of Object.entries(results)) if (value !== null) cells.set(cell, value);
  return cells;
}

const place = (address) => [Number(address.slice(1)) - 1, 'ABCDE'.indexOf(address[0])];
const inOrder = (cells) => [...cells].map(([address, value]) => [...place(address), value])
  .sort((a, b) => a[0] - b[0] || a[1] - b[1]);
const escape = (text) => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// ZIP

/**
 * @param {{name: string, data: string|Uint8Array, method?: number, size?: number,
 *   packed?: number, crc?: number, flags?: number}[]} entries `size`, `packed`
 *   and `crc` say something else than the truth
 */
export function zipFile(entries, { count } = {}) {
  const locals = [];
  const central = [];
  let offset = 0;
  for (const { name, data, method = 8, size, packed, crc, flags = 0 } of entries) {
    const plain = Buffer.from(data);
    const body = method === 8 ? deflateRawSync(plain) : plain;
    const nameBytes = Buffer.from(name);
    const fields = Buffer.alloc(26);
    fields.writeUInt16LE(20, 0);
    fields.writeUInt16LE(flags, 2);
    fields.writeUInt16LE(method, 4);
    fields.writeUInt32LE(crc ?? crc32(plain), 10);
    fields.writeUInt32LE(packed ?? body.length, 14);
    fields.writeUInt32LE(size ?? plain.length, 18);
    fields.writeUInt16LE(nameBytes.length, 22);
    const local = Buffer.concat([Buffer.from('PK\x03\x04'), fields, nameBytes, body]);
    const head = Buffer.alloc(46);
    head.write('PK\x01\x02');
    head.writeUInt16LE(20, 4);
    fields.copy(head, 6, 0, 26);
    head.writeUInt32LE(offset, 42);
    locals.push(local);
    central.push(Buffer.concat([head, nameBytes]));
    offset += local.length;
  }
  const directory = Buffer.concat(central);
  const end = Buffer.alloc(22);
  end.write('PK\x05\x06');
  end.writeUInt16LE(count ?? entries.length, 8);
  end.writeUInt16LE(count ?? entries.length, 10);
  end.writeUInt32LE(directory.length, 12);
  end.writeUInt32LE(offset, 16);
  return new Uint8Array(Buffer.concat([...locals, directory, end]));
}

// .xlsx

const columnName = (column) => 'ABCDE'[column];

/** The parts of a .xlsx file, to change before they are zipped. */
export function xlsxParts(cells, { sheet = 'NBM', strings = 'shared' } = {}) {
  const shared = [];
  const rows = new Map();
  for (const [row, column, value] of inOrder(cells)) {
    const r = `r="${columnName(column)}${row + 1}"`;
    let xml;
    if (typeof value === 'number') xml = `<c ${r}><v>${value}</v></c>`;
    else if (strings === 'inline') xml = `<c ${r} t="inlineStr"><is><t>${escape(value)}</t></is></c>`;
    else if (strings === 'formula') xml = `<c ${r} t="str"><f>x</f><v>${escape(value)}</v></c>`;
    else xml = `<c ${r} t="s"><v>${shared.push(value) - 1}</v></c>`;
    rows.set(row, (rows.get(row) ?? '') + xml);
  }
  const main = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
  return {
    'xl/workbook.xml': `<?xml version="1.0"?><workbook xmlns="${main}" `
      + 'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'
      + `<sheets><sheet name="${escape(sheet)}" sheetId="1" r:id="rId1"/></sheets></workbook>`,
    'xl/_rels/workbook.xml.rels': '<?xml version="1.0"?><Relationships>'
      + '<Relationship Id="rId1" Target="worksheets/sheet1.xml"/></Relationships>',
    'xl/worksheets/sheet1.xml': `<?xml version="1.0"?><worksheet xmlns="${main}"><sheetData>`
      + [...rows].map(([row, xml]) => `<row r="${row + 1}">${xml}</row>`).join('')
      + '</sheetData></worksheet>',
    'xl/sharedStrings.xml': `<?xml version="1.0"?><sst xmlns="${main}">`
      + shared.map((text) => `<si><t xml:space="preserve">${escape(text)}</t></si>`).join('') + '</sst>',
  };
}

export const zipParts = (parts) => zipFile(Object.entries(parts).map(([name, data]) => ({ name, data })));
export const xlsxFile = (cells, options) => zipParts(xlsxParts(cells, options));

// .ods

/** `content.xml` of a .ods file. `before` is put ahead of the rows. */
export function odsContent(cells, { sheet = 'NBM', before = '' } = {}) {
  let rows = '';
  let atRow = 0;
  const byRow = Map.groupBy(inOrder(cells), ([row]) => row);
  for (const [row, items] of byRow) {
    if (row > atRow) rows += `<table:table-row table:number-rows-repeated="${row - atRow}"><table:table-cell/></table:table-row>`;
    let xml = '';
    let atColumn = 0;
    for (const [, column, value] of items) {
      if (column > atColumn) xml += `<table:table-cell table:number-columns-repeated="${column - atColumn}"/>`;
      xml += typeof value === 'number'
        ? `<table:table-cell office:value-type="float" office:value="${value}"><text:p>about ${Math.round(value)}</text:p></table:table-cell>`
        : `<table:table-cell office:value-type="string"><text:p>${escape(value)}</text:p></table:table-cell>`;
      atColumn = column + 1;
    }
    rows += `<table:table-row>${xml}</table:table-row>`;
    atRow = row + 1;
  }
  return '<?xml version="1.0"?><office:document-content><office:body><office:spreadsheet>'
    + `<table:table table:name="${escape(sheet)}">${before}${rows}</table:table>`
    + '</office:spreadsheet></office:body></office:document-content>';
}

export const odsFile = (cells, options) => zipFile([
  { name: 'mimetype', data: 'application/vnd.oasis.opendocument.spreadsheet', method: 0 },
  { name: 'content.xml', data: odsContent(cells, options) },
]);

// .xls

/** A BIFF record. */
export function record(id, ...data) {
  const body = Buffer.concat(data.map((part) => Buffer.from(part)));
  const head = Buffer.alloc(4);
  head.writeUInt16LE(id, 0);
  head.writeUInt16LE(body.length, 2);
  return Buffer.concat([head, body]);
}

export function u16(...values) {
  const out = Buffer.alloc(2 * values.length);
  values.forEach((v, i) => out.writeUInt16LE(v, 2 * i));
  return out;
}

export function u32(...values) {
  const out = Buffer.alloc(4 * values.length);
  values.forEach((v, i) => out.writeUInt32LE(v >>> 0, 4 * i));
  return out;
}

export function f64(value) {
  const out = Buffer.alloc(8);
  out.writeDoubleLE(value);
  return out;
}

export const BOF = (kind, version = 0x0600) => record(0x0809, u16(version, kind, 0, 0, 0, 0, 0, 0));
export const EOF = record(0x000a);
const wideText = (text) => Buffer.from(text, 'utf16le');

/**
 * The shared strings as an SST record, broken into CONTINUE records of at most
 * `limit` bytes. A string that is broken in two says again, at the start of the
 * next record, how wide its characters are.
 */
function sstRecords(strings, { limit = 8224, wide = false } = {}) {
  const records = [];
  let current = Buffer.from(u32(strings.length, strings.length));
  const flush = () => {
    records.push(record(records.length === 0 ? 0x00fc : 0x003c, current));
    current = Buffer.alloc(0);
  };
  const width = wide ? 2 : 1;
  for (const text of strings) {
    if (current.length + 3 + width > limit) flush();
    current = Buffer.concat([current, u16(text.length), Buffer.from([wide ? 1 : 0])]);
    let rest = wide ? wideText(text) : Buffer.from(text, 'latin1');
    while (rest.length > 0) {
      const room = Math.floor((limit - current.length) / width) * width;
      if (room <= 0) {
        flush();
        current = Buffer.from([wide ? 1 : 0]);
        continue;
      }
      current = Buffer.concat([current, rest.subarray(0, room)]);
      rest = rest.subarray(room);
    }
  }
  flush();
  return records;
}

/** The records of the cells: numbers as NUMBER, texts as LABELSST into the shared strings. */
export function cellRecords(cells, strings) {
  return inOrder(cells).map(([row, column, value]) => (typeof value === 'number'
    ? record(0x0203, u16(row, column, 0), f64(value))
    : record(0x00fd, u16(row, column, 0), u32(strings.push(value) - 1))));
}

/** The `Workbook` stream. */
export function biffStream({
  cells = new Map(), sheet = 'NBM', records, version, globals = [], sst, offset,
} = {}) {
  const strings = [];
  const body = records ?? cellRecords(cells, strings);
  const shared = sstRecords(strings, sst);
  const bound = (at) => record(0x0085, u32(at), Buffer.from([0, 0, sheet.length, 0]), Buffer.from(sheet, 'latin1'));
  const before = [BOF(0x0005, version), ...globals];
  const length = Buffer.concat([...before, bound(0), ...shared, EOF]).length;
  return Buffer.concat([...before, bound(offset ?? length), ...shared, EOF, BOF(0x0010, version), ...body, EOF]);
}

const END_OF_CHAIN = 0xfffffffe;
const FREE = 0xffffffff;

function directoryEntry(name, type, { child = FREE, left = FREE, right = FREE, start = END_OF_CHAIN, size = 0 } = {}) {
  const out = Buffer.alloc(128);
  out.write(name, 0, 'utf16le');
  out.writeUInt16LE(2 * name.length + 2, 64);
  out[66] = type;
  out.writeUInt32LE(left >>> 0, 68);
  out.writeUInt32LE(right >>> 0, 72);
  out.writeUInt32LE(child >>> 0, 76);
  out.writeUInt32LE(start >>> 0, 116);
  out.writeUInt32LE(size >>> 0, 120);
  return out;
}

/**
 * A Compound File with one stream. Sector 0 is the sector table, sector 1 the
 * directory, and the stream follows. A `mini` stream is kept in sectors of 64
 * bytes inside the root entry's stream, as streams under 4096 bytes are.
 * `change(file)` can spoil the bytes: `file.fat(n, value)`, `file.entry(n)`.
 */
export function compoundFile(stream, { name = 'Workbook', mini = false, change } = {}) {
  const data = mini ? stream : Buffer.concat([stream, Buffer.alloc(Math.max(0, 4096 - stream.length))]);
  const sectors = Math.ceil(data.length / 512);
  const fatSectors = Math.ceil((sectors + 3) / 128) + 1;
  const first = fatSectors + 1; // the first sector of the stream
  const miniFatAt = first + sectors;
  const total = first + sectors + (mini ? 1 : 0);
  const out = Buffer.alloc((total + 1) * 512);
  const sector = (n) => out.subarray((n + 1) * 512, (n + 2) * 512);

  Buffer.from('d0cf11e0a1b11ae1', 'hex').copy(out, 0);
  u16(0x3e, 3, 0xfffe, 9, 6).copy(out, 24);
  // From byte 44: sector tables, the directory's first sector, transaction, mini cutoff,
  // the mini sector table and how many it takes, and no further tables of tables.
  u32(fatSectors, fatSectors, 0, 4096, mini ? miniFatAt : END_OF_CHAIN, mini ? 1 : 0, END_OF_CHAIN, 0).copy(out, 44);
  for (let i = 0; i < 109; i += 1) out.writeUInt32LE(i < fatSectors ? i : FREE, 76 + 4 * i);

  const fat = (n, value) => out.writeUInt32LE(value >>> 0, 512 + 4 * n);
  for (let n = 0; n < fatSectors * 128; n += 1) fat(n, FREE);
  for (let n = 0; n < fatSectors; n += 1) fat(n, 0xfffffffd);
  fat(fatSectors, END_OF_CHAIN);
  for (let i = 0; i < sectors; i += 1) fat(first + i, i === sectors - 1 ? END_OF_CHAIN : first + i + 1);
  data.copy(out, (first + 1) * 512);

  const miniSectors = Math.ceil(data.length / 64);
  if (mini) {
    fat(miniFatAt, END_OF_CHAIN);
    const table = sector(miniFatAt);
    for (let i = 0; i < 128; i += 1) {
      table.writeUInt32LE((i < miniSectors - 1 ? i + 1 : i === miniSectors - 1 ? END_OF_CHAIN : FREE) >>> 0, 4 * i);
    }
  }

  const directory = sector(fatSectors);
  directoryEntry('Root Entry', 5, { child: 1, ...(mini && { start: first, size: miniSectors * 64 }) }).copy(directory, 0);
  directoryEntry(name, 2, { start: mini ? 0 : first, size: data.length }).copy(directory, 128);

  change?.({
    bytes: out,
    fat,
    fatSectors,
    first,
    entry: (n) => directory.subarray(128 * n, 128 * (n + 1)),
  });
  return new Uint8Array(out);
}

export const xlsFile = (cells, options = {}) => compoundFile(biffStream({ cells, ...options }), options);
