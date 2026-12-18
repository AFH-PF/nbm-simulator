// The intro under the title of each screen, and the ⓘ buttons: what they are to a
// keyboard and a screen reader, where they stand, what Esc does, what is
// remembered and what paper gets. The widths themselves need a browser: here the
// rules of the style sheet that they rest on are checked.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { createTranslator } from '../app/i18n/i18n.js';
import { createPersistence } from '../app/study/persistence.js';
import { createStore } from '../app/study/store.js';
import { infoKey } from '../app/views/explainer.js';
import { PLACEMENT } from '../app/views/placement.js';
import { rememberedFolds, toggleFold } from '../app/views/settings.js';
import { elements, hasClass, installDom, makeApp, render, textOf } from './helpers/page.js';

installDom();

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const [en, no] = ['en', 'no'].map((name) => JSON.parse(read(`../app/i18n/${name}.json`)));
const english = createTranslator(en, en);
const norwegian = createTranslator(en, no);
const main = read('../app/views/main.js');
const css = read('../app/views/style.css').replace(/\/\*[\s\S]*?\*\//g, '');
// The rules for paper stand in one block, with more rules for the screen after it.
const printCss = css.slice(css.indexOf('@media print'), css.indexOf('#main:focus'));
const screenCss = css.replace(printCss, '');

const screens = Object.keys(PLACEMENT);
const withColumns = (study) => { study.comparison.columns = ['NBM1', 's1']; };
const show = (screen, ui = {}, i18n = english, study = withColumns) => (
  elements(render(makeApp({ study, ui: { screen, ...ui } }), i18n)));
const byId = (all, id) => all.find((e) => e.attrs.id === id);
const buttons = (all) => all.filter((e) => e.tag === 'button' && hasClass(e, 'info'));
const texts = (all) => all.filter((e) => hasClass(e, 'info-text'));
const within = (all, name) => all.filter((e) => hasClass(e, name)).flatMap(elements);

/** The first rule of the screen for exactly `selector`. */
const rule = (selector) => screenCss.match(new RegExp(`(?:^|\\n)\\s*${selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*\\{([^}]*)\\}`))?.[1];

function memory(items = {}) {
  const map = new Map(Object.entries(items));
  return {
    get length() { return map.size; },
    key: (i) => [...map.keys()][i] ?? null,
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => { map.set(key, String(value)); },
    removeItem: (key) => { map.delete(key); },
  };
}

describe('the intro', () => {
  for (const screen of screens) {
    it(`${screen}: stands directly under the title, and is open`, () => {
      const all = show(screen);
      const work = all.find((e) => hasClass(e, 'work'));
      assert.equal(work.children[0].tag, 'header');
      assert.ok(hasClass(work.children[1], 'intro'));

      const toggle = byId(all, 'intro-toggle');
      assert.equal(toggle.tag, 'button');
      assert.equal(toggle.attrs.type, 'button', 'Enter and Space work, as on any button');
      assert.equal(toggle.attrs['aria-expanded'], 'true');
      const body = byId(all, toggle.attrs['aria-controls']);
      assert.ok(body && !('hidden' in body.attrs));
      assert.ok(all.some((e) => e.tag === 'h3' && e.children.includes(toggle)), 'the button is the heading');
      assert.ok(textOf(toggle).endsWith(en[`xp.${screen}.title`]));
      const [mark] = elements(toggle).filter((e) => hasClass(e, 'intro-mark'));
      assert.equal(mark.attrs['aria-hidden'], 'true');
    });

    it(`${screen}: folded away, says so, and keeps its text out of sight`, () => {
      const all = show(screen, { folded: { [screen]: true } });
      assert.equal(byId(all, 'intro-toggle').attrs['aria-expanded'], 'false');
      assert.equal(byId(all, 'intro-body').attrs.hidden, '');
    });
  }

  it('is not on the screens that have none', () => {
    for (const screen of ['sources', 'start']) assert.equal(show(screen).some((e) => hasClass(e, 'intro')), false);
  });

  it('is folded for each screen by itself, and remembered in the browser', () => {
    const storage = memory();
    const get = () => storage;
    const folds = rememberedFolds(screens, get);
    assert.deepEqual(Object.values(folds), screens.map(() => false), 'open until someone folds it');
    toggleFold(folds, 'goal', get);
    assert.equal(folds.goal, true);
    assert.equal(storage.getItem('nbm.intro.goal'), 'folded');
    assert.deepEqual(Object.entries(rememberedFolds(screens, get)).filter(([, folded]) => folded).map(([s]) => s), ['goal']);
    toggleFold(folds, 'goal', get);
    assert.equal(storage.getItem('nbm.intro.goal'), 'open');
  });

  it('takes nothing from the storage that it did not put there', () => {
    const storage = memory({ 'nbm.intro.goal': 'yes', 'nbm.intro.sweep': '<img>', 'nbm.intro.study': 'FOLDED' });
    assert.ok(Object.values(rememberedFolds(screens, () => storage)).every((folded) => folded === false));
  });

  it('is open where the browser keeps nothing, and can still be folded', () => {
    const none = () => { throw new Error('blocked'); };
    const folds = rememberedFolds(screens, none);
    toggleFold(folds, 'paradigm', none);
    assert.equal(folds.paradigm, true);
  });

  it('is forgotten with the browser’s data', () => {
    const storage = memory({ 'nbm.intro.goal': 'folded', 'nbm.intro.learn': 'open', other: 'kept' });
    createPersistence(createStore(), { storage, events: null }).forget();
    assert.equal(storage.getItem('nbm.intro.goal'), null);
    assert.equal(storage.getItem('nbm.intro.learn'), null);
    assert.equal(storage.getItem('other'), 'kept');
  });

  it('main.js reads the folds as the app starts, and folds on a click', () => {
    assert.match(main, /folded: rememberedFolds\(Object\.keys\(PLACEMENT\)\)/);
    assert.match(main, /intro: \(button\) => \{[\s\S]*?Object\.hasOwn\(PLACEMENT, screen\)\) toggleFold\(ui\.folded, screen\)/);
  });
});

describe('the ⓘ buttons', () => {
  const infoPlaces = (screen) => Object.keys(PLACEMENT[screen]).filter((place) => place !== 'intro');

  for (const screen of screens) {
    it(`${screen}: one for each place that the plan names, and never two`, () => {
      const found = buttons(show(screen)).map((b) => b.attrs['data-info']);
      assert.deepEqual(found.sort(), infoPlaces(screen).map((place) => `${screen}.${place}`).sort());
    });

    it(`${screen}: each a button that says what it explains, closed, with its text hidden`, () => {
      const all = show(screen);
      for (const button of buttons(all)) {
        assert.equal(button.attrs.type, 'button');
        assert.equal(button.attrs['aria-expanded'], 'false');
        assert.match(button.attrs['aria-label'], /^Explanation: \S/);
        const text = byId(all, button.attrs['aria-controls']);
        assert.equal(text.attrs.hidden, '');
        assert.equal(text.attrs['data-info'], button.attrs['data-info']);
        const [glyph] = button.children;
        assert.equal(glyph.attrs['aria-hidden'], 'true');
        assert.equal(textOf(glyph), 'ⓘ');
      }
      assert.equal(texts(all).length, buttons(all).length);
    });
  }

  it('are named after the field or the heading, in Norwegian too', () => {
    const named = (screen, i18n) => buttons(show(screen, {}, i18n)).map((b) => b.attrs['aria-label']);
    assert.deepEqual(named('paradigm', english), ['Explanation: Employment', 'Explanation: Price level of the net product',
      'Explanation: 3. Demand needed for full employment', 'Explanation: Income and shares']);
    assert.ok(named('goal', english).includes('Explanation: By changing'));
    assert.equal(named('paradigm', norwegian)[0], `Forklaring: ${no['field.C44'].text}`);
  });

  it('open one at a time or several, and say which', () => {
    const all = show('paradigm', { info: new Set(['paradigm.C44']) });
    assert.equal(byId(all, 'info-C44').attrs['aria-expanded'], 'true');
    assert.ok(!('hidden' in byId(all, 'info-C44-text').attrs));
    assert.equal(byId(all, 'info-C53').attrs['aria-expanded'], 'false');
    assert.equal(byId(all, 'info-C53-text').attrs.hidden, '');
    const table = show('scenario', { info: new Set(['scenario.C50']) });
    assert.ok(!('hidden' in byId(table, 'info-row-C50').attrs));
  });

  it('show the fact with the numbers on the screen, and claims with their references', () => {
    const text = byId(show('paradigm'), 'info-C44-text');
    assert.match(textOf(text), /gives employment of 1,899,918\.005 work-years/);
    assert.deepEqual(elements(text).filter((e) => 'data-claim' in e.attrs).map((e) => e.attrs['data-claim']), ['S03']);
    assert.ok(elements(text).some((e) => hasClass(e, 'cite')));
    assert.equal(elements(text).some((e) => e.tag === 'details'), false, 'it was opened once: not again');
  });

  it('on Paradigm: in the strip at the top for its four boxes, and not again in the field list', () => {
    const all = show('paradigm');
    const inStrip = buttons(within(all, 'strip')).map((b) => b.attrs.id);
    assert.deepEqual(inStrip, ['info-C44', 'info-C53']);
    assert.equal(buttons(within(all, 'fields')).length, 0);
    assert.equal(buttons(within(all, 'checks')).length, 1);
  });

  it('are never inside a <summary>, which is a button itself', () => {
    const all = show('paradigm');
    for (const summary of all.filter((e) => e.tag === 'summary')) assert.equal(buttons(elements(summary)).length, 0);
    const group = byId(all, 'group-income');
    assert.ok(elements(group).some((e) => e.attrs.id === 'info-group.income-text'), 'the text is in the group');
  });

  // Coming back to the screen draws the group anew: its button must not say
  // that a text is shown which is inside a closed group.
  it('have their group drawn open while their text is', () => {
    const open = (ui) => 'open' in byId(show('paradigm', ui), 'group-income').attrs;
    assert.equal(open(), false);
    assert.equal(open({ info: new Set(['paradigm.group.income']) }), true);
    assert.equal(open({ info: new Set(['paradigm.group.income']), display: { explanations: false } }), false);
  });

  it('stand in their rows: Set and By changing, Vary, and the head of a column', () => {
    const goal = show('goal');
    const set = goal.find((e) => hasClass(e, 'f') && textOf(e).startsWith(en['goal.set']));
    assert.ok(elements(set).some((e) => e.attrs.id === 'info-C46'));
    const group = goal.find((e) => e.tag === 'fieldset' && hasClass(e, 'inst'));
    const heading = byId(goal, group.attrs['aria-labelledby']);
    assert.equal(textOf(heading), en['goal.by'], 'the group is called by its heading, not also by the button');
    assert.ok(elements(group.children[0]).some((e) => e.attrs.id === 'info-goal.by'));

    const sweep = show('sweep');
    const vary = sweep.find((e) => hasClass(e, 'f') && textOf(e).startsWith(en['sweep.vary']));
    assert.ok(elements(vary).some((e) => e.attrs.id === 'info-A28'));
    const head = sweep.find((e) => e.tag === 'thead');
    assert.deepEqual(buttons(elements(head)).map((b) => b.attrs.id), ['info-C44']);
  });

  it('are there only when their field is', () => {
    const ids = (all) => buttons(all).map((b) => b.attrs.id);
    assert.deepEqual(ids(show('scenario', { paradigmId: 'NBM2025', scenarioId: null })), []);
    assert.deepEqual(ids(show('sweep', { sweep: { cell: 'A27' } })), ['info-C44']);
    assert.deepEqual(ids(show('sweep', { sweep: { mode: 'list', texts: { list: 'abc' } } })), ['info-A28']);
    assert.deepEqual(ids(show('compare', {}, english, (s) => { s.comparison.columns = []; })), []);
  });

  it('are gone with Explanations off, and so are the intros', () => {
    for (const screen of screens) {
      const all = show(screen, { display: { explanations: false }, info: new Set(['paradigm.C44']) });
      assert.equal(buttons(all).length + texts(all).length, 0, screen);
      assert.equal(all.some((e) => hasClass(e, 'intro') || hasClass(e, 'info-row') || hasClass(e, 'info-at')), false, screen);
    }
  });
});

describe('Esc', () => {
  const press = (over = {}, open = ['paradigm.C44']) => {
    const did = [];
    const ui = { info: new Set(open) };
    const event = {
      key: 'Escape', defaultPrevented: false, preventDefault: () => did.push('prevented'),
      target: { closest: (selector) => (selector === '[data-info]' ? { dataset: { info: 'paradigm.C44' } } : null) },
      ...over,
    };
    infoKey(event, ui, {
      render: () => did.push('render'),
      find: (selector) => ({ focus: () => did.push(`focus ${selector}`) }),
    });
    return { did, open: [...ui.info] };
  };

  it('on the button or in its text closes it, and puts the focus back on the button', () => {
    assert.deepEqual(press(), {
      did: ['prevented', 'render', 'focus button[data-info="paradigm.C44"]'], open: [],
    });
  });
  it('leaves the others open', () => {
    assert.deepEqual(press({}, ['paradigm.C44', 'paradigm.C53']).open, ['paradigm.C53']);
  });
  it('does nothing elsewhere, on a closed one, with another key or when the menu took it', () => {
    for (const over of [{ target: { closest: () => null } }, { target: {} }, { key: 'Enter' }, { defaultPrevented: true }]) {
      assert.deepEqual(press(over), { did: [], open: ['paradigm.C44'] });
    }
    assert.deepEqual(press({}, []), { did: [], open: [] });
  });
  it('is listened for by main.js, after the menu has had it', () => {
    assert.match(main, /menuKey\(event, ui, \{ render, find \}\);\s*infoKey\(event, ui, \{ render, find \}\);/);
  });
});

describe('what a click on ⓘ does', () => {
  const handler = main.match(/\n {4}info: \(button\) => \{([\s\S]*?)\n {4}\},/)[1];
  it('does not move the focus', () => assert.doesNotMatch(handler, /focus/));
  it('opens the group of fields that the text is in', () => {
    assert.match(handler, /closest\('details'\)/);
    assert.match(handler, /group\.open = true/);
  });
  it('and closing that group closes the text, so that its button does not say it is shown', () => {
    assert.match(main, /!event\.target\.open\) \{\s*for \(const text of event\.target\.querySelectorAll\('\.info-text'\)\)/);
  });
});

describe('size', () => {
  it('an ⓘ button is at least 24 by 24 CSS pixels, at any text size (WCAG 2.5.8)', () => {
    assert.match(rule('.info'), /min-width: max\(24px, 1\.75rem\); min-height: max\(24px, 1\.75rem\)/);
  });
  it('and is not made smaller by where it stands', () => {
    for (const [, selector, body] of screenCss.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      if (/\.info(?![-\w])/.test(selector) && selector.trim() !== '.info') {
        assert.doesNotMatch(body, /(width|height|transform|zoom)\s*:/, selector.trim());
      }
    }
  });
});

describe('paper gets no explanations', () => {
  it('hides every intro, ⓘ button and opened text, whatever is open', () => {
    const hidden = printCss.match(/\n\s*([^{}]*\.intro[^{}]*)\{ display: none !important; \}/)[1].split(',').map((s) => s.trim());
    assert.deepEqual(hidden.sort(), ['.info', '.info-at', '.info-text', '.intro', 'tr.info-row']);
  });
  it('and has no rule that would show one', () => {
    for (const [, selector, body] of printCss.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      if (/\.(intro|info|xp-)/.test(selector)) assert.match(body, /display: none !important/, selector.trim());
    }
  });
  it('the printed Comparison and the report hold none', () => {
    for (const screen of ['compare', 'study']) {
      const sheets = within(show(screen, { info: new Set(['compare.C46']) }), 'sheet');
      assert.ok(sheets.length > 0);
      assert.equal(sheets.some((e) => ['intro', 'info', 'info-text', 'info-row'].some((c) => hasClass(e, c))), false, screen);
    }
  });
});

describe('the layout: one column, at every width and zoom', () => {
  it('a screen is one column, in every window', () => {
    const declared = [...css.matchAll(/(?:^|\n)\s*\.screen[^{,]*\{([^}]*)\}/g)].map(([, body]) => body);
    assert.equal(declared.length, 1);
    assert.match(declared[0], /grid-template-columns: minmax\(0, 1fr\)/);
  });
  it('nothing is left of the explanation column', () => {
    assert.doesNotMatch(css, /\.inspector|\.xp h3|\.xp p/);
    for (const screen of screens) assert.equal(show(screen).some((e) => hasClass(e, 'inspector')), false);
  });
  it('the boxes of the strip stand in 1, 2 or 4 columns, so that a text takes a whole row', () => {
    assert.match(rule('.strip'), /grid-template-columns: minmax\(0, 1fr\); grid-auto-flow: row dense/);
    assert.match(screenCss, /@media \(min-width: 30rem\) \{ \.strip \{ grid-template-columns: repeat\(2, minmax\(0, 1fr\)\)/);
    assert.match(screenCss, /@media \(min-width: 56rem\) \{ \.strip \{ grid-template-columns: repeat\(4, minmax\(0, 1fr\)\)/);
    assert.match(screenCss, /\.grid-in > \.info-text, \.strip > \.info-text \{ grid-column: 1 \/ -1;/);
  });
  it('a text in a table takes the width that can be seen of it, and does not widen the columns', () => {
    assert.match(screenCss, /\.scroll:has\(\.info-row:not\(\[hidden\]\)\) \{ container-type: inline-size; \}/);
    assert.match(screenCss, /tr\.info-row \.info-text \{ position: sticky; left: \.6rem; contain: inline-size; max-width: calc\(100cqi - 1\.2rem\); \}/);
  });
  it('no intro or text has a width that a narrow window cannot hold', () => {
    for (const selector of ['.intro', '.info-text']) {
      assert.doesNotMatch(rule(selector), /(?:^|;)\s*(min-width|width)\s*:/);
    }
  });
});
