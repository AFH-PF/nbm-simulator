// The place of a tab: what a reload keeps, in sessionStorage, and what it does
// with a stored place that no longer fits the Study or was never the app's.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { createTranslator } from '../app/i18n/i18n.js';
import { STORAGE_KEY, createPersistence } from '../app/study/persistence.js';
import { createStore, defaultStudy, freshStudy } from '../app/study/store.js';
import { newStudy } from '../app/views/confirm-reset.js';
import { atStart, go } from '../app/views/navigate.js';
import { SCREENS } from '../app/views/page.js';
import { PLACE_KEY, placeKeeper, restorePlace } from '../app/views/place.js';
import { selection } from '../app/views/working-on.js';
import { contextFor, elements, installDom, makeApp, render, textOf } from './helpers/page.js';

installDom();
const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const en = JSON.parse(read('../app/i18n/en.json'));
const english = createTranslator(en, en);

/** A storage area as a browser has it, with a count of what is written. */
function memory(items = {}) {
  const map = new Map(Object.entries(items));
  const area = {
    writes: 0,
    get length() { return map.size; },
    key: (i) => [...map.keys()][i] ?? null,
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => { area.writes += 1; map.set(key, String(value)); },
    removeItem: (key) => { map.delete(key); },
    keys: () => [...map.keys()],
  };
  return area;
}

const start = () => atStart(english.locale);

/** One load of the page in a tab whose sessionStorage is `session`, as main.js does it. */
function load(store, session) {
  const ui = { ...makeApp().ui, ...restorePlace(start(), store.get(), () => session) };
  return { ui, place: placeKeeper(ui, () => session) };
}

/** A Study with a new Scenario on Norway 2025, and an imported Paradigm with one too. */
function study() {
  const store = createStore();
  const scenario = store.addScenario('NBM2025', 'Mine');
  store.addParadigm({ ...store.get().paradigms[0], id: 'P1', name: 'Imported', workbook: undefined, nameKey: undefined });
  const imported = store.addScenario('P1', 'Theirs');
  store.setComparisonColumn('NBM1', true);
  store.setComparisonColumn(scenario, true);
  return { store, scenario, imported };
}

/** Everything that a tab keeps, none of it as it is at the start. */
const elsewhere = (scenario) => ({
  screen: 'sweep', paradigmId: 'NBM2025', scenarioId: scenario, instrument: 'A9', measure: 'C56',
  mode: 'difference', base: scenario, sweep: { cell: 'A27', mode: 'list', measure: 'C53' },
});
const kept = ({ screen, paradigmId, scenarioId, instrument, measure, mode, base, sweep }) => ({
  screen, paradigmId, scenarioId, instrument, measure, mode, base,
  sweep: { cell: sweep.cell, mode: sweep.mode, measure: sweep.measure },
});

/** Move a loaded tab to `change` and keep it, as a render does. */
function move(tab, { sweep, ...change }) {
  Object.assign(tab.ui, change);
  Object.assign(tab.ui.sweep, sweep);
  tab.place.keep();
}

describe('a reload', () => {
  it('keeps the screen, the Paradigm, the Scenario and the choices', () => {
    const { store, scenario } = study();
    const session = memory();
    move(load(store, session), elsewhere(scenario));
    assert.deepEqual(kept(load(store, session).ui), elsewhere(scenario));
  });

  it('shows the Scenario that was open, not the first one', () => {
    const { store, scenario } = study();
    const session = memory();
    move(load(store, session), { screen: 'scenario', paradigmId: 'NBM2025', scenarioId: scenario });
    const app = Object.assign(makeApp(), { store, ui: load(store, session).ui });
    const root = render(app, english);
    const name = elements(root).find((e) => e.attrs.id === 'scenario-name');
    assert.equal(name.attrs.value, 'Mine');
    const picked = elements(root).filter((e) => e.tag === 'option' && 'selected' in e.attrs);
    assert.ok(picked.some((option) => textOf(option).includes('Mine')));
  });

  it('keeps every screen, and a Paradigm with no Scenario picked', () => {
    const { store } = study();
    for (const screen of ['start', ...Object.keys(SCREENS)]) {
      const session = memory();
      move(load(store, session), { screen, paradigmId: 'P1', scenarioId: null });
      const { ui } = load(store, session);
      assert.deepEqual([ui.screen, ui.paradigmId, ui.scenarioId], [screen, 'P1', null]);
    }
  });

  it('does not keep what is typed, open or said', () => {
    const { store } = study();
    const session = memory();
    const tab = load(store, session);
    move(tab, {
      screen: 'goal', targetText: '9.9', fileError: { where: 'study' }, notice: { key: 'x' },
      rejected: new Map([['a', 'b']]), info: new Set(['goal.by']), sweep: { texts: { from: '1' } },
    });
    assert.deepEqual(Object.keys(JSON.parse(session.getItem(PLACE_KEY))).sort(), Object.keys(kept(tab.ui)).sort());
    assert.doesNotMatch(session.getItem(PLACE_KEY), /9\.9|goal\.by|texts|study/);
  });

  it('writes one key, and only when the place has changed', () => {
    const { store } = study();
    const session = memory();
    const tab = load(store, session);
    tab.place.keep();
    assert.deepEqual(session.keys(), [], 'a visit that goes nowhere stores nothing');
    move(tab, { screen: 'learn' });
    tab.place.keep();
    load(store, session).place.keep();
    assert.deepEqual(session.keys(), [PLACE_KEY]);
    assert.equal(session.writes, 1);
    // Each part of the place is one of the things that are written when they change.
    for (const change of [{ screen: 'sweep' }, { paradigmId: 'P1' }, { scenarioId: null }, { instrument: 'A25' },
      { measure: 'C56' }, { mode: 'difference' }, { base: 'NBM1' }, { sweep: { cell: 'A9' } },
      { sweep: { mode: 'list' } }, { sweep: { measure: 'C44' } }]) {
      const before = session.writes;
      move(tab, change);
      assert.equal(session.writes, before + 1, JSON.stringify(change));
    }
  });
});

describe('a place that no longer fits the Study', () => {
  const reload = (setUp, change) => {
    const all = study();
    const session = memory();
    move(load(all.store, session), setUp(all));
    change(all);
    return load(all.store, session).ui;
  };

  it('a deleted Scenario: the same screen and Paradigm, with no Scenario picked', () => {
    let left;
    const ui = reload(({ scenario }) => ({ screen: 'scenario', paradigmId: 'NBM2025', scenarioId: scenario }),
      ({ store, scenario }) => { store.removeScenario(scenario); left = store; });
    assert.deepEqual([ui.screen, ui.paradigmId], ['scenario', 'NBM2025']);
    // The Scenario of the start is Norway 1990's, so nothing of Norway 2025 is picked.
    assert.equal(selection(left.get(), ui).scenario, null);
  });

  it('a deleted Paradigm: back to the Paradigm of the start', () => {
    const ui = reload(({ imported }) => ({ screen: 'goal', paradigmId: 'P1', scenarioId: imported, base: imported }),
      ({ store }) => store.removeParadigm(store.removalOf('P1')));
    assert.deepEqual([ui.screen, ui.paradigmId, ui.scenarioId, ui.base], ['goal', 'NBM1', 's1', null]);
  });

  it('a Scenario of another Paradigm is not taken', () => {
    const ui = reload(() => ({ paradigmId: 'NBM2', scenarioId: 's2' }), () => {});
    assert.deepEqual([ui.paradigmId, ui.scenarioId], ['NBM2', 's1']);
  });

  it('a column that is no longer in the Comparison is not the base', () => {
    const ui = reload(({ scenario }) => ({ screen: 'compare', base: scenario }),
      ({ store, scenario }) => store.setComparisonColumn(scenario, false));
    assert.equal(ui.base, null);
  });
});

describe('a stored place that is not the app’s', () => {
  const state = defaultStudy();
  const restored = (text) => restorePlace(start(), state, () => memory({ [PLACE_KEY]: text }));

  for (const [what, text] of Object.entries({
    'not JSON': '{', empty: '', null: 'null', 'a number': '7', 'a string': '"sweep"', 'a list': '["sweep"]',
    'too long': JSON.stringify({ screen: 'sweep', pad: 'x'.repeat(3000) }),
    'deeply nested': '['.repeat(100000),
    'values of the wrong type': JSON.stringify({
      screen: ['sweep'], paradigmId: {}, scenarioId: 1, instrument: true, measure: null, mode: 3, base: [], sweep: 'A9',
    }),
    'values that are not known': JSON.stringify({
      screen: '<img src=x onerror=alert(1)>', paradigmId: 'NBM9', scenarioId: 's99', instrument: 'A12', measure: 'C44',
      mode: 'sums', base: 'NBM9', sweep: { cell: 'C46', mode: 'all', measure: 'A9' },
    }),
    'names that every object has': JSON.stringify({
      screen: 'constructor', paradigmId: '__proto__', scenarioId: 'toString', instrument: 'length',
      sweep: { cell: 'constructor', mode: '__proto__' },
    }),
    'a prototype': '{"__proto__":{"screen":"sweep","paradigmId":"NBM2"}}',
  })) {
    it(`is ignored: ${what}`, () => {
      assert.deepEqual(restored(text), start());
      assert.equal(Object.prototype.screen, undefined);
    });
  }

  it('gives up only the parts that are not valid', () => {
    const ui = restored(JSON.stringify({ screen: 'study', paradigmId: 'NBM9', mode: 'difference', sweep: { cell: 'A9', mode: 7 } }));
    assert.deepEqual([ui.screen, ui.paradigmId, ui.mode, ui.sweep.cell, ui.sweep.mode],
      ['study', 'NBM1', 'difference', 'A9', 'range']);
    assert.deepEqual(ui.sweep.texts, {});
  });

  it('is replaced by the place that is used instead', () => {
    const session = memory({ [PLACE_KEY]: 'garbage' });
    load(createStore(), session).place.keep();
    assert.equal(JSON.parse(session.getItem(PLACE_KEY)).screen, 'paradigm');
  });

  it('a browser that refuses storage does not stop the app', () => {
    const blocked = () => { throw new Error('SecurityError'); };
    assert.deepEqual(restorePlace(start(), state, blocked), start());
    const ui = start();
    const place = placeKeeper(ui, blocked);
    ui.screen = 'study';
    assert.doesNotThrow(() => { place.keep(); place.clear(); });
  });
});

/** The button of the open question that has this value. */
const answer = (value) => elements(globalThis.document.body.children.find((e) => e.tag === 'dialog'))
  .find((e) => e.tag === 'button' && e.attrs.value === value).fire('click');

describe('New Study', () => {
  /** A tab with a new Scenario open on Study, in which New Study gets `reply`. */
  async function run(reply) {
    const { store, scenario } = study();
    const session = memory();
    const tab = load(store, session);
    move(tab, { ...elsewhere(scenario), screen: 'study' });
    const before = session.getItem(PLACE_KEY);
    const app = Object.assign(makeApp(), { store, ui: tab.ui });
    globalThis.document.body.children = [render(app, english)];
    globalThis.window = { scrollTo: () => {} };
    let cleared;
    const done = newStudy(contextFor(app, english), {
      save: async () => {},
      forgetPlace: () => { tab.place.clear(); cleared = session.getItem(PLACE_KEY); },
      go: (change) => go(tab.ui, change, () => { tab.place.keep(); }),
      announce: () => {},
    });
    await answer(reply);
    await done;
    delete globalThis.window;
    return { store, session, before, cleared };
  }

  it('clears the place, so that a reload is on Choose a Paradigm with nothing of the old one', async () => {
    const { store, session, cleared } = await run('confirm');
    assert.equal(cleared, null);
    assert.deepEqual(store.get(), freshStudy());
    assert.deepEqual(kept(load(store, session).ui), kept({ ...start(), screen: 'start' }));
  });

  it('leaves the place as it was after Cancel', async () => {
    const { session, before, cleared } = await run('cancel');
    assert.equal(cleared, undefined);
    assert.equal(session.getItem(PLACE_KEY), before);
  });
});

describe('forgetting this browser’s data', () => {
  const tabPlace = () => memory({ [PLACE_KEY]: '{"screen":"sweep"}', 'another-app': 'kept' });

  it('clears the tab’s place, and nothing that is not the app’s', () => {
    const session = tabPlace();
    const persistence = createPersistence(createStore(), { storage: memory(), session, events: null });
    assert.equal(persistence.forgotten(), false);
    assert.equal(persistence.forget(), true);
    assert.equal(persistence.forgotten(), true);
    assert.deepEqual(session.keys(), ['another-app']);
  });

  it('clears it too where there is no localStorage', () => {
    const session = tabPlace();
    createPersistence(createStore(), { storage: null, session, events: null }).forget();
    assert.deepEqual(session.keys(), ['another-app']);
  });

  it('says so when the browser will not remove the place', () => {
    const session = tabPlace();
    session.removeItem = () => { throw new Error('SecurityError'); };
    const persistence = createPersistence(createStore(), { storage: memory(), session, events: null });
    assert.equal(persistence.forget(), false);
    assert.equal(persistence.forgotten(), false);
  });

  it('done in another tab, clears this tab’s own place before it reloads', () => {
    const session = tabPlace();
    let handler;
    let atReload;
    const persistence = createPersistence(createStore(), {
      storage: memory(), session, events: { addEventListener: (type, fn) => { handler = fn; } },
      reload: () => { atReload = session.keys(); },
    });
    handler({ key: STORAGE_KEY, newValue: null });
    assert.deepEqual(atReload, ['another-app']);
    assert.equal(persistence.forgotten(), true);
  });
});

describe('two tabs', () => {
  it('share the Study and keep their own places', () => {
    const local = memory();
    const tab = (session) => {
      let handler;
      const store = createStore();
      createPersistence(store, {
        storage: local, session, events: { addEventListener: (type, fn) => { handler = fn; } },
      });
      return { store, session, saw: () => handler({ key: STORAGE_KEY, newValue: local.getItem(STORAGE_KEY) }) };
    };
    const [first, second] = [tab(memory()), tab(memory())];
    const scenario = first.store.addScenario('NBM2025', 'Mine');
    second.saw();
    move(load(first.store, first.session), { screen: 'scenario', paradigmId: 'NBM2025', scenarioId: scenario });
    move(load(second.store, second.session), { screen: 'compare', paradigmId: 'NBM2', scenarioId: null });

    const reloaded = [first, second].map(({ session }) => load(tab(session).store, session).ui);
    assert.deepEqual(reloaded.map((ui) => [ui.screen, ui.paradigmId, ui.scenarioId]),
      [['scenario', 'NBM2025', scenario], ['compare', 'NBM2', null]]);
  });
});
