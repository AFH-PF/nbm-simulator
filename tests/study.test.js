import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { evaluate } from '../app/study/evaluate.js';
import { createStore, defaultStudy } from '../app/study/store.js';
import { MAX_SCENARIOS, validateStudy } from '../app/study/study-file.js';

const fixture = (id) => JSON.parse(readFileSync(new URL(`./fixtures/${id}.json`, import.meta.url)));

describe('built-in Paradigms', () => {
  for (const id of ['NBM1', 'NBM2', 'NBM2025']) {
    it(`${id} has exactly the workbook inputs`, () => {
      assert.deepEqual(createStore(defaultStudy()).inputsOf(id), fixture(id).inputs);
    });
  }
});

describe('evaluate', () => {
  const inputs = fixture('NBM1').inputs;
  it('gives the workbook results', () => {
    const run = evaluate(inputs);
    assert.equal(run.ok, true);
    assert.deepEqual({ ...run.results }, fixture('NBM1').expected);
  });
  it('validates first: a near-zero multiplier divisor gives no results', () => {
    assert.deepEqual(evaluate({ ...inputs, A29: 1.4 }),
      { ok: false, code: 'near-zero-multiplier-divisor', cell: null });
  });
  it('does not block c - b > 1', () => {
    assert.equal(evaluate({ ...inputs, A29: 1.6 }).ok, true);
  });
  it('rejects values that are not finite numbers', () => {
    for (const bad of [NaN, Infinity, '1', null, undefined]) {
      assert.equal(evaluate({ ...inputs, A9: bad }).ok, false);
    }
  });
});

describe('store', () => {
  it('applies Scenario changes on top of the Paradigm, and removes them', () => {
    const store = createStore(defaultStudy());
    assert.equal(store.inputsOf('s1').A27, 0.0688);
    store.setChange('s1', 'A27', null);
    assert.deepEqual(store.inputsOf('s1'), store.inputsOf('NBM1'));
  });

  it('creates, renames and removes a Scenario', () => {
    const store = createStore(defaultStudy());
    const id = store.addScenario('NBM2', ' Test ');
    assert.equal(store.get().scenarios.at(-1).name, 'Test');
    store.setComparisonColumn(id, true);
    store.renameScenario(id, 'Other');
    store.removeScenario(id);
    assert.deepEqual(store.get(), defaultStudy());
  });

  it('gives copies, so callers cannot change state from outside', () => {
    const store = createStore(defaultStudy());
    store.get().paradigms[0].inputs.A6 = 0;
    assert.equal(store.inputsOf('NBM1').A6, fixture('NBM1').inputs.A6);
  });

  it('round-trips through JSON with get and replace', () => {
    const source = createStore(defaultStudy());
    source.addScenario('NBM1', 'Kept');
    const target = createStore(defaultStudy());
    target.replace(JSON.parse(JSON.stringify(source.get())));
    assert.deepEqual(target.get(), source.get());
  });

  it('notifies subscribers until they unsubscribe', () => {
    const store = createStore(defaultStudy());
    let calls = 0;
    const stop = store.subscribe(() => { calls += 1; });
    store.setIncluded('comparison', false);
    stop();
    store.setIncluded('comparison', true);
    assert.equal(calls, 1);
  });

  const full = () => {
    const study = defaultStudy();
    while (study.scenarios.length < MAX_SCENARIOS) {
      study.scenarios.push({ id: `s${study.scenarios.length + 1}`, paradigmId: 'NBM2', name: 'x', changes: {} });
    }
    return study;
  };

  it('refuses a Scenario more than a Study file can hold, and changes nothing', () => {
    const store = createStore(full());
    let calls = 0;
    store.subscribe(() => { calls += 1; });
    assert.throws(() => store.addScenario('NBM1', 'One too many'), { message: 'too-many-scenarios' });
    assert.deepEqual(store.get(), full());
    assert.equal(calls, 0);
    assert.doesNotThrow(() => validateStudy(store.get()));
  });

  it('has room for a Scenario again once one is deleted', () => {
    const store = createStore(full());
    store.removeScenario('s1');
    store.addScenario('NBM1', 'The last one there is room for');
    assert.equal(store.get().scenarios.length, MAX_SCENARIOS);
    assert.doesNotThrow(() => validateStudy(store.get()));
  });

  it('rejects unknown cells, ids, non-finite values and empty names', () => {
    const store = createStore(defaultStudy());
    assert.throws(() => store.setChange('s1', 'C46', 1));
    assert.throws(() => store.setChange('s1', '__proto__', 1));
    assert.throws(() => store.setChange('s1', 'A27', NaN));
    assert.throws(() => store.setChange('nope', 'A27', 1));
    assert.throws(() => store.addScenario('nope', 'x'));
    assert.throws(() => store.addScenario('NBM1', '   '));
    assert.throws(() => store.addScenario('NBM1', 'x'.repeat(201)));
    assert.throws(() => store.setComparisonColumn('nope', true));
    assert.deepEqual(store.get(), defaultStudy());
  });
});

