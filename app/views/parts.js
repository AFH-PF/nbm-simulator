// Pieces that several screens share.

import { FILE_ERROR_CODES } from '../study/file-error.js';
import { CLAIMS } from './claims.js';
import { h } from './dom.js';
import { explanation } from './explain.js';
import { KIND } from './fields.js';
import { formatCell } from './format.js';

/** Interface text, marked when it is draft translation or not translated at all. */
export function tx(ctx, key, params) {
  const text = ctx.i18n.t(key, params);
  switch (ctx.i18n.status(key)) {
    case 'draft': return h('span', { class: 'unreviewed' }, text);
    case 'untranslated': return h('span', { class: 'untranslated', lang: ctx.i18n.baseLang, 'data-tag': ctx.i18n.baseLabel }, text);
    default: return text;
  }
}

/** The "awaiting review" note, in the base language and in the chosen one. */
export function reviewNote(ctx) {
  const base = ctx.i18n.baseText('notice.review');
  const own = ctx.i18n.t('notice.review');
  return h('strong', {}, h('span', { lang: ctx.i18n.baseLang }, base), own !== base && [' · ', own]);
}

export function fieldName(ctx, cell) {
  return [
    tx(ctx, `field.${cell}`),
    ctx.i18n.unapprovedNames.includes(cell)
      && h('abbr', { class: 'flag', title: ctx.i18n.t('unapprovedName') }, '⚑'),
  ];
}

export function cellRef(ctx, cell) {
  return (ctx.role === 'insider' || ctx.role === 'academic') && [' ', h('code', { class: 'cell' }, cell)];
}

export function unitText(ctx, cell, paradigm) {
  return ctx.i18n.t(`unit.${KIND[cell]}`, { year: paradigm.baseYear });
}

export function unit(ctx, cell, paradigm) {
  return h('small', { class: 'unit' }, unitText(ctx, cell, paradigm));
}

export function num(ctx, cell, value, options) {
  const text = formatCell(cell, value, ctx.role, ctx.i18n.locale, options);
  return h('span', { class: 'n' }, text ?? tx(ctx, 'value.undefined'));
}

export function difference(a, b) {
  return a === null || b === null || a === undefined || b === undefined ? null : b - a;
}

export function nameOf(ctx, item) {
  return item.nameKey ? ctx.i18n.t(item.nameKey) : item.name;
}

export function label(ctx, item) {
  return item.nameKey ? tx(ctx, item.nameKey) : item.name;
}

/** A segmented control of radio buttons, as in the mock-up. */
export function seg(ctx, { legend, name, options, value, className = '' }) {
  return h('fieldset', { class: `seg ${className}` },
    h('legend', {}, legend),
    options.map((option) => h('label', {},
      h('input', { type: 'radio', name, id: `${name}-${option.id}`, value: option.id,
        'data-action': name, checked: option.id === value }),
      h('span', {}, option.content))));
}

const icon = () => h('svg', { class: 'warn-icon', width: 24, height: 24, viewBox: '0 0 24 24', 'aria-hidden': 'true' },
  h('path', { d: 'M12 3 22 20H2Z', fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linejoin': 'round' }),
  h('path', { d: 'M12 9v5M12 17v.5', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round' }));

/** Always rendered, empty when there is nothing to say, so the live region exists. */
export function warnings(ctx, codes) {
  return h('div', { role: 'status' }, codes.map((code) => h('div', { class: 'warn' }, icon(),
    h('div', {},
      h('strong', {}, tx(ctx, `warning.${code}.title`)),
      h('p', {}, tx(ctx, `warning.${code}.text`))))));
}

/** Why the last file opened or imported on this screen was not used, if it was not. */
export function fileError(ctx, where) {
  const error = ctx.ui.fileError;
  if (error?.where !== where) return false;
  const code = FILE_ERROR_CODES.includes(error.code) ? error.code : 'generic';
  return h('p', { class: 'field-error', role: 'alert' }, tx(ctx, `file.error.${code}`, error.params));
}

export function badMark(ctx) {
  return h('span', { class: 'bad-mark' }, h('span', { 'aria-hidden': 'true' }, '⚠'), ' ', tx(ctx, 'warning.implausible'));
}

export function header(kicker, title) {
  return h('header', { class: 'sh' }, h('p', {}, kicker), h('h2', {}, title));
}

/** A value from the current results as text, with its unit. */
export function valueText(ctx, cell, value, paradigm) {
  const text = formatCell(cell, value, ctx.role, ctx.i18n.locale);
  return text === null ? ctx.i18n.t('value.undefined') : `${text} ${unitText(ctx, cell, paradigm)}`.trim();
}

function factText(ctx, fact, paradigm) {
  const params = Object.fromEntries(Object.entries(fact.values).map(([name, v]) => {
    if (v.item) return [name, nameOf(ctx, v.item)];
    if (v.field) return [name, ctx.i18n.t(`field.${v.field}`)];
    if (v.count !== undefined) return [name, String(v.count)];
    return [name, valueText(ctx, v.cell, v.value, paradigm)];
  }));
  return tx(ctx, fact.key, params);
}

function citation(ctx, source) {
  switch (source.kind) {
    case 'seminar': return tx(ctx, source.pages.includes('–') ? 'cite.seminarRange' : 'cite.seminar', { pages: source.pages });
    case 'report': return tx(ctx, 'cite.report', { page: source.page });
    default: return h('a', { href: source.href[ctx.i18n.lang] ?? source.href.en, target: '_blank', rel: 'noopener noreferrer' },
      tx(ctx, `cite.${source.page}`), h('span', { class: 'vh' }, ' ', ctx.i18n.t('cite.newTab')),
      h('span', { 'aria-hidden': 'true' }, ' ↗'));
  }
}

/** Claims from the sources, grouped by whose they are, each with its reference. */
export function claimList(ctx, ids) {
  if (ids.length === 0) return false;
  const draftMark = () => h('span', { class: 'claim-draft' }, tx(ctx, 'xp.claimDraft'));
  return h('details', { class: 'xp-claims' },
    h('summary', {}, tx(ctx, 'xp.sources', { count: String(ids.length) }),
      ids.some((id) => !CLAIMS[id].approved) && [' ', draftMark()]),
    h('p', { class: 'xp-note' }, tx(ctx, 'xp.sourcesNote')),
    ['seminar', 'report', 'anarchia'].map((kind) => {
      const own = ids.filter((id) => CLAIMS[id].source.kind === kind);
      return own.length > 0 && h('section', { class: 'xp-part' },
        h('h4', {}, tx(ctx, `xp.kind.${kind}`)),
        h('ul', {}, own.map((id) => h('li', { 'data-claim': id },
          h('p', {}, tx(ctx, `claim.${id}`)),
          h('p', { class: 'cite' }, citation(ctx, CLAIMS[id].source)),
          !CLAIMS[id].approved && h('p', {}, draftMark())))));
    }));
}

/**
 * The explanation beside a screen. `data` is what the screen has already
 * calculated; see explain.js.
 */
export function inspector(ctx, screen, data) {
  const content = explanation(screen, ctx.role, data);
  const paradigm = data.paradigm ?? data.columns?.[0]?.paradigm ?? ctx.paradigm;
  const part = (kind, body) => h('section', { class: `xp-part ${kind}` },
    h('h4', {}, tx(ctx, `xp.kind.${kind}`)), body);
  return h('div', { class: 'inspector' }, h('aside', { class: 'xp', 'aria-labelledby': 'xp-title' },
    h('h3', { id: 'xp-title' }, tx(ctx, content.title)),
    content.facts.length > 0 && part('model', content.facts.map((f) => h('p', {}, factText(ctx, f, paradigm)))),
    part('ours', h('p', {}, tx(ctx, content.own))),
    claimList(ctx, content.claims)));
}

/** Before / after / change for a list of result cells. */
export function changeTable(ctx, { caption, rows, paradigm, before, after, heads }) {
  return h('div', { class: 'scroll', tabindex: 0, role: 'region', 'aria-label': caption },
    h('table', { class: 'res' },
      h('caption', {}, caption),
      h('thead', {}, h('tr', {}, h('td'), heads.map((head) => h('th', { scope: 'col' }, head)))),
      h('tbody', {}, rows.map((cell) => {
        const bad = cell === 'C46' && after[cell] !== null && after[cell] < 0;
        return h('tr', {},
          h('th', { scope: 'row' }, fieldName(ctx, cell), cellRef(ctx, cell), unit(ctx, cell, paradigm), bad && badMark(ctx)),
          h('td', {}, num(ctx, cell, before[cell])),
          h('td', { class: bad ? 'bad' : null }, num(ctx, cell, after[cell])),
          h('td', {}, num(ctx, cell, difference(before[cell], after[cell]), { signed: true })));
      }))));
}
