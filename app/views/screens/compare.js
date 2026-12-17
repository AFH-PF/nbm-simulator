import { INPUT_CELLS } from '../../engine/nbm.js';
import { evaluate } from '../../study/evaluate.js';
import { chart, valuesByCurrency } from '../chart.js';
import { h } from '../dom.js';
import { equationRow } from '../equations.js';
import { CHART_CELLS, COMPARISON_ROWS, KIND, PRICE_INDEX, isMoney } from '../fields.js';
import {
  badMark, cellRef, columnUnit, difference, fieldName, header, inspector, label, nameOf, num, seg, svgLabel, tx, unit,
  warnings,
} from '../parts.js';
import { warningsFor } from '../warnings.js';

/**
 * The ids of the columns in the order they are shown: the order they were
 * ticked in, except that a Paradigm stands before its Scenarios. A Scenario
 * that is ticked first brings its Paradigm, if that is ticked, in front of it.
 */
export function orderColumns(ids, scenarios) {
  const parentOf = (id) => scenarios.find((s) => s.id === id)?.paradigmId;
  const ordered = [];
  for (const id of ids) {
    const parent = parentOf(id);
    if (parent !== undefined && ids.includes(parent) && !ordered.includes(parent)) ordered.push(parent);
    if (!ordered.includes(id)) ordered.push(id);
  }
  return ordered;
}

/**
 * The id that differences are counted from: the one that was chosen, if it is
 * still a column, and otherwise the first column.
 */
export function baseId(ids, chosen) {
  return ids.includes(chosen) ? chosen : ids[0];
}

/** The Paradigms and Scenarios of the Comparison, evaluated, in the order they are shown. */
export function comparisonColumns(ctx) {
  return orderColumns(ctx.state.comparison.columns, ctx.state.scenarios).map((id) => {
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
 * What keeps a cell from being in the same unit in two columns: 'currency',
 * 'baseYear', 'both', or null if nothing does. Amounts have a currency, amounts
 * in base-year prices have a price base year too, and so does the price index,
 * which has both.
 */
export function unitMismatch(cell, a, b) {
  const index = cell === PRICE_INDEX;
  const currency = (isMoney(cell) || index) && a.paradigm.currency !== b.paradigm.currency;
  const baseYear = (KIND[cell].startsWith('base') || index) && a.paradigm.baseYear !== b.paradigm.baseYear;
  if (currency && baseYear) return 'both';
  if (currency) return 'currency';
  return baseYear ? 'baseYear' : null;
}

/** Whether a cell is in the same unit in two columns. Only then can the two be subtracted, or share a scale. */
export function sameUnit(cell, a, b) {
  return unitMismatch(cell, a, b) === null;
}

function pivot(ctx, columns, base) {
  const paradigms = columns.map((column) => column.paradigm);
  const diff = ctx.ui.mode === 'difference';
  // The units of the rows are those of the column that differences are counted from.
  const anchor = diff ? base : columns[0];
  const caption = diff ? tx(ctx, 'compare.difference', { name: nameOf(ctx, base.item) }) : tx(ctx, 'compare.values');
  const td = (column, ...content) => h('td', { class: column.bad ? 'bad' : null }, content);
  return h('div', { class: 'scroll', tabindex: 0, role: 'region', 'aria-label': ctx.i18n.t('compare.table') },
    h('table', { class: 'pivot' },
      h('caption', {}, caption),
      h('thead', {}, h('tr', {}, h('td'), columns.map((column) => h('th', { scope: 'col', class: column.bad ? 'bad' : null },
        h('small', {}, column.scenario
          ? tx(ctx, 'compare.scenario', { paradigm: column.paradigm.id }) : tx(ctx, 'compare.paradigm')),
        label(ctx, column.item), column.bad && badMark(ctx))))),
      h('tbody', {},
        COMPARISON_ROWS.map((cell) => [h('tr', {},
          h('th', { scope: 'row' }, fieldName(ctx, cell), cellRef(ctx, cell), columnUnit(ctx, cell, anchor.paradigm, paradigms)),
          columns.map((column) => {
            if (!diff) {
              return td(column, num(ctx, cell, valueOf(column, cell)),
                !sameUnit(cell, anchor, column) && [' ', columnUnit(ctx, cell, column.paradigm, paradigms)]);
            }
            if (column === base) return td(column, '—');
            const mismatch = unitMismatch(cell, anchor, column);
            if (mismatch) return td(column, '—', h('small', { class: 'dash-reason' }, tx(ctx, `compare.dash.${mismatch}`)));
            return td(column, num(ctx, cell, difference(valueOf(anchor, cell), valueOf(column, cell)), { signed: true }));
          })), equationRow(ctx, cell, columns.length + 1)]),
        h('tr', {},
          h('th', { scope: 'row' }, tx(ctx, 'compare.inputs', { name: nameOf(ctx, base.item) })),
          columns.map((column) => {
            const own = ctx.store.inputsOf(column.id);
            const reference = ctx.store.inputsOf(base.id);
            // The same digits in another currency are another amount. Nothing is the same in all of them.
            const otherMoney = (cell) => isMoney(cell) && own[cell] !== 0 && column.paradigm.currency !== base.paradigm.currency;
            const cells = column === base ? [] : INPUT_CELLS.filter((cell) => own[cell] !== reference[cell] || otherMoney(cell));
            return td(column, cells.length === 0 ? '—' : cells.map((cell) => h('span', { class: 'chg' },
              fieldName(ctx, cell), cellRef(ctx, cell), ' ', num(ctx, cell, own[cell]), ' ', unit(ctx, cell, column.paradigm))));
          })))));
}

/** The choice of the column that differences and changed inputs are counted from. */
function baseChoice(ctx, columns, base) {
  const plain = (column) => (column.scenario
    ? `${nameOf(ctx, column.item)} · ${ctx.i18n.t('compare.scenario', { paradigm: column.paradigm.id })}`
    : nameOf(ctx, column.item));
  return h('div', { class: 'f base' },
    h('label', { class: 'fk', for: 'compare-base' }, tx(ctx, 'compare.base')),
    h('select', { id: 'compare-base', 'data-action': 'base' },
      columns.map((column) => h('option', { value: column.id, selected: column === base }, plain(column)))));
}

export function compareScreen(ctx) {
  const columns = comparisonColumns(ctx);
  const base = columns.find((column) => column.id === baseId(columns.map((c) => c.id), ctx.ui.base));
  const items = [...ctx.state.paradigms, ...ctx.state.scenarios];
  const codes = [...new Set(columns.flatMap((column) => column.codes))];
  const work = [
    header(tx(ctx, 'screen.compare'), tx(ctx, 'compare.title')),
    h('div', { class: 'wells' },
      h('div', {}, h('h4', {}, tx(ctx, 'compare.rows')),
        h('ul', {}, COMPARISON_ROWS.map((cell) => h('li', {}, fieldName(ctx, cell))))),
      h('div', {}, h('h4', {}, tx(ctx, 'compare.columns')),
        h('p', { class: 'note' }, tx(ctx, 'compare.shared')),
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
      columns.length > 1 && h('div', { class: 'formula' }, baseChoice(ctx, columns, base)),
      seg(ctx, {
        legend: tx(ctx, 'compare.mode'), name: 'mode', value: ctx.ui.mode, className: 'mode',
        options: [
          { id: 'values', content: tx(ctx, 'compare.values') },
          { id: 'difference', content: tx(ctx, 'compare.difference', { name: nameOf(ctx, base.item) }) },
        ],
      }),
      pivot(ctx, columns, base),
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
