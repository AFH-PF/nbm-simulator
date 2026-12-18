import { INPUT_CELLS } from '../../engine/nbm.js';
import { evaluate } from '../../study/evaluate.js';
import { MAX_SCENARIOS } from '../../study/study-file.js';
import { h } from '../dom.js';
import { equationRow } from '../equations.js';
import { explainer } from '../explainer.js';
import { RESULT_ROWS } from '../fields.js';
import { editableText } from '../format.js';
import {
  cellRef, changeTable, fieldName, header, infoRow, label, nameOf, num, tx, txWith, unit, unitLabel, unitText,
  warnings,
} from '../parts.js';
import { warningsFor } from '../warnings.js';

/**
 * Delete the Scenario on screen, once the person has said yes, and keep the
 * focus on the page. While another Scenario is left, the button that was
 * pressed is still there. After the last one it is gone, so the focus goes to
 * New Scenario.
 * @param render draws the page as it is now
 * @param find as `document.querySelector`
 */
export function deleteScenario(ctx, { render, find }) {
  // The Scenario that was next to it is picked, or the one before if it was the last.
  const own = ctx.state.scenarios.filter((s) => s.paradigmId === ctx.paradigm.id);
  const at = own.findIndex((s) => s.id === ctx.scenario.id);
  const next = own[at + 1] ?? own[at - 1] ?? null;
  ctx.store.removeScenario(ctx.scenario.id);
  ctx.ui.scenarioId = next === null ? null : next.id;
  render();
  if (!find('button[data-action="scenario-delete"]')) find('button[data-action="scenario-new"]')?.focus();
}

function field(ctx, info, scenario, cell) {
  const { paradigm } = ctx;
  const id = `in-${scenario.id}-${cell}`;
  const changed = Object.hasOwn(scenario.changes, cell);
  const rejected = ctx.ui.rejected.get(id);
  const value = changed ? scenario.changes[cell] : paradigm.inputs[cell];
  // What is written around the field, for someone who cannot see that it is there.
  const description = [
    unitText(ctx, cell, paradigm) !== '' && `${id}-unit`,
    rejected !== undefined && `${id}-error`,
    changed && `${id}-was`,
  ].filter(Boolean).join(' ');
  const name = h('label', { for: id }, fieldName(ctx, cell), cellRef(ctx, cell));
  const button = info.button(cell);
  return [h('div', { class: `field${changed ? ' changed' : ''}` },
    button ? h('div', { class: 'beside' }, name, button) : name,
    h('span', { class: 'ctl' },
      h('input', { id, type: 'text', inputmode: 'decimal', autocomplete: 'off',
        value: rejected ?? editableText(cell, value, ctx.i18n.locale),
        'data-action': 'input-cell', 'data-cell': cell,
        'aria-invalid': rejected !== undefined && 'true',
        'aria-describedby': description || null }),
      h('span', { class: 'unit', id: `${id}-unit` }, unitLabel(ctx, cell, paradigm))),
    rejected !== undefined && h('span', { class: 'field-error', id: `${id}-error`, role: 'alert' }, tx(ctx, 'input.invalid')),
    changed && h('span', { class: 'was', id: `${id}-was` },
      tx(ctx, 'scenario.changed', { paradigm: paradigm.id }), ' ',
      num(ctx, cell, paradigm.inputs[cell]), ' ', unit(ctx, cell, paradigm))),
  info.text(cell)];
}

export function scenarioScreen(ctx) {
  const { paradigm, scenario } = ctx;
  const scenarios = ctx.state.scenarios.filter((s) => s.paradigmId === paradigm.id);
  const full = ctx.state.scenarios.length >= MAX_SCENARIOS;
  const base = evaluate(ctx.store.inputsOf(paradigm.id));
  const run = scenario ? evaluate(ctx.store.inputsOf(scenario.id)) : null;

  const info = explainer(ctx, 'scenario', { paradigm, scenario, base, run });

  const work = [
    header(tx(ctx, 'scenario.kicker'), tx(ctx, 'scenario.title')),
    info.intro(),
    // Which Scenario is open is chosen under Working on. Here is what it is working on.
    h('p', { class: 'on' }, scenario
      ? txWith(ctx, 'scenario.on', { name: label(ctx, scenario), paradigm: label(ctx, paradigm) })
      : tx(ctx, scenarios.length > 0 ? 'scenario.choose' : 'scenario.none')),
    h('div', { class: 'actions manage' },
      // Not `disabled`: it becomes unavailable as it is pressed, and would drop the focus.
      h('button', { type: 'button', 'data-action': 'scenario-new',
        'aria-disabled': full && 'true', 'aria-describedby': full && 'scenario-full' }, tx(ctx, 'scenario.new')),
      scenario && h('button', { type: 'button', 'data-action': 'scenario-delete' }, tx(ctx, 'scenario.delete'))),
    // Always rendered, empty while there is room, so the live region exists.
    h('div', { role: 'status' }, full && h('p', { class: 'field-error', id: 'scenario-full' }, tx(ctx, 'scenario.full'))),
  ];

  if (scenario) {
    work.push(
      h('div', { class: 'field name' },
        h('label', { for: 'scenario-name' }, tx(ctx, 'scenario.name')),
        h('span', { class: 'ctl' }, h('input', { id: 'scenario-name', type: 'text', maxlength: 200,
          value: nameOf(ctx, scenario), 'data-action': 'scenario-name' }))),
      warnings(ctx, run.ok ? warningsFor(run.inputs, run.results) : []),
      h('div', { class: 'split' },
        h('div', {},
          h('h3', {}, tx(ctx, 'group.inputs'), ' ', h('span', { class: 'count' }, INPUT_CELLS.length)),
          h('div', { class: 'grid-in' }, INPUT_CELLS.map((cell) => field(ctx, info, scenario, cell)))),
        h('div', { class: 'live' },
          h('h3', {}, tx(ctx, 'scenario.results')),
          run.ok && base.ok
            ? changeTable(ctx, {
              caption: ['scenario.caption', { scenario: nameOf(ctx, scenario), paradigm: paradigm.id }],
              rows: RESULT_ROWS, paradigm, before: base.results, after: run.results,
              heads: [paradigm.id, tx(ctx, 'table.scenario'), tx(ctx, 'table.change')],
              beside: (cell) => info.button(cell),
              below: (cell) => [infoRow(info, cell, 4), equationRow(ctx, cell, 4)],
            })
            : h('p', { class: 'field-error', role: 'alert' },
              tx(ctx, run.code === 'near-zero-multiplier-divisor' ? 'error.near-zero-multiplier-divisor' : 'error.inputs')))));
  }
  return h('div', { class: 'work' }, work);
}
