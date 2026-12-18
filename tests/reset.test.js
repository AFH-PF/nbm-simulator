// New Study, and Forget this browser's data: where the buttons are, what the
// question does, what is replaced and what is removed.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { createTranslator } from '../app/i18n/i18n.js';
import { BUILTIN_PARADIGMS } from '../app/study/builtin.js';
import { FILE_NAME, STORAGE_KEY, createPersistence } from '../app/study/persistence.js';
import { createStore, defaultStudy, freshStudy } from '../app/study/store.js';
import { validateStudy } from '../app/study/study-file.js';
import { confirmReset } from '../app/views/confirm-reset.js';
import { SCREENS } from '../app/views/page.js';
import { FileError } from '../app/study/file-error.js';
import { contextFor, elements, hasClass, installDom, makeApp, render, textOf } from './helpers/page.js';

installDom();
const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const [en, no] = ['en', 'no'].map((name) => JSON.parse(read(`../app/i18n/${name}.json`)));
const english = createTranslator(en, en);
const byId = (root, id) => elements(root).find((e) => e.attrs.id === id);

/** A localStorage with what a browser has: `length` and `key` as well. */
function memory(items = {}) {
  const map = new Map(Object.entries(items));
  return {
    get length() { return map.size; },
    key: (i) => [...map.keys()][i] ?? null,
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => { map.set(key, String(value)); },
    removeItem: (key) => { map.delete(key); },
    keys: () => [...map.keys()],
  };
}
const everything = () => ({
  [STORAGE_KEY]: JSON.stringify(defaultStudy()), 'nbm.digits': 'rounded', 'nbm.addresses': 'off',
  'nbm.equations': 'on', 'nbm.explanations': 'off', 'nbm.language': 'no', 'nbm.role': 'student',
  'another-app': 'kept', nbmx: 'kept',
});

describe('where the two buttons are', () => {
  it('New Study is on the Study screen, among its actions', () => {
    const root = render(makeApp({ ui: { screen: 'study' } }), english);
    const button = byId(root, 'new-study');
    assert.equal(textOf(button), 'New Study');
    assert.equal(button.attrs['data-action'], 'study-new');
    assert.ok(elements(root).some((e) => hasClass(e, 'actions') && elements(e).includes(button)));
  });

  it('Forget this browser’s data is in the foot of every screen, beside the privacy line', () => {
    for (const screen of Object.keys(SCREENS)) {
      const foot = elements(render(makeApp({ ui: { screen } }), english)).find((e) => e.tag === 'footer');
      const line = elements(foot).find((e) => e.tag === 'p' && textOf(e).startsWith(en['footer.local']));
      const button = byId(line, 'forget');
      assert.equal(textOf(button), en['footer.forget'], screen);
      assert.equal(button.attrs.type, 'button');
      assert.equal(button.attrs['data-action'], 'forget');
    }
  });

  it('main.js asks before either, and puts the focus back after a no', () => {
    const main = read('../app/views/main.js');
    assert.match(main, /if \(!sure\) \{\s*document\.getElementById\('new-study'\)\?\.focus\(\);\s*return;\s*\}\s*store\.replace\(freshStudy\(\)\);/);
    assert.match(main, /if \(!sure\) \{\s*document\.getElementById\('forget'\)\?\.focus\(\);\s*return;\s*\}\s*if \(persistence\.forget\(\)\) window\.location\.reload\(\);/);
    assert.match(main, /store\.replace\(freshStudy\(\)\);\s*go\(\{ \.\.\.atStart\(\), screen: START \}\);/);
    assert.doesNotMatch(main.slice(main.indexOf('async function newStudy'), main.indexOf('async function forgetData')), /display|language|remember/);
  });
});

describe('the Study that New Study starts', () => {
  it('has the built-in Paradigms, the three example Scenarios and nothing ticked', () => {
    const study = freshStudy();
    assert.deepEqual(study.paradigms, BUILTIN_PARADIGMS);
    assert.deepEqual(study.scenarios, defaultStudy().scenarios);
    assert.deepEqual(study.comparison.columns, []);
    assert.deepEqual(study.study, defaultStudy().study);
    assert.doesNotThrow(() => validateStudy(study));
  });

  it('replaces a Study with imported Paradigms, changes and a full sheet, and is what is saved', () => {
    const storage = memory({ 'nbm.digits': 'rounded' });
    const store = createStore();
    createPersistence(store, { storage, events: null });
    store.addParadigm({ id: 'P1', name: 'Mine', baseYear: 2025, currency: 'NOK', inputs: { ...BUILTIN_PARADIGMS[1].inputs } });
    store.renameScenario('s1', 'Changed');
    store.setFullSheet(true);
    store.replace(freshStudy());
    assert.deepEqual(JSON.parse(storage.getItem(STORAGE_KEY)), freshStudy());
    assert.equal(storage.getItem('nbm.digits'), 'rounded', 'the display settings stay');
  });

  it('leaves a saved Study that cannot be read as it is', () => {
    const storage = memory({ [STORAGE_KEY]: 'from a newer version' });
    const store = createStore();
    const persistence = createPersistence(store, { storage, events: null });
    store.replace(freshStudy());
    assert.equal(persistence.status(), 'unreadable');
    assert.equal(storage.getItem(STORAGE_KEY), 'from a newer version');
  });
});

describe('forgetting this browser’s data', () => {
  it('removes the Study and every nbm.* setting, and nothing else', () => {
    const storage = memory(everything());
    const persistence = createPersistence(createStore(), { storage, events: null });
    assert.equal(persistence.forget(), true);
    assert.deepEqual(storage.keys(), ['another-app', 'nbmx']);
  });

  it('writes nothing back afterwards', () => {
    const storage = memory(everything());
    const store = createStore();
    const persistence = createPersistence(store, { storage, events: null });
    persistence.forget();
    store.renameScenario('s1', 'After');
    assert.equal(storage.getItem(STORAGE_KEY), null);
  });

  it('removes a Study that cannot be read too', () => {
    const storage = memory({ [STORAGE_KEY]: 'garbage' });
    createPersistence(createStore(), { storage, events: null }).forget();
    assert.equal(storage.getItem(STORAGE_KEY), null);
  });

  it('says so when the browser refuses, and goes on saving', () => {
    const storage = memory(everything());
    storage.removeItem = () => { throw new Error('SecurityError'); };
    const store = createStore();
    const persistence = createPersistence(store, { storage, events: null });
    assert.equal(persistence.forget(), false);
    store.renameScenario('s1', 'Still saved');
    assert.match(storage.getItem(STORAGE_KEY), /Still saved/);
  });

  it('has nothing to remove where there is no storage', () => {
    assert.equal(createPersistence(createStore(), { storage: null, events: null }).forget(), true);
  });

  for (const key of [STORAGE_KEY, 'nbm.digits']) {
    it(`done in another tab (${key} is removed), this tab reloads once and writes nothing back`, () => {
      let handler;
      let reloads = 0;
      const storage = memory(everything());
      const store = createStore();
      createPersistence(store, {
        storage, events: { addEventListener: (type, fn) => { handler = fn; } }, reload: () => { reloads += 1; },
      });
      storage.removeItem(STORAGE_KEY);
      handler({ key, newValue: null });
      handler({ key: 'nbm.language', newValue: null });
      store.renameScenario('s1', 'From the old tab');
      assert.equal(reloads, 1);
      assert.equal(storage.getItem(STORAGE_KEY), null);
    });
  }

  it('the removal of another app’s key, or of everything by something else, reloads nothing', () => {
    let handler;
    let reloads = 0;
    createPersistence(createStore(), {
      storage: memory(), events: { addEventListener: (type, fn) => { handler = fn; } }, reload: () => { reloads += 1; },
    });
    handler({ key: 'another-app', newValue: null });
    handler({ key: null, newValue: null });
    assert.equal(reloads, 0);
  });
});

describe('the question before either', () => {
  const question = { title: 'newStudy.title', text: ['newStudy.text', 'newStudy.stays'], confirm: 'newStudy.confirm' };

  function ask(save = async () => {}) {
    const answer = confirmReset(contextFor(makeApp(), english), { ...question, save });
    const dialog = globalThis.document.body.children.at(-1);
    const button = (value) => elements(dialog).find((e) => e.tag === 'button' && e.attrs.value === value);
    return { answer, dialog, button };
  }

  it('is a labelled dialog that offers Save Study file first, with Cancel focused', () => {
    const { dialog, button } = ask();
    assert.equal(dialog.tag, 'dialog');
    assert.equal(dialog.attrs['aria-labelledby'], 'confirm-title');
    assert.equal(dialog.attrs['aria-describedby'], 'confirm-text');
    const buttons = elements(dialog).filter((e) => e.tag === 'button');
    assert.deepEqual(buttons.map(textOf), ['Save Study file', 'Cancel', 'Start new Study']);
    assert.ok(buttons.every((b) => b.attrs.type === 'button'));
    assert.ok('autofocus' in button('cancel').attrs);
    dialog.close();
  });

  it('Escape is a no, and the dialog goes', async () => {
    const { answer, dialog } = ask();
    dialog.close();
    assert.equal(await answer, false);
    assert.ok(!globalThis.document.body.children.includes(dialog));
  });

  for (const [value, expected] of [['cancel', false], ['confirm', true]]) {
    it(`${value} answers ${expected}`, async () => {
      const { answer, button } = ask();
      await button(value).fire('click');
      assert.equal(await answer, expected);
    });
  }

  it('Save Study file saves, says so and leaves the question open', async () => {
    let saves = 0;
    const { dialog, button } = ask(async () => { saves += 1; });
    await button('save').fire('click');
    assert.equal(saves, 1);
    assert.ok(textOf(dialog).includes(`The browser is downloading ${FILE_NAME}.`));
    assert.ok(globalThis.document.body.children.includes(dialog));
    dialog.close();
  });

  it('a Study that cannot be saved is said so, without details of the error', async () => {
    for (const [error, key] of [[new FileError('study-too-large-to-save'), 'file.error.study-too-large-to-save'],
      [new Error('secret internals'), 'file.error.generic']]) {
      const { dialog, button } = ask(async () => { throw error; });
      await button('save').fire('click');
      const alert = elements(dialog).find((e) => e.attrs.role === 'alert');
      assert.equal(textOf(alert), en[key]);
      assert.doesNotMatch(textOf(dialog), /secret|downloading/);
      dialog.close();
    }
  });

  it('the Norwegian is a draft until PF has approved it', () => {
    for (const key of ['footer.forget', 'study.new', 'newStudy.title', 'forget.title', 'print.page']) {
      assert.equal(no[key].approved, false, key);
    }
  });
});
