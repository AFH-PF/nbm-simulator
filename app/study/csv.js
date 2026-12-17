// Reading a Paradigm from a CSV file in NBM layout: sheet `NBM` of the
// workbooks saved as CSV, so that row N of the file is row N of the sheet, with
// the value of input A<N> in the first column and its label in the second.

import { INPUT_CELLS } from '../engine/nbm.js';
import { isCurrency } from './currency.js';
import { evaluate } from './evaluate.js';
import { FileError } from './file-error.js';

/**
 * How the label of each input begins in column B (docs/model-spec.md, Inputs),
 * after its `<--` and `(1)` or `(c)` prefix. Used to check that the rows are
 * where they should be. ASCII only, so the file's character set does not matter.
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

function hasLabel(row, cell) {
  const label = (row?.[1] ?? '').replace(/^\s*(<--)?\s*(\(\w\))?\s*/, '').toUpperCase();
  return label.startsWith(LABELS[cell]);
}

const rowOf = (cell) => Number(cell.slice(1));

// What a spreadsheet writes when it saves numbers as they are displayed:
// (1,234) for a negative, or thousands grouped with commas, points or spaces.
function looksFormatted(text) {
  return /^\(.*\)$/.test(text) || /[.,].*[.,]/.test(text) || /\d\s+\d/.test(text) || text.includes('%');
}

function readYear(text) {
  const trimmed = (text ?? '').trim();
  return /^[1-9]\d{3}$/.test(trimmed) ? Number(trimmed) : null;
}

// The workbooks do not say which currency they are in. A file says it in D5,
// which they leave empty. A file that says nothing the app knows is not
// refused: the person is asked instead.
function readCurrency(text) {
  const code = (text ?? '').trim().toUpperCase();
  if (code === '') return { currency: null };
  return isCurrency(code) ? { currency: code } : { currency: null, unknownCurrency: true };
}

/**
 * @param {string} text the contents of the file
 * @returns {{inputs: Object<string, number>, baseYear: number, year?: number,
 *   currency: string|null, unknownCurrency?: true}} `currency` is null if the
 *   file does not say which one, and `unknownCurrency` is there if D5 has
 *   something in it that is not a currency code the app knows
 * @throws {FileError} with a `csv-*` code
 */
export function readParadigmCsv(text) {
  const plain = text.replace(/^\uFEFF/, '');
  // The delimiter is the one under which most labels appear in the second column.
  const readings = [',', ';'].map((delimiter) => {
    const parsed = parseRows(plain, delimiter);
    const labels = parsed.filter((row) => INPUT_CELLS.some((cell) => hasLabel(row, cell))).length;
    return { delimiter, rows: parsed, labels };
  });
  const { delimiter, rows, labels } = readings[1].labels > readings[0].labels ? readings[1] : readings[0];
  if (labels === 0) throw new FileError('csv-not-nbm');

  for (const cell of INPUT_CELLS) {
    if (!hasLabel(rows[rowOf(cell) - 1], cell)) {
      throw new FileError('csv-wrong-row', { row: rowOf(cell), cell });
    }
  }

  const texts = Object.fromEntries(INPUT_CELLS.map((cell) => [cell, rows[rowOf(cell) - 1][0].trim()]));
  // Before anything else: such a file has rounded values in it, including ones
  // that would otherwise read as perfectly good numbers (0.0874576 as 0.09).
  if (Object.values(texts).some(looksFormatted)) throw new FileError('csv-as-shown');

  // A decimal comma is accepted only in a semicolon file, and only if the file
  // does not also use a decimal point. "235,450" must not be guessed at.
  const all = Object.values(texts);
  const decimalComma = delimiter === ';' && all.some((t) => t.includes(',')) && !all.some((t) => t.includes('.'));
  const inputs = {};
  for (const cell of INPUT_CELLS) {
    let value = texts[cell].replace('−', '-');
    if (value === '') throw new FileError('csv-missing-value', { cell });
    if (decimalComma) value = value.replace(',', '.');
    else if (/^[+-]?\d*,\d+$/.test(value)) throw new FileError('csv-decimal-comma', { cell });
    if (!/^[+-]?(\d+(\.\d*)?|\.\d+)$/.test(value)) throw new FileError('csv-not-a-number', { cell });
    const number = Number(value);
    if (!Number.isFinite(number)) throw new FileError('csv-not-a-number', { cell });
    inputs[cell] = number + 0; // -0 is 0, as it will be after saving
  }

  const run = evaluate(inputs);
  if (!run.ok) {
    throw new FileError(run.code === 'near-zero-multiplier-divisor' ? 'csv-near-zero' : 'csv-not-a-number',
      { cell: run.cell ?? '' });
  }

  // Row 5: the year in A5, and the price base year in C5 or, where C5 is empty
  // as in NBM1, in the label. C5 wins: NBM2025's label still says 1985.
  const heading = rows[4] ?? [];
  const inLabel = /Basis.{1,2}r\s+([1-9]\d{3})/i.exec(heading[1] ?? '');
  const baseYear = readYear(heading[2]) ?? (inLabel ? Number(inLabel[1]) : null);
  if (baseYear === null) throw new FileError('csv-base-year');
  const year = readYear(heading[0]);
  return { inputs: run.inputs, baseYear, ...(year !== null && { year }), ...readCurrency(heading[3]) };
}
