// Reading a Paradigm from a spreadsheet laid out like the NBM workbooks: a
// .xls, .xlsx or .ods file with a sheet named `NBM`. Which of the three it is
// shows from its contents. Only what is stored in the cells is read: no formula
// is evaluated and no macro is run.

import { isCompoundFile } from './cfb.js';
import { FileError } from './file-error.js';
import { SHEET_ROWS, paradigmFromSheet } from './nbm-sheet.js';
import { readOds } from './ods.js';
import { readXls } from './xls.js';
import { readXlsx } from './xlsx.js';
import { openZip } from './zip.js';

export const SPREADSHEET_EXTENSIONS = Object.freeze(['.xls', '.xlsx', '.ods']);

const fail = (code) => {
  throw new FileError(code);
};

async function cellsOf(bytes) {
  if (isCompoundFile(bytes)) return readXls(bytes);
  if (bytes[0] !== 0x50 || bytes[1] !== 0x4b) return fail('sheet-damaged');
  const zip = openZip(bytes);
  if (zip.has('content.xml')) return readOds(zip);
  return zip.has('xl/workbook.xml') ? readXlsx(zip) : fail('sheet-damaged');
}

/**
 * The cells of sheet `NBM`, by address: numbers as they are stored, and texts.
 * @param {Uint8Array} bytes the whole file
 * @returns {Promise<Map<string, number|string>>}
 * @throws {FileError} with a `sheet-*` code, whatever is wrong with the file
 */
export async function readCells(bytes) {
  try {
    return await cellsOf(bytes);
  } catch (error) {
    if (error instanceof FileError) throw error;
    return fail('sheet-damaged');
  }
}

/**
 * @param {Uint8Array} bytes the whole file
 * @returns {Promise<ReturnType<typeof paradigmFromSheet>>} as `readParadigmCsv`
 * @throws {FileError} with a `sheet-*` code
 */
export async function readParadigmSpreadsheet(bytes) {
  const cells = await readCells(bytes);
  const text = (cell) => String(cells.get(cell) ?? '');
  const inputs = (wanted) => Object.fromEntries(wanted.map((cell) => {
    const value = cells.get(cell);
    if (value === undefined || value === '') throw new FileError('sheet-missing-value', { cell });
    // A number is a number: text that looks like one is not taken for it.
    if (typeof value !== 'number' || !Number.isFinite(value)) throw new FileError('sheet-not-a-number', { cell });
    return [cell, value + 0];
  }));
  const stored = (cell) => {
    const value = cells.get(cell);
    if (value === undefined || value === '') return null;
    return typeof value === 'number' ? value : Number.NaN;
  };
  const columnB = Array.from({ length: SHEET_ROWS }, (_, row) => text(`B${row + 1}`));
  return paradigmFromSheet({ text, columnB, inputs, stored }, 'sheet');
}
