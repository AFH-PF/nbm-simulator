// New Paradigm: which inputs each result depends on, the draft in the Study and
// in a Study file, and the screen it is made on.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { INPUT_CELLS, RESULT_CELLS, runModel } from '../app/engine/nbm.js';
import { createTranslator } from '../app/i18n/i18n.js';
import { BUILTIN_PARADIGMS } from '../app/study/builtin.js';
import { draftMissing } from '../app/study/draft.js';
import { evaluatePartial } from '../app/study/evaluate.js';
import { STORAGE_KEY, createPersistence } from '../app/study/persistence.js';
import { createStore, defaultStudy } from '../app/study/store.js';
import { MAX_PARADIGMS, VERSION, parseStudy, validateStudy } from '../app/study/study-file.js';
import { DEPENDENCIES, RESULT_ORDER, isKnown } from '../app/views/dependencies.js';
import { LABELS } from '../app/views/equations-data.js';
import { newsIn, resultStatus } from '../app/views/result-status.js';
import { draftResults, parseYear, stillNeeded } from '../app/views/screens/draft.js';
import { choose, paradigmLine } from '../app/views/working-on.js';
import { contextFor, elements, hasClass, installDom, makeApp, render, textOf } from './helpers/page.js';

installDom();

const read = (name) => JSON.parse(readFileSync(new URL(`../app/i18n/${name}.json`, import.meta.url), 'utf8'));
const en = read('en');
const english = createTranslator(en, en);
const norwegian = createTranslator(en, read('no'));
const [NBM1] = BUILTIN_PARADIGMS;

describe('the inputs each result depends on', () => {
  // The three workbooks, and values to put in their places: larger, smaller, moved, turned and none.
  const bases = BUILTIN_PARADIGMS.map((p) => p.inputs);
  const others = (value) => [value * 1.1, value * 0.5, value + 1, -value, 0];
  const results = bases.map((inputs) => runModel(inputs));

  /** Whether two results differ by more than the last digits that rounding leaves behind. */
  const differs = (a, b) => (a === null || b === null ? a !== b : Math.abs(a - b) > 1e-9 * Math.max(Math.abs(a), Math.abs(b), 1e-12));

  for (const cell of RESULT_CELLS) {
    it(`${cell}: no input outside its list changes it, and each one in it does`, () => {
      const moved = new Set();
      bases.forEach((inputs, n) => {
        for (const input of INPUT_CELLS) {
          for (const value of others(inputs[input])) {
            const after = runModel({ ...inputs, [input]: value })[cell];
            if (DEPENDENCIES[cell].includes(input)) {
              if (differs(results[n][cell], after)) moved.add(input);
            } else {
              // Bit for bit: what is not read cannot change anything.
              assert.ok(Object.is(after, results[n][cell]), `${cell} changed with ${input} = ${value}`);
            }
          }
        }
      });
      assert.deepEqual(INPUT_CELLS.filter((input) => moved.has(input)), [...DEPENDENCIES[cell]]);
    });
  }

  it('has a list for every result, and no result without an input', () => {
    assert.deepEqual(Object.keys(DEPENDENCIES), [...RESULT_CELLS]);
    for (const cell of RESULT_CELLS) assert.ok(DEPENDENCIES[cell].length > 0, cell);
  });

  it('lists those that need the fewest inputs first; none needs all 19', () => {
    const needs = RESULT_ORDER.map((cell) => DEPENDENCIES[cell].length);
    assert.deepEqual(needs, [...needs].sort((a, b) => a - b));
    assert.deepEqual([...RESULT_ORDER].sort(), [...RESULT_CELLS].sort());
    assert.equal(Math.max(...needs), 18);
  });

  it('a result with all of its inputs is the same whatever the others are', () => {
    for (const cell of RESULT_CELLS) {
      const some = Object.fromEntries(DEPENDENCIES[cell].map((input) => [input, NBM1.inputs[input]]));
      assert.ok(isKnown(cell, some), cell);
      assert.ok(Object.is(evaluatePartial(some).results[cell], results[0][cell]), cell);
    }
  });
});

describe('the results of a draft', () => {
  const draft = (inputs) => ({ inputs, draft: true });

  it('none without inputs, and each as soon as its inputs are there', () => {
    assert.deepEqual(draftResults(draft({})), { values: {}, code: null });
    assert.deepEqual(draftResults(draft({ A28: 0.2 })).values, { C38: 1.25 });
    const two = draftResults(draft({ A8: 2, A7: 3 })).values;
    assert.deepEqual(two, { C47: 6, E71: 2, C75: 3 });
  });

  it('all 45 with all 19, and they are those of the model', () => {
    assert.deepEqual(draftResults(draft(NBM1.inputs)).values, { ...runModel(NBM1.inputs) });
  });

  it('a result that is not defined for its inputs is shown as that, not as waiting', () => {
    assert.deepEqual(draftResults(draft({ A28: 1 })).values, { C38: null });
  });

  it('none that reads both c and b where 1 − (c − b) is zero', () => {
    const { values, code } = draftResults(draft({ ...NBM1.inputs, A29: 1.4, A30: 0.4 }));
    assert.equal(code, 'near-zero-multiplier-divisor');
    for (const cell of ['A31', 'C37', 'C50', 'C46']) assert.ok(!(cell in values), cell);
    assert.ok('A13' in values && 'C38' in values);
  });
});

describe('a draft in the Study', () => {
  const filled = (store, id) => {
    for (const cell of INPUT_CELLS) store.setDraftInput(id, cell, NBM1.inputs[cell]);
    store.setDraftField(id, 'baseYear', 2000);
    store.setDraftField(id, 'currency', 'SEK');
  };

  it('starts empty, with only a name', () => {
    const store = createStore();
    const id = store.addDraft('Mine');
    assert.equal(id, 'P1');
    assert.deepEqual(store.get().paradigms.at(-1), { id: 'P1', name: 'Mine', inputs: {}, draft: true });
  });

  it('a copy has the numbers of its original, and changing them does not change the original', () => {
    const store = createStore();
    const id = store.addDraft('Copy', 'NBM1');
    const copy = store.get().paradigms.at(-1);
    assert.deepEqual(copy, { id, name: 'Copy', baseYear: 1985, currency: 'NOK', year: 1990, inputs: NBM1.inputs, draft: true });
    store.setDraftInput(id, 'A28', 0.5);
    store.setDraftField(id, 'currency', 'EUR');
    assert.deepEqual(store.get().paradigms[0], NBM1);
    assert.equal(store.inputsOf('NBM1').A28, NBM1.inputs.A28);
  });

  it('the built-in Paradigms cannot be edited', () => {
    const store = createStore();
    for (const change of [() => store.setDraftInput('NBM1', 'A28', 0.5), () => store.setDraftField('NBM1', 'name', 'x'),
      () => store.saveDraft('NBM1')]) assert.throws(change, /unknown-draft/);
    assert.deepEqual(store.get(), createStore().get());
  });

  it('has no Scenario and no column, and cannot be copied', () => {
    const store = createStore();
    const id = store.addDraft('Mine', 'NBM1');
    assert.throws(() => store.addScenario(id, 'x'), /unknown-paradigm/);
    assert.throws(() => store.setComparisonColumn(id, true), /unknown-item/);
    assert.throws(() => store.addDraft('Again', id), /unknown-paradigm/);
    assert.throws(() => store.addDraft('Again', 'nothing'), /unknown-paradigm/);
  });

  it('rejects what is not a value', () => {
    const store = createStore();
    const id = store.addDraft('Mine');
    assert.throws(() => store.setDraftInput(id, 'A1', 1), /unknown-input/);
    for (const bad of [NaN, Infinity, '1', undefined]) assert.throws(() => store.setDraftInput(id, 'A6', bad), /not-finite/);
    assert.throws(() => store.setDraftField(id, 'name', ' '), /invalid-name/);
    assert.throws(() => store.setDraftField(id, 'name', 'x'.repeat(201)), /invalid-name/);
    for (const field of ['year', 'baseYear']) {
      for (const bad of [99, 10000, 2000.5, '2000']) assert.throws(() => store.setDraftField(id, field, bad), /invalid-value/);
    }
    assert.throws(() => store.setDraftField(id, 'currency', 'XXX'), /invalid-value/);
    for (const field of ['id', 'draft', 'inputs', '__proto__']) assert.throws(() => store.setDraftField(id, field, 1), /unknown-field/);
  });

  it('is saved as a Paradigm only when it has all it needs', () => {
    const store = createStore();
    const id = store.addDraft('Mine');
    assert.throws(() => store.saveDraft(id), /draft-incomplete/);
    filled(store, id);
    for (const [leave, restore] of [
      [() => store.setDraftInput(id, 'A30', null), () => store.setDraftInput(id, 'A30', 0.4)],
      [() => store.setDraftField(id, 'currency', null), () => store.setDraftField(id, 'currency', 'SEK')],
      [() => store.setDraftField(id, 'baseYear', null), () => store.setDraftField(id, 'baseYear', 2000)],
      [() => store.setDraftInput(id, 'A29', 1.4), () => store.setDraftInput(id, 'A29', 0.7)],
    ]) {
      leave();
      assert.throws(() => store.saveDraft(id), /draft-incomplete/);
      restore();
    }
    store.saveDraft(id);
    const saved = store.get().paradigms.at(-1);
    assert.deepEqual(saved, { id, name: 'Mine', baseYear: 2000, currency: 'SEK', inputs: NBM1.inputs });
    assert.deepEqual(Object.keys(saved.inputs), [...INPUT_CELLS]);
    assert.ok(store.addScenario(id, 'x'));
    assert.throws(() => store.setDraftInput(id, 'A28', 0.5), /unknown-draft/);
  });

  it('can be deleted, like any Paradigm that is not built in', () => {
    const store = createStore();
    const id = store.addDraft('Mine');
    store.removeParadigm(store.removalOf(id));
    assert.deepEqual(store.get(), createStore().get());
  });

  it('is not started when the Study is full', () => {
    const state = defaultStudy();
    while (state.paradigms.length < MAX_PARADIGMS) state.paradigms.push({ id: `x${state.paradigms.length}`, name: 'x', inputs: {}, draft: true });
    assert.throws(() => createStore(state).addDraft('One more'), /too-many-paradigms/);
  });

  it('says what it still needs', () => {
    const missing = draftMissing({ inputs: { A6: 1 } });
    assert.equal(missing.inputs.length, 18);
    assert.deepEqual([missing.baseYear, missing.currency, missing.error, missing.ready], [true, true, null, false]);
    assert.deepEqual(stillNeeded({ inputs: { A6: 1 } }),
      [['draft.needInputs', { count: '18' }], ['draft.needBaseYear'], ['draft.needCurrency']]);
    assert.deepEqual(stillNeeded({ inputs: { ...NBM1.inputs, A29: 1.4 }, baseYear: 2000, currency: 'SEK' }), [['draft.needUsable']]);
  });

  it('reads a year of four digits, and nothing else', () => {
    assert.equal(parseYear(' 2026 '), 2026);
    for (const bad of ['', '26', '12345', '0999', '2e3', '-2000', 'now']) assert.equal(parseYear(bad), null, bad);
  });
});

describe('a draft in a Study file', () => {
  const withDraft = (change = () => {}) => {
    const state = defaultStudy();
    state.paradigms.push({ id: 'P1', name: 'Mine', currency: 'SEK', inputs: { A6: 1000, A28: 0.2 }, draft: true });
    change(state, state.paradigms.at(-1));
    return state;
  };

  it('saves and opens, with what it has and no more', () => {
    const read = parseStudy(JSON.stringify(withDraft()));
    assert.deepEqual(read, { ...withDraft(), version: VERSION });
    assert.equal(VERSION, 3);
  });

  it('is kept in the browser, so that nothing is lost on reload', () => {
    const items = new Map();
    const storage = { getItem: (k) => items.get(k) ?? null, setItem: (k, v) => items.set(k, v) };
    const store = createStore();
    createPersistence(store, { storage, events: null });
    const id = store.addDraft('Mine');
    store.setDraftInput(id, 'A6', 1000);
    assert.equal(JSON.parse(items.get(STORAGE_KEY)).version, 3);
    const next = createStore();
    const again = createPersistence(next, { storage, events: null });
    assert.deepEqual(next.get(), store.get());
    assert.equal(again.restored(), true);
  });

  it('a first visit has nothing saved, and looking around saves nothing', () => {
    const items = new Map();
    const storage = { getItem: (k) => items.get(k) ?? null, setItem: (k, v) => items.set(k, v) };
    assert.equal(createPersistence(createStore(), { storage, events: null }).restored(), false);
    assert.equal(items.size, 0);
    assert.equal(createPersistence(createStore(), { storage: null, events: null }).restored(), false);
  });

  it('files of versions 1 and 2 still open', () => {
    for (const version of [1, 2]) {
      const file = { ...defaultStudy(), version };
      if (version === 1) for (const p of file.paradigms) delete p.currency;
      assert.equal(validateStudy(file).version, VERSION, `version ${version}`);
    }
    assert.throws(() => validateStudy({ ...defaultStudy(), version: VERSION + 1 }), { code: 'study-version' });
  });

  const rejected = {
    'in a version 2 file': (s) => { s.version = 2; },
    'draft: false': (s, p) => { p.draft = false; },
    'draft: 1': (s, p) => { p.draft = 1; },
    'without a name': (s, p) => { delete p.name; },
    'with an unknown key': (s, p) => { p.note = 'x'; },
    'with an unknown input': (s, p) => { p.inputs.A1 = 1; },
    'with an input that is text': (s, p) => { p.inputs.A6 = '1000'; },
    'with an input that is null': (s, p) => { p.inputs.A6 = null; },
    'with a year of two digits': (s, p) => { p.baseYear = 20; },
    'with a currency we do not know': (s, p) => { p.currency = 'XXX'; },
    'with __proto__ for an input': (s, p) => { p.inputs = JSON.parse('{"__proto__": 1}'); },
    'with the id of a built-in Paradigm': (s, p) => { p.id = 'NBM1'; },
    'with a Scenario': (s) => { s.scenarios.push({ id: 's9', paradigmId: 'P1', name: 'x', changes: {} }); },
    'with a column': (s) => { s.comparison.columns = ['P1']; },
    'left out of the report': (s) => { s.study.excluded = ['P1']; },
    'with the id of a Scenario': (s, p) => { p.id = 's1'; },
  };
  for (const [what, change] of Object.entries(rejected)) {
    it(`is rejected ${what}`, () => {
      assert.throws(() => validateStudy(withDraft(change)), { code: 'study-invalid' });
    });
  }
});

describe('the screen a Paradigm is made on', () => {
  const app = (paradigm = {}, ui = {}) => makeApp({
    study: (s) => { s.paradigms.push({ id: 'P1', name: 'Mine', inputs: {}, draft: true, ...paradigm }); },
    ui: { paradigmId: 'P1', scenarioId: null, ...ui },
  });
  const byId = (root, id) => elements(root).find((e) => e.attrs.id === id);
  const tableRows = (root) => elements(root).find((e) => e.tag === 'tbody').children.filter((e) => !hasClass(e, 'eqn-row'));
  const values = (root) => tableRows(root).map((row) => textOf(row.children.at(-2)));

  it('has a field for each of the 19 inputs, with the workbook’s label, and none for a result', () => {
    const root = render(app(), english);
    const fields = elements(root).filter((e) => e.attrs['data-action'] === 'draft-input');
    assert.deepEqual(fields.map((e) => e.attrs['data-cell']), [...INPUT_CELLS]);
    for (const cell of INPUT_CELLS) assert.equal(textOf(byId(root, `new-P1-${cell}-wb`)), `In the workbook: ${LABELS[cell].label}`);
    for (const field of ['name', 'year', 'baseYear', 'currency']) assert.ok(byId(root, `new-P1-${field}`), field);
    assert.ok(elements(root).filter((e) => e.tag === 'input' && e.attrs.type === 'text').length === 22);
  });

  it('has all 45 results from the start, each showing a dash', () => {
    const rows = values(render(app(), english));
    assert.equal(rows.length, 45);
    assert.ok(rows.every((value) => value === '—waiting for inputs'));
  });

  it('shows a result once its inputs are there', () => {
    const rows = values(render(app({ inputs: { A28: 0.2 } }), english));
    assert.equal(rows.filter((value) => value !== '—waiting for inputs').length, 1);
    assert.equal(rows.find((value) => value !== '—waiting for inputs'), '1.250000');
  });

  it('offers to save only when it has everything, and says what is missing until then', () => {
    const empty = render(app(), english);
    assert.equal(byId(empty, 'draft-save').attrs['aria-disabled'], 'true');
    assert.equal(textOf(byId(empty, 'draft-missing')),
      'Inputs still without a value: 19.The price base year is missing.No currency is chosen.');
    const full = render(app({ inputs: NBM1.inputs, baseYear: 2000, currency: 'SEK' }), english);
    assert.ok(!('aria-disabled' in byId(full, 'draft-save').attrs));
  });

  it('keeps what was typed while it says what the draft has', () => {
    const typed = new Map([['new-P1-A28', '20.0'], ['new-P1-A6', '5'], ['new-P1-name', 'Mine ']]);
    const root = render(app({ inputs: { A28: 0.2, A6: 1000 } }, { typed }), english);
    assert.equal(byId(root, 'new-P1-A28').attrs.value, '20.0');
    // Changed elsewhere, in another tab: what the draft has is shown.
    assert.equal(byId(root, 'new-P1-A6').attrs.value, '1000');
    assert.equal(byId(root, 'new-P1-name').attrs.value, 'Mine ');
  });

  it('shows a name from a file as text, not as markup', () => {
    const name = '<img src=x onerror=alert(1)>';
    const root = render(app({ name }), english);
    assert.equal(byId(root, 'new-P1-name').attrs.value, name);
    assert.equal(elements(root).filter((e) => e.tag === 'img').length, 0);
  });

  it('is marked as incomplete in Working on', () => {
    const made = app();
    const ctx = contextFor(made, english);
    assert.equal(paradigmLine(ctx, ctx.paradigm), 'Mine · incomplete');
    const option = elements(render(made, english)).find((e) => e.tag === 'option' && e.attrs.value === 'p:P1');
    assert.equal(textOf(option), 'Mine · incomplete');
  });

  it('is not offered to Scenario, Goal seek and Sweep, which say why', () => {
    for (const screen of ['scenario', 'goal', 'sweep']) {
      const root = render(app({}, { screen }), english);
      const work = elements(root).find((e) => e.attrs.id === 'main');
      assert.match(textOf(work), /Mine is incomplete\./, screen);
      assert.deepEqual(elements(work).filter((e) => ['input', 'table', 'select'].includes(e.tag)), [], screen);
      assert.ok(elements(work).some((e) => e.attrs['data-action'] === 'goto' && e.attrs['data-screen'] === 'paradigm'));
    }
  });

  it('is not offered to the Comparison or the report', () => {
    for (const screen of ['compare', 'study']) {
      const root = render(app({}, { screen }), english);
      assert.equal(byId(root, `${screen === 'compare' ? 'column' : 'include'}-P1`), undefined);
      assert.ok(byId(root, `${screen === 'compare' ? 'column' : 'include'}-NBM1`));
    }
  });

  it('can be chosen in Working on, and its first item opens Choose a Paradigm', () => {
    const made = app();
    assert.deepEqual(choose(made.store.get(), 'p:P1'), { paradigmId: 'P1', scenarioId: null });
    assert.deepEqual(choose(made.store.get(), 'start'), { screen: 'start' });
    for (const bad of ['', 'start:x', 'p:nothing', 'x', null]) assert.equal(choose(made.store.get(), bad), null);
  });

  it('tells a screen reader how many results there are, when that changes', () => {
    const made = app({ inputs: { A28: 0.2 } });
    const before = resultStatus(contextFor(made, english));
    made.store.setDraftInput('P1', 'A28', 0.3);
    assert.equal(newsIn(before, resultStatus(contextFor(made, english))), null);
    made.store.setDraftInput('P1', 'A8', 2);
    assert.equal(newsIn(before, resultStatus(contextFor(made, english))), '2 of 45 results are shown.');
    assert.equal(resultStatus(contextFor({ ...made, ui: { ...made.ui, screen: 'goal' } }, english)), null);
  });

  it('has Norwegian drafts that await PF', () => {
    const no = read('no');
    for (const key of ['working.start', 'working.yours', 'start.title', 'draft.save', 'paradigm.export', 'compare.step1']) {
      assert.equal(no[key].approved, false, key);
    }
    assert.ok(elements(render(app(), norwegian)).some((e) => hasClass(e, 'unreviewed')));
  });
});
