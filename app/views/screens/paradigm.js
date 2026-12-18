import { evaluate } from '../../study/evaluate.js';
import { SEMINAR_NOTE } from '../documents.js';
import { h } from '../dom.js';
import { FORMULAS } from '../equations-data.js';
import { equation, equationRow } from '../equations.js';
import { GROUPS } from '../fields.js';
import {
  cellRef, fieldName, fileError, header, inspector, label, num, pdfLink, tx, txMoney, txWith, unit, unitLabel, warnings,
} from '../parts.js';
import { warningsFor } from '../warnings.js';
import { draftScreen } from './draft.js';

// The formulas that are in none of the groups of fields: the cells of the
// workbook's two identity rows, each of which shows another cell again, and the
// three formulas that return text. With Equations on, every formula is shown.
function otherFormulas(ctx, values) {
  const { addresses } = ctx.display;
  const listed = new Set(GROUPS.flatMap((group) => group.cells));
  const others = FORMULAS.filter((formula) => !listed.has(formula.cell));
  const repeats = others.filter((formula) => formula.tree !== null);
  return h('details', {},
    h('summary', {}, tx(ctx, 'eqn.group'), ' ', h('span', { class: 'count' }, others.length)),
    h('div', { class: 'scroll', tabindex: 0, role: 'region', 'aria-label': ctx.i18n.t('eqn.group') },
      h('table', { class: 'fields' },
        h('caption', { class: 'vh' }, tx(ctx, 'eqn.group')),
        h('thead', {}, h('tr', {},
          addresses && h('th', { scope: 'col' }, tx(ctx, 'table.cell')),
          h('th', { scope: 'col' }, tx(ctx, 'table.field')),
          h('th', { scope: 'col', class: 'r' }, tx(ctx, 'table.value')),
          h('th', { scope: 'col' }, tx(ctx, 'table.unit')))),
        // The formula of such a cell is the address of the cell it shows again.
        h('tbody', {}, repeats.map(({ cell, tree }) => [h('tr', {},
          addresses && h('td', {}, h('code', {}, cell)),
          h('th', { scope: 'row' }, fieldName(ctx, tree)),
          h('td', { class: 'r' }, num(ctx, tree, values[cell])),
          h('td', {}, unit(ctx, tree, ctx.paradigm))), equationRow(ctx, cell, addresses ? 4 : 3)])))),
    others.filter((formula) => formula.tree === null).map(({ cell }) => h('div', { class: 'eqn-text' },
      h('p', { class: 'eqn-of' }, h('code', {}, cell)), equation(ctx, cell))));
}

// What C53 is, with the pages of the seminar note: the price equation, and the
// price index that the price level is measured with.
function priceLevelNote(ctx) {
  const at = (page) => pdfLink(ctx, SEMINAR_NOTE, page, tx(ctx, 'cite.page', { page }));
  return h('p', { class: 'note' },
    txWith(ctx, 'paradigm.priceLevelNote', { equationPage: at('101'), indexPage: at('96') }));
}

export function paradigmScreen(ctx) {
  const { paradigm } = ctx;
  if (paradigm.draft) return draftScreen(ctx);
  const run = evaluate(ctx.store.inputsOf(paradigm.id));
  // Always rendered, empty for a Paradigm that cannot be deleted.
  const removable = ctx.store.removalOf(paradigm.id) !== null;
  const manage = h('div', { id: 'paradigm-manage' },
    (run.ok || removable) && h('div', { class: 'actions manage' },
      run.ok && h('button', { type: 'button', id: 'paradigm-export', 'data-action': 'paradigm-export',
        'aria-describedby': 'export-hint' }, tx(ctx, 'paradigm.export')),
      removable && h('button', { type: 'button', id: 'paradigm-delete', 'data-action': 'paradigm-delete' },
        tx(ctx, 'paradigm.delete'))),
    run.ok && h('p', { class: 'note', id: 'export-hint' }, tx(ctx, 'paradigm.exportHint')),
    ctx.ui.notice && h('p', { class: 'field-error' }, tx(ctx, ctx.ui.notice.key, ctx.ui.notice.params)));
  const importer = ctx.persistence.can.importParadigm && h('div', { class: 'file' },
    h('button', { type: 'button', 'data-action': 'import', 'aria-describedby': 'import-hint' }, tx(ctx, 'paradigm.import')),
    h('input', { type: 'file', id: 'import-file', hidden: true, accept: '.csv,text/csv', 'data-action': 'import-paradigm' }),
    h('p', { class: 'note', id: 'import-hint' }, tx(ctx, 'paradigm.importHint')),
    fileError(ctx, 'paradigm'));

  if (!run.ok) {
    return [h('div', { class: 'work' }, header(tx(ctx, 'paradigm.header', { id: paradigm.id }), label(ctx, paradigm)),
      manage, importer, h('p', { class: 'field-error', role: 'alert' }, tx(ctx, 'error.inputs'))), inspector(ctx, 'paradigm', { paradigm, run })];
  }
  const values = { ...run.inputs, ...run.results };
  const { addresses, equations } = ctx.display;
  const row = (cell, op, total) => h('div', { class: total ? 'total' : null },
    h('dt', {}, op !== null && [h('span', { class: 'op' }, op), ' '], fieldName(ctx, cell), cellRef(ctx, cell)),
    h('dd', {}, num(ctx, cell, values[cell])));
  const check = (key, note, rows) => h('li', {},
    h('h4', {}, tx(ctx, key)), h('dl', { class: 'sum' }, rows), h('p', { class: 'note' }, note));

  return [h('div', { class: 'work' },
    header(tx(ctx, 'paradigm.header', { id: paradigm.id }), label(ctx, paradigm)),
    manage, importer,
    warnings(ctx, warningsFor(run.inputs, run.results)),
    h('div', { class: 'strip' }, ['C46', 'C44', 'C50', 'C53'].map((cell) => h('div', {},
      h('span', {}, fieldName(ctx, cell), cellRef(ctx, cell)),
      h('b', {}, num(ctx, cell, values[cell]), ' ', unit(ctx, cell, paradigm))))),
    equations && priceLevelNote(ctx),
    h('h3', {}, tx(ctx, 'checks.title')),
    h('ul', { class: 'checks' },
      check('checks.expenditure', unitLabel(ctx, 'C50', paradigm), [
        row('C58', '', false), row('A21', '+', false), row('A23', '+', false), row('C54', '−', false), row('C50', '=', true),
      ]),
      check('checks.capacity', unitLabel(ctx, 'C51', paradigm), [
        row('C51', '', false), row('C48', '+', false), row('C47', '=', true),
      ]),
      check('checks.fullEmployment', txMoney(ctx, 'checks.fullEmploymentNote', paradigm), [row('C57', null, true)])),
    h('h3', {}, tx(ctx, 'fields.title')),
    GROUPS.map((group) => h('details', { open: group.open },
      h('summary', {}, tx(ctx, `group.${group.key}`), ' ', h('span', { class: 'count' }, group.cells.length)),
      h('div', { class: 'scroll', tabindex: 0, role: 'region', 'aria-label': ctx.i18n.t(`group.${group.key}`) },
        h('table', { class: 'fields' },
          h('caption', { class: 'vh' }, tx(ctx, `group.${group.key}`)),
          h('thead', {}, h('tr', {},
            addresses && h('th', { scope: 'col' }, tx(ctx, 'table.cell')),
            h('th', { scope: 'col' }, tx(ctx, 'table.field')),
            h('th', { scope: 'col', class: 'r' }, tx(ctx, 'table.value')),
            h('th', { scope: 'col' }, tx(ctx, 'table.unit')))),
          h('tbody', {}, group.cells.map((cell) => [h('tr', {},
            addresses && h('td', {}, h('code', {}, cell)),
            h('th', { scope: 'row' }, fieldName(ctx, cell)),
            h('td', { class: 'r' }, num(ctx, cell, values[cell])),
            h('td', {}, unit(ctx, cell, paradigm))), equationRow(ctx, cell, addresses ? 4 : 3)])))))),
    equations && otherFormulas(ctx, values),
    h('p', { class: 'note' }, tx(ctx, 'fields.note'))), inspector(ctx, 'paradigm', { paradigm, run })];
}
