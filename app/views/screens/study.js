import { reportBars } from '../chart.js';
import { h } from '../dom.js';
import { REPORT_ROWS } from '../fields.js';
import {
  badMark, cellRef, columnUnit, fieldName, fileError, header, inspector, label, num, reviewNote, tx, txWith, unit,
  unitLabel,
} from '../parts.js';
import { comparisonColumns, sameUnit } from './compare.js';
import { fullSheets } from './full-sheet.js';

/** Paradigms and Scenarios side by side in one table of the report. More do not fit across an A4 page. */
export const COLUMNS_PER_TABLE = 4;

/** What a reader must know about one item's results, to be printed directly under them. */
function notes(ctx, column) {
  const note = (title, text) => h('div', { class: 'print-warn' },
    h('p', {}, h('span', { 'aria-hidden': 'true' }, '⚠'), ' ',
      h('strong', {}, txWith(ctx, 'study.warning', { name: label(ctx, column.item), warning: title }))),
    text && h('p', {}, text));
  if (!column.run.ok) {
    return note(tx(ctx, column.run.code === 'near-zero-multiplier-divisor' ? 'error.near-zero-multiplier-divisor' : 'error.inputs'));
  }
  return column.codes.map((code) => note(tx(ctx, `warning.${code}.title`), tx(ctx, `warning.${code}.text`)));
}

function finding(ctx, column) {
  const value = column.results.C46 ?? null;
  return h('div', { class: 'finding' },
    h('p', {}, txWith(ctx, 'study.finding', {
      name: label(ctx, column.item),
      field: tx(ctx, 'field.C46'),
      value: num(ctx, 'C46', value),
      unit: value === null ? '' : unitLabel(ctx, 'C46', column.paradigm),
    })),
    notes(ctx, column));
}

function tables(ctx, columns) {
  // Of the whole report, not of one part: the reader compares across the parts.
  const paradigms = columns.map((column) => column.paradigm);
  const parts = [];
  for (let i = 0; i < columns.length; i += COLUMNS_PER_TABLE) parts.push(columns.slice(i, i + COLUMNS_PER_TABLE));
  return parts.map((part, n) => {
    const which = parts.length > 1 && { n: n + 1, total: parts.length };
    const name = [ctx.i18n.t('compare.table'), which && ctx.i18n.t('study.part', which)].filter(Boolean).join('. ');
    return h('div', { class: 'scroll', tabindex: 0, role: 'region', 'aria-label': name },
      h('table', { class: 'mini' },
        which && h('caption', {}, tx(ctx, 'study.part', which)),
        h('thead', {}, h('tr', {}, h('td'), part.map((column) => h('th', { scope: 'col', class: column.bad ? 'bad' : null },
          label(ctx, column.item), column.bad && badMark(ctx))))),
        h('tbody', {}, REPORT_ROWS.map((cell) => h('tr', {},
          h('th', { scope: 'row' }, fieldName(ctx, cell), cellRef(ctx, cell), columnUnit(ctx, cell, part[0].paradigm, paradigms)),
          part.map((column) => {
            const value = column.results[cell] ?? null;
            return h('td', { class: column.bad ? 'bad' : null }, num(ctx, cell, value),
              value !== null && !sameUnit(cell, part[0], column) && [' ', columnUnit(ctx, cell, column.paradigm, paradigms)]);
          }))))));
  });
}

/** A heading and the blocks under it. The heading is printed on the same page as the first block. */
function section([first, ...rest], ...heading) {
  return [h('div', { class: 'keep' }, heading, first), rest];
}

/** The report: the preview on the screen, and the only thing that is printed. */
function sheet(ctx) {
  const excluded = ctx.state.study.excluded;
  const columns = comparisonColumns(ctx).filter((column) => !excluded.includes(column.id));
  const body = [
    h('p', { class: 'run' }, tx(ctx, 'app.name'), ' · ', tx(ctx, 'screen.study')),
    h('h3', {}, label(ctx, ctx.state.study)),
    ctx.i18n.awaitingReview && h('p', { class: 'print-warn' }, reviewNote(ctx)),
  ];
  if (columns.length === 0) {
    body.push(h('p', {}, tx(ctx, 'study.empty')));
  } else {
    body.push(section(columns.map((column) => finding(ctx, column)), h('h4', {}, tx(ctx, 'study.findings'))));
    if (!excluded.includes('comparison')) {
      body.push(
        section(tables(ctx, columns), h('h4', {}, tx(ctx, 'study.table'))),
        section(reportBars(ctx, 'C46', columns.map((column) => ({
          label: label(ctx, column.item), value: column.results.C46 ?? null, bad: column.bad,
        }))),
        h('h4', {}, tx(ctx, 'study.figure')),
        h('p', { class: 'figcap' }, fieldName(ctx, 'C46'), cellRef(ctx, 'C46'), ' ', unit(ctx, 'C46', columns[0].paradigm))));
    }
    const files = [...new Set(columns.map((column) => column.paradigm.workbook).filter(Boolean))];
    body.push(h('p', { class: 'src' }, tx(ctx, 'study.source'),
      files.length > 0 && [' ', tx(ctx, 'study.workbooks', { files: files.join(', ') })],
      (ctx.role === 'insider' || ctx.role === 'academic') && [' ', tx(ctx, 'study.cells')]));
    if (ctx.state.study.fullSheet) body.push(fullSheets(ctx, columns, notes));
  }
  return h('article', { class: 'sheet', 'aria-label': ctx.i18n.t('study.preview') }, body);
}

export function studyScreen(ctx) {
  const { can } = ctx.persistence;
  const included = (id) => !ctx.state.study.excluded.includes(id);
  const item = (id, kind, name) => h('li', {}, h('label', {},
    h('input', { type: 'checkbox', id: `include-${id}`, value: id, 'data-action': 'include', checked: included(id) }),
    h('span', {}, h('b', {}, kind), ' ', name)));
  const columns = comparisonColumns(ctx);
  return [h('div', { class: 'work' },
    header(tx(ctx, 'screen.study'), label(ctx, ctx.state.study)),
    h('div', { class: 'split study' },
      h('div', {},
        h('h3', {}, tx(ctx, 'study.include')),
        h('ul', { class: 'items' },
          columns.map((column) => item(column.id,
            column.scenario ? tx(ctx, 'screen.scenario') : tx(ctx, 'screen.paradigm'), label(ctx, column.item))),
          columns.length > 0 && item('comparison', tx(ctx, 'screen.compare'), ''),
          // Not with `item`: its ids are those of Paradigms and Scenarios, and a file may give one any id.
          columns.length > 0 && h('li', {}, h('label', {},
            h('input', { type: 'checkbox', id: 'study-full-sheet', 'data-action': 'full-sheet',
              checked: ctx.state.study.fullSheet === true }),
            h('span', {}, h('b', {}, tx(ctx, 'study.fullSheet')))))),
        h('div', { class: 'actions' },
          h('button', { type: 'button', class: 'primary', 'data-action': 'print' }, tx(ctx, 'study.print')),
          h('button', { type: 'button', 'data-action': 'save', disabled: !can.save }, tx(ctx, 'study.save')),
          h('button', { type: 'button', 'data-action': 'open', disabled: !can.open }, tx(ctx, 'study.open')),
          h('input', { type: 'file', id: 'open-file', hidden: true, accept: '.json,application/json', 'data-action': 'open-file' })),
        h('p', { class: ctx.persistence.status() === 'on' ? 'note' : 'field-error', role: 'status' },
          tx(ctx, `study.browser.${ctx.persistence.status()}`)),
        fileError(ctx, 'study')),
      h('div', {}, h('h3', {}, tx(ctx, 'study.preview')), sheet(ctx)))),
  inspector(ctx, 'study', { count: columns.filter((column) => included(column.id)).length })];
}
