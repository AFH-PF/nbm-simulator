// The header: two rows in a wide window, a menu in a narrow one. What the menu
// does with the keyboard, and that neither the header nor the foot is printed.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { createTranslator } from '../app/i18n/i18n.js';
import { FRAME, NARROW, closeMenu, hiddenBy, leftMenu, menuKey, reachable } from '../app/views/header.js';
import { SCREENS } from '../app/views/page.js';
import { elements, hasClass, installDom, makeApp, render, textOf } from './helpers/page.js';

installDom();
const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const [en, no] = ['en', 'no'].map((name) => JSON.parse(read(`../app/i18n/${name}.json`)));
const english = createTranslator(en, en);
const norwegian = createTranslator(en, no);
const css = read('../app/views/style.css').replace(/\/\*[\s\S]*?\*\//g, '');
const main = read('../app/views/main.js');

const show = (ui = {}, i18n = english) => render(makeApp({ ui }), i18n);
const headerOf = (root) => elements(root).find((e) => e.tag === 'header' && hasClass(e, 'head'));
const byId = (root, id) => elements(root).find((e) => e.attrs.id === id);
/** What can be in the header, in the order of the page. */
function order(header) {
  const name = (e) => (e.tag === 'h1' ? 'name' : e.tag === 'nav' ? 'tabs' : hasClass(e, 'working') ? 'working'
    : hasClass(e, 'digits') ? 'digits' : hasClass(e, 'switches') ? 'show' : hasClass(e, 'lang') ? 'language'
      : e.attrs.id === 'menu' ? 'menu' : hasClass(e, 'here') ? 'here' : null);
  return elements(header).map(name).filter(Boolean);
}

describe('the header of a wide window', () => {
  it('has the name, Digits, Show and Language, then the tabs and Working on', () => {
    assert.deepEqual(order(headerOf(show())), ['name', 'digits', 'show', 'language', 'tabs', 'working']);
  });
  it('has no Menu button', () => {
    assert.equal(byId(show(), 'menu'), undefined);
    assert.equal(byId(show(), 'menu-panel'), undefined);
  });
  it('calls the app Cogrips-NBM', () => {
    for (const i18n of [english, norwegian]) {
      assert.equal(textOf(elements(show({}, i18n)).find((e) => e.tag === 'h1')), 'Cogrips-NBM');
    }
  });
});

describe('the menu of a narrow window', () => {
  const narrow = (ui = {}, i18n = english) => show({ narrow: true, ...ui }, i18n);
  const button = (root) => byId(root, 'menu');
  const panel = (root) => byId(root, 'menu-panel');

  it('is for a window narrower than 1024 px', () => {
    assert.equal(NARROW, '(max-width: 1023.98px)');
  });

  it('is a button named Menu, with the sign for the eye only', () => {
    for (const [i18n, name] of [[english, 'Menu'], [norwegian, 'Meny']]) {
      const found = button(narrow({}, i18n));
      assert.equal(found.tag, 'button');
      assert.equal(found.attrs.type, 'button');
      assert.equal(found.attrs['aria-label'], name);
      assert.equal(textOf(found), '☰');
      assert.equal(found.children[0].attrs['aria-hidden'], 'true');
    }
  });

  it('says with aria-expanded whether it is open, and what it controls', () => {
    for (const [menu, expanded] of [[false, 'false'], [true, 'true']]) {
      const root = narrow({ menu });
      assert.equal(button(root).attrs['aria-expanded'], expanded);
      assert.equal(button(root).attrs['aria-controls'], 'menu-panel');
      assert.equal('hidden' in panel(root).attrs, !menu);
    }
  });

  it('holds the tabs, Working on, Digits, Show and Language, in that order', () => {
    const root = narrow({ menu: true });
    assert.deepEqual(order(panel(root)), ['tabs', 'working', 'digits', 'show', 'language']);
    assert.deepEqual(order(headerOf(root)), ['menu', 'name', 'here', 'tabs', 'working', 'digits', 'show', 'language']);
  });

  it('has all eight tabs, on every screen', () => {
    for (const screen of Object.keys(SCREENS)) {
      const tabs = elements(panel(narrow({ screen, menu: true }))).filter((e) => hasClass(e, 'tab'));
      assert.equal(tabs.length, 8, screen);
      assert.deepEqual(tabs.filter((tab) => 'aria-current' in tab.attrs).map((tab) => tab.attrs['data-screen']), [screen]);
    }
  });

  it('has a bar that says which screen, and what it works on', () => {
    const here = (ui, i18n) => textOf(elements(narrow(ui, i18n)).find((e) => hasClass(e, 'here')));
    assert.equal(here({ screen: 'goal' }), '3 Goal seek · Higher rate');
    assert.equal(here({ screen: 'paradigm', scenarioId: null }), '1 Paradigm · Norway 1990, 1985 prices');
    assert.equal(here({ screen: 'compare' }), '5 Comparison');
    assert.equal(here({ screen: 'goal' }, norwegian), '3 Målsøking · Høyere rente');
  });
});

describe('what closes the menu', () => {
  /** The app as main.js has it, with what was rendered and focused written down. */
  function app(menu = true) {
    const ui = { narrow: true, menu };
    const log = [];
    const page = {
      render: () => log.push(`render, menu ${ui.menu ? 'open' : 'closed'}`),
      find: (selector) => ({ focus: () => log.push(`focus ${selector}`) }),
    };
    return { ui, log, page };
  }
  const key = (name) => {
    const event = { key: name, prevented: false, preventDefault: () => { event.prevented = true; } };
    return event;
  };

  it('Esc closes it and returns the focus to the button', () => {
    const { ui, log, page } = app();
    const event = key('Escape');
    menuKey(event, ui, page);
    assert.equal(ui.menu, false);
    assert.equal(event.prevented, true);
    assert.deepEqual(log, ['render, menu closed', 'focus #menu']);
  });

  it('other keys leave it open', () => {
    for (const name of ['Enter', ' ', 'Tab', 'Esc', 'ArrowDown']) {
      const { ui, log, page } = app();
      menuKey(key(name), ui, page);
      assert.deepEqual([ui.menu, log], [true, []], name);
    }
  });

  it('Esc does nothing, and is not taken from the page, when it is closed', () => {
    const { ui, log, page } = app(false);
    const event = key('Escape');
    menuKey(event, ui, page);
    assert.deepEqual([event.prevented, log], [false, []]);
  });

  it('choosing a tab closes it and returns the focus to the button', () => {
    const { ui, log, page } = app();
    assert.equal(closeMenu(ui, page), true);
    assert.deepEqual(log, ['render, menu closed', 'focus #menu']);
    assert.match(main, /screen: \(button\) => \{[\s\S]{0,300}closeMenu\(ui, \{ render, find \}\);/);
  });

  it('the focus or a click outside the header closes it, and leaves the focus where it is', () => {
    const inHeader = { closest: (selector) => (selector === '.head' ? {} : null) };
    const outside = { closest: () => null };
    for (const [target, open] of [[inHeader, true], [outside, false], [null, true]]) {
      const { ui } = app();
      assert.equal(leftMenu(ui, target), !open);
      assert.equal(ui.menu, open);
    }
    assert.equal(leftMenu({ menu: false }, outside), false);
  });

  it('the title of a screen, which is a <header> of its own, is outside it', () => {
    const title = { closest: (selector) => (selector === 'header' ? {} : null) };
    const { ui } = app();
    assert.equal(leftMenu(ui, title), true);
    assert.equal(ui.menu, false);
  });

  it('what is inside the closed menu is focused by way of its button', () => {
    assert.equal(reachable({ narrow: true, menu: false }, 'working-on'), 'menu');
    assert.equal(reachable({ narrow: true, menu: true }, 'working-on'), 'working-on');
    assert.equal(reachable({ narrow: false, menu: false }, 'working-on'), 'working-on');
  });

  it('main.js listens for Esc, for the focus leaving and for the window changing width', () => {
    assert.match(main, /addEventListener\('keydown', \(event\) => \{\s*menuKey\(/);
    assert.match(main, /addEventListener\('focusout', \(event\) => \{ if \(leftMenu\(/);
    assert.match(main, /window\.matchMedia\(NARROW\)/);
  });
});

describe('the header stays at the top, and hides nothing', () => {
  it('is sticky, both rows together', () => {
    assert.match(css, /\.head\s*\{[^}]*position:\s*sticky;\s*top:\s*0/);
  });
  it('leaves its own height above what the page is scrolled to (WCAG 2.4.11)', () => {
    assert.match(css, /scroll-padding:\s*6rem/);
    assert.match(main, /scrollPaddingTop = `\$\{header\.offsetHeight \+ FRAME\}px`/);
    assert.match(main, /ResizeObserver/);
  });
  it('moves the page for a focused element that the browser left behind the header', () => {
    assert.equal(FRAME, 8);
    assert.equal(hiddenBy(98, 102), -12, 'partly under it');
    assert.equal(hiddenBy(-53, 102), -163, 'far under it');
    assert.equal(hiddenBy(110, 102), 0, 'clear, with its frame');
    assert.equal(hiddenBy(600, 102), 0, 'far below');
    assert.match(main, /addEventListener\('focusin'[\s\S]{0,200}:focus-visible[\s\S]{0,300}window\.scrollBy\(0, by\)/);
  });
  it('keeps wide tables scrolling sideways in their own box', () => {
    assert.match(css, /\.scroll\s*\{[^}]*overflow-x:\s*auto/);
  });
  it('lets the menu scroll when it is taller than the window', () => {
    assert.match(css, /\.panel\s*\{[^}]*max-height:[^}]*overflow-y:\s*auto/);
    assert.match(css, /\.panel\[hidden\]\s*\{\s*display:\s*none/);
  });
});

describe('the header, the menu and the foot are never printed', () => {
  const print = css.slice(css.indexOf('@media print'));

  it('the print rules take them away, on every screen', () => {
    assert.match(print, /\.head, \.foot, \.skip\s*\{\s*display:\s*none !important;\s*\}/);
  });
  for (const narrow of [false, true]) {
    it(`and they are what has those classes, in a ${narrow ? 'narrow' : 'wide'} window`, () => {
      for (const screen of Object.keys(SCREENS)) {
        const root = show({ screen, narrow, menu: narrow });
        assert.ok(headerOf(root), screen);
        assert.ok(elements(headerOf(root)).some((e) => e.tag === 'nav'), screen);
        assert.ok(elements(root).some((e) => e.tag === 'footer' && hasClass(e, 'foot')), screen);
        const inMain = elements(elements(root).find((e) => e.tag === 'main'));
        assert.equal(inMain.filter((e) => e.tag === 'nav' || e.tag === 'footer' || hasClass(e, 'head')).length, 0, screen);
      }
    });
  }
});
