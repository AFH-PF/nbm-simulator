// New Study, and Forget this browser's data: the question asked before either,
// which offers to save a Study file first, and what is done after a yes.

import { FILE_NAME } from '../study/persistence.js';
import { FILE_ERROR_CODES } from '../study/file-error.js';
import { freshStudy } from '../study/store.js';
import { h } from './dom.js';
import { atStart } from './navigate.js';
import { tx } from './parts.js';
import { ask } from './question.js';
import { START } from './working-on.js';

/**
 * @param {object} question
 * @param {string} question.title the key of the heading
 * @param {string[]} question.text the keys of the paragraphs
 * @param {string} question.confirm the key of the button that goes ahead
 * @param {function(): Promise<void>} question.save saves a Study file
 * @param {string} question.opener the id of the button that opened the question
 * @returns {Promise<boolean>} true only if the person pressed the button that goes ahead
 */
export async function confirmReset(ctx, { title, text, confirm, save, opener }) {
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
  return (await ask(dialog, { yes: (value) => value === 'confirm', opener })) === 'confirm';
}

/**
 * New Study: ask, and after a yes replace the Study, forget the tab's place in
 * the old one and go to Choose a Paradigm.
 * The display settings and the language stay as they are.
 * @param ctx see `context` in main.js
 * @param {object} page `save` as above, `forgetPlace`, `go` to another screen
 *   and `announce` a text
 */
export async function newStudy(ctx, { save, forgetPlace, go, announce }) {
  const sure = await confirmReset(ctx, {
    title: 'newStudy.title', text: ['newStudy.text', 'newStudy.stays'], confirm: 'newStudy.confirm', save,
    opener: 'new-study',
  });
  if (!sure) return;
  ctx.store.replace(freshStudy());
  forgetPlace();
  go({ ...atStart(ctx.i18n.locale), screen: START });
  announce('newStudy.done');
}

/**
 * Forget this browser's data: ask, and after a yes remove it and load the page again.
 * @param ctx see `context` in main.js
 * @param {object} page `save` as above, `reload` the page and `alert` a text
 */
export async function forgetData(ctx, { save, reload, alert }) {
  const sure = await confirmReset(ctx, {
    title: 'forget.title', text: ['forget.text', 'forget.tabs'], confirm: 'forget.confirm', save, opener: 'forget',
  });
  if (!sure) return;
  if (ctx.persistence.forget()) reload();
  else {
    alert(ctx.i18n.t('forget.failed'));
    document.getElementById('forget')?.focus();
  }
}
