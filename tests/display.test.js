// The four display settings: how they start, how they are remembered, and what
// each of them changes on the page. None of them changes a number.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { createTranslator } from '../app/i18n/i18n.js';
import { SCREENS } from '../app/views/page.js';
import {
  DEFAULT_DISPLAY, SWITCHES, remember, remembered, rememberedDisplay, setDisplay,
} from '../app/views/settings.js';
import { elements, hasClass, installDom, makeApp, render, textOf } from './helpers/page.js';

installDom();

const read = (name) => JSON.parse(readFileSync(new URL(`../app/i18n/${name}.json`, import.meta.url), 'utf8'));
const en = read('en');
const english = createTranslator(en, en);

/** As window.localStorage, holding `items`. */
function fakeStorage(items = {}) {
  const held = new Map(Object.entries(items));
  const storage = {
    getItem: (key) => (held.has(key) ? held.get(key) : null),
    setItem: (key, value) => { held.set(key, String(value)); },
  };
  return { held, get: () => storage };
}
const refusing = () => { throw new Error('SecurityError'); };

describe('the display settings', () => {
  it('start as exact digits, cell addresses on, equations off and explanations on', () => {
    const start = { digits: 'exact', addresses: true, equations: false, explanations: true };
    assert.deepEqual({ ...DEFAULT_DISPLAY }, start);
    assert.deepEqual(rememberedDisplay(fakeStorage().get), start);
  });

  it('are remembered in this browser, each under its own key', () => {
    const storage = fakeStorage();
    const display = rememberedDisplay(storage.get);
    setDisplay(display, 'digits', 'rounded', storage.get);
    setDisplay(display, 'addresses', false, storage.get);
    setDisplay(display, 'equations', true, storage.get);
    setDisplay(display, 'explanations', false, storage.get);
    assert.deepEqual(Object.fromEntries(storage.held), {
      'nbm.digits': 'rounded', 'nbm.addresses': 'off', 'nbm.equations': 'on', 'nbm.explanations': 'off',
    });
    assert.deepEqual(rememberedDisplay(storage.get), display);
    assert.deepEqual(display, { digits: 'rounded', addresses: false, equations: true, explanations: false });
  });

  for (const value of ['', 'ON', 'true', '1', 'insider', '<img src=x>', '__proto__', 'x'.repeat(10000)]) {
    it(`ignore a stored value that is not allowed: ${JSON.stringify(value.slice(0, 12))}`, () => {
      const storage = fakeStorage(Object.fromEntries(['digits', ...SWITCHES].map((name) => [`nbm.${name}`, value])));
      assert.deepEqual(rememberedDisplay(storage.get), { ...DEFAULT_DISPLAY });
    });
  }

  it('work for this visit when storage is switched off', () => {
    assert.deepEqual(rememberedDisplay(refusing), { ...DEFAULT_DISPLAY });
    assert.equal(remembered('digits', ['exact'], 'exact', refusing), 'exact');
    assert.doesNotThrow(() => remember('digits', 'rounded', refusing));
    const display = { ...DEFAULT_DISPLAY };
    setDisplay(display, 'equations', true, refusing);
    assert.equal(display.equations, true);
  });
});

describe('the controls at the top', () => {
  const byId = (root, id) => elements(root).find((e) => e.attrs.id === id);

  for (const display of [DEFAULT_DISPLAY, { digits: 'rounded', addresses: false, equations: true, explanations: false }]) {
    it(`show the settings in use: ${display.digits}`, () => {
      const root = render(makeApp({ ui: { display } }), english);
      assert.equal('checked' in byId(root, `digits-${display.digits}`).attrs, true);
      for (const name of SWITCHES) {
        const box = byId(root, `display-${name}`);
        assert.equal(box.attrs.type, 'checkbox');
        assert.equal(box.attrs['data-action'], name);
        assert.equal('checked' in box.attrs, display[name], name);
      }
    });
  }

  it('are labelled groups, and each box is inside its label', () => {
    const root = render(makeApp(), english);
    const legends = elements(root).filter((e) => e.tag === 'legend').map(textOf);
    assert.ok(legends.includes(en['display.digits']) && legends.includes(en['display.show']));
    const group = elements(root).find((e) => hasClass(e, 'switches'));
    const labels = elements(group).filter((e) => e.tag === 'label');
    assert.deepEqual(labels.map(textOf), SWITCHES.map((name) => en[`display.${name}`]));
    for (const label of labels) assert.equal(elements(label).filter((e) => e.tag === 'input').length, 1);
  });
});

describe('cell addresses', () => {
  const columns = (root) => elements(root).filter((e) => e.tag === 'th').map(textOf);

  for (const screen of Object.keys(SCREENS)) {
    it(`off leaves none beside a name: ${screen}`, () => {
      const app = makeApp({ ui: { screen, display: { addresses: false, explanations: false } } });
      const root = render(app, english);
      assert.equal(elements(root).some((e) => hasClass(e, 'cell')), false);
      assert.equal(columns(root).includes(en['table.cell']), false);
    });
  }

  it('on puts them beside the names and in the field list', () => {
    const root = render(makeApp(), english);
    assert.ok(elements(root).some((e) => hasClass(e, 'cell')));
    assert.ok(columns(root).includes(en['table.cell']));
  });

  it('are on the full sheet either way, which is for checking against the workbook', () => {
    const app = makeApp({
      study: (s) => { s.study.fullSheet = true; },
      ui: { screen: 'study', display: { addresses: false } },
    });
    const sheet = elements(render(app, english)).find((e) => hasClass(e, 'full'));
    assert.ok(columns(sheet).includes(en['table.cell']));
  });
});
