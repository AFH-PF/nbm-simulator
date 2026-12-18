// The full sheet of the printed report: every input and every result of one
// Paradigm or Scenario, in the order of the workbook. It is for the method
// INDECO describes: print the sheet, change the inputs that have an arrow,
// print again, compare.

import { INPUT_CELLS, RESULT_CELLS } from '../../engine/nbm.js';
import { h } from '../dom.js';
import { FORMULAS, LABELS } from '../equations-data.js';
import { editableText, formatCell } from '../format.js';
import { badMark, columnUnit, difference, fieldName, label, nameOf, num, tx, txWith } from '../parts.js';
import { unitMismatch } from './compare.js';

const rowOf = (cell) => Number(cell.slice(1));

/** The 19 inputs and the 45 results, row by row as they stand in sheet NBM. */
export const SHEET_CELLS = Object.freeze([...INPUT_CELLS, ...RESULT_CELLS]
  .sort((a, b) => rowOf(a) - rowOf(b) || (a < b ? -1 : 1)));

// A cell of the workbook's two identity rows shows another cell again. Its
// formula is that cell's address, and it has that cell's name, unit and format.
const REPEATS = Object.fromEntries(FORMULAS
  .filter((formula) => /(71|75)$/.test(formula.cell))
  .map((formula) => [formula.cell, formula.tree]));

const quote = (text) => h('span', { lang: 'nb', 'data-quote': 'workbook' }, text);

/**
 * What an input was and what it is now, as two texts that differ. The chosen
 * digits if they tell the two apart. Otherwise more digits, because
 * "139 → 139" would hide the change that the line is there to show.
 */
function beforeAndAfter(ctx, cell, before, after) {
  const { locale } = ctx.i18n;
  const shown = (value) => formatCell(cell, value, ctx.display.digits, locale);
  if (shown(before) !== shown(after)) return [num(ctx, cell, before), num(ctx, cell, after)];
  let write = (value) => formatCell(cell, value, 'exact', locale);
  if (write(before) === write(after)) write = (value) => editableText(cell, value, locale);
  return [before, after].map((value) => h('span', { class: 'n' }, write(value)));
}

function valueOf(column, inputs, cell) {
  return Object.hasOwn(inputs, cell) ? inputs[cell] : column.results[cell] ?? null;
}

function row(ctx, cell, { column, inputs, own, ownInputs, paradigms }) {
  const as = REPEATS[cell] ?? cell;
  const value = valueOf(column, inputs, cell);
  const changed = column.scenario && Object.hasOwn(inputs, cell) && value !== column.paradigm.inputs[cell];
  let shown = num(ctx, as, value);
  if (changed) {
    const [before, after] = beforeAndAfter(ctx, cell, column.paradigm.inputs[cell], value);
    shown = [before, ' ', h('span', { 'aria-hidden': 'true' }, '→'),
      h('span', { class: 'vh' }, ctx.i18n.t('sheet.changedTo')), ' ', after];
  }
  const mismatch = own && unitMismatch(as, own, column);
  return h('tr', { 'data-cell': cell, class: changed ? 'changed' : null },
    h('td', {}, h('code', {}, cell)),
    h('th', { scope: 'row' },
      quote(LABELS[cell].label),
      LABELS[cell].unit && [' · ', quote(LABELS[cell].unit)],
      h('small', { class: 'full-field' }, fieldName(ctx, as))),
    h('td', {}, columnUnit(ctx, as, column.paradigm, paradigms)),
    h('td', { class: 'full-value' }, shown),
    own && h('td', { class: 'full-diff' }, mismatch
      ? ['—', h('small', { class: 'dash-reason' }, tx(ctx, `compare.dash.${mismatch}`))]
      : num(ctx, as, difference(valueOf(own, ownInputs, cell), value), { signed: true })));
}

function one(ctx, column, columns, notes) {
  // A Scenario is set against its own Paradigm, when that is in the report too.
  const own = column.scenario && columns.find((other) => !other.scenario && other.id === column.paradigm.id);
  const data = {
    column, own,
    inputs: ctx.store.inputsOf(column.id),
    ownInputs: own && ctx.store.inputsOf(own.id),
    paradigms: columns.map((other) => other.paradigm),
  };
  const title = () => txWith(ctx, 'sheet.of', { name: label(ctx, column.item) });
  const heads = [tx(ctx, 'table.cell'), tx(ctx, 'sheet.label'), tx(ctx, 'table.unit'), tx(ctx, 'table.value'),
    own && tx(ctx, 'compare.difference', { name: nameOf(ctx, own.item) })].filter(Boolean);
  return h('section', { class: 'full' },
    // For moving between the sheets by heading. To the eye, the name is in the
    // head of the table, which is printed again at the top of every page.
    h('h4', { class: 'vh' }, title()),
    notes(ctx, column),
    h('div', { class: 'scroll full-scroll', tabindex: 0, role: 'region',
      'aria-label': ctx.i18n.t('sheet.of', { name: nameOf(ctx, column.item) }) },
    h('table', { class: own ? 'full-sheet with-diff' : 'full-sheet' },
      h('colgroup', {}, ['cell', 'label', 'unit', 'value', own && 'diff']
        .filter(Boolean).map((name) => h('col', { class: `col-${name}` }))),
      h('thead', {},
        h('tr', {}, h('th', { class: 'full-name', colspan: heads.length, scope: 'colgroup' },
          title(),
          column.scenario && h('small', {}, tx(ctx, 'compare.scenario', { paradigm: column.paradigm.id })),
          column.bad && badMark(ctx))),
        h('tr', {}, heads.map((head) => h('th', { scope: 'col' }, head)))),
      h('tbody', {}, SHEET_CELLS.map((cell) => row(ctx, cell, data))))));
}

/**
 * One full sheet for each Paradigm and Scenario in the report.
 * @param columns the included columns, as from `comparisonColumns`
 * @param notes gives the warnings of a column, as they are printed
 */
export function fullSheets(ctx, columns, notes) {
  return columns.map((column) => one(ctx, column, columns, notes));
}
