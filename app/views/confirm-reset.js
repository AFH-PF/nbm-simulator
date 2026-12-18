// The question asked before a new Study is started, or before the data in this
// browser is removed. Both offer to save a Study file first. A modal <dialog>,
// outside #app so that re-rendering the page does not touch it.

import { FILE_NAME } from '../study/persistence.js';
import { FILE_ERROR_CODES } from '../study/file-error.js';
import { h } from './dom.js';
import { tx } from './parts.js';

/**
 * @param {object} question
 * @param {string} question.title the key of the heading
 * @param {string[]} question.text the keys of the paragraphs
 * @param {string} question.confirm the key of the button that goes ahead
 * @param {function(): Promise<void>} question.save saves a Study file
 * @returns {Promise<boolean>} true only if the person pressed the button that goes ahead
 */
export function confirmReset(ctx, { title, text, confirm, save }) {
  const button = (value, key, attrs) => h('button', { type: 'button', value, ...attrs }, tx(ctx, key));
  const cancel = button('cancel', 'paradigm.delete.cancel', { autofocus: true });
  const go = button('confirm', confirm, { class: 'primary' });
  const keep = button('save', 'study.save', {});
  // Both are there, empty, before anything is said, so that a screen reader hears it.
  const saved = h('p', { class: 'note', role: 'status' });
  const failed = h('div', { role: 'alert' });
  const dialog = h('dialog', { class: 'confirm', 'aria-labelledby': 'confirm-title', 'aria-describedby': 'confirm-text' },
    h('h2', { id: 'confirm-title' }, tx(ctx, title)),
    h('div', { id: 'confirm-text' }, text.map((key) => h('p', {}, tx(ctx, key))), h('p', {}, tx(ctx, 'reset.saveFirst'))),
    keep, saved, failed,
    h('div', { class: 'actions' }, cancel, go));
  cancel.addEventListener('click', () => dialog.close('cancel'));
  go.addEventListener('click', () => dialog.close('confirm'));
  keep.addEventListener('click', async () => {
    saved.replaceChildren();
    failed.replaceChildren();
    try {
      await save();
      saved.append(tx(ctx, 'reset.saved', { file: FILE_NAME }));
    } catch (error) {
      const code = FILE_ERROR_CODES.includes(error?.code) ? error.code : 'generic';
      failed.append(h('p', { class: 'field-error' }, tx(ctx, `file.error.${code}`, error?.params ?? {})));
    }
  });
  document.body.append(dialog);
  return new Promise((resolve) => {
    // Escape closes with an empty returnValue, which is a no.
    dialog.addEventListener('close', () => {
      dialog.remove();
      resolve(dialog.returnValue === 'confirm');
    }, { once: true });
    dialog.showModal();
  });
}
