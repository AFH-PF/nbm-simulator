// Reading a Paradigm from a CSV file in NBM layout: sheet `NBM` of the
// workbooks saved as CSV, so that row N of the file is row N of the sheet, with
// the value of input A<N> in the first column and its label in the second.
// What the cells mean is in nbm-sheet.js, as for a spreadsheet.

import { INPUT_CELLS } from '../engine/nbm.js';
import { FileError } from './file-error.js';
import { hasLabel, paradigmFromSheet } from './nbm-sheet.js';

export { LABELS } from './nbm-sheet.js';

function parseRows(text, delimiter) {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (quoted) {
      if (ch !== '"') field += ch;
      else if (text[i + 1] === '"') { field += '"'; i += 1; }
      else quoted = false;
    } else if (ch === '"' && field === '') {
      quoted = true;
    } else if (ch === delimiter || ch === '\n' || ch === '\r') {
      row.push(field);
      field = '';
      if (ch !== delimiter) {
        if (ch === '\r' && text[i + 1] === '\n') i += 1;
        rows.push(row);
        row = [];
      }
    } else {
      field += ch;
    }
  }
  if (quoted) throw new FileError('csv-malformed');
  if (field !== '' || row.length > 0) rows.push([...row, field]);
  return rows;
}

const rowOf = (cell) => Number(cell.slice(1));
const columnOf = (cell) => 'ABCDE'.indexOf(cell[0]);

// What a spreadsheet writes when it saves numbers as they are displayed:
// (1,234) for a negative, or thousands grouped with commas, points or spaces.
function looksFormatted(text) {
  return /^\(.*\)$/.test(text) || /[.,].*[.,]/.test(text) || /\d\s+\d/.test(text) || text.includes('%');
}

/**
 * @param {string} text the contents of the file
 * @returns {ReturnType<typeof paradigmFromSheet>}
 * @throws {FileError} with a `csv-*` code
 */
export function readParadigmCsv(text) {
  const plain = text.replace(/^\uFEFF/, '');
  // The delimiter is the one under which most labels appear in the second column.
  const readings = [',', ';'].map((delimiter) => {
    const parsed = parseRows(plain, delimiter);
    const labels = parsed.filter((row) => INPUT_CELLS.some((cell) => hasLabel(row[1], cell))).length;
    return { delimiter, rows: parsed, labels };
  });
  const { delimiter, rows } = readings[1].labels > readings[0].labels ? readings[1] : readings[0];
  const at = (cell) => (rows[rowOf(cell) - 1]?.[columnOf(cell)] ?? '').trim();

  // A decimal comma is accepted only in a semicolon file, and only if its
  // inputs do not use a decimal point. "235,450" must not be guessed at.
  let decimalComma = false;

  function inputs(cells) {
    const texts = Object.fromEntries(cells.map((cell) => [cell, at(cell)]));
    const all = Object.values(texts);
    // Before anything else: such a file has rounded values in it, including ones
    // that would otherwise read as perfectly good numbers (0.0874576 as 0.09).
    if (all.some(looksFormatted)) throw new FileError('csv-as-shown');
    // Also where no input has a comma: the stored results may still have one.
    decimalComma = delimiter === ';' && !all.some((t) => t.includes('.'));
    return Object.fromEntries(cells.map((cell) => {
      let value = texts[cell].replace('−', '-');
      if (value === '') throw new FileError('csv-missing-value', { cell });
      if (decimalComma) value = value.replace(',', '.');
      else if (/^[+-]?\d*,\d+$/.test(value)) throw new FileError('csv-decimal-comma', { cell });
      if (!/^[+-]?(\d+(\.\d*)?|\.\d+)$/.test(value)) throw new FileError('csv-not-a-number', { cell });
      const number = Number(value);
      if (!Number.isFinite(number)) throw new FileError('csv-not-a-number', { cell });
      return [cell, number + 0]; // -0 is 0, as it will be after saving
    }));
  }

  // A stored result, which a spreadsheet may write with an exponent.
  function stored(cell) {
    let value = at(cell).replace('−', '-');
    if (value === '') return null;
    if (decimalComma) value = value.replace(',', '.');
    return /^[+-]?(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?$/.test(value) ? Number(value) : Number.NaN;
  }

  return paradigmFromSheet({ text: at, columnB: rows.map((row) => row[1]), inputs, stored }, 'csv');
}
