import { INPUT_CELLS } from '../../engine/nbm.js';
import { evaluate } from '../../study/evaluate.js';
import { chart } from '../chart.js';
import { h } from '../dom.js';
import { CHART_CELLS, COMPARISON_ROWS, KIND, PRICE_INDEX } from '../fields.js';
import {
  badMark, cellRef, columnUnit, difference, fieldName, header, inspector, label, nameOf, num, seg, svgLabel, tx, unit,
  warnings,
} from '../parts.js';
import { warningsFor } from '../warnings.js';

/** The Paradigms and Scenarios of the Comparison, evaluated, in column order. */
export function comparisonColumns(ctx) {
  return ctx.state.comparison.columns.map((id) => {
    const scenario = ctx.state.scenarios.find((s) => s.id === id);
    const paradigm = ctx.state.paradigms.find((p) => p.id === (scenario ? scenario.paradigmId : id));
    const run = evaluate(ctx.store.inputsOf(id));
    const codes = run.ok ? warningsFor(run.inputs, run.results) : [];
    return { id, item: scenario ?? paradigm, scenario, paradigm, run,
      results: run.ok ? run.results : {}, codes, bad: codes.length > 0 };
  });
}

const valueOf = (column, cell) => column.results[cell] ?? null;

/** Base-year prices of different years cannot be subtracted or share a unit, and nor can price indexes. */
export function sameUnit(cell, a, b) {
  const baseYearBound = KIND[cell].startsWith('base') || cell === PRICE_INDEX;
  return !baseYearBound || a.paradigm.baseYear === b.paradigm.baseYear;
}

function pivot(ctx, columns) {
  const [first] = columns;
  const paradigms = columns.map((column) => column.paradigm);
  const diff = ctx.ui.mode === 'difference';
  const caption = diff ? tx(ctx, 'compare.difference', { name: nameOf(ctx, first.item) }) : tx(ctx, 'compare.values');
  const td = (column, ...content) => h('td', { class: column.bad ? 'bad' : null }, content);
  return h('div', { class: 'scroll', tabindex: 0, role: 'region', 'aria-label': ctx.i18n.t('compare.table') },
    h('table', { class: 'pivot' },
      h('caption', {}, caption),
      h('thead', {}, h('tr', {}, h('td'), columns.map((column) => h('th', { scope: 'col', class: column.bad ? 'bad' : null },
        h('small', {}, column.scenario
          ? tx(ctx, 'compare.scenario', { paradigm: column.paradigm.id }) : tx(ctx, 'compare.paradigm')),
        label(ctx, column.item), column.bad && badMark(ctx))))),
      h('tbody', {},
        COMPARISON_ROWS.map((cell) => h('tr', {},
          h('th', { scope: 'row' }, fieldName(ctx, cell), cellRef(ctx, cell), columnUnit(ctx, cell, first.paradigm, paradigms)),
          columns.map((column, i) => {
            if (!diff) {
              return td(column, num(ctx, cell, valueOf(column, cell)),
                !sameUnit(cell, first, column) && [' ', columnUnit(ctx, cell, column.paradigm, paradigms)]);
            }
            if (i === 0 || !sameUnit(cell, first, column)) return td(column, '—');
            return td(column, num(ctx, cell, difference(valueOf(first, cell), valueOf(column, cell)), { signed: true }));
          }))),
        h('tr', {},
          h('th', { scope: 'row' }, tx(ctx, 'compare.inputs')),
          columns.map((column, i) => {
            const own = ctx.store.inputsOf(column.id);
            const reference = ctx.store.inputsOf(first.id);
            const cells = i === 0 ? [] : INPUT_CELLS.filter((cell) => own[cell] !== reference[cell]);
            return td(column, cells.length === 0 ? '—' : cells.map((cell) => h('span', { class: 'chg' },
              fieldName(ctx, cell), cellRef(ctx, cell), ' ', num(ctx, cell, own[cell]), ' ', unit(ctx, cell, column.paradigm))));
          })))));
}

export function compareScreen(ctx) {
  const columns = comparisonColumns(ctx);
  const items = [...ctx.state.paradigms, ...ctx.state.scenarios];
  const codes = [...new Set(columns.flatMap((column) => column.codes))];
  const work = [
    header(tx(ctx, 'screen.compare'), tx(ctx, 'compare.title')),
    h('div', { class: 'wells' },
      h('div', {}, h('h4', {}, tx(ctx, 'compare.rows')),
        h('ul', {}, COMPARISON_ROWS.map((cell) => h('li', {}, fieldName(ctx, cell))))),
      h('div', {}, h('h4', {}, tx(ctx, 'compare.columns')),
        h('ul', {}, items.map((item) => h('li', { class: 'pick' }, h('label', {},
          h('input', { type: 'checkbox', id: `column-${item.id}`, value: item.id, 'data-action': 'column',
            checked: ctx.state.comparison.columns.includes(item.id) }),
          h('span', {}, label(ctx, item)))))))),
  ];
  if (columns.length === 0) {
    work.push(h('p', {}, tx(ctx, 'compare.empty')));
  } else {
    work.push(
      warnings(ctx, codes),
      seg(ctx, {
        legend: tx(ctx, 'compare.mode'), name: 'mode', value: ctx.ui.mode, className: 'mode',
        options: [
          { id: 'values', content: tx(ctx, 'compare.values') },
          { id: 'difference', content: tx(ctx, 'compare.difference', { name: nameOf(ctx, columns[0].item) }) },
        ],
      }),
      pivot(ctx, columns),
      h('div', { class: 'chartbox' },
        seg(ctx, {
          legend: tx(ctx, 'compare.chart'), name: 'measure', value: ctx.ui.measure, className: 'measure',
          options: CHART_CELLS.map((cell) => ({ id: cell, content: fieldName(ctx, cell) })),
        }),
        chart(ctx, ctx.ui.measure, columns[0].paradigm, columns.map((column) => ({
          name: nameOf(ctx, column.item), label: label(ctx, column.item), svg: svgLabel(ctx, column.item),
          value: valueOf(column, ctx.ui.measure), bad: column.bad,
        })), 'compare')));
  }
  return [h('div', { class: 'work' }, work), inspector(ctx, 'compare', { columns })];
}
