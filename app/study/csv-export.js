// A Paradigm as a CSV file in NBM layout: row N of the file is row N of sheet
// `NBM`, so that "Import a Paradigm from CSV" reads it back (csv.js). The
// inputs and the computed results are in their cells, with the labels and units
// that the workbooks write beside them, the year in A5, the price base year in
// C5 and the currency in D5.
//
// Everything that is written is a number, a currency code or a text of the
// workbooks. Nothing a person typed goes into the file, so a spreadsheet that
// opens it finds no formula in it.

import { INPUT_CELLS, RESULT_CELLS } from '../engine/nbm.js';
import { plainNumber } from './number.js';

const COLUMNS = 'ABCDE';
const ROWS = 76; // the units of the last identity row are on row 76

const field = (text) => (/[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text);

/**
 * @param {object} paradigm `inputs`, `results`, `baseYear`, `currency` and `year`, if it has one
 * @param {object} workbook `labels` by cell, each `{label, at, unit?}`, and `units` by cell
 * @returns {string} the file, with a byte order mark so that a spreadsheet reads Ø and ¢
 */
export function paradigmCsv({ inputs, results, year, baseYear, currency }, { labels, units }) {
  const rows = Array.from({ length: ROWS }, () => Array(COLUMNS.length).fill(''));
  const set = (cell, text) => {
    rows[Number(cell.slice(1)) - 1][COLUMNS.indexOf(cell[0])] = text;
  };
  for (const cell of [...INPUT_CELLS, ...RESULT_CELLS]) {
    const value = Object.hasOwn(inputs, cell) ? inputs[cell] : results[cell];
    // A result that is not defined for these inputs is left empty.
    if (value !== null) set(cell, plainNumber(value));
    const { label, at, unit } = labels[cell];
    set(at, label);
    // Rows 71 and 75 have their units under each cell, and the rows 35 to 67 beside it.
    if (unit !== undefined) set(`${cell[0]}${Number(cell.slice(1)) + 1}`, unit);
    else if (units[cell] !== undefined) set(`D${cell.slice(1)}`, units[cell]);
  }
  if (year !== undefined) set('A5', String(year));
  set('B5', `<-- PERIODE (Basisår ${baseYear})`);
  set('C5', String(baseYear));
  set('D5', currency);
  return `\uFEFF${rows.map((row) => row.map(field).join(',')).join('\r\n')}\r\n`;
}

/** A file name from a Paradigm's name, without what a file name cannot have. */
export function csvFileName(name, fallback) {
  const plain = name.replace(/[\\/:*?"<>|]|\p{C}/gu, ' ').replace(/\s+/g, ' ').trim()
    .replace(/^[. ]+/, '').slice(0, 100).trim();
  return `${plain || fallback}.csv`;
}
