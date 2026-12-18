// State of the open Study: its Paradigms, Scenarios and Comparison.
//
// This is the whole interface between the views and Study data. State holds
// inputs only, never results, and is plain JSON: `get()` returns a copy that
// can be written to a file as it is, and `replace()` takes one back.
//
//   { version: 3,
//     paradigms:  [{ id, nameKey | name, inputs, baseYear, currency, year?, workbook?, draft? }],
//     scenarios:  [{ id, paradigmId, nameKey | name, changes }],
//     comparison: { columns: [id, ...] },      // Paradigm or Scenario ids
//     study:      { nameKey | name, excluded: ['comparison'] or [], fullSheet?: true } }
//
// A Paradigm with `draft: true` is being made: it may lack inputs, price base
// year and currency (draft.js). It has no Scenarios and no column.

import { INPUT_CELLS } from '../engine/nbm.js';
import { BUILTIN_PARADIGMS } from './builtin.js';
import { isCurrency } from './currency.js';
import { draftMissing } from './draft.js';
import { MAX_PARADIGMS, MAX_SCENARIOS, VERSION, isYear } from './study-file.js';

/** The Study with the examples from the NBM report and mock-up, all of them in the Comparison. */
export function defaultStudy() {
  return structuredClone({
    version: VERSION,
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

/**
 * The Study of a first visit, and the one that **New Study** starts: the same
 * Paradigms and Scenarios, with nothing ticked in the Comparison.
 */
export function freshStudy() {
  return { ...defaultStudy(), comparison: { columns: [] } };
}

/**
 * The ids of the NBM report's example Scenarios that are in `state` as the app
 * made them: not deleted, renamed or changed, and with no other under its id.
 */
export function examplesIn(state) {
  const same = (a, b) => Object.keys(a).length === Object.keys(b).length
    && Object.keys(a).every((cell) => a[cell] === b[cell]);
  return defaultStudy().scenarios.filter((example) => state.scenarios.some((s) => s.id === example.id
    && s.paradigmId === example.paradigmId && s.nameKey === example.nameKey && same(s.changes, example.changes)))
    .map((example) => example.id);
}

export function createStore(initial = freshStudy()) {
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
  const isComplete = (id) => state.paradigms.some((p) => p.id === id && !p.draft);
  const draft = (id) => {
    const found = state.paradigms.find((p) => p.id === id && p.draft);
    if (!found) throw new Error('unknown-draft');
    return found;
  };

  // Everything that deleting a Paradigm would delete, or null if it cannot be
  // deleted: it is built in, it is not here, or it is the only one.
  const removalOf = (id) => {
    const paradigm = state.paradigms.find((p) => p.id === id);
    if (!paradigm || state.paradigms.length < 2 || BUILTIN_PARADIGMS.some((p) => p.id === id)) return null;
    const scenarios = state.scenarios.filter((s) => s.paradigmId === id);
    const own = new Set([id, ...scenarios.map((s) => s.id)]);
    return structuredClone({
      paradigm,
      scenarios,
      // The columns that will be removed from the Comparison. Its other columns stay.
      columns: state.comparison.columns.filter((column) => own.has(column)),
    });
  };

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

    /**
     * Start a new Paradigm. It is a draft until `saveDraft`.
     * @param {string} name
     * @param {string|null} from the id of a Paradigm to copy, or null for an empty one
     * @returns {string} the id of the draft
     */
    addDraft(name, from = null) {
      if (state.paradigms.length >= MAX_PARADIGMS) throw new Error('too-many-paradigms');
      const source = from === null ? null : state.paradigms.find((p) => p.id === from && !p.draft);
      if (from !== null && !source) throw new Error('unknown-paradigm');
      let n = 1;
      while (isItem(`P${n}`)) n += 1;
      const id = `P${n}`;
      // A copy has numbers of its own. Nothing of it is shared with the original.
      const copied = source ? {
        baseYear: source.baseYear, currency: source.currency,
        ...(source.year !== undefined && { year: source.year }), inputs: { ...source.inputs },
      } : { inputs: {} };
      state.paradigms.push({ id, name: cleanName(name), ...copied, draft: true });
      changed();
      return id;
    },

    /** Set one input of a draft; `null` leaves it without a value. */
    setDraftInput(id, cell, value) {
      const p = draft(id);
      if (!INPUT_CELLS.includes(cell)) throw new Error('unknown-input');
      if (value === null) {
        delete p.inputs[cell];
      } else {
        if (typeof value !== 'number' || !Number.isFinite(value)) throw new Error('not-finite');
        p.inputs[cell] = value + 0;
      }
      changed();
    },

    /** Set the name, year, price base year or currency of a draft; `null` removes all but the name. */
    setDraftField(id, field, value) {
      const p = draft(id);
      const valid = {
        year: isYear, baseYear: isYear, currency: isCurrency,
      };
      if (field === 'name') p.name = cleanName(value);
      else if (!Object.hasOwn(valid, field)) throw new Error('unknown-field');
      else if (value === null) delete p[field];
      else if (valid[field](value)) p[field] = value;
      else throw new Error('invalid-value');
      changed();
    },

    /** Make a draft that has everything into a Paradigm. */
    saveDraft(id) {
      const p = draft(id);
      if (!draftMissing(p).ready) throw new Error('draft-incomplete');
      p.inputs = Object.fromEntries(INPUT_CELLS.map((cell) => [cell, p.inputs[cell]]));
      delete p.draft;
      changed();
    },

    /**
     * What deleting this Paradigm would delete: `{ paradigm, scenarios, columns }`,
     * or null if it cannot be deleted. Show it, then pass it to `removeParadigm`.
     */
    removalOf,

    /**
     * Delete a Paradigm that is not built in, its Scenarios and their columns in the
     * Comparison. Takes what the person confirmed, and deletes nothing if that
     * is no longer exactly what would be deleted.
     */
    removeParadigm(confirmed) {
      const id = confirmed?.paradigm?.id;
      const current = removalOf(id);
      if (current === null) throw new Error('not-removable');
      if (JSON.stringify(current) !== JSON.stringify(confirmed)) throw new Error('removal-changed');
      const gone = new Set([id, ...current.scenarios.map((s) => s.id)]);
      state.comparison.columns = state.comparison.columns.filter((c) => !gone.has(c));
      state.paradigms = state.paradigms.filter((p) => p.id !== id);
      state.scenarios = state.scenarios.filter((s) => s.paradigmId !== id);
      changed();
    },

    addScenario(paradigmId, name) {
      if (!isComplete(paradigmId)) throw new Error('unknown-paradigm');
      // One more, and the Study would not validate: not as a file, and not after a reload.
      if (state.scenarios.length >= MAX_SCENARIOS) throw new Error('too-many-scenarios');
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
      if (!isComplete(id) && !state.scenarios.some((s) => s.id === id)) throw new Error('unknown-item');
      const others = state.comparison.columns.filter((c) => c !== id);
      state.comparison.columns = included ? [...others, id] : others;
      changed();
    },

    setIncluded(id, included) {
      // Which Paradigms and Scenarios are in the report is which are in the Comparison: `setComparisonColumn`.
      if (id !== 'comparison') throw new Error('unknown-item');
      const others = state.study.excluded.filter((c) => c !== id);
      state.study.excluded = included ? others : [...others, id];
      changed();
    },

    /** Whether the report has the full sheet of each Paradigm and Scenario. Off is the absence of the key. */
    setFullSheet(on) {
      if (on) state.study.fullSheet = true;
      else delete state.study.fullSheet;
      changed();
    },
  };
}
