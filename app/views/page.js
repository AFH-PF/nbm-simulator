// The whole page, as DOM nodes, for one Study, set of display settings, language and screen.
// main.js puts it on screen and handles the events.

import { h } from './dom.js';
import { DIGITS, relocalise } from './format.js';
import { reviewNote, seg, switches, tx } from './parts.js';
import { compareScreen } from './screens/compare.js';
import { goalScreen } from './screens/goal.js';
import { paradigmScreen } from './screens/paradigm.js';
import { scenarioScreen } from './screens/scenario.js';
import { studyScreen } from './screens/study.js';
import { sweepScreen } from './screens/sweep.js';
import { walkthroughScreen } from './screens/walkthrough.js';
import { SWITCHES } from './settings.js';
import { SCREENS_WORKING_ON, workingOn } from './working-on.js';

export const SCREENS = {
  paradigm: paradigmScreen, scenario: scenarioScreen, goal: goalScreen, sweep: sweepScreen,
  compare: compareScreen, study: studyScreen, learn: walkthroughScreen,
};

/** The title of the page, which is what a browser tab says and what a screen reader says first. */
export const pageTitle = (ctx) => ctx.i18n.t(`title.${ctx.ui.screen}`);

/**
 * @param ctx see `context` in main.js
 * @param {Array<{id: string, label: string}>} languages the choices in the language switch
 * @param {string} language the id of the chosen one
 */
export function page(ctx, languages, language) {
  const { i18n, ui } = ctx;
  const screens = Object.keys(SCREENS);
  return h('div', { id: 'app' },
    h('a', { class: 'skip', href: '#main' }, tx(ctx, 'app.skip')),
    h('header', { class: 'top' },
      h('h1', {}, tx(ctx, 'app.name')),
      seg(ctx, { legend: tx(ctx, 'display.digits'), name: 'digits', value: ctx.display.digits, className: 'digits',
        options: DIGITS.map((id) => ({ id, content: tx(ctx, `display.${id}`) })) }),
      switches(ctx, { legend: tx(ctx, 'display.show'),
        options: SWITCHES.map((id) => ({ id, content: tx(ctx, `display.${id}`), on: ctx.display[id] })) }),
      seg(ctx, { legend: tx(ctx, 'language.legend'), name: 'language', value: language, className: 'lang',
        options: languages.map((l) => ({ id: l.id, content: l.label })) })),
    h('div', {}, i18n.awaitingReview && h('p', { class: 'no-notice' },
      reviewNote(ctx), ' ', tx(ctx, 'notice.detail', { base: i18n.baseLabel }))),
    h('div', { class: 'bar' },
      // The screens are numbered, and the row scrolls sideways where it does not fit.
      h('nav', { 'aria-label': i18n.t('screens.label'), class: 'tabs' },
        h('ul', {}, screens.map((id, n) => h('li', {},
          h('button', { type: 'button', id: `screen-${id}`, class: 'tab', 'data-action': 'screen', 'data-screen': id,
            'aria-current': id === ui.screen ? 'page' : null },
          h('span', { class: 'num', 'aria-hidden': 'true' }, n + 1),
          h('span', { class: 'txt' }, tx(ctx, `screen.${id}`))))))),
      SCREENS_WORKING_ON.includes(ui.screen) && workingOn(ctx)),
    h('main', { id: 'main', tabindex: -1 },
      h('section', { class: 'screen', id: ui.screen }, SCREENS[ui.screen](ctx))));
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
}
