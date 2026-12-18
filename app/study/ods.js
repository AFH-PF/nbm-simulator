// Reading sheet `NBM` of a .ods file (OpenDocument). All the sheets are in one
// part, `content.xml`; reading stops when the rows of the NBM layout are past.
// Of a formula only the stored result is read.
//
// The names are those of OpenDocument with their usual prefixes, `table:`,
// `office:` and `text:`, which is how LibreOffice and Excel write them.

import { FileError } from './file-error.js';
import { SHEET_COLUMNS, SHEET_ROWS, address } from './nbm-sheet.js';
import { readXml } from './xml.js';

const NUMERIC = ['float', 'percentage', 'currency'];
const CELLS = ['table:table-cell', 'table:covered-table-cell'];
const MAX_SPACES = 100;

const fail = (code) => {
  throw new FileError(code);
};

/** How many times a row or a cell stands there. */
function repeats(text) {
  if (text === undefined) return 1;
  return /^[1-9]\d{0,8}$/.test(text) ? Number(text) : fail('sheet-bad-length');
}

function cellValue({ type, number, stringValue, text }) {
  if (NUMERIC.includes(type)) {
    return /^-?(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?$/.test(number ?? '') ? Number(number) : '#';
  }
  if (type === 'string' || type === undefined) return stringValue ?? text;
  return '#'; // a truth value, a date or a time: not a number
}

/**
 * @param {ReturnType<import('./zip.js').openZip>} zip
 * @returns {Promise<Map<string, number|string>>} the cells of sheet `NBM`, by address
 * @throws {FileError} with a `sheet-*` code
 */
export async function readOds(zip) {
  const cells = new Map();
  let found = false;
  let tables = 0; // how deep in sheets; a sheet can have tables inside its cells
  let inside = false; // in sheet NBM
  let row = 0;
  let column = 0;
  let rowCells = null; // [column, repeats, value]
  let rowRepeats = 1;
  let cell = null;
  let paragraph = false;
  let skipped = 0; // a comment or a drawing: its words are not the cell's

  readXml(await zip.text('content.xml'), {
    open(name, attributes) {
      if (skipped > 0 || (cell && (name === 'office:annotation' || name.startsWith('draw:')))) {
        skipped += 1;
      } else if (name === 'table:table') {
        tables += 1;
        if (tables === 1 && attributes['table:name']?.toUpperCase() === 'NBM') {
          inside = true;
          found = true;
        }
      } else if (inside && tables === 1 && name === 'table:table-row') {
        rowCells = [];
        rowRepeats = repeats(attributes['table:number-rows-repeated']);
        column = 0;
      } else if (rowCells && tables === 1 && CELLS.includes(name)) {
        cell = {
          repeats: repeats(attributes['table:number-columns-repeated']),
          type: attributes['office:value-type'],
          number: attributes['office:value'],
          stringValue: attributes['office:string-value'],
          text: null,
        };
      } else if (cell && name === 'text:p') {
        cell.text = cell.text === null ? '' : `${cell.text}\n`;
        paragraph = true;
      } else if (paragraph && name === 'text:s') {
        cell.text += ' '.repeat(Math.min(repeats(attributes['text:c']), MAX_SPACES));
      } else if (paragraph && (name === 'text:tab' || name === 'text:line-break')) {
        cell.text += name === 'text:tab' ? '\t' : '\n';
      }
    },
    text(text) {
      if (paragraph && skipped === 0) cell.text += text;
    },
    close(name) {
      if (skipped > 0) {
        skipped -= 1;
      } else if (name === 'text:p') {
        paragraph = false;
      } else if (cell && tables === 1 && CELLS.includes(name)) {
        const value = cell.type === undefined && cell.text === null ? null : cellValue(cell);
        if (value !== null && column < SHEET_COLUMNS) rowCells.push([column, cell.repeats, value]);
        column += cell.repeats;
        cell = null;
      } else if (rowCells && tables === 1 && name === 'table:table-row') {
        for (let r = row; r < Math.min(row + rowRepeats, SHEET_ROWS); r += 1) {
          for (const [at, times, value] of rowCells) {
            for (let c = at; c < Math.min(at + times, SHEET_COLUMNS); c += 1) cells.set(address(r, c), value);
          }
        }
        row += rowRepeats;
        rowCells = null;
        return row < SHEET_ROWS;
      } else if (name === 'table:table') {
        tables -= 1;
        if (tables === 0 && inside) return false;
      }
      return true;
    },
  });
  if (!found) fail('sheet-no-nbm');
  return cells;
}
