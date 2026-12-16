// State of the open Study: its Paradigms, Scenarios and Comparison.
//
// This is the whole interface between the views and Study data. State holds
// inputs only, never results, and is plain JSON: `get()` returns a copy that
// can be written to a file as it is, and `replace()` takes one back.
//
//   { version: 1,
//     paradigms:  [{ id, nameKey | name, inputs, baseYear, year?, workbook? }],
//     scenarios:  [{ id, paradigmId, nameKey | name, changes }],
//     comparison: { columns: [id, ...] },      // Paradigm or Scenario ids
//     study:      { nameKey | name, excluded: [id | 'comparison', ...] } }

import { INPUT_CELLS } from '../engine/nbm.js';
import { BUILTIN_PARADIGMS } from './builtin.js';

/** The Study the app opens with: the examples from the NBM report and mock-up. */
export function defaultStudy() {
  return structuredClone({
    version: 1,
    paradigms: BUILTIN_PARADIGMS,
    scenarios: [
      { id: 's1', paradigmId: 'NBM1', nameKey: 'scenario.higherRate', changes: { A27: 0.0688 } },
      { id: 's2', paradigmId: 'NBM1', nameKey: 'scenario.higherRateInvestment',
        changes: { A18: 107108000000 + 48192891949, A27: 0.0688 } },
      { id: 's3', paradigmId: 'NBM1', nameKey: 'scenario.investment50',
        changes: { A18: 157108000000 } },
    ],
    comparison: { columns: ['NBM1', 's1', 's2', 's3'] },
    study: { nameKey: 'study.default', excluded: [] },
  });
}

export function createStore(initial = defaultStudy()) {
  let state = structuredClone(initial);
  const listeners = new Set();
  const changed = () => listeners.forEach((listener) => listener());

  const scenario = (id) => {
    const found = state.scenarios.find((s) => s.id === id);
    if (!found) throw new Error('unknown-scenario');
    return found;
  };
  const cleanName = (name) => {
    if (typeof name !== 'string' || name.trim() === '' || name.length > 200) {
      throw new Error('invalid-name');
    }
    return name.trim();
  };
  const isItem = (id) => state.paradigms.some((p) => p.id === id)
    || state.scenarios.some((s) => s.id === id);

  return {
    get: () => structuredClone(state),

    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },

    replace(next) {
      state = structuredClone(next);
      changed();
    },

    /** The 19 inputs of a Paradigm, or of a Scenario with its changes applied. */
    inputsOf(id) {
      const s = state.scenarios.find((candidate) => candidate.id === id);
      const p = state.paradigms.find((candidate) => candidate.id === (s ? s.paradigmId : id));
      if (!p) throw new Error('unknown-item');
      return { ...p.inputs, ...(s ? s.changes : {}) };
    },

    addParadigm(paradigm) {
      if (isItem(paradigm.id)) throw new Error('duplicate-id');
      state.paradigms.push(structuredClone(paradigm));
      changed();
    },

    addScenario(paradigmId, name) {
      if (!state.paradigms.some((p) => p.id === paradigmId)) throw new Error('unknown-paradigm');
      let n = 1;
      while (isItem(`s${n}`)) n += 1;
      const id = `s${n}`;
      state.scenarios.push({ id, paradigmId, name: cleanName(name), changes: {} });
      changed();
      return id;
    },

    renameScenario(id, name) {
      const s = scenario(id);
      s.name = cleanName(name);
      delete s.nameKey;
      changed();
    },

    removeScenario(id) {
      scenario(id);
      state.scenarios = state.scenarios.filter((s) => s.id !== id);
      state.comparison.columns = state.comparison.columns.filter((c) => c !== id);
      state.study.excluded = state.study.excluded.filter((c) => c !== id);
      changed();
    },

    /** Set one changed input of a Scenario; `null` returns it to the Paradigm's value. */
    setChange(id, cell, value) {
      const s = scenario(id);
      if (!INPUT_CELLS.includes(cell)) throw new Error('unknown-input');
      if (value === null) {
        delete s.changes[cell];
      } else {
        if (typeof value !== 'number' || !Number.isFinite(value)) throw new Error('not-finite');
        s.changes[cell] = value + 0; // -0 is 0, as it will be after saving
      }
      changed();
    },

    setComparisonColumn(id, included) {
      if (!isItem(id)) throw new Error('unknown-item');
      const others = state.comparison.columns.filter((c) => c !== id);
      state.comparison.columns = included ? [...others, id] : others;
      changed();
    },

    setIncluded(id, included) {
      if (id !== 'comparison' && !isItem(id)) throw new Error('unknown-item');
      const others = state.study.excluded.filter((c) => c !== id);
      state.study.excluded = included ? others : [...others, id];
      changed();
    },
  };
}
