// The question asked when a CSV file does not say which currency its amounts
// are in. A modal <dialog>, outside #app so that re-rendering the page does not
// touch it.

import { CURRENCIES, isCurrency } from '../study/currency.js';
import { h } from './dom.js';
import { tx } from './parts.js';

/**
 * @param ctx see `context` in main.js
 * @param {{unknown: boolean}} question from `persistence.importParadigm`
 * @returns {Promise<string|null>} the code the person chose, or null if they
 *   chose not to import the file
 */
export function askCurrency(ctx, { unknown }) {
  // Nothing is chosen to begin with: a currency that was guessed would be shown
  // on every amount as if the file had said so.
  const select = h('select', { id: 'currency-code', autofocus: true, 'aria-describedby': 'currency-note' },
    h('option', { value: '' }, ctx.i18n.t('currency.choose')),
    CURRENCIES.map((code) => h('option', { value: code }, code)));
  // Always rendered, empty until there is something to say, so the live region exists.
  const problem = h('div', { role: 'alert' });
  const button = (key, attrs) => h('button', { type: 'button', ...attrs }, tx(ctx, key));
  const cancel = button('currency.cancel', {});
  const confirm = button('currency.import', { class: 'primary' });
  const dialog = h('dialog', { class: 'confirm', 'aria-labelledby': 'currency-title', 'aria-describedby': 'currency-text' },
    h('h2', { id: 'currency-title' }, tx(ctx, 'currency.title')),
    h('p', { id: 'currency-text' }, tx(ctx, unknown ? 'currency.unknown' : 'currency.missing')),
    h('label', { for: 'currency-code' }, tx(ctx, 'currency.label')),
    select,
    problem,
    h('p', { class: 'note', id: 'currency-note' }, tx(ctx, 'currency.note')),
    h('div', { class: 'actions' }, cancel, confirm));

  select.addEventListener('change', () => {
    problem.replaceChildren();
    select.removeAttribute('aria-invalid');
  });
  cancel.addEventListener('click', () => dialog.close());
  confirm.addEventListener('click', () => {
    if (isCurrency(select.value)) {
      dialog.close(select.value);
      return;
    }
    problem.replaceChildren(h('p', { class: 'field-error' }, tx(ctx, 'currency.required')));
    select.setAttribute('aria-invalid', 'true');
    select.focus();
  });
  document.body.append(dialog);
  return new Promise((resolve) => {
    // Cancel and Escape close without a value, which is a no.
    dialog.addEventListener('close', () => {
      dialog.remove();
      resolve(isCurrency(dialog.returnValue) ? dialog.returnValue : null);
    }, { once: true });
    dialog.showModal();
  });
}
