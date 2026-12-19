// "Import a Paradigm": the button with its file picker, which two screens have,
// and what is said about a file that was imported: whether the results stored in
// it are those of the NBM formulas.

import { INPUT_CELLS } from '../engine/nbm.js';
import { h } from './dom.js';
import { FORMULAS } from './equations-data.js';
import { formatStored } from './format.js';
import { fieldName, fileError, tx, warnIcon } from './parts.js';

const ACCEPT = [
  '.csv', '.xls', '.xlsx', '.ods',
  'text/csv', 'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.oasis.opendocument.spreadsheet',
].join(',');

/** @param {string} where the screen, as `ui.fileError.where` names it */
export function importControls(ctx, where) {
  return [
    h('button', { type: 'button', id: 'import-button', 'data-action': 'import', 'aria-describedby': 'import-hint' }, tx(ctx, 'paradigm.import')),
    h('input', { type: 'file', id: 'import-file', hidden: true, accept: ACCEPT, 'data-action': 'import-paradigm' }),
    h('p', { class: 'note', id: 'import-hint' }, tx(ctx, 'paradigm.importHint')),
    fileError(ctx, where),
  ];
}

// A result cell of the summary rows shows another cell again, and has its name.
const nameCell = (cell) => (/^[A-E]7\d$/.test(cell) ? FORMULAS.find((f) => f.cell === cell).tree : cell);

/** What the file has, or what the formulas give, in one cell of the table of differences. */
function value(ctx, number, missing) {
  if (number === null) return tx(ctx, missing);
  if (!Number.isFinite(number)) return tx(ctx, 'import.notNumber');
  return h('span', { class: 'n' }, formatStored(number, ctx.i18n.locale));
}

function differences(ctx, list) {
  return h('div', { class: 'warn' }, warnIcon(), h('div', {},
    h('strong', {}, tx(ctx, 'import.differ')),
    h('p', {}, tx(ctx, 'import.differ.text', { count: String(list.length) })),
    h('div', { class: 'scroll', tabindex: 0, role: 'region', 'aria-label': ctx.i18n.t('import.differ.caption') },
      h('table', { class: 'differences' },
        h('caption', {}, tx(ctx, 'import.differ.caption')),
        h('thead', {}, h('tr', {},
          h('th', { scope: 'col' }, tx(ctx, 'table.cell')),
          h('th', { scope: 'col' }, tx(ctx, 'table.field')),
          h('th', { scope: 'col', class: 'r' }, tx(ctx, 'import.inFile')),
          h('th', { scope: 'col', class: 'r' }, tx(ctx, 'import.byFormulas')))),
        h('tbody', {}, list.map(({ cell, file, computed }) => h('tr', {},
          h('th', { scope: 'row' }, h('code', {}, cell)),
          h('td', {}, fieldName(ctx, nameCell(cell))),
          h('td', { class: 'r' }, value(ctx, file, 'import.nothing')),
          h('td', { class: 'r' }, value(ctx, computed, 'value.undefined'))))))),
  ));
}

/** The message's key, for the screen reader as well as for the page. */
export const checkKey = (status) => ({ agree: 'import.agree', differ: 'import.differ', none: 'import.none' }[status]);

/**
 * What was found when `paradigm` was imported in this visit, if it was. An id
 * can be given again to a Paradigm made later, so the inputs must still be the
 * ones that were checked.
 */
export function importCheck(ctx, paradigm) {
  const check = ctx.ui.checks.get(paradigm.id);
  if (!check || !INPUT_CELLS.every((cell) => check.inputs[cell] === paradigm.inputs[cell])) return false;
  if (check.status === 'differ') return differences(ctx, check.differences);
  return h('p', { class: `import-check ${check.status}` }, tx(ctx, checkKey(check.status)));
}
