// Reading sheet `NBM` of a .xlsx file (Office Open XML): the workbook's list of
// sheets, where the sheet `NBM` is, its cells, and the shared strings that they
// use. Of a formula only the stored result is read.

import { FileError } from './file-error.js';
import { SHEET_COLUMNS, SHEET_ROWS, address } from './nbm-sheet.js';
import { localName, readXml } from './xml.js';

const WORKBOOK = 'xl/workbook.xml';

const fail = (code) => {
  throw new FileError(code);
};

const integer = (text) => (/^\d{1,9}$/.test(text) ? Number(text) : fail('sheet-damaged'));

/** `B14` as a row and a column, both from 0. */
function place(reference) {
  const [, letters, row] = /^([A-Z]{1,3})([1-9]\d{0,8})$/.exec(reference) ?? fail('sheet-damaged');
  const column = [...letters].reduce((sum, letter) => sum * 26 + letter.charCodeAt(0) - 64, 0);
  return [Number(row) - 1, column - 1];
}

/** A path inside the archive: `target` as the workbook's relationships write it. */
function partPath(target) {
  const parts = [];
  for (const part of (target.startsWith('/') ? target.slice(1) : `xl/${target}`).split('/')) {
    if (part === '..') parts.pop();
    else if (part !== '.' && part !== '') parts.push(part);
  }
  return parts.join('/');
}

/** Where sheet `NBM` is in the archive. */
async function findSheet(zip) {
  let relation = null;
  readXml(await zip.text(WORKBOOK), {
    open(name, attributes) {
      if (localName(name) !== 'sheet' || attributes.name?.toUpperCase() !== 'NBM') return true;
      // The relationship id is `r:id`, under whatever prefix the file gives it.
      const key = Object.keys(attributes).find((k) => k.includes(':') && localName(k) === 'id');
      relation = attributes[key] ?? fail('sheet-damaged');
      return false;
    },
  });
  if (relation === null) fail('sheet-no-nbm');

  let path = null;
  readXml(await zip.text('xl/_rels/workbook.xml.rels'), {
    open(name, attributes) {
      if (localName(name) !== 'Relationship' || attributes.Id !== relation) return true;
      if (attributes.TargetMode === 'External') fail('sheet-damaged');
      path = partPath(attributes.Target ?? '');
      return false;
    },
  });
  return path ?? fail('sheet-damaged');
}

/** The cells of one worksheet, as far as the NBM layout goes. A shared string is still `{shared}`. */
function sheetCells(xml) {
  const cells = new Map();
  let row = -1;
  let column = -1;
  let cell = null; // { type, value, text }
  let into = null; // which of the two the text goes to
  let phonetic = 0;

  readXml(xml, {
    open(name, attributes) {
      const tag = localName(name);
      if (tag === 'row') {
        row = attributes.r === undefined ? row + 1 : integer(attributes.r) - 1;
        column = -1;
        // Rows come in order, so nothing further down is wanted.
        return row < SHEET_ROWS;
      }
      if (tag === 'c') {
        if (attributes.r === undefined) column += 1;
        else [row, column] = place(attributes.r);
        cell = { type: attributes.t ?? 'n', value: null, text: null };
      } else if (tag === 'rPh') {
        phonetic += 1;
      } else if (cell && tag === 'v') {
        cell.value = '';
        into = 'value';
      } else if (cell && tag === 't' && phonetic === 0) {
        cell.text ??= '';
        into = 'text';
      }
      return true;
    },
    text(text) {
      if (cell && into) cell[into] += text;
    },
    close(name) {
      const tag = localName(name);
      if (tag === 'v' || tag === 't') into = null;
      else if (tag === 'rPh') phonetic -= 1;
      else if (tag === 'c' && cell) {
        const value = cellValue(cell);
        if (value !== null && row < SHEET_ROWS && column < SHEET_COLUMNS) cells.set(address(row, column), value);
        cell = null;
      }
    },
  });
  return cells;
}

function cellValue({ type, value, text }) {
  if (type === 'inlineStr') return text;
  if (value === null || (value === '' && type !== 'str')) return null;
  if (type === 's') return { shared: integer(value) };
  if (type === 'str') return value;
  if (type !== 'n') return '#'; // a truth value, an error or a date: not a number
  return /^-?(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?$/.test(value) ? Number(value) : '#';
}

/** The shared strings at the places `wanted`, read no further than the last of them. */
function sharedStrings(xml, wanted) {
  const found = new Map();
  let index = -1;
  let text = null;
  let into = false;
  let phonetic = 0;
  readXml(xml, {
    open(name) {
      const tag = localName(name);
      if (tag === 'si') {
        index += 1;
        text = '';
      } else if (tag === 'rPh') {
        phonetic += 1;
      } else if (tag === 't' && phonetic === 0) {
        into = true;
      }
    },
    text(part) {
      if (into && text !== null) text += part;
    },
    close(name) {
      const tag = localName(name);
      if (tag === 't') into = false;
      else if (tag === 'rPh') phonetic -= 1;
      else if (tag === 'si') {
        if (wanted.has(index)) found.set(index, text);
        return found.size < wanted.size;
      }
      return true;
    },
  });
  if (found.size < wanted.size) fail('sheet-damaged');
  return found;
}

/**
 * @param {ReturnType<import('./zip.js').openZip>} zip
 * @returns {Promise<Map<string, number|string>>} the cells of sheet `NBM`, by address
 * @throws {FileError} with a `sheet-*` code
 */
export async function readXlsx(zip) {
  const cells = sheetCells(await zip.text(await findSheet(zip)));
  const wanted = new Set([...cells.values()].filter((v) => typeof v === 'object').map((v) => v.shared));
  if (wanted.size > 0) {
    const texts = sharedStrings(await zip.text('xl/sharedStrings.xml'), wanted);
    for (const [cell, value] of cells) {
      if (typeof value === 'object') cells.set(cell, texts.get(value.shared));
    }
  }
  return cells;
}
