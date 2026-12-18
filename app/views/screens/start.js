// "Choose a Paradigm": where a first visit and a new Study begin. The Paradigms
// are listed as in Working on, with their Scenarios under them, and beside them
// are the ways to get another one. It is not one of the tabs.

import { MAX_PARADIGMS } from '../../study/study-file.js';
import { h } from '../dom.js';
import { paradigmGroups } from '../paradigm-groups.js';
import { fileError, header, label, nameOf, tx, txWith } from '../parts.js';
import { flagged, paradigmLine, paradigmLineMarked } from '../working-on.js';

/** A button that opens a Paradigm or a Scenario. `value` is as in Working on. */
const item = (value, content) => h('button', {
  type: 'button', id: `choose-${value.replace(':', '-')}`, class: 'pick-item', 'data-action': 'choose', 'data-value': value,
}, content);

function entry(ctx, paradigm) {
  const scenarios = ctx.state.scenarios.filter((s) => s.paradigmId === paradigm.id);
  return h('li', {},
    item(`p:${paradigm.id}`, [h('span', {}, paradigmLineMarked(ctx, paradigm)),
      paradigm.workbook && h('span', { class: 'pick-file' }, paradigm.workbook)]),
    scenarios.length > 0 && h('ul', {}, scenarios.map((s) => h('li', {}, item(`s:${s.id}`,
      h('span', {}, txWith(ctx, 'working.scenario', { name: label(ctx, s) }),
        flagged(ctx, s) && [' ', h('span', { class: 'bad-mark' }, h('span', { 'aria-hidden': 'true' }, '⚠'), ' ', tx(ctx, 'warning.mark'))]))))));
}

const section = (id, title, ...content) => h('section', { 'aria-labelledby': id }, h('h3', { id }, title), content);

export function startScreen(ctx) {
  const { state, ui } = ctx;
  const { can } = ctx.persistence;
  const full = state.paradigms.length >= MAX_PARADIGMS;
  const complete = state.paradigms.filter((p) => !p.draft);
  const copyFrom = complete.some((p) => p.id === ui.copyFrom) ? ui.copyFrom : ctx.paradigm.id;
  const groups = paradigmGroups(state.paradigms).map(({ id, title, none, paradigms }) => (paradigms.length > 0 || none !== null)
    && section(`start-${id}`, tx(ctx, title),
      paradigms.length > 0
        ? h('ul', { class: 'choices' }, paradigms.map((p) => entry(ctx, p)))
        : h('p', { class: 'note' }, tx(ctx, none))));

  const make = section('start-new', tx(ctx, 'start.new'),
    h('button', { type: 'button', 'data-action': 'new-empty', 'aria-disabled': full && 'true',
      'aria-describedby': full && 'start-full' }, tx(ctx, 'start.empty')),
    h('div', { class: 'f' },
      h('label', { class: 'fk', for: 'copy-from' }, tx(ctx, 'start.copyOf')),
      h('select', { id: 'copy-from', 'data-action': 'copy-from' },
        complete.map((p) => h('option', { value: p.id, selected: p.id === copyFrom },
          p.workbook ? paradigmLine(ctx, p) : nameOf(ctx, p))))),
    h('button', { type: 'button', 'data-action': 'new-copy', 'aria-disabled': full && 'true',
      'aria-describedby': full && 'start-full' }, tx(ctx, 'start.copy')),
    // Always rendered, empty while there is room, so the live region exists.
    h('div', { role: 'status' }, full && h('p', { class: 'field-error', id: 'start-full' }, tx(ctx, 'start.full'))));

  const open = section('start-study', tx(ctx, 'start.study'),
    h('button', { type: 'button', 'data-action': 'open', disabled: !can.open }, tx(ctx, 'study.open')),
    h('input', { type: 'file', id: 'open-file', hidden: true, accept: '.json,application/json', 'data-action': 'open-file' }),
    h('div', { role: 'status' }, ui.notice && h('p', { class: 'note' }, tx(ctx, ui.notice.key, ui.notice.params))),
    fileError(ctx, 'start-open'));

  const load = can.importParadigm && section('start-import', tx(ctx, 'start.import'),
    h('button', { type: 'button', 'data-action': 'import', 'aria-describedby': 'import-hint' }, tx(ctx, 'paradigm.import')),
    h('input', { type: 'file', id: 'import-file', hidden: true, accept: '.csv,text/csv', 'data-action': 'import-paradigm' }),
    h('p', { class: 'note', id: 'import-hint' }, tx(ctx, 'paradigm.importHint')),
    fileError(ctx, 'start-import'));

  return [h('div', { class: 'work' },
    header(tx(ctx, 'app.name'), tx(ctx, 'start.title')),
    h('div', { class: 'start' },
      h('div', {}, groups),
      h('div', { class: 'start-more' }, make, open, load)))];
}
