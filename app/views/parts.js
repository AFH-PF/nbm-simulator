// Pieces that several screens share.

import { WORKBOOK_CURRENCY } from '../study/currency.js';
import { FILE_ERROR_CODES } from '../study/file-error.js';
import { CLAIMS } from './claims.js';
import { NBM_REPORT, SEMINAR_NOTE } from './documents.js';
import { h } from './dom.js';
import { explanation } from './explain.js';
import { KIND, PRICE_INDEX, isMoney } from './fields.js';
import { formatCell } from './format.js';

function marked(ctx, tag, key, content) {
  switch (ctx.i18n.status(key)) {
    case 'draft': return h(tag, { class: 'unreviewed' }, content);
    case 'untranslated': return h(tag, { class: 'untranslated', lang: ctx.i18n.baseLang, 'data-tag': ctx.i18n.baseLabel }, content);
    default: return content;
  }
}

/** Interface text, marked when it is draft translation or not translated at all. */
export function tx(ctx, key, params) {
  return marked(ctx, 'span', key, ctx.i18n.t(key, params));
}

/** As `tx`, where the placeholders are filled with elements, which keep their own marks. */
export function txWith(ctx, key, params) {
  return marked(ctx, 'span', key, ctx.i18n.parts(key, params));
}

/** As `tx`, for text inside an SVG <text>. */
export function svgTx(ctx, key, params) {
  return marked(ctx, 'tspan', key, ctx.i18n.t(key, params));
}

/** The "awaiting review" note, in the base language and in the chosen one if it has the words. */
export function reviewNote(ctx) {
  const { base, own, draft } = ctx.i18n.reviewNote;
  return h('strong', {}, h('span', { lang: ctx.i18n.baseLang }, base),
    own !== null && own !== base && [' · ', draft ? h('span', { class: 'unreviewed' }, own) : own]);
}

export function fieldName(ctx, cell) {
  return [
    tx(ctx, `field.${cell}`),
    ctx.i18n.unapprovedNames.includes(cell)
      && h('abbr', { class: 'flag', title: ctx.i18n.t('unapprovedName') }, '⚑'),
  ];
}

export function cellRef(ctx, cell) {
  return ctx.display.addresses && [' ', h('code', { class: 'cell' }, cell)];
}

/**
 * A text with an amount of money in it, for `paradigm`: which key it has and
 * what fills it in. There are two of each. `key` says kroner, as the workbooks
 * do, and `key.other` has the code of the currency in it.
 */
function moneyText(key, paradigm) {
  const { currency, baseYear: year } = paradigm;
  return [currency === WORKBOOK_CURRENCY ? key : `${key}.other`, { year, currency }];
}

/** The key of the text that is the unit of a cell, and what fills it in. */
export function unitOf(cell, paradigm) {
  const key = `unit.${KIND[cell]}`;
  return isMoney(cell) ? moneyText(key, paradigm) : [key, { year: paradigm.baseYear }];
}

/** The unit of a cell as plain text, for places that cannot hold markup. */
export function unitText(ctx, cell, paradigm) {
  return ctx.i18n.t(...unitOf(cell, paradigm));
}

/** The unit of a cell as it is shown on the page. */
export function unitLabel(ctx, cell, paradigm) {
  return tx(ctx, ...unitOf(cell, paradigm));
}

export function unit(ctx, cell, paradigm) {
  return h('small', { class: 'unit' }, unitLabel(ctx, cell, paradigm));
}

/** As `tx`, for a text other than a unit that has an amount of money in it. */
export function txMoney(ctx, key, paradigm) {
  return tx(ctx, ...moneyText(key, paradigm));
}

/**
 * The unit of a cell for `paradigm`, in a table that has `paradigms` in its
 * columns. A price index has no unit until the columns have different base
 * years or currencies. Then it has to say which year is 1, and in which money.
 */
export function columnUnit(ctx, cell, paradigm, paradigms) {
  if (cell !== PRICE_INDEX) return unit(ctx, cell, paradigm);
  const differ = (field) => paradigms.some((p) => p[field] !== paradigms[0][field]);
  const params = { year: paradigm.baseYear, currency: paradigm.currency };
  if (differ('currency')) return h('small', { class: 'unit' }, tx(ctx, 'unit.indexBaseCurrency', params));
  if (differ('baseYear')) return h('small', { class: 'unit' }, tx(ctx, 'unit.indexBase', params));
  return unit(ctx, cell, paradigm);
}

// A large number can end in the word for million, which is text from the
// language file and is marked like other text.
function withMillion(ctx, text, show) {
  const word = ` ${ctx.i18n.locale.million}`;
  return text.endsWith(word) ? [text.slice(0, -word.length), ' ', show(ctx, 'number.million')] : text;
}

export function num(ctx, cell, value, options) {
  const text = formatCell(cell, value, ctx.display.digits, ctx.i18n.locale, options);
  return h('span', { class: 'n' }, text === null ? tx(ctx, 'value.undefined') : withMillion(ctx, text, tx));
}

/** As `num`, for text inside an SVG <text>, and for a value that is known to be a number. */
export function svgNum(ctx, cell, value) {
  return withMillion(ctx, formatCell(cell, value, ctx.display.digits, ctx.i18n.locale), svgTx);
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

export function svgLabel(ctx, item) {
  return item.nameKey ? svgTx(ctx, item.nameKey) : item.name;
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

/** A group of checkboxes, each of which turns one thing on or off. */
export function switches(ctx, { legend, options }) {
  return h('fieldset', { class: 'switches' },
    h('legend', {}, legend),
    options.map((option) => h('label', {},
      h('input', { type: 'checkbox', id: `display-${option.id}`, 'data-action': option.id, checked: option.on }),
      h('span', {}, option.content))));
}

export const warnIcon = () => h('svg', { class: 'warn-icon', width: 24, height: 24, viewBox: '0 0 24 24', 'aria-hidden': 'true' },
  h('path', { d: 'M12 3 22 20H2Z', fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linejoin': 'round' }),
  h('path', { d: 'M12 9v5M12 17v.5', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round' }));

/** Always rendered, empty when there is nothing to say, so the live region exists. */
export function warnings(ctx, codes) {
  return h('div', { role: 'status' }, codes.map((code) => h('div', { class: 'warn' }, warnIcon(),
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

/** The heading of a screen. The focus is put on it when a choice leads to the screen. */
export function header(kicker, title) {
  return h('header', { class: 'sh' }, h('p', {}, kicker), h('h2', { id: 'screen-title', tabindex: -1 }, title));
}

/** A value from the current results as text, with its unit. */
export function valueText(ctx, cell, value, paradigm) {
  const text = formatCell(cell, value, ctx.display.digits, ctx.i18n.locale);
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

/** A link that leaves the app. It opens in a new tab, and says so to a screen reader. */
export function newTabLink(ctx, href, content) {
  return h('a', { href, target: '_blank', rel: 'noopener noreferrer' },
    content, h('span', { class: 'vh' }, ' ', ctx.i18n.t('cite.newTab')),
    h('span', { 'aria-hidden': 'true' }, ' ↗'));
}

/**
 * A reference to a page of a PDF that comes with the app. It opens at that page
 * in a new tab, and says so, to the eye and to a screen reader.
 */
export function pdfLink(ctx, path, page, content) {
  return h('a', { href: `${path}#page=${page}`, target: '_blank', rel: 'noopener noreferrer' },
    content, h('span', { class: 'vh' }, ' ', ctx.i18n.t('link.pdf')),
    h('span', { 'aria-hidden': 'true' }, ' ', tx(ctx, 'link.pdfMark'), ' ↗'));
}

function citation(ctx, source) {
  switch (source.kind) {
    case 'seminar': {
      const [first] = source.pages.split('–'); // a range opens at its first page
      return pdfLink(ctx, SEMINAR_NOTE, first,
        tx(ctx, source.pages.includes('–') ? 'cite.seminarRange' : 'cite.seminar', { pages: source.pages }));
    }
    case 'report': return [pdfLink(ctx, NBM_REPORT, source.page, tx(ctx, 'cite.report', { page: source.page })),
      ' ', tx(ctx, 'cite.noSeminarPage')];
    default: return newTabLink(ctx, source.href[ctx.i18n.lang] ?? source.href.en, tx(ctx, `cite.${source.page}`));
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
  if (!ctx.display.explanations) return false;
  const content = explanation(screen, data);
  const paradigm = data.paradigm ?? data.columns?.[0]?.paradigm ?? ctx.paradigm;
  const part = (kind, body) => h('section', { class: `xp-part ${kind}` },
    h('h4', {}, tx(ctx, `xp.kind.${kind}`)), body);
  return h('div', { class: 'inspector' }, h('aside', { class: 'xp', 'aria-labelledby': 'xp-title' },
    h('h3', { id: 'xp-title' }, tx(ctx, content.title)),
    content.facts.length > 0 && part('model', content.facts.map((f) => h('p', {}, factText(ctx, f, paradigm)))),
    part('ours', h('p', {}, tx(ctx, content.own))),
    claimList(ctx, content.claims)));
}

/**
 * Before / after / change for a list of result cells. `caption` is [key, params].
 * `below` gives what goes under the row of a cell, if anything.
 */
export function changeTable(ctx, { caption: [key, params], rows, paradigm, before, after, heads, below = () => false }) {
  return h('div', { class: 'scroll', tabindex: 0, role: 'region', 'aria-label': ctx.i18n.t(key, params) },
    h('table', { class: 'res' },
      h('caption', {}, tx(ctx, key, params)),
      h('thead', {}, h('tr', {}, h('td'), heads.map((head) => h('th', { scope: 'col' }, head)))),
      h('tbody', {}, rows.map((cell) => {
        const bad = cell === 'C46' && after[cell] !== null && after[cell] < 0;
        return [h('tr', {},
          h('th', { scope: 'row' }, fieldName(ctx, cell), cellRef(ctx, cell), unit(ctx, cell, paradigm), bad && badMark(ctx)),
          h('td', {}, num(ctx, cell, before[cell])),
          h('td', { class: bad ? 'bad' : null }, num(ctx, cell, after[cell])),
          h('td', {}, num(ctx, cell, difference(before[cell], after[cell]), { signed: true }))), below(cell)];
      }))));
}
