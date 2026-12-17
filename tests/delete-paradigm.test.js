import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { createTranslator } from '../app/i18n/i18n.js';
import { BUILTIN_PARADIGMS } from '../app/study/builtin.js';
import { STORAGE_KEY, createPersistence } from '../app/study/persistence.js';
import { createStore, defaultStudy } from '../app/study/store.js';
import { VERSION, validateStudy } from '../app/study/study-file.js';
import { confirmDelete } from '../app/views/confirm-delete.js';
import { contextFor, elements, installDom, makeApp, render, textOf } from './helpers/page.js';

const imported = (id, name) => ({ id, name, baseYear: 2025, currency: 'NOK', inputs: { ...BUILTIN_PARADIGMS[1].inputs } });

/** The default Study plus two imported Paradigms; P1 has two Scenarios, P2 has one. */
function setup() {
  const store = createStore();
  store.addParadigm(imported('P1', 'Greece 2025'));
  store.addParadigm(imported('P2', 'Other'));
  const high = store.addScenario('P1', 'High rate');
  const low = store.addScenario('P1', 'Low rate');
  const other = store.addScenario('P2', 'Keep me');
  store.setComparisonColumn(high, true);
  return { store, high, low, other };
}

describe('what deleting a Paradigm would delete', () => {
  it('lists its Scenarios, also those that are not in the Comparison', () => {
    const { store, high, low } = setup();
    assert.deepEqual(store.removalOf('P1').scenarios.map((s) => s.id), [high, low]);
  });

  it('lists a column for one of its Scenarios, and no columns from elsewhere', () => {
    const { store, high } = setup();
    assert.deepEqual(store.removalOf('P1').columns, [high]);
  });

  it('lists the Paradigm itself when it is a column', () => {
    const { store, high } = setup();
    store.setComparisonColumn('P1', true);
    assert.deepEqual(store.removalOf('P1').columns, [high, 'P1']);
  });

  it('lists no columns when none are from this Paradigm', () => {
    assert.deepEqual(setup().store.removalOf('P2').columns, []);
  });

  it('asking changes nothing', () => {
    const { store } = setup();
    const before = store.get();
    store.removalOf('P1');
    assert.deepEqual(store.get(), before);
  });

  for (const { id } of BUILTIN_PARADIGMS) {
    it(`${id} is built in and cannot be deleted`, () => {
      assert.equal(setup().store.removalOf(id), null);
    });
  }

  it('an id that is not a Paradigm cannot be deleted', () => {
    const { store, high } = setup();
    for (const id of [high, 'gone', 'comparison', undefined]) assert.equal(store.removalOf(id), null);
  });

  it('the only Paradigm of a Study cannot be deleted', () => {
    const store = createStore({
      version: VERSION, paradigms: [imported('P1', 'Alone')], scenarios: [],
      comparison: { columns: [] }, study: { name: 'x', excluded: [] },
    });
    assert.equal(store.removalOf('P1'), null);
  });
});

describe('deleting a Paradigm', () => {
  it('removes it, its Scenarios and only their columns in the Comparison', () => {
    const { store, other } = setup();
    store.removeParadigm(store.removalOf('P1'));
    const state = store.get();
    assert.deepEqual(state.paradigms.map((p) => p.id), ['NBM1', 'NBM2025', 'NBM2', 'P2']);
    assert.deepEqual(state.scenarios.map((s) => s.id), ['s1', 's2', 's3', other]);
    assert.deepEqual(state.comparison.columns, ['NBM1', 's1', 's2', 's3']);
  });

  it('keeps the other columns in their order, including another imported Paradigm', () => {
    const { store, low, other } = setup();
    for (const id of [other, 'P1', 'NBM2', low, 'P2']) store.setComparisonColumn(id, true);
    store.removeParadigm(store.removalOf('P1'));
    assert.deepEqual(store.get().comparison.columns, ['NBM1', 's1', 's2', 's3', other, 'NBM2', 'P2']);
  });

  it('leaves an empty Comparison when all its columns were from this Paradigm', () => {
    const { store, high } = setup();
    for (const id of ['NBM1', 's1', 's2', 's3']) store.setComparisonColumn(id, false);
    assert.deepEqual(store.get().comparison.columns, [high]);
    store.removeParadigm(store.removalOf('P1'));
    assert.deepEqual(store.get().comparison.columns, []);
  });

  it('leaves a Comparison that did not use it exactly as it was', () => {
    const { store } = setup();
    const before = store.get();
    store.removeParadigm(store.removalOf('P2'));
    assert.deepEqual(store.get().comparison, before.comparison);
  });

  it('drops report choices for what was deleted and keeps the others', () => {
    const { store, high, low } = setup();
    for (const id of ['P1', high, low, 's2', 'comparison']) store.setIncluded(id, false);
    store.removeParadigm(store.removalOf('P1'));
    assert.deepEqual(store.get().study.excluded, ['s2', 'comparison']);
  });

  it('leaves a valid Study', () => {
    const { store } = setup();
    store.removeParadigm(store.removalOf('P1'));
    assert.doesNotThrow(() => validateStudy(store.get()));
  });

  it('tells subscribers once', () => {
    const { store } = setup();
    let calls = 0;
    store.subscribe(() => { calls += 1; });
    store.removeParadigm(store.removalOf('P1'));
    assert.equal(calls, 1);
  });
});

describe('what the question says about the Comparison', () => {
  installDom();
  const read = (name) => JSON.parse(readFileSync(new URL(`../app/i18n/${name}.json`, import.meta.url), 'utf8'));
  const [en, no] = [read('en'), read('no')];
  const english = createTranslator(en, en);

  /** An app with P1 imported, one Scenario of it (s9), and these columns in the Comparison. */
  const app = (columns) => makeApp({
    study: (study) => {
      study.paradigms.push(imported('P1', 'Greece 2025'));
      study.scenarios.push({ id: 's9', paradigmId: 'P1', name: 'High rate', changes: {} });
      study.comparison.columns = columns;
    },
    ui: { paradigmId: 'P1', screen: 'compare', mode: 'difference' },
  });

  /** The paragraphs and the list items of the question, in order. */
  function asked(columns, i18n = english) {
    const state = app(columns);
    confirmDelete(contextFor(state, i18n), state.store.removalOf('P1'), false);
    const body = elements(globalThis.document.body.children.at(-1)).find((e) => e.attrs.id === 'confirm-text');
    return elements(body).filter((e) => e.tag === 'p' || e.tag === 'li').map(textOf);
  }
  const scenarios = [en['paradigm.delete.scenarios'], 'High rate'];
  const kept = 'The other columns stay in the Comparison, in the same order.';
  const final = en['paradigm.delete.final'];

  it('names its columns as the only ones that go, and says that the others stay', () => {
    assert.deepEqual(asked(['NBM1', 'P1', 's1', 's9', 'NBM2']), [...scenarios,
      'Only these columns will be removed from the Comparison:', 'Greece 2025', 'High rate', kept, final]);
  });

  it('says which column differences will be counted from, when the first column goes', () => {
    assert.deepEqual(asked(['P1', 'NBM2', 's1']), [...scenarios,
      'Only these columns will be removed from the Comparison:', 'Greece 2025', kept,
      'Your differences are counted from the base column, which is one of these. '
        + 'After this, they will be counted from “Norway 2026 (preliminary), 2025 prices”.', final]);
  });

  it('that is the first column that stays, also when several in front of it go', () => {
    // A Paradigm is shown before its Scenarios, so the Scenario that was ticked first is not the first that stays.
    const lines = asked(['s9', 'P1', 's1', 'NBM1']);
    assert.ok(lines.some((line) => line.endsWith(`counted from “${en['paradigm.NBM1']}”.`)), lines.join(' | '));
  });

  it('and it is the column that the Comparison then counts from', () => {
    const state = app(['s9', 'P1', 's1', 'NBM1']);
    state.store.removeParadigm(state.store.removalOf('P1'));
    state.ui.paradigmId = 'NBM1';
    const caption = elements(render(state, english)).find((e) => e.tag === 'caption');
    assert.equal(textOf(caption), `Difference from ${en['paradigm.NBM1']}`);
  });

  it('says it when the column that was chosen goes, and not when it stays', () => {
    const lines = (base) => {
      const state = app(['NBM1', 'P1', 'NBM2']);
      state.ui.base = base;
      confirmDelete(contextFor(state, english), state.store.removalOf('P1'), false);
      const body = elements(globalThis.document.body.children.at(-1)).find((e) => e.attrs.id === 'confirm-text');
      return elements(body).filter((e) => e.tag === 'p').map(textOf);
    };
    assert.ok(lines('P1').some((line) => /counted from/.test(line)));
    assert.ok(!lines('NBM2').some((line) => /counted from/.test(line)));
  });

  it('says nothing about differences when the first column stays', () => {
    const lines = asked(['NBM1', 's9']);
    assert.ok(lines.includes(kept));
    assert.ok(!lines.some((line) => /counted from/.test(line)), lines.join(' | '));
  });

  it('says that the Comparison will be empty when every column goes', () => {
    assert.deepEqual(asked(['P1', 's9']), [...scenarios,
      'Only these columns will be removed from the Comparison:', 'Greece 2025', 'High rate',
      'The Comparison will have no columns left.', final]);
  });

  it('says so when it has no columns at all', () => {
    assert.deepEqual(asked(['NBM1', 's1']), [...scenarios, 'This Paradigm has no columns in the Comparison.', final]);
  });

  it('says it in Norwegian too', () => {
    const lines = asked(['P1', 'NBM2'], createTranslator(en, no));
    assert.ok(lines.includes(no['paradigm.delete.columns'].text));
    assert.ok(lines.includes(no['paradigm.delete.columnsKeep'].text));
    assert.ok(lines.includes('Differansene dine regnes fra basiskolonnen, som er en av disse. '
      + `Etter dette regnes de fra «${no['paradigm.NBM2'].text}».`), lines.join(' | '));
  });
});

describe('nothing is deleted without the matching confirmation', () => {
  const unchangedBy = (act, message) => {
    const s = setup();
    const confirmed = s.store.removalOf('P1');
    const argument = act(s, confirmed);
    const before = s.store.get();
    assert.throws(() => s.store.removeParadigm(argument), { message });
    assert.deepEqual(s.store.get(), before);
  };

  it('no confirmation', () => unchangedBy(() => undefined, 'not-removable'));
  it('only an id', () => unchangedBy(() => 'P1', 'not-removable'));
  it('an id without the list', () => unchangedBy(() => ({ paradigm: { id: 'P1' } }), 'removal-changed'));
  it('a built-in', () => unchangedBy(() => ({ paradigm: BUILTIN_PARADIGMS[0], scenarios: [], columns: [] }), 'not-removable'));
  it('a Scenario was added after asking', () => unchangedBy(({ store }, c) => {
    store.addScenario('P1', 'Added in another tab');
    return c;
  }, 'removal-changed'));
  it('a Scenario was edited after asking', () => unchangedBy(({ store, low }, c) => {
    store.setChange(low, 'A27', 0.02);
    return c;
  }, 'removal-changed'));
  it('a Scenario was renamed after asking', () => unchangedBy(({ store, low }, c) => {
    store.renameScenario(low, 'Something else');
    return c;
  }, 'removal-changed'));
  it('one of its columns was added to the Comparison after asking', () => unchangedBy(({ store, low }, c) => {
    store.setComparisonColumn(low, true);
    return c;
  }, 'removal-changed'));
  it('a different Paradigm now has the id', () => unchangedBy(({ store }, c) => {
    const state = store.get();
    state.paradigms.find((p) => p.id === 'P1').name = 'Not the same';
    store.replace(state);
    return c;
  }, 'removal-changed'));
});

describe('changes that do not affect what was confirmed', () => {
  it('a column from another Paradigm added after asking does not stop it, and is kept', () => {
    const { store, other } = setup();
    const confirmed = store.removalOf('P1');
    store.setComparisonColumn(other, true);
    store.removeParadigm(confirmed);
    assert.deepEqual(store.get().comparison.columns, ['NBM1', 's1', 's2', 's3', other]);
  });
});

describe('deleting a Paradigm and browser storage', () => {
  function withStorage() {
    const items = new Map();
    const storage = {
      getItem: (key) => (items.has(key) ? items.get(key) : null),
      setItem: (key, value) => { items.set(key, value); },
    };
    const study = defaultStudy();
    study.paradigms.push(imported('P1', 'Greece 2025'));
    study.scenarios.push({ id: 's4', paradigmId: 'P1', name: 'High rate', changes: {} });
    storage.setItem(STORAGE_KEY, JSON.stringify(study));
    const open = () => {
      const store = createStore();
      return { store, persistence: createPersistence(store, { storage, events: null }) };
    };
    return { storage, open, ...open() };
  }

  it('removes it and its Scenarios from what is saved', () => {
    const { storage, store, persistence } = withStorage();
    assert.equal(persistence.removeParadigm(store.removalOf('P1')), true);
    const saved = JSON.parse(storage.getItem(STORAGE_KEY));
    assert.ok(!saved.paradigms.some((p) => p.id === 'P1'));
    assert.ok(!saved.scenarios.some((s) => s.paradigmId === 'P1'));
  });

  it('it is still gone on the next visit', () => {
    const { open, store, persistence } = withStorage();
    persistence.removeParadigm(store.removalOf('P1'));
    assert.equal(open().store.removalOf('P1'), null);
  });

  it('a refused deletion leaves what is saved as it was', () => {
    const { storage, store, persistence } = withStorage();
    const before = storage.getItem(STORAGE_KEY);
    const stale = { ...store.removalOf('P1'), scenarios: [] };
    assert.throws(() => persistence.removeParadigm(stale), { message: 'removal-changed' });
    assert.equal(storage.getItem(STORAGE_KEY), before);
  });

  it('says so when the browser refuses the write', () => {
    const { storage, store, persistence } = withStorage();
    storage.setItem = () => { throw new Error('QuotaExceededError'); };
    assert.equal(persistence.removeParadigm(store.removalOf('P1')), false);
  });

  it('says so when storage cannot be read back', () => {
    const { storage, store, persistence } = withStorage();
    storage.getItem = () => { throw new Error('SecurityError'); };
    assert.equal(persistence.removeParadigm(store.removalOf('P1')), false);
  });

  it('there is nothing to remove when the browser has no storage', () => {
    const store = createStore();
    store.addParadigm(imported('P1', 'Greece 2025'));
    const persistence = createPersistence(store, { storage: null, events: null });
    assert.equal(persistence.removeParadigm(store.removalOf('P1')), true);
  });
});
