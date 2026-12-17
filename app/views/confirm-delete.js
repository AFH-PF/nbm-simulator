// The question asked before a Paradigm is deleted. A modal <dialog>, outside
// #app so that re-rendering the page does not touch it.

import { h } from './dom.js';
import { label, tx, txWith } from './parts.js';
import { baseId, orderColumns } from './screens/compare.js';

function contents(ctx, plan, changed) {
  const items = [...ctx.state.paradigms, ...ctx.state.scenarios];
  const item = (id) => items.find((candidate) => candidate.id === id);
  const list = (entries) => h('ul', {}, entries.map((entry) => h('li', {}, label(ctx, entry))));
  const columns = orderColumns(ctx.state.comparison.columns, ctx.state.scenarios);
  const staying = columns.filter((id) => !plan.columns.includes(id));
  const key = (name) => tx(ctx, `paradigm.delete.${name}`);
  return [
    changed && h('p', { class: 'field-error' }, key('changed')),
    plan.scenarios.length > 0
      ? [h('p', {}, key('scenarios')), list(plan.scenarios)]
      : h('p', {}, key('noScenarios')),
    plan.columns.length === 0
      ? h('p', {}, key('noColumns'))
      : [h('p', {}, key('columns')),
        list(plan.columns.map(item)),
        h('p', {}, key(staying.length > 0 ? 'columnsKeep' : 'columnsEmpty')),
        // Differences are counted from the base column, so they change with it if it goes.
        staying.length > 0 && baseId(staying, ctx.ui.base) !== baseId(columns, ctx.ui.base)
          && h('p', {}, txWith(ctx, 'paradigm.delete.columnsFirst', { name: label(ctx, item(baseId(staying, ctx.ui.base))) }))],
    h('p', {}, h('strong', {}, key('final'))),
  ];
}

/**
 * @param plan from `store.removalOf`
 * @param {boolean} changed the Study changed since the question was last asked
 * @returns {Promise<boolean>} true only if the person pressed Delete
 */
export function confirmDelete(ctx, plan, changed) {
  const button = (value, key, attrs) => h('button', { type: 'button', value, ...attrs }, tx(ctx, key));
  const cancel = button('cancel', 'paradigm.delete.cancel', { autofocus: true });
  const confirm = button('delete', 'paradigm.delete', { class: 'primary' });
  const dialog = h('dialog', { class: 'confirm', 'aria-labelledby': 'confirm-title', 'aria-describedby': 'confirm-text' },
    h('h2', { id: 'confirm-title' }, tx(ctx, 'paradigm.delete.title', { name: ctx.i18n.t('paradigm.delete.quoted', { name: plan.paradigm.name }) })),
    h('div', { id: 'confirm-text' }, contents(ctx, plan, changed)),
    h('div', { class: 'actions' }, cancel, confirm));
  for (const el of [cancel, confirm]) el.addEventListener('click', () => dialog.close(el.value));
  document.body.append(dialog);
  return new Promise((resolve) => {
    // Escape closes with an empty returnValue, which is a no.
    dialog.addEventListener('close', () => {
      dialog.remove();
      resolve(dialog.returnValue === 'delete');
    }, { once: true });
    dialog.showModal();
  });
}
