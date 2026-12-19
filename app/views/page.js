// The whole page, as DOM nodes, for one Study, set of display settings, language and screen.
// main.js puts it on screen and handles the events.

import { h } from './dom.js';
import { footer } from './footer.js';
import { DIGITS, relocalise } from './format.js';
import { header, label, reviewNote, seg, switches, tx, txWith } from './parts.js';
import { compareScreen } from './screens/compare.js';
import { goalScreen } from './screens/goal.js';
import { paradigmScreen } from './screens/paradigm.js';
import { scenarioScreen } from './screens/scenario.js';
import { sourcesScreen } from './screens/sources.js';
import { startScreen } from './screens/start.js';
import { studyScreen } from './screens/study.js';
import { sweepScreen } from './screens/sweep.js';
import { walkthroughScreen } from './screens/walkthrough.js';
import { SWITCHES } from './settings.js';
import { SCREENS_WORKING_ON, START, workingOn } from './working-on.js';

export const SCREENS = {
  paradigm: paradigmScreen, scenario: scenarioScreen, goal: goalScreen, sweep: sweepScreen,
  compare: compareScreen, study: studyScreen, learn: walkthroughScreen, sources: sourcesScreen,
};

/** The screens that have nothing to work on while a Paradigm is a draft. */
const NEEDS_A_PARADIGM = ['scenario', 'goal', 'sweep'];

function incomplete(ctx) {
  const { screen } = ctx.ui;
  return h('div', { class: 'work' },
    header(tx(ctx, `screen.${screen}`), label(ctx, ctx.paradigm)),
    h('p', {}, txWith(ctx, 'draft.notOffered', { name: label(ctx, ctx.paradigm) })),
    h('div', { class: 'actions' },
      h('button', { type: 'button', class: 'primary', 'data-action': 'goto', 'data-screen': 'paradigm' },
        tx(ctx, 'draft.continue'))));
}

function content(ctx) {
  const { screen } = ctx.ui;
  if (screen === START) return startScreen(ctx);
  if (ctx.paradigm.draft && NEEDS_A_PARADIGM.includes(screen)) return incomplete(ctx);
  return SCREENS[screen](ctx);
}

/** The title of the page, which is what a browser tab says and what a screen reader says first. */
export const pageTitle = (ctx) => ctx.i18n.t(`title.${ctx.ui.screen}`);

/** The screens as tabs. They are numbered, and the row scrolls sideways where it does not fit. */
function tabs(ctx) {
  const { i18n, ui } = ctx;
  return h('nav', { 'aria-label': i18n.t('screens.label'), class: 'tabs' },
    h('ul', {}, Object.keys(SCREENS).map((id, n) => h('li', {},
      h('button', { type: 'button', id: `screen-${id}`, class: 'tab', 'data-action': 'screen', 'data-screen': id,
        'aria-current': id === ui.screen ? 'page' : null },
      h('span', { class: 'num', 'aria-hidden': 'true' }, n + 1),
      h('span', { class: 'txt' }, tx(ctx, `screen.${id}`)))))));
}

/** Where a person is, on the slim bar of a narrow window: the screen, and what it works on. */
function here(ctx) {
  const { screen } = ctx.ui;
  if (screen === START) return h('p', { class: 'here' }, tx(ctx, 'start.title'));
  return h('p', { class: 'here' },
    h('span', { class: 'num', 'aria-hidden': 'true' }, Object.keys(SCREENS).indexOf(screen) + 1), ' ',
    tx(ctx, `screen.${screen}`),
    SCREENS_WORKING_ON.includes(screen) && [' · ', label(ctx, ctx.scenario ?? ctx.paradigm)]);
}

/**
 * The header. A wide window has two rows: the name and the settings, then the
 * tabs and Working on. A narrow one has a slim bar with a menu that holds them.
 * The order in the page is the order on screen in both, so Tab follows the eye.
 */
function siteHeader(ctx, languages, language) {
  const { i18n, ui } = ctx;
  // The name leads home, to Choose a Paradigm. It goes there and changes nothing.
  const name = h('h1', {}, h('button', { type: 'button', id: 'home', class: 'home', 'data-action': 'goto',
    'data-screen': START, 'aria-label': i18n.t('app.home') }, tx(ctx, 'app.name')));
  const digits = seg(ctx, { legend: tx(ctx, 'display.digits'), name: 'digits', value: ctx.display.digits, className: 'digits',
    options: DIGITS.map((id) => ({ id, content: tx(ctx, `display.${id}`) })) });
  const show = switches(ctx, { legend: tx(ctx, 'display.show'),
    options: SWITCHES.map((id) => ({ id, content: tx(ctx, `display.${id}`), on: ctx.display[id] })) });
  const lang = seg(ctx, { legend: tx(ctx, 'language.legend'), name: 'language', value: language, className: 'lang',
    options: languages.map((l) => ({ id: l.id, content: l.label })) });
  const working = SCREENS_WORKING_ON.includes(ui.screen) && workingOn(ctx);

  // The two have different ids, so that one replaces the other and is not morphed into it.
  if (!ui.narrow) {
    return h('header', { class: 'head', id: 'head-wide' },
      h('div', { class: 'top' }, name, h('div', { class: 'settings' }, digits, show), lang),
      h('div', { class: 'bar' }, tabs(ctx), working));
  }
  return h('header', { class: 'head narrow', id: 'head-narrow' },
    h('div', { class: 'slim' },
      h('button', { type: 'button', id: 'menu', class: 'menu', 'data-action': 'menu', 'aria-label': i18n.t('menu.label'),
        'aria-expanded': String(Boolean(ui.menu)), 'aria-controls': 'menu-panel' },
      h('span', { 'aria-hidden': 'true' }, '☰')),
      name, here(ctx)),
    h('div', { class: 'panel', id: 'menu-panel', hidden: !ui.menu }, tabs(ctx), working, digits, show, lang));
}

/**
 * @param ctx see `context` in main.js
 * @param {Array<{id: string, label: string}>} languages the choices in the language switch
 * @param {string} language the id of the chosen one
 */
export function page(ctx, languages, language) {
  const { i18n, ui } = ctx;
  return h('div', { id: 'app' },
    h('a', { class: 'skip', href: '#main' }, tx(ctx, 'app.skip')),
    siteHeader(ctx, languages, language),
    h('div', {}, i18n.awaitingReview && h('p', { class: 'no-notice' },
      reviewNote(ctx), ' ', tx(ctx, 'notice.detail', { base: i18n.baseLabel }))),
    h('main', { id: 'main', tabindex: -1 },
      h('section', { class: 'screen', id: ui.screen }, content(ctx))),
    footer(ctx));
}

/**
 * Carry what a person has typed over to another language. Only the decimal sign
 * of each number changes, so every field still holds the same number.
 *
 * @param ui what is on screen, changed in place
 * @param from the locale that was in use
 * @param to the locale of the new language
 */
export function switchLanguage(ui, from, to) {
  const carry = (text) => relocalise(text, from, to);
  ui.targetText = carry(ui.targetText);
  if (ui.walk.text !== null) ui.walk.text = carry(ui.walk.text);
  ui.sweep.texts = Object.fromEntries(Object.entries(ui.sweep.texts)
    .map(([key, text]) => [key, key === 'list' ? text.split(';').map(carry).join(';') : carry(text)]));
  ui.rejected.clear(); // text that was not a number; the fields show their values again
  ui.typed?.clear();
}
