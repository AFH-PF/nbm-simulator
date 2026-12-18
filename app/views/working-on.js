// "Working on": the one list that picks the Paradigm, and if the person likes
// one of its Scenarios, for the screens that work on one of them.

import { BUILTIN_PARADIGMS } from '../study/builtin.js';
import { evaluate } from '../study/evaluate.js';
import { h } from './dom.js';
import { nameOf, tx } from './parts.js';
import { warningsFor } from './warnings.js';

/** The screens that work on the Paradigm or Scenario picked here. */
export const SCREENS_WORKING_ON = Object.freeze(['paradigm', 'scenario', 'goal', 'sweep']);

const BUILTIN_IDS = new Set(BUILTIN_PARADIGMS.map((p) => p.id));

/**
 * The Paradigm and the Scenario that the person has picked, from the state and
 * what is on screen. The Scenario is null when none of the Paradigm's is picked.
 */
export function selection(state, ui) {
  const paradigm = state.paradigms.find((p) => p.id === ui.paradigmId) ?? state.paradigms[0];
  const scenario = state.scenarios.find((s) => s.id === ui.scenarioId && s.paradigmId === paradigm.id) ?? null;
  return { paradigm, scenario };
}

/**
 * What picking `value` in the list does to the selection, or null if `value` is
 * not an option. Values come from the page, so they are checked.
 */
export function choose(state, value) {
  if (typeof value !== 'string') return null;
  const id = value.slice(2);
  if (value.startsWith('p:') && state.paradigms.some((p) => p.id === id)) return { paradigmId: id, scenarioId: null };
  const scenario = value.startsWith('s:') && state.scenarios.find((s) => s.id === id);
  return scenario ? { paradigmId: scenario.paradigmId, scenarioId: scenario.id } : null;
}

/** The text of a Paradigm in the list: what economy it is, in which year, and in which prices and money. */
export function paradigmLine(ctx, paradigm) {
  const builtIn = BUILTIN_IDS.has(paradigm.id) && paradigm.nameKey;
  const name = builtIn ? ctx.i18n.t(`paradigm.country.${paradigm.id}`) : nameOf(ctx, paradigm);
  const { year, baseYear, currency } = paradigm;
  return ctx.i18n.t(year === undefined || year === null ? 'working.lineNoYear' : 'working.line', { name, year, baseYear, currency });
}

/** Whether the results of a Scenario carry a warning. */
function flagged(ctx, scenario) {
  const run = evaluate(ctx.store.inputsOf(scenario.id));
  return run.ok && warningsFor(run.inputs, run.results).length > 0;
}

/** The list, with a label. Its options are plain text, which is all an option can hold. */
export function workingOn(ctx) {
  const { state, ui } = ctx;
  const { paradigm, scenario } = selection(state, ui);
  const option = (value, text, picked) => h('option', { value, selected: picked }, text);
  const group = (key, paradigms) => paradigms.length > 0 && h('optgroup', { label: ctx.i18n.t(key) },
    paradigms.map((p) => [
      option(`p:${p.id}`, paradigmLine(ctx, p), p.id === paradigm.id && scenario === null),
      state.scenarios.filter((s) => s.paradigmId === p.id).map((s) => option(`s:${s.id}`,
        // Indented, so that a Scenario stands under its Paradigm.
        `\u00a0\u00a0\u00a0\u00a0${ctx.i18n.t('working.scenario', { name: nameOf(ctx, s) })}${flagged(ctx, s) ? ` ⚠ ${ctx.i18n.t('warning.mark')}` : ''}`,
        scenario !== null && s.id === scenario.id)),
    ]));
  return h('div', { class: 'working' },
    h('label', { for: 'working-on' }, tx(ctx, 'working.label')),
    h('select', { id: 'working-on', 'data-action': 'working', 'aria-describedby': 'working-hint' },
      group('working.workbooks', state.paradigms.filter((p) => BUILTIN_IDS.has(p.id))),
      group('working.imported', state.paradigms.filter((p) => !BUILTIN_IDS.has(p.id)))),
    h('span', { class: 'vh', id: 'working-hint' }, ctx.i18n.t('working.hint')));
}
