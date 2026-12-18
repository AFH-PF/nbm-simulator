import { evaluate } from '../../study/evaluate.js';
import { SEMINAR_NOTE } from '../documents.js';
import { h } from '../dom.js';
import { FORMULAS } from '../equations-data.js';
import { equation, equationRow } from '../equations.js';
import { explainer } from '../explainer.js';
import { GROUPS } from '../fields.js';
import { importCheck, importControls } from '../import-paradigm.js';
import {
  cellRef, fieldName, header, label, num, pdfLink, tx, txMoney, txWith, unit, unitLabel, warnings,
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

// One group of the field list, which opens and closes. A button cannot be inside a
// <summary>, so the ⓘ lies over its row, after an unseen copy of its words.
function fieldGroup(ctx, info, group, values) {
  const { addresses } = ctx.display;
  const { paradigm } = ctx;
  const place = `group.${group.key}`;
  const heading = () => [tx(ctx, place), ' ', h('span', { class: 'count' }, group.cells.length)];
  const button = info.button(place);
  return h('div', { class: 'group' },
    // A group whose ⓘ is open is drawn open: coming back to the screen makes it anew.
    h('details', { id: `group-${group.key}`, open: group.open || info.opened(place) },
      h('summary', {}, heading()),
      info.text(place),
      h('div', { class: 'scroll', tabindex: 0, role: 'region', 'aria-label': ctx.i18n.t(place) },
        h('table', { class: 'fields' },
          h('caption', { class: 'vh' }, tx(ctx, place)),
          h('thead', {}, h('tr', {},
            addresses && h('th', { scope: 'col' }, tx(ctx, 'table.cell')),
            h('th', { scope: 'col' }, tx(ctx, 'table.field')),
            h('th', { scope: 'col', class: 'r' }, tx(ctx, 'table.value')),
            h('th', { scope: 'col' }, tx(ctx, 'table.unit')))),
          h('tbody', {}, group.cells.map((cell) => [h('tr', {},
            addresses && h('td', {}, h('code', {}, cell)),
            h('th', { scope: 'row' }, fieldName(ctx, cell)),
            h('td', { class: 'r' }, num(ctx, cell, values[cell])),
            h('td', {}, unit(ctx, cell, paradigm))), equationRow(ctx, cell, addresses ? 4 : 3)]))))),
    button && h('div', { class: 'info-at' }, h('span', { class: 'info-ghost', 'aria-hidden': 'true' }, heading()), button));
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
  const importer = ctx.persistence.can.importParadigm && h('div', { class: 'file' }, importControls(ctx, 'paradigm'));

  const info = explainer(ctx, 'paradigm', { paradigm, run });

  if (!run.ok) {
    return h('div', { class: 'work' }, header(tx(ctx, 'paradigm.header', { id: paradigm.id }), label(ctx, paradigm)),
      info.intro(), manage, importer, h('p', { class: 'field-error', role: 'alert' }, tx(ctx, 'error.inputs')));
  }
  const values = { ...run.inputs, ...run.results };
  const { equations } = ctx.display;
  const row = (cell, op, total) => h('div', { class: total ? 'total' : null },
    h('dt', {}, op !== null && [h('span', { class: 'op' }, op), ' '], fieldName(ctx, cell), cellRef(ctx, cell)),
    h('dd', {}, num(ctx, cell, values[cell])));
  const check = (key, note, rows) => h('li', {},
    h('div', { class: 'beside' }, h('h4', {}, tx(ctx, key)), info.button(key)), info.text(key),
    h('dl', { class: 'sum' }, rows), h('p', { class: 'note' }, note));

  return h('div', { class: 'work' },
    header(tx(ctx, 'paradigm.header', { id: paradigm.id }), label(ctx, paradigm)),
    info.intro(), manage, importer,
    importCheck(ctx, paradigm),
    warnings(ctx, warningsFor(run.inputs, run.results)),
    // The text of an ⓘ takes a row of its own, under the row of its box.
    h('div', { class: 'strip' }, ['C46', 'C44', 'C50', 'C53'].map((cell) => [h('div', { class: 'tile' },
      h('div', { class: 'beside' }, h('span', {}, fieldName(ctx, cell), cellRef(ctx, cell)), info.button(cell)),
      h('b', {}, num(ctx, cell, values[cell]), ' ', unit(ctx, cell, paradigm))), info.text(cell)])),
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
    h('div', { class: 'groups' }, GROUPS.map((group) => fieldGroup(ctx, info, group, values))),
    equations && otherFormulas(ctx, values),
    h('p', { class: 'note' }, tx(ctx, 'fields.note')));
}
