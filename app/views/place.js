// The place a person is at in this tab: the screen, the Paradigm and Scenario,
// and the choices on Goal seek, Sweep and Comparison. It is kept in
// sessionStorage, so it survives a reload of the tab, is each tab's own and goes
// when the tab is closed. Nothing typed is kept. A stored value is untrusted, and
// each part of it is used only if it is valid in the Study as it is now.

import { INPUT_CELLS } from '../engine/nbm.js';
import { CHART_CELLS, GOAL_ROWS } from './fields.js';
import { SCREENS } from './page.js';
import { INSTRUMENTS } from './screens/goal.js';
import { START } from './working-on.js';

export const PLACE_KEY = 'nbm.place';
/** Well over the longest text that the app writes: an id has at most 64 characters. */
const MAX_LENGTH = 2000;

const browser = () => window.sessionStorage;

/** The part of `ui` that is kept. */
const placeOf = ({ screen, paradigmId, scenarioId, instrument, measure, mode, base, sweep }) => ({
  screen, paradigmId, scenarioId, instrument, measure, mode, base,
  sweep: { cell: sweep.cell, mode: sweep.mode, measure: sweep.measure },
});

const isObject = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);

function storedText(storage) {
  try {
    return storage().getItem(PLACE_KEY);
  } catch {
    return null; // storage is blocked
  }
}

function parse(text) {
  if (typeof text !== 'string' || text.length > MAX_LENGTH) return {};
  try {
    const value = JSON.parse(text);
    return isObject(value) ? value : {};
  } catch {
    return {};
  }
}

/**
 * What is on screen after a load.
 * @param start what it would be with nothing stored, see `atStart`
 * @param state the Study, after it has been restored
 * @returns `start`, with each part of the stored place that is valid in `state`
 */
export function restorePlace(start, state, storage = browser) {
  const stored = parse(storedText(storage));
  const sweep = isObject(stored.sweep) ? stored.sweep : {};
  const pick = (value, allowed, fallback) => (allowed.includes(value) ? value : fallback);
  const paradigmId = pick(stored.paradigmId, state.paradigms.map((p) => p.id), start.paradigmId);
  // null is a choice too: the Paradigm with none of its Scenarios picked.
  const scenarios = state.scenarios.filter((s) => s.paradigmId === paradigmId).map((s) => s.id);
  return {
    ...start,
    screen: pick(stored.screen, [START, ...Object.keys(SCREENS)], start.screen),
    paradigmId,
    scenarioId: pick(stored.scenarioId, [null, ...scenarios], start.scenarioId),
    instrument: pick(stored.instrument, INSTRUMENTS, start.instrument),
    measure: pick(stored.measure, CHART_CELLS, start.measure),
    mode: pick(stored.mode, ['values', 'difference'], start.mode),
    base: pick(stored.base, state.comparison.columns, start.base),
    sweep: {
      ...start.sweep,
      cell: pick(sweep.cell, INPUT_CELLS, start.sweep.cell),
      mode: pick(sweep.mode, ['range', 'list'], start.sweep.mode),
      measure: pick(sweep.measure, GOAL_ROWS, start.sweep.measure),
    },
  };
}

/**
 * Keeps the place of this tab up to date.
 * @param ui what is on screen, after `restorePlace`
 */
export function placeKeeper(ui, storage = browser) {
  // With nothing stored, nothing is written until the place changes.
  let last = storedText(storage) ?? JSON.stringify(placeOf(ui));
  return {
    /** Write the place, if it has changed. */
    keep() {
      const text = JSON.stringify(placeOf(ui));
      if (text === last) return;
      last = text;
      try {
        storage().setItem(PLACE_KEY, text);
      } catch {
        // Storage can be switched off. A reload then starts as a visit does.
      }
    },
    /** Remove what is stored. The next change is written again. */
    clear() {
      try {
        storage().removeItem(PLACE_KEY);
      } catch {
        // There is nothing that could have been stored.
      }
    },
  };
}
