import { chart } from '../chart.js';
import { h } from '../dom.js';
import { REPORT_ROWS } from '../fields.js';
import { formatCell } from '../format.js';
import {
  cellRef, fieldName, fileError, header, inspector, label, nameOf, num, reviewNote, tx, unitText,
} from '../parts.js';
import { comparisonColumns } from './compare.js';

function sheet(ctx) {
  const excluded = ctx.state.study.excluded;
  const all = comparisonColumns(ctx);
  const columns = all.filter((column) => !excluded.includes(column.id));
  const body = [
    h('p', { class: 'run' }, tx(ctx, 'app.name'), ' · ', tx(ctx, 'screen.study')),
    h('h3', {}, label(ctx, ctx.state.study)),
    !ctx.i18n.isBase && h('p', { class: 'print-warn' }, reviewNote(ctx)),
  ];
  if (columns.length === 0) {
    body.push(h('p', {}, tx(ctx, 'study.empty')));
  } else {
    body.push(
      h('h4', {}, tx(ctx, 'study.findings')),
      columns.map((column) => h('p', {}, ctx.i18n.t('study.finding', {
        name: nameOf(ctx, column.item),
        field: ctx.i18n.t('field.C46'),
        value: formatCell('C46', column.results.C46 ?? null, ctx.role, ctx.i18n.locale) ?? ctx.i18n.t('value.undefined'),
        unit: unitText(ctx, 'C46', column.paradigm),
      }))));
    if (!excluded.includes('comparison')) {
      body.push(
        h('h4', {}, tx(ctx, 'study.table')),
        h('div', { class: 'scroll', tabindex: 0, role: 'region', 'aria-label': ctx.i18n.t('compare.table') },
          h('table', { class: 'mini' },
            h('thead', {}, h('tr', {}, h('td'), columns.map((column) => h('th', { scope: 'col' },
              label(ctx, column.item), column.bad && [' ', h('span', { 'aria-hidden': 'true' }, '⚠')])))),
            h('tbody', {}, REPORT_ROWS.map((cell) => h('tr', {},
              h('th', { scope: 'row' }, fieldName(ctx, cell), cellRef(ctx, cell)),
              columns.map((column) => h('td', { class: column.bad ? 'bad' : null }, num(ctx, cell, column.results[cell] ?? null)))))))));
    }
    body.push(columns.flatMap((column) => column.codes.map((code) => h('p', { class: 'print-warn' },
      h('span', { 'aria-hidden': 'true' }, '⚠'), ' ',
      ctx.i18n.t('study.warning', { name: nameOf(ctx, column.item), warning: ctx.i18n.t(`warning.${code}.title`) })))));
    if (!excluded.includes('comparison')) {
      body.push(h('h4', {}, tx(ctx, 'study.figure')), chart(ctx, 'C46', columns[0].paradigm, columns.map((column) => ({
        name: nameOf(ctx, column.item), label: label(ctx, column.item),
        value: column.results.C46 ?? null, bad: column.bad,
      })), 'print'));
    }
    const files = [...new Set(columns.map((column) => column.paradigm.workbook).filter(Boolean))];
    body.push(h('p', { class: 'src' }, tx(ctx, 'study.source'),
      files.length > 0 && [' ', tx(ctx, 'study.workbooks', { files: files.join(', ') })],
      (ctx.role === 'insider' || ctx.role === 'academic') && [' ', tx(ctx, 'study.cells')]));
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
          columns.length > 0 && item('comparison', tx(ctx, 'screen.compare'), '')),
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
