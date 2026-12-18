// The explanations on a screen: an intro under its title, which can be folded
// away, and an ⓘ button beside each field or heading that has more to say.
// What stands where is in placement.js, and what it says in explain.js.

import { h } from './dom.js';
import { explanation } from './explain.js';
import { claimList, factText, tx } from './parts.js';
import { PLACEMENT, isClaim } from './placement.js';

const nothing = () => false;
const OFF = Object.freeze({ intro: nothing, button: nothing, text: nothing, opened: nothing });

/**
 * What a screen shows of its explanation. With Explanations off, nothing: each
 * of these gives `false`, as `button` and `text` do for a place with nothing to say.
 *
 * `intro()` goes under the title of the screen. `button(place)` goes beside the
 * field or heading, and `text(place)` directly under its row. The text is hidden
 * until the button is pressed, which `opened(place)` says.
 *
 * @param ctx see `context` in main.js
 * @param {string} screen
 * @param {object} [data] what the screen has calculated; see explain.js
 */
export function explainer(ctx, screen, data = {}) {
  if (!ctx.display.explanations) return OFF;
  const content = explanation(screen, data);
  const paradigm = data.paradigm ?? data.columns?.[0]?.paradigm ?? ctx.paradigm;
  const places = PLACEMENT[screen];

  const at = (place) => ({
    facts: content.facts.filter((fact) => places[place].includes(fact.key)),
    claims: places[place].filter(isClaim),
  });
  const has = (place) => {
    if (place === 'intro' || !Object.hasOwn(places, place)) return false;
    const { facts, claims } = at(place);
    return facts.length + claims.length > 0;
  };
  const idOf = (place) => `${screen}.${place}`;
  const opened = (place) => ctx.ui.info.has(idOf(place));

  const part = (kind, body) => h('section', { class: `xp-part ${kind}` }, h('h4', {}, tx(ctx, `xp.kind.${kind}`)), body);
  const model = (facts) => facts.length > 0
    && part('model', facts.map((fact) => h('p', {}, factText(ctx, fact, paradigm))));

  return {
    opened,

    intro() {
      const { facts, claims } = at('intro');
      const folded = Boolean(ctx.ui.folded[screen]);
      return h('section', { class: 'intro', 'aria-labelledby': 'intro-toggle' },
        h('h3', {}, h('button', { type: 'button', id: 'intro-toggle', class: 'intro-toggle', 'data-action': 'intro',
          'data-screen': screen, 'aria-expanded': String(!folded), 'aria-controls': 'intro-body' },
        h('span', { class: 'intro-mark', 'aria-hidden': 'true' }, folded ? '▸' : '▾'), ' ', tx(ctx, content.title))),
        h('div', { class: 'intro-body', id: 'intro-body', hidden: folded },
          part('ours', h('p', {}, tx(ctx, content.own))),
          model(facts),
          claimList(ctx, claims)));
    },

    button(place) {
      if (!has(place)) return false;
      // A field is called by its name, a heading by what it says.
      const name = ctx.i18n.t(/^[A-Z]\d+$/.test(place) ? `field.${place}` : place);
      return h('button', { type: 'button', class: 'info', id: `info-${place}`, 'data-action': 'info',
        'data-info': idOf(place), 'aria-expanded': String(opened(place)), 'aria-controls': `info-${place}-text`,
        'aria-label': ctx.i18n.t('info.name', { name }) }, h('span', { 'aria-hidden': 'true' }, 'ⓘ'));
    },

    text(place) {
      if (!has(place)) return false;
      const { facts, claims } = at(place);
      return h('div', { class: 'info-text', id: `info-${place}-text`, 'data-info': idOf(place), hidden: !opened(place) },
        model(facts),
        claimList(ctx, claims, { fold: false }));
    },
  };
}

/** Esc, on an ⓘ button or in its text, closes that one and puts the focus back on the button. */
export function infoKey(event, ui, { render, find }) {
  if (event.key !== 'Escape' || event.defaultPrevented) return;
  const id = event.target?.closest?.('[data-info]')?.dataset.info;
  if (!ui.info.has(id)) return;
  event.preventDefault();
  ui.info.delete(id);
  render();
  find(`button[data-info="${id}"]`)?.focus();
}
