// Sheet `NBM` of the workbooks as a Paradigm: what the CSV import and the
// spreadsheet import have in common, so that they cannot drift apart. The labels
// show that the rows are where they should be, then the 19 inputs are read, then
// row 5, and last the results that the file has stored are compared with what
// the engine computes from its inputs.

import { INPUT_CELLS, RESULT_CELLS } from '../engine/nbm.js';
import { isCurrency } from './currency.js';
import { evaluate } from './evaluate.js';
import { FileError } from './file-error.js';

/** The part of the sheet that the NBM layout fills: rows 1 to 76, columns A to E. */
export const SHEET_ROWS = 76;
export const SHEET_COLUMNS = 5;
/** A cell's address, from its row and column counted from 0. */
export const address = (row, column) => `${'ABCDE'[column]}${row + 1}`;

/** The most by which a stored result may differ from the computed one, relative to the larger of the two. */
export const TOLERANCE = 1e-9;

/**
 * How the label of each input begins in column B (docs/model-spec.md, Inputs),
 * after its `<--` and `(1)` or `(c)` prefix. Used to check that the rows are
 * where they should be. ASCII only, so a file's character set does not matter.
 */
export const LABELS = Object.freeze({
  A6: 'POPULASJONEN',
  A7: 'ARBEIDSSTYRKEN',
  A8: 'ARBEIDSPRODUKTIVITET',
  A9: 'ARBEIDSGODTGJ',
  A10: 'NETTO EKSTERNE',
  A11: 'OFF.DISP.INNTEKT',
  A12: 'OFFENTLIG KONSUM',
  A14: 'FAST PRIVAT KONSUM',
  A17: 'OFFENTLIG BRUTTO REALINVESTERING',
  A18: 'PRIVAT BRUTTO REALINVESTERING',
  A19: 'LAGERENDRING',
  A20: 'KAPITALSLIT',
  A22: 'REALKAPITAL',
  A23: 'EKSPORT',
  A25: 'FAST IMPORT',
  A27: 'RENTE/AVKASTNINGSRATE',
  A28: 'PROFITTMARGIN',
  A29: 'MARGINAL KONSUMTILB',
  A30: 'MARGINAL IMPORTTILB',
});

const rowOf = (cell) => Number(cell.slice(1));

/** Whether `text`, from column B, is the label of the input `cell`. */
export function hasLabel(text, cell) {
  return (text ?? '').replace(/^\s*(<--)?\s*(\(\w\))?\s*/, '').toUpperCase().startsWith(LABELS[cell]);
}

function readYear(text) {
  const trimmed = text.trim();
  return /^[1-9]\d{3}$/.test(trimmed) ? Number(trimmed) : null;
}

// The workbooks do not say which currency they are in. A file says it in D5,
// which they leave empty. A file that says nothing the app knows is not
// refused: the person is asked instead.
function readCurrency(text) {
  const code = text.trim().toUpperCase();
  if (code === '') return { currency: null };
  return isCurrency(code) ? { currency: code } : { currency: null, unknownCurrency: true };
}

/**
 * The stored results against the computed ones.
 * @param {Object<string, number|null>} computed the 45 results of the engine
 * @param {(cell: string) => number|null} stored what the file has there: a
 *   number, `null` for nothing, `NaN` for something that is not a number
 * @returns {{status: 'agree'|'differ'|'none', differences: {cell: string,
 *   file: number|null, computed: number|null}[]}} `none` where the file has no
 *   results at all. In `differences`, `file` is `NaN` for what is not a number.
 */
export function compareResults(computed, stored) {
  const results = RESULT_CELLS.map((cell) => ({ cell, file: stored(cell), computed: computed[cell] }));
  if (results.every((result) => result.file === null)) return { status: 'none', differences: [] };
  const differences = results.filter(({ file, computed: own }) => {
    // A result that is not defined is stored as an error, or as nothing.
    if (own === null) return !(file === null || Number.isNaN(file));
    // An infinite number would pass the comparison below, being no further off than it is large.
    return !(Number.isFinite(file) && Math.abs(file - own) <= TOLERANCE * Math.max(Math.abs(file), Math.abs(own)));
  });
  return { status: differences.length > 0 ? 'differ' : 'agree', differences };
}

/**
 * @param {object} sheet `text(address)` for the texts of column B and row 5,
 *   `columnB` with all the texts of column B, wherever they are, `inputs(cells)` for the numbers of the inputs, which it refuses in its own
 *   way if they are not there, and `stored(address)` as for `compareResults`
 * @param {'csv'|'sheet'} kind the beginning of the codes of the errors
 * @returns {{inputs: Object<string, number>, baseYear: number, year?: number,
 *   currency: string|null, unknownCurrency?: true, check: ReturnType<typeof compareResults>}}
 *   `currency` is null if the file does not say which one, and `unknownCurrency`
 *   is there if D5 has something in it that is not a code the app knows
 * @throws {FileError}
 */
export function paradigmFromSheet({ text, columnB, inputs: readInputs, stored }, kind) {
  // A file with none of the labels is some other file. One with some of them in
  // the wrong rows has had rows added, removed or moved.
  if (!columnB.some((t) => INPUT_CELLS.some((cell) => hasLabel(t, cell)))) throw new FileError(`${kind}-not-nbm`);
  const labelled = (cell) => hasLabel(text(`B${rowOf(cell)}`), cell);
  for (const cell of INPUT_CELLS) {
    if (!labelled(cell)) throw new FileError(`${kind}-wrong-row`, { row: rowOf(cell), cell });
  }

  const run = evaluate(readInputs(INPUT_CELLS));
  if (!run.ok) {
    throw new FileError(run.code === 'near-zero-multiplier-divisor' ? `${kind}-near-zero` : `${kind}-not-a-number`,
      { cell: run.cell ?? '' });
  }

  // Row 5: the year in A5, and the price base year in C5 or, where C5 is empty
  // as in NBM1, in the label. C5 wins: NBM2025's label still says 1985.
  const inLabel = /Basis.{1,2}r\s+([1-9]\d{3})/i.exec(text('B5'));
  const baseYear = readYear(text('C5')) ?? (inLabel ? Number(inLabel[1]) : null);
  if (baseYear === null) throw new FileError(`${kind}-base-year`);
  const year = readYear(text('A5'));
  return {
    inputs: run.inputs,
    baseYear,
    ...(year !== null && { year }),
    ...readCurrency(text('D5')),
    check: compareResults(run.results, stored),
  };
}
