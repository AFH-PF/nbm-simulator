// The question asked before a Paradigm is deleted. A modal <dialog>, outside
// #app so that re-rendering the page does not touch it.

import { h } from './dom.js';
import { label, tx } from './parts.js';

function contents(ctx, plan, changed) {
  const items = [...ctx.state.paradigms, ...ctx.state.scenarios];
  const list = (entries) => h('ul', {}, entries.map((item) => h('li', {}, label(ctx, item))));
  const own = new Set([plan.paradigm.id, ...plan.scenarios.map((s) => s.id)]);
  const key = (name) => tx(ctx, `paradigm.delete.${name}`);
  return [
    changed && h('p', { class: 'field-error' }, key('changed')),
    plan.scenarios.length > 0
      ? [h('p', {}, key('scenarios')), list(plan.scenarios)]
      : h('p', {}, key('noScenarios')),
    plan.comparison === null
      ? h('p', {}, key('noComparison'))
      : [h('p', {}, key('comparison')),
        list(plan.comparison.map((id) => items.find((item) => item.id === id))),
        plan.comparison.some((id) => !own.has(id)) && h('p', {}, key('comparisonKeeps'))],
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
