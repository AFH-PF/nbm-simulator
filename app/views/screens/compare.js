import { INPUT_CELLS } from '../../engine/nbm.js';
import { evaluate } from '../../study/evaluate.js';
import { chart, valuesByCurrency } from '../chart.js';
import { h } from '../dom.js';
import { CHART_CELLS, COMPARISON_ROWS, KIND, PRICE_INDEX, isMoney } from '../fields.js';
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

/**
 * Whether a cell is in the same unit in two columns. If not, the two values
 * cannot share a scale. That goes for amounts in different currencies, for
 * amounts in the prices of different base years, and for price indexes that
 * differ in either.
 */
export function sameUnit(cell, a, b) {
  const index = cell === PRICE_INDEX;
  if ((isMoney(cell) || index) && a.paradigm.currency !== b.paradigm.currency) return false;
  const baseYearBound = KIND[cell].startsWith('base') || index;
  return !baseYearBound || a.paradigm.baseYear === b.paradigm.baseYear;
}

/**
 * Whether the difference between a cell in two columns means anything. It does
 * where they share a unit. It also does for price indexes of two currencies
 * with the same base year: each says how much prices have grown since that
 * year, so the difference compares price growth, though not price levels.
 */
export function canSubtract(cell, a, b) {
  return cell === PRICE_INDEX ? a.paradigm.baseYear === b.paradigm.baseYear : sameUnit(cell, a, b);
}

function pivot(ctx, columns) {
  const [first] = columns;
  const paradigms = columns.map((column) => column.paradigm);
  const diff = ctx.ui.mode === 'difference';
  const caption = diff ? tx(ctx, 'compare.difference', { name: nameOf(ctx, first.item) }) : tx(ctx, 'compare.values');
  const td = (column, ...content) => h('td', { class: column.bad ? 'bad' : null }, content);
  // Said only when such a difference is on the screen: it is easily read as one between price levels.
  const priceGrowth = diff && columns.some((column) => column.paradigm.currency !== first.paradigm.currency
    && canSubtract(PRICE_INDEX, first, column)
    && difference(valueOf(first, PRICE_INDEX), valueOf(column, PRICE_INDEX)) !== null);
  return h('div', { class: 'scroll', tabindex: 0, role: 'region', 'aria-label': ctx.i18n.t('compare.table') },
    h('table', { class: 'pivot' },
      h('caption', {}, caption),
      h('thead', {}, h('tr', {}, h('td'), columns.map((column) => h('th', { scope: 'col', class: column.bad ? 'bad' : null },
        h('small', {}, column.scenario
          ? tx(ctx, 'compare.scenario', { paradigm: column.paradigm.id }) : tx(ctx, 'compare.paradigm')),
        label(ctx, column.item), column.bad && badMark(ctx))))),
      h('tbody', {},
        COMPARISON_ROWS.map((cell) => h('tr', {},
          h('th', { scope: 'row' }, fieldName(ctx, cell), cellRef(ctx, cell), columnUnit(ctx, cell, first.paradigm, paradigms),
            cell === PRICE_INDEX && priceGrowth
              && h('small', { class: 'row-note' }, tx(ctx, 'compare.priceGrowth', { year: first.paradigm.baseYear }))),
          columns.map((column, i) => {
            if (!diff) {
              return td(column, num(ctx, cell, valueOf(column, cell)),
                !sameUnit(cell, first, column) && [' ', columnUnit(ctx, cell, column.paradigm, paradigms)]);
            }
            if (i === 0 || !canSubtract(cell, first, column)) return td(column, '—');
            return td(column, num(ctx, cell, difference(valueOf(first, cell), valueOf(column, cell)), { signed: true }));
          }))),
        h('tr', {},
          h('th', { scope: 'row' }, tx(ctx, 'compare.inputs')),
          columns.map((column, i) => {
            const own = ctx.store.inputsOf(column.id);
            const reference = ctx.store.inputsOf(first.id);
            // The same digits in another currency are another amount. Nothing is the same in all of them.
            const otherMoney = (cell) => isMoney(cell) && own[cell] !== 0 && column.paradigm.currency !== first.paradigm.currency;
            const cells = i === 0 ? [] : INPUT_CELLS.filter((cell) => own[cell] !== reference[cell] || otherMoney(cell));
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
    const mixed = columns.some((column) => column.paradigm.currency !== columns[0].paradigm.currency);
    const { measure } = ctx.ui;
    const bars = columns.map((column) => ({
      name: nameOf(ctx, column.item), label: label(ctx, column.item), svg: svgLabel(ctx, column.item),
      value: valueOf(column, measure), bad: column.bad, paradigm: column.paradigm,
    }));
    work.push(
      warnings(ctx, codes),
      // Always rendered, empty while the columns share a currency, so the live region exists.
      h('div', { role: 'status' }, mixed && h('p', { class: 'currencies' }, tx(ctx, 'compare.currencies'))),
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
          legend: tx(ctx, 'compare.chart'), name: 'measure', value: measure, className: 'measure',
          options: CHART_CELLS.map((cell) => ({ id: cell, content: fieldName(ctx, cell) })),
        }),
        columns.every((column) => sameUnit(measure, columns[0], column))
          ? chart(ctx, measure, columns[0].paradigm, bars, 'compare')
          : valuesByCurrency(ctx, measure, bars)));
  }
  return [h('div', { class: 'work' }, work), inspector(ctx, 'compare', { columns })];
}
