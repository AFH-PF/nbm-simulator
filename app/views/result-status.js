// What a screen reader is told when the results on a screen change. No DOM
// here: main.js asks after each render and puts the answer in its live region.

import { evaluate, evaluateSweep } from '../study/evaluate.js';
import { draftResults } from './screens/draft.js';
import { parseTyped } from './format.js';
import { valueText } from './parts.js';
import { solve } from './screens/goal.js';
import { defaultTexts, readRequest } from './screens/sweep.js';

/**
 * The results on screen now: `of` changes when they do, and `text` is what to
 * say about them. `text` is null where there are no results, because the screen
 * then shows why, as an alert. Null for a screen that announces nothing.
 *
 * `of` is made of numbers in model units, so a change of display setting or language,
 * which changes how results are written, is not a change of results.
 */
export function resultStatus(ctx) {
  const { ui, i18n, paradigm } = ctx;
  const item = ctx.scenario ?? paradigm;
  const inputs = ctx.store.inputsOf(item.id);
  const status = (what, text) => ({ screen: ui.screen, of: JSON.stringify([inputs, what]), text });
  if (paradigm.draft) {
    if (ui.screen !== 'paradigm') return null;
    // Typing changes the values all the time. What is said is how many results there are.
    const count = String(Object.keys(draftResults(paradigm).values).length);
    return { screen: ui.screen, of: JSON.stringify([paradigm.id, count]), text: i18n.t('draft.announce', { count }) };
  }
  switch (ui.screen) {
    case 'scenario': {
      if (!ctx.scenario) return null;
      const run = evaluate(inputs);
      return status(null, run.ok
        ? i18n.t('announce.scenario', { field: i18n.t('field.C46'), value: valueText(ctx, 'C46', run.results.C46, paradigm) })
        : null);
    }
    case 'goal': {
      const outcome = solve(inputs, parseTyped(ui.targetText, 'percent', i18n.locale), ui.instrument);
      if (outcome.error) return status(outcome.error, null);
      const { target, instrument } = outcome.solution;
      return status([target.value, ui.instrument], i18n.t('announce.goal', {
        field: i18n.t(`field.${ui.instrument}`), value: valueText(ctx, ui.instrument, instrument.to, paradigm),
      }));
    }
    case 'sweep': {
      const { cell, mode } = ui.sweep;
      const texts = { ...defaultTexts(cell, inputs[cell], i18n.locale), ...ui.sweep.texts };
      const read = readRequest(cell, mode, texts, i18n.locale);
      if (read.error) return status(read.error, null);
      const run = evaluateSweep(inputs, read.request);
      if (!run.ok) return status(run.code, null);
      return status([cell, run.points.map((point) => point.value)],
        i18n.t('announce.sweep', { count: String(run.points.length) }));
    }
    default:
      return null;
  }
}

/**
 * What to say now, or null. Nothing is said on arriving at a screen, or while
 * the results are the ones that were there before.
 * @param before the last `resultStatus`
 * @param now this one
 */
export function newsIn(before, now) {
  if (!before || !now || before.screen !== now.screen || before.of === now.of) return null;
  return now.text;
}
