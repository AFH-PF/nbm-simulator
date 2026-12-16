// Horizontal bar chart from mock-up A, with the values listed underneath.

import { h } from './dom.js';
import { cellRef, fieldName, num, svgTx, unit } from './parts.js';
import { formatCell } from './format.js';

/**
 * @param {Array<{name: string, label, svg, value: number|null, bad: boolean}>} items
 *   `name` is plain text. `label` and `svg` are the same name as it is shown in
 *   the list and in the drawing, with the marks for draft text.
 */
export function chart(ctx, cell, paradigm, items, idSuffix) {
  const values = items.map((item) => item.value ?? 0);
  const low = Math.min(0, ...values);
  const span = Math.max(0, ...values) - low || 1;
  const at = (x) => ((x - low) / span) * 100;
  const pc = (x) => `${x.toFixed(3)}%`;
  const hatchId = `hatch-${idSuffix}`;
  return h('figure', { class: 'chart' },
    h('figcaption', {}, fieldName(ctx, cell), cellRef(ctx, cell), ' ', unit(ctx, cell, paradigm)),
    h('div', { class: 'plot' },
      h('svg', { width: '100%', height: items.length * 58, role: 'group', 'aria-label': ctx.i18n.t('chart.label') },
        h('defs', {}, h('pattern', { id: hatchId, width: 7, height: 7, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' },
          h('line', { x1: 0, y1: 0, x2: 0, y2: 7, class: 'hatch' }))),
        h('line', { x1: pc(at(0)), x2: pc(at(0)), y1: 20, y2: '100%', class: 'zero' }),
        items.map((item, i) => {
          const value = item.value ?? 0;
          const box = { x: pc(at(Math.min(0, value))), y: i * 58 + 25, width: pc((Math.abs(value) / span) * 100), height: 18, rx: 4 };
          return h('g', { class: item.bad ? 'bad' : null },
            h('text', { x: 0, y: i * 58 + 16, class: 'lab' },
              item.bad ? [item.svg, ' — ⚠ ', svgTx(ctx, 'warning.implausible')] : item.svg),
            h('rect', { ...box, class: 'bar' },
              h('title', {}, `${item.name}: ${formatCell(cell, item.value, ctx.role, ctx.i18n.locale) ?? ctx.i18n.t('value.undefined')}`)),
            item.bad && h('rect', { ...box, fill: `url(#${hatchId})`, 'aria-hidden': 'true' }));
        }))),
    h('ul', { class: 'chart-values' }, items.map((item) => h('li', { class: item.bad ? 'bad' : null },
      h('span', {}, item.label), ' ', h('b', {}, num(ctx, cell, item.value))))));
}
