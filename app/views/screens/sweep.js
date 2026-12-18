import { INPUT_CELLS } from '../../engine/nbm.js';
import { evaluateSweep } from '../../study/evaluate.js';
import { chart } from '../chart.js';
import { h } from '../dom.js';
import { equationList } from '../equations.js';
import { explainer } from '../explainer.js';
import { GOAL_ROWS, KIND } from '../fields.js';
import { editableText, formatCell, parseTyped } from '../format.js';
import {
  badMark, cellRef, fieldName, header, infoRow, nameOf, num, seg, svgNum, svgTx, tx, unit, unitLabel, unitOf, unitText,
  warnings,
} from '../parts.js';
import { warningsFor } from '../warnings.js';

/** Most values one sweep on screen may have: each is a table row and a bar. */
export const MAX_VALUES = 50;

/** What the fields start with: 20% either side of the current value. */
export function defaultTexts(cell, value, locale) {
  const text = (factor) => editableText(cell, value * factor, locale);
  return { from: text(0.8), to: text(1.2), count: '5', list: [text(0.8), text(1), text(1.2)].join('; ') };
}

/** The request for the engine, or the key of the message that says what to fix. */
export function readRequest(cell, mode, texts, locale) {
  const read = (text) => parseTyped(text, KIND[cell], locale);
  if (mode === 'list') {
    const parts = texts.list.split(';').filter((part) => part.trim() !== '');
    if (parts.length > MAX_VALUES) return { error: 'sweep.tooMany' };
    const values = parts.map(read);
    if (values.length === 0 || values.includes(null)) return { error: 'sweep.invalidList' };
    return { request: { cell, values } };
  }
  const from = read(texts.from);
  const to = read(texts.to);
  if (from === null || to === null) return { error: 'input.invalid' };
  if (!/^\s*\d+\s*$/.test(texts.count) || Number(texts.count) < 2) return { error: 'sweep.invalidCount' };
  if (Number(texts.count) > MAX_VALUES) return { error: 'sweep.tooMany' };
  return { request: { cell, from, to, count: Number(texts.count) } };
}

function controls(ctx, info, texts) {
  const { cell, mode } = ctx.ui.sweep;
  const showCells = ctx.display.addresses;
  const unitShown = unitText(ctx, cell, ctx.paradigm) !== '';
  const box = (key, inputmode, after) => h('div', { class: 'f' },
    h('label', { class: 'fk', for: `sweep-${key}` }, tx(ctx, `sweep.${key}`)),
    h('span', { class: 'ctl' },
      h('input', { id: `sweep-${key}`, type: 'text', inputmode, autocomplete: 'off',
        value: texts[key], 'data-action': 'sweep-text', 'data-key': key,
        'aria-describedby': after && unitShown && `sweep-${key}-unit` }),
      after && h('span', { class: 'unit', id: `sweep-${key}-unit` }, after)));
  return h('div', { class: 'formula' },
    h('div', { class: 'f' },
      h('span', { class: 'beside' },
        h('label', { class: 'fk', for: 'sweep-cell' }, tx(ctx, 'sweep.vary')), info.button(cell)),
      h('select', { id: 'sweep-cell', 'data-action': 'sweep-cell' },
        INPUT_CELLS.map((option) => h('option', { value: option, selected: option === cell },
          ctx.i18n.t(`field.${option}`) + (showCells ? ` (${option})` : '')))),
      // Last, so that opening it moves nothing that was before it.
      info.text(cell)),
    seg(ctx, {
      legend: tx(ctx, 'sweep.mode'), name: 'sweep-mode', value: mode,
      options: ['range', 'list'].map((id) => ({ id, content: tx(ctx, `sweep.${id}`) })),
    }),
    mode === 'list'
      ? h('div', { class: 'sweep-fields list' }, box('list', 'text', unitLabel(ctx, cell, ctx.paradigm)),
        h('p', { class: 'note' }, tx(ctx, 'sweep.listHint')))
      : h('div', { class: 'sweep-fields' },
        box('from', 'decimal', unitLabel(ctx, cell, ctx.paradigm)),
        box('to', 'decimal', unitLabel(ctx, cell, ctx.paradigm)),
        box('count', 'numeric', null)));
}

function table(ctx, info, points) {
  const { cell } = ctx.ui.sweep;
  const { paradigm } = ctx;
  const opened = GOAL_ROWS.map((result) => infoRow(info, result, GOAL_ROWS.length + 1)).filter(Boolean);
  return h('div', { class: 'scroll', tabindex: 0, role: 'region', 'aria-label': ctx.i18n.t('sweep.table') },
    h('table', { class: 'pivot' },
      h('caption', {}, tx(ctx, 'sweep.table')),
      h('thead', {}, h('tr', {},
        h('th', { scope: 'col' }, fieldName(ctx, cell), cellRef(ctx, cell), unit(ctx, cell, paradigm)),
        GOAL_ROWS.map((result) => h('th', { scope: 'col' }, fieldName(ctx, result), cellRef(ctx, result),
          info.button(result), unit(ctx, result, paradigm))))),
      // Under the head, the text of an ⓘ in one of the column heads.
      opened.length > 0 && h('tbody', {}, opened),
      h('tbody', {}, points.map((point) => {
        const head = [num(ctx, cell, point.value)];
        if (point.error !== null) {
          return h('tr', {}, h('th', { scope: 'row' }, head),
            h('td', { colspan: GOAL_ROWS.length, class: 'bad' },
              tx(ctx, point.error === 'near-zero-multiplier-divisor' ? 'sweep.nearZero' : 'error.inputs')));
        }
        const bad = point.codes.length > 0;
        return h('tr', {},
          h('th', { scope: 'row', class: bad ? 'bad' : null }, head, bad && badMark(ctx)),
          GOAL_ROWS.map((result) => h('td', { class: bad ? 'bad' : null }, num(ctx, result, point.results[result]))));
      }))));
}

export function sweepScreen(ctx) {
  const item = ctx.scenario ?? ctx.paradigm;
  const { cell, mode, measure } = ctx.ui.sweep;
  const inputs = ctx.store.inputsOf(item.id);
  const texts = { ...defaultTexts(cell, inputs[cell], ctx.i18n.locale), ...ctx.ui.sweep.texts };
  const read = readRequest(cell, mode, texts, ctx.i18n.locale);
  const run = read.error ? null : evaluateSweep(inputs, read.request);

  const points = !run?.ok ? null : run.points.map((point) => ({
    ...point,
    codes: point.error === null ? warningsFor({ ...inputs, [cell]: point.value }, point.results) : [],
  }));
  const info = explainer(ctx, 'sweep', { paradigm: ctx.paradigm, cell, measure, points });

  let result;
  if (read.error) {
    result = h('p', { class: 'field-error', role: 'alert' }, tx(ctx, read.error, { max: MAX_VALUES }));
  } else if (!run.ok) {
    result = h('p', { class: 'field-error', role: 'alert' },
      tx(ctx, run.code === 'near-zero-multiplier-divisor' ? 'error.near-zero-multiplier-divisor' : 'error.inputs'));
  } else {
    result = h('div', { class: 'outcome' },
      warnings(ctx, [...new Set(points.flatMap((point) => point.codes))]),
      table(ctx, info, points),
      equationList(ctx, GOAL_ROWS),
      h('div', { class: 'chartbox' },
        seg(ctx, {
          legend: tx(ctx, 'compare.chart'), name: 'sweep-measure', value: measure, className: 'measure',
          options: GOAL_ROWS.map((id) => ({ id, content: fieldName(ctx, id) })),
        }),
        chart(ctx, measure, ctx.paradigm, points.filter((point) => point.error === null).map((point) => {
          return {
            name: `${formatCell(cell, point.value, ctx.display.digits, ctx.i18n.locale)} ${unitText(ctx, cell, ctx.paradigm)}`.trim(),
            label: [num(ctx, cell, point.value), ' ', unitLabel(ctx, cell, ctx.paradigm)],
            svg: [svgNum(ctx, cell, point.value), ' ', svgTx(ctx, ...unitOf(cell, ctx.paradigm))],
            value: point.results[measure], bad: point.codes.length > 0,
          };
        }), 'sweep')));
  }

  return h('div', { class: 'work' },
    header(tx(ctx, 'sweep.kicker', { name: nameOf(ctx, item) }), tx(ctx, 'sweep.title')),
    info.intro(), controls(ctx, info, texts), result);
}
