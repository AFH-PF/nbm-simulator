// The four questions asked in a dialog. Cancel, Esc and a click outside are all
// a no, and after a no the focus is on the button that opened the question.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { createTranslator } from '../app/i18n/i18n.js';
import { BUILTIN_PARADIGMS } from '../app/study/builtin.js';
import { askCurrency } from '../app/views/ask-currency.js';
import { confirmDelete } from '../app/views/confirm-delete.js';
import { confirmReset, forgetData, newStudy } from '../app/views/confirm-reset.js';
import { contextFor, elements, installDom, makeApp, render, textOf } from './helpers/page.js';

installDom();
const en = JSON.parse(readFileSync(new URL('../app/i18n/en.json', import.meta.url), 'utf8'));
const english = createTranslator(en, en);

const imported = (study) => study.paradigms.push(
  { id: 'P1', name: 'Mine', baseYear: 2025, currency: 'NOK', inputs: { ...BUILTIN_PARADIGMS[1].inputs } });

const onPage = (id) => elements(globalThis.document.body).find((e) => e.attrs.id === id);
const dialogs = () => globalThis.document.body.children.filter((e) => e.tag === 'dialog');

/** The screen with the button on it, and that button with the focus, as when it is pressed. */
function pressed(app, opener) {
  globalThis.document.body.children = [render(app, english)];
  const button = onPage(opener);
  assert.ok(button, `${opener} is on the screen`);
  assert.equal(button.tag, 'button');
  button.focus();
  return button;
}

const noop = () => {};
const never = () => assert.fail('a no does nothing');

const QUESTIONS = {
  'New Study': {
    ui: { screen: 'study' }, opener: 'new-study', cancel: (b) => b.attrs.value === 'cancel',
    open: (ctx) => newStudy(ctx, { save: noop, go: never, announce: never }),
  },
  'Forget this browser’s data': {
    ui: { screen: 'study' }, opener: 'forget', cancel: (b) => b.attrs.value === 'cancel',
    open: (ctx) => forgetData(ctx, { save: noop, reload: never, alert: never }),
  },
  'Delete Paradigm': {
    ui: { screen: 'paradigm', paradigmId: 'P1' }, opener: 'paradigm-delete', cancel: (b) => b.attrs.value === 'cancel',
    open: (ctx) => confirmDelete(ctx, ctx.store.removalOf('P1'), false), no: false,
  },
  'the currency, on Paradigm': {
    ui: { screen: 'paradigm' }, opener: 'import-button', cancel: (b) => textOf(b) === en['currency.cancel'],
    open: (ctx) => askCurrency(ctx, { unknown: false }), no: null,
  },
  'the currency, on Choose a Paradigm': {
    ui: { screen: 'start' }, opener: 'import-button', cancel: (b) => textOf(b) === en['currency.cancel'],
    open: (ctx) => askCurrency(ctx, { unknown: false }), no: null,
  },
};

const BOX = { left: 100, right: 500, top: 100, bottom: 400 };
const at = (target, clientX, clientY) => ({ target, clientX, clientY });
/** A mouse button pressed at one place and let go at another, both on the dialog or what is in it. */
async function mouse(dialog, down, up = down) {
  dialog.box = BOX;
  await dialog.fire('pointerdown', down);
  await dialog.fire('click', up);
}

const WAYS = {
  'Cancel': (dialog, question) => elements(dialog).find((e) => e.tag === 'button' && question.cancel(e)).fire('click'),
  'Esc': (dialog) => dialog.close(),
  'a click outside': (dialog) => mouse(dialog, at(dialog, 20, 20)),
};

for (const [name, question] of Object.entries(QUESTIONS)) {
  describe(`the question: ${name}`, () => {
    for (const [way, leave] of Object.entries(WAYS)) {
      it(`${way} is a no, and the focus is back on the button that opened it`, async () => {
        const app = makeApp({ study: imported, ui: question.ui });
        const button = pressed(app, question.opener);
        const before = app.store.get();
        const answer = question.open(contextFor(app, english));
        const [dialog] = dialogs();
        assert.notEqual(globalThis.document.activeElement, button, 'the question has the focus');
        await leave(dialog, question);
        assert.equal(await answer, 'no' in question ? question.no : undefined);
        assert.deepEqual(dialogs(), []);
        assert.equal(globalThis.document.activeElement, button);
        assert.deepEqual(app.store.get(), before);
      });
    }

    it('the page rendered again meanwhile: the focus goes to the button that is there now', async () => {
      const app = makeApp({ study: imported, ui: question.ui });
      const old = pressed(app, question.opener);
      const answer = question.open(contextFor(app, english));
      const [dialog] = dialogs();
      globalThis.document.body.children = [render(app, english), dialog];
      dialog.close();
      await answer;
      assert.notEqual(globalThis.document.activeElement, old);
      assert.equal(globalThis.document.activeElement, onPage(question.opener));
    });
  });
}

describe('what is not a click outside', () => {
  const clicks = {
    'a click in the box, between the controls': (d) => mouse(d, at(d, 200, 200)),
    'a click on the edge of the box': (d) => mouse(d, at(d, 100, 400)),
    'text dragged over in the box and let go outside it': (d) => mouse(d, at(d, 200, 200), at(d, 20, 20)),
    'a press outside let go in the box': (d) => mouse(d, at(d, 20, 20), at(d, 200, 200)),
    // Enter and Space on a control give a click at 0, 0.
    'a control pressed from the keyboard': (d) => mouse(d, at(d.children[0], 0, 0)),
  };
  for (const [name, click] of Object.entries(clicks)) {
    it(`${name} leaves the question open`, async () => {
      confirmReset(contextFor(makeApp(), english), { title: 'newStudy.title', text: [], confirm: 'newStudy.confirm' });
      const [dialog] = dialogs();
      await click(dialog);
      assert.deepEqual(dialogs(), [dialog]);
      dialog.close();
    });
  }
});
