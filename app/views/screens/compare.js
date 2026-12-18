import { DATE, VERSION } from '../../version.js';
import { INPUT_CELLS } from '../../engine/nbm.js';
import { evaluate } from '../../study/evaluate.js';
import { examplesIn } from '../../study/store.js';
import { chart, reportBars, valuesByCurrency } from '../chart.js';
import { h } from '../dom.js';
import { equationRow } from '../equations.js';
import { explainer } from '../explainer.js';
import { CHART_CELLS, COMPARISON_ROWS, KIND, PRICE_INDEX, isMoney } from '../fields.js';
import {
  badMark, cellRef, columnUnit, difference, fieldName, header, infoRow, label, nameOf, newTabLink, num, reviewNote, seg,
  svgLabel, tx, unit, warnings,
} from '../parts.js';
import { warningsFor } from '../warnings.js';
import { START } from '../working-on.js';
import { SAMGREP3 } from './sources.js';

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

/**
 * The table of the Comparison, in pieces, so that it can also be printed in
 * parts. `columns` are all of them: the units of the rows are decided by the
 * whole Comparison, also in a part that does not show every column.
 */
function pivotOf(ctx, columns, base) {
  const paradigms = columns.map((column) => column.paradigm);
  const diff = ctx.ui.mode === 'difference';
  // The units of the rows are those of the column that differences are counted from.
  const anchor = diff ? base : columns[0];
  // A function: draft text is an element, which can be in one place only.
  const caption = () => (diff ? tx(ctx, 'compare.difference', { name: nameOf(ctx, base.item) }) : tx(ctx, 'compare.values'));
  const td = (column, ...content) => h('td', { class: column.bad ? 'bad' : null }, content);
  const head = (column) => h('th', { scope: 'col', class: column.bad ? 'bad' : null },
    h('small', {}, column.scenario
      ? tx(ctx, 'compare.scenario', { paradigm: column.paradigm.id }) : tx(ctx, 'compare.paradigm')),
    label(ctx, column.item), column.bad && badMark(ctx));
  const value = (column, cell) => {
    if (!diff) {
      return td(column, num(ctx, cell, valueOf(column, cell)),
        !sameUnit(cell, anchor, column) && [' ', columnUnit(ctx, cell, column.paradigm, paradigms)]);
    }
    if (column === base) return td(column, '—');
    const mismatch = unitMismatch(cell, anchor, column);
    if (mismatch) return td(column, '—', h('small', { class: 'dash-reason' }, tx(ctx, `compare.dash.${mismatch}`)));
    return td(column, num(ctx, cell, difference(valueOf(anchor, cell), valueOf(column, cell)), { signed: true }));
  };
  /** The inputs of a column that are not those of the column that is counted from. */
  const changedIn = (column) => {
    if (column === base) return [];
    const own = ctx.store.inputsOf(column.id);
    const reference = ctx.store.inputsOf(base.id);
    // The same digits in another currency are another amount. Nothing is the same in all of them.
    const otherMoney = (cell) => isMoney(cell) && own[cell] !== 0 && column.paradigm.currency !== base.paradigm.currency;
    return INPUT_CELLS.filter((cell) => own[cell] !== reference[cell] || otherMoney(cell));
  };
  const input = (column, cell) => [num(ctx, cell, ctx.store.inputsOf(column.id)[cell]), ' ', unit(ctx, cell, column.paradigm)];
  const inputsName = () => tx(ctx, 'compare.inputs', { name: nameOf(ctx, base.item) });
  /** On the screen: one row, with a list of the changed inputs in each column. */
  const inputList = (shown) => h('tr', {}, h('th', { scope: 'row' }, inputsName()), shown.map((column) => {
    const cells = changedIn(column);
    return td(column, cells.length === 0 ? '—' : cells.map((cell) => h('span', { class: 'chg' },
      fieldName(ctx, cell), cellRef(ctx, cell), ' ', input(column, cell))));
  }));
  /**
   * On paper: a row for each input that differs in a column shown. A list in one
   * row can be taller than a page, and the head of the table is then not
   * repeated over the rest of it.
   */
  const inputRows = (shown) => {
    const changed = shown.map(changedIn);
    const cells = INPUT_CELLS.filter((cell) => changed.some((own) => own.includes(cell)));
    return [
      h('tr', { class: 'cmp-inputs' }, h('th', { scope: 'rowgroup', colspan: shown.length + 1 }, inputsName())),
      cells.map((cell) => h('tr', {}, h('th', { scope: 'row' }, fieldName(ctx, cell), cellRef(ctx, cell)),
        shown.map((column, i) => td(column, changed[i].includes(cell) ? input(column, cell) : '—')))),
      cells.length === 0 && h('tr', {}, h('td'), shown.map((column) => td(column, '—'))),
    ];
  };
  /** The rows for the columns in `shown`. Paper has no use for explanations and equations that open. */
  const rows = (shown, { paper = false, info } = {}) => [
    COMPARISON_ROWS.map((cell) => [h('tr', {},
      h('th', { scope: 'row' }, fieldName(ctx, cell), cellRef(ctx, cell), !paper && info.button(cell),
        columnUnit(ctx, cell, anchor.paradigm, paradigms)),
      shown.map((column) => value(column, cell))),
      !paper && [infoRow(info, cell, shown.length + 1), equationRow(ctx, cell, shown.length + 1)]]),
    paper ? inputRows(shown) : inputList(shown),
  ];
  return { caption, head, rows };
}

function pivot(ctx, info, columns, base) {
  const { caption, head, rows } = pivotOf(ctx, columns, base);
  return h('div', { class: 'scroll', tabindex: 0, role: 'region', 'aria-label': ctx.i18n.t('compare.table') },
    h('table', { class: 'pivot' },
      h('caption', {}, caption()),
      h('thead', {}, h('tr', {}, h('td'), columns.map(head))),
      h('tbody', {}, rows(columns, { info }))));
}

/** Columns beside the first one on a page of A4 landscape. */
export const PRINT_COLUMNS = 5;

/**
 * The parts a wide Comparison is printed in. Each has the first column, and up
 * to `PRINT_COLUMNS` of the others. `from` and `to` count the columns of the
 * Comparison, of which the first part has the first.
 */
export function printParts(columns) {
  const [first, ...others] = columns;
  const parts = [];
  for (let i = 0; i === 0 || i < others.length; i += PRINT_COLUMNS) {
    const own = others.slice(i, i + PRINT_COLUMNS);
    parts.push({ shown: [first, ...own], from: i === 0 ? 1 : i + 2, to: i + 1 + own.length });
  }
  return parts;
}

/** The chart, as bars that a page can end between. Its heading is kept with the first of them. */
function figure(ctx, measure, columns, bars) {
  if (!columns.every((column) => sameUnit(measure, columns[0], column))) return valuesByCurrency(ctx, measure, bars);
  const [first, ...rest] = reportBars(ctx, measure, bars);
  return [h('div', { class: 'keep' },
    h('p', { class: 'figcap' }, fieldName(ctx, measure), cellRef(ctx, measure), ' ', unit(ctx, measure, columns[0].paradigm)),
    first), rest];
}

/**
 * The Comparison as it is printed, on A4 landscape, and not shown on the screen:
 * paper cannot be scrolled, so a wide table continues on the next page.
 */
function printed(ctx, columns, base, codes, mixed, bars) {
  const { caption, head, rows } = pivotOf(ctx, columns, base);
  const parts = printParts(columns);
  const total = columns.length;
  const which = ({ from, to }) => parts.length > 1 && [' · ', from === to
    ? tx(ctx, 'print.column', { n: from, total }) : tx(ctx, 'print.columns', { from, to, total })];
  const { measure } = ctx.ui;
  return h('article', { class: 'sheet cmp-sheet' },
    h('p', { class: 'run' }, tx(ctx, 'app.name'), ' · ', tx(ctx, 'screen.compare')),
    h('h3', {}, tx(ctx, 'compare.title')),
    ctx.i18n.awaitingReview && h('p', { class: 'print-warn' }, reviewNote(ctx)),
    codes.map((code) => h('div', { class: 'print-warn' },
      h('p', {}, h('span', { 'aria-hidden': 'true' }, '⚠'), ' ', h('strong', {}, tx(ctx, `warning.${code}.title`))),
      h('p', {}, tx(ctx, `warning.${code}.text`)))),
    mixed && h('p', {}, tx(ctx, 'compare.currencies')),
    parts.map((part) => h('table', { class: 'mini cmp-table' },
      // In parts, as many columns in each, so that they are as wide on every page. A
      // Comparison that fits on one has the whole width of it.
      h('colgroup', {}, h('col', { class: 'col-label' }),
        Array.from({ length: parts.length > 1 ? PRINT_COLUMNS + 1 : total }, () => h('col', { class: 'col-value' }))),
      // In the head, and not a <caption>: the head is printed again on every page.
      h('thead', {},
        h('tr', {}, h('th', { class: 'cmp-name', scope: 'colgroup', colspan: part.shown.length + 1 }, caption(), which(part))),
        h('tr', {}, h('td'), part.shown.map(head))),
      h('tbody', {}, rows(part.shown, { paper: true })))),
    figure(ctx, measure, columns, bars),
    h('p', { class: 'src' }, tx(ctx, 'study.version', { version: VERSION, date: DATE })));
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

/** INDECO's way of analysing a measure, in three steps, for a Comparison with nothing in it. */
function procedure(ctx) {
  const step = (key, ...action) => h('li', {}, h('p', {}, tx(ctx, key)), action);
  const button = (attrs, key) => h('button', { type: 'button', ...attrs }, tx(ctx, key));
  return h('div', { class: 'steps' },
    h('p', {}, tx(ctx, 'compare.empty')),
    h('ol', {},
      step('compare.step1', button({ 'data-action': 'goto', 'data-screen': START }, 'working.start')),
      step('compare.step2', button({ 'data-action': 'goto', 'data-screen': 'scenario' }, 'compare.toScenario')),
      // The examples that are still as the app made them. A changed one is not the report's.
      step('compare.step3', examplesIn(ctx.state).length > 0
        && button({ class: 'primary', 'data-action': 'compare-examples' }, 'compare.examples'))),
    h('p', { class: 'note' }, tx(ctx, 'compare.stepsSource'), ' ',
      newTabLink(ctx, SAMGREP3, h('span', { lang: 'en' }, tx(ctx, 'sources.samgrep3.title')))));
}

export function compareScreen(ctx) {
  const columns = comparisonColumns(ctx);
  const base = columns.find((column) => column.id === baseId(columns.map((c) => c.id), ctx.ui.base));
  const items = [...ctx.state.paradigms.filter((p) => !p.draft), ...ctx.state.scenarios];
  const codes = [...new Set(columns.flatMap((column) => column.codes))];
  const info = explainer(ctx, 'compare', { columns });
  const work = [
    header(tx(ctx, 'screen.compare'), tx(ctx, 'compare.title')),
    info.intro(),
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
    work.push(procedure(ctx));
  } else {
    const mixed = columns.some((column) => column.paradigm.currency !== columns[0].paradigm.currency);
    const { measure } = ctx.ui;
    // Once for the screen and once for paper: the labels are elements, which can be in one place only.
    const bars = () => columns.map((column) => ({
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
      pivot(ctx, info, columns, base),
      h('div', { class: 'chartbox' },
        seg(ctx, {
          legend: tx(ctx, 'compare.chart'), name: 'measure', value: measure, className: 'measure',
          options: CHART_CELLS.map((cell) => ({ id: cell, content: fieldName(ctx, cell) })),
        }),
        columns.every((column) => sameUnit(measure, columns[0], column))
          ? chart(ctx, measure, columns[0].paradigm, bars(), 'compare')
          : valuesByCurrency(ctx, measure, bars())),
      printed(ctx, columns, base, codes, mixed, bars()));
  }
  return h('div', { class: 'work' }, work);
}
