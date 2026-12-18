// "Working on": the one list that picks the Paradigm, and if the person likes
// one of its Scenarios, for the screens that work on one of them. Its first
// item opens "Choose a Paradigm".

import { evaluate } from '../study/evaluate.js';
import { h } from './dom.js';
import { isBuiltin, paradigmGroups } from './paradigm-groups.js';
import { label, nameOf, tx, txWith } from './parts.js';
import { warningsFor } from './warnings.js';

/** The screen "Choose a Paradigm". It is not one of the tabs. */
export const START = 'start';

/** The screens that work on the Paradigm or Scenario picked here. */
export const SCREENS_WORKING_ON = Object.freeze(['paradigm', 'scenario', 'goal', 'sweep']);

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
 * What picking `value` in the list does to what is on screen, or null if `value`
 * is not an option. Values come from the page, so they are checked.
 */
export function choose(state, value) {
  if (typeof value !== 'string') return null;
  if (value === START) return { screen: START };
  const id = value.slice(2);
  if (value.startsWith('p:') && state.paradigms.some((p) => p.id === id)) return { paradigmId: id, scenarioId: null };
  const scenario = value.startsWith('s:') && state.scenarios.find((s) => s.id === id);
  return scenario ? { paradigmId: scenario.paradigmId, scenarioId: scenario.id } : null;
}

/** The key of the line of a Paradigm, and what fills it in, with `name` as it is to be written. */
function lineOf(paradigm, name) {
  const { year, baseYear, currency } = paradigm;
  if (paradigm.draft) return ['working.lineDraft', { name }];
  return [year === undefined || year === null ? 'working.lineNoYear' : 'working.line', { name, year, baseYear, currency }];
}

/** The key of the name in a line: a built-in Paradigm is named by its economy alone, as the line has the years. */
const countryKey = (paradigm) => isBuiltin(paradigm) && paradigm.nameKey && `paradigm.country.${paradigm.id}`;

/** The text of a Paradigm in the list: what economy it is, in which year, and in which prices and money. */
export function paradigmLine(ctx, paradigm) {
  const key = countryKey(paradigm);
  return ctx.i18n.t(...lineOf(paradigm, key ? ctx.i18n.t(key) : nameOf(ctx, paradigm)));
}

/** As `paradigmLine`, on the page, where draft translation is marked. */
export function paradigmLineMarked(ctx, paradigm) {
  const key = countryKey(paradigm);
  return txWith(ctx, ...lineOf(paradigm, key ? tx(ctx, key) : label(ctx, paradigm)));
}

/** Whether the results of a Scenario carry a warning. */
export function flagged(ctx, scenario) {
  const run = evaluate(ctx.store.inputsOf(scenario.id));
  return run.ok && warningsFor(run.inputs, run.results).length > 0;
}

/** The list, with a label. Its options are plain text, which is all an option can hold. */
export function workingOn(ctx) {
  const { state, ui } = ctx;
  const { paradigm, scenario } = selection(state, ui);
  const option = (value, text, picked) => h('option', { value, selected: picked }, text);
  const group = ({ title, paradigms }) => paradigms.length > 0 && h('optgroup', { label: ctx.i18n.t(title) },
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
      option(START, ctx.i18n.t('working.start'), false),
      paradigmGroups(state.paradigms).map(group)),
    h('span', { class: 'vh', id: 'working-hint' }, ctx.i18n.t('working.hint')));
}
