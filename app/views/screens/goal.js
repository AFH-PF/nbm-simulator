import { GoalSeekError, goalSeek } from '../../engine/goal-seek.js';
import { evaluate } from '../../study/evaluate.js';
import { h } from '../dom.js';
import { equationRow } from '../equations.js';
import { explainer } from '../explainer.js';
import { GOAL_ROWS } from '../fields.js';
import { parseTyped } from '../format.js';
import {
  cellRef, changeTable, fieldName, header, nameOf, num, seg, tx, unit, unitLabel, warnings,
} from '../parts.js';
import { warningsForSolution } from '../warnings.js';

export const INSTRUMENTS = ['A18', 'A25', 'A9'];
const TARGET = 'C46';
const KNOWN_ERRORS = ['no-effect', 'no-solution', 'target-undefined', 'target-not-reached'];

/** A solution, or the key of the message that says why there is none. */
export function solve(inputs, value, instrument) {
  if (value === null) return { error: 'input.invalid' };
  const start = evaluate(inputs);
  if (!start.ok) {
    return { error: start.code === 'near-zero-multiplier-divisor' ? 'error.near-zero-multiplier-divisor' : 'error.inputs' };
  }
  try {
    return { solution: goalSeek(start.inputs, { target: TARGET, value, instrument }) };
  } catch (error) {
    if (!(error instanceof GoalSeekError)) throw error;
    return { error: KNOWN_ERRORS.includes(error.code) ? `goalError.${error.code}` : 'goalError.generic' };
  }
}

export function goalScreen(ctx) {
  const { paradigm } = ctx;
  const item = ctx.scenario ?? paradigm;
  const { instrument, targetText } = ctx.ui;
  const outcome = solve(ctx.store.inputsOf(item.id), parseTyped(targetText, 'percent', ctx.i18n.locale), instrument);
  const name = (cell) => [fieldName(ctx, cell), cellRef(ctx, cell)];
  const amount = (cell, value) => [num(ctx, cell, value), ' ', unit(ctx, cell, paradigm)];
  // Only a target that cannot be read is wrong in itself. Every other error is
  // about what the model can do with it.
  const invalid = outcome.error === 'input.invalid';

  let result;
  if (outcome.error) {
    result = h('p', { class: 'field-error', id: invalid && 'goal-target-error', role: 'alert' }, tx(ctx, outcome.error));
  } else {
    const { solution } = outcome;
    const { to, from, change } = solution.instrument;
    const codes = warningsForSolution(solution);
    result = h('div', { class: 'outcome' },
      warnings(ctx, codes),
      h('div', { class: `answer${codes.length > 0 ? ' bad' : ''}` },
        h('p', { class: 'k' }, tx(ctx, 'goal.required'), ' ', name(instrument)),
        h('p', { class: 'big' }, amount(instrument, to)),
        h('p', { class: 'd' }, num(ctx, instrument, change, { signed: true }), ' ', unit(ctx, instrument, paradigm),
          ' ', tx(ctx, 'goal.from'), ' ', amount(instrument, from))),
      h('div', { class: 'runs' },
        h('section', {}, h('h4', {}, tx(ctx, 'goal.inverse')),
          h('p', {}, fieldName(ctx, TARGET), ' ', amount(TARGET, solution.target.value), ' → ',
            fieldName(ctx, instrument), ' = ', amount(instrument, to))),
        h('section', {}, h('h4', {}, tx(ctx, 'goal.forward')),
          h('p', {}, fieldName(ctx, instrument), ' = ', amount(instrument, to), ' → ',
            fieldName(ctx, TARGET), ' ', amount(TARGET, solution.after.results[TARGET]), ' ',
            h('span', { class: 'ok' }, '✓ ', tx(ctx, 'goal.reproduced'))))),
      changeTable(ctx, {
        caption: ['goal.table'], rows: GOAL_ROWS, paradigm,
        before: solution.before.results, after: solution.after.results,
        heads: [tx(ctx, 'table.before'), tx(ctx, 'table.after'), tx(ctx, 'table.change')],
        below: (cell) => equationRow(ctx, cell, 4),
      }));
  }

  const info = explainer(ctx, 'goal', {
    paradigm, outcome, warned: !outcome.error && warningsForSolution(outcome.solution).length > 0,
  });

  return h('div', { class: 'work' },
    header(tx(ctx, 'goal.kicker', { name: nameOf(ctx, item) }), tx(ctx, 'goal.title')),
    info.intro(),
    h('div', { class: 'formula' },
      h('div', { class: 'f' }, h('span', { class: 'fk' }, tx(ctx, 'goal.set')),
        h('span', { class: 'beside' }, h('span', { class: 'fv' }, name(TARGET)), info.button(TARGET)), info.text(TARGET)),
      h('div', { class: 'f' },
        h('label', { class: 'fk', for: 'goal-target' }, tx(ctx, 'goal.to')),
        h('span', { class: 'ctl' },
          h('input', { id: 'goal-target', type: 'text', inputmode: 'decimal', autocomplete: 'off',
            value: targetText, 'data-action': 'goal-target',
            'aria-invalid': invalid && 'true',
            'aria-describedby': invalid ? 'goal-target-unit goal-target-error' : 'goal-target-unit' }),
          h('span', { class: 'unit', id: 'goal-target-unit' }, unitLabel(ctx, TARGET, paradigm)))),
      seg(ctx, {
        legend: tx(ctx, 'goal.by'), name: 'instrument', value: instrument, className: 'inst',
        options: INSTRUMENTS.map((cell) => ({ id: cell, content: name(cell) })),
        beside: info.button('goal.by'),
      }),
      info.text('goal.by')),
    result);
}
