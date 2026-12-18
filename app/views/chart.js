// Horizontal bar charts. `chart` is the one on the screens, from mock-up A, with
// the values listed underneath. `reportBars` is the one in the printed report.

import { h } from './dom.js';
import { badMark, cellRef, fieldName, num, svgTx, tx, unit } from './parts.js';
import { formatCell } from './format.js';

/** Where the bars go, as percentages of the chart's width. All of `items` share one scale. */
function scaleOf(items) {
  const values = items.map((item) => item.value ?? 0);
  const low = Math.min(0, ...values);
  const span = Math.max(0, ...values) - low || 1;
  const pc = (x) => `${((x / span) * 100).toFixed(3)}%`;
  return {
    zero: pc(-low),
    bar: (value) => ({ x: pc(Math.min(0, value) - low), width: pc(Math.abs(value)) }),
  };
}

const hatch = (id) => h('defs', {},
  h('pattern', { id, width: 7, height: 7, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' },
    h('line', { x1: 0, y1: 0, x2: 0, y2: 7, class: 'hatch' })));

/**
 * @param {Array<{name: string, label, svg, value: number|null, bad: boolean}>} items
 *   `name` is plain text. `label` and `svg` are the same name as it is shown in
 *   the list and in the drawing, with the marks for draft text.
 */
export function chart(ctx, cell, paradigm, items, idSuffix) {
  const scale = scaleOf(items);
  const hatchId = `hatch-${idSuffix}`;
  return h('figure', { class: 'chart' },
    h('figcaption', {}, fieldName(ctx, cell), cellRef(ctx, cell), ' ', unit(ctx, cell, paradigm)),
    h('div', { class: 'plot' },
      h('svg', { width: '100%', height: items.length * 58, role: 'group', 'aria-label': ctx.i18n.t('chart.label') },
        hatch(hatchId),
        h('line', { x1: scale.zero, x2: scale.zero, y1: 20, y2: '100%', class: 'zero' }),
        items.map((item, i) => {
          const box = { ...scale.bar(item.value ?? 0), y: i * 58 + 25, height: 18, rx: 4 };
          return h('g', { class: item.bad ? 'bad' : null },
            h('text', { x: 0, y: i * 58 + 16, class: 'lab' },
              item.bad ? [item.svg, ' — ⚠ ', svgTx(ctx, 'warning.implausible')] : item.svg),
            h('rect', { ...box, class: 'bar' },
              h('title', {}, `${item.name}: ${formatCell(cell, item.value, ctx.display.digits, ctx.i18n.locale) ?? ctx.i18n.t('value.undefined')}`)),
            item.bad && h('rect', { ...box, fill: `url(#${hatchId})`, 'aria-hidden': 'true' }));
        }))),
    h('ul', { class: 'chart-values' }, items.map((item) => h('li', { class: item.bad ? 'bad' : null },
      h('span', {}, item.label), ' ', h('b', {}, num(ctx, cell, item.value))))));
}

/**
 * In place of `chart` when the amounts are in different currencies, which have
 * no scale in common: the values alone, each with its own unit.
 *
 * @param {Array<{label, value: number|null, bad: boolean, paradigm: object}>} items
 */
export function valuesByCurrency(ctx, cell, items) {
  return h('figure', { class: 'chart' },
    h('figcaption', {}, fieldName(ctx, cell), cellRef(ctx, cell)),
    h('p', { class: 'note' }, tx(ctx, 'chart.currencies')),
    h('ul', { class: 'chart-values' }, items.map((item) => h('li', { class: item.bad ? 'bad' : null },
      h('span', {}, item.label, item.bad && badMark(ctx)), ' ',
      h('b', {}, num(ctx, cell, item.value), item.value !== null && [' ', unit(ctx, cell, item.paradigm)])))));
}

/**
 * The bars of the chart in the report, one element per bar: a page can end
 * between two of them, and a long name wraps instead of running off the paper.
 * Name and value are text, so the drawing itself says nothing more.
 *
 * @param {Array<{label, value: number|null, bad: boolean}>} items
 */
export function reportBars(ctx, cell, items) {
  const scale = scaleOf(items);
  return items.map((item, i) => {
    const box = { ...scale.bar(item.value ?? 0), y: 0, height: 12, rx: 3 };
    return h('div', { class: `bar-row${item.bad ? ' bad' : ''}` },
      h('div', { class: 'bar-head' },
        h('span', {}, item.label, item.bad && badMark(ctx)),
        h('b', {}, num(ctx, cell, item.value))),
      h('svg', { width: '100%', height: 12, 'aria-hidden': 'true' },
        item.bad && hatch(`hatch-report-${i}`),
        h('rect', { ...box, class: 'bar' }),
        item.bad && h('rect', { ...box, fill: `url(#hatch-report-${i})` }),
        h('line', { x1: scale.zero, x2: scale.zero, y1: 0, y2: '100%', class: 'zero' })));
  });
}
