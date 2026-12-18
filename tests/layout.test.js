// The layout: the screens as tabs, Working on, one selection for the Comparison and the report,
// and the rules of the style sheet that keep the page usable at any size.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { createTranslator } from '../app/i18n/i18n.js';
import { parseStudy } from '../app/study/study-file.js';
import { SCREENS } from '../app/views/page.js';
import { SCREENS_WORKING_ON, choose, paradigmLine, selection } from '../app/views/working-on.js';
import { VIEWS, contextFor, elements, hasClass, installDom, makeApp, render, textOf } from './helpers/page.js';

installDom();
const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const [en, no] = ['en', 'no'].map((name) => JSON.parse(read(`../app/i18n/${name}.json`)));
const english = createTranslator(en, en);
const norwegian = createTranslator(en, no);

const imported = (id, over = {}) => ({
  id, name: `Greece ${id}`, baseYear: 2020, currency: 'EUR', year: 2022,
  inputs: { ...makeApp().store.inputsOf('NBM1') }, ...over,
});
const withImported = (study) => { study.paradigms.push(imported('P1')); };
const withTag = (root, tag) => elements(root).filter((e) => e.tag === tag);
const byId = (root, id) => elements(root).find((e) => e.attrs.id === id);

describe('the screens as tabs', () => {
  const tabs = (ui = {}, i18n = english) => withTag(render(makeApp({ ui: { screen: 'paradigm', ...ui } }), i18n), 'button')
    .filter((button) => hasClass(button, 'tab'));

  it('are eight buttons, numbered 1 to 8, in the order of the screens', () => {
    const found = tabs();
    assert.deepEqual(found.map((tab) => tab.attrs['data-screen']), ['paradigm', 'scenario', 'goal', 'sweep', 'compare', 'study', 'learn', 'sources']);
    assert.deepEqual(found.map((tab) => textOf(tab)),
      ['1Paradigm', '2Scenario', '3Goal seek', '4Sweep', '5Comparison', '6Study', '7Learn', '8Sources']);
    assert.ok(found.every((tab) => tab.attrs.type === 'button'));
  });
  it('mark the one that is open with aria-current, and no other', () => {
    for (const screen of ['paradigm', 'scenario', 'goal', 'sweep', 'compare', 'study', 'learn', 'sources']) {
      const current = tabs({ screen }).filter((tab) => 'aria-current' in tab.attrs);
      assert.deepEqual(current.map((tab) => tab.attrs['data-screen']), [screen]);
      assert.equal(current[0].attrs['aria-current'], 'page');
    }
  });
  it('have the number for the eye only, so that a screen reader says the name', () => {
    for (const tab of tabs()) {
      const [number] = elements(tab).filter((e) => hasClass(e, 'num'));
      assert.equal(number.attrs['aria-hidden'], 'true');
    }
  });
  it('are in a labelled navigation, as a list', () => {
    const root = render(makeApp(), english);
    const nav = withTag(root, 'nav')[0];
    assert.equal(nav.attrs['aria-label'], en['screens.label']);
    assert.equal(withTag(nav, 'li').length, 8);
  });
  it('are all eight whatever the display settings', () => {
    for (const display of Object.values(VIEWS)) assert.equal(tabs({ display }).length, 8);
  });
  it('are in Norwegian too, with the same numbers', () => {
    assert.deepEqual(tabs({}, norwegian).map((tab) => textOf(tab)[0]), ['1', '2', '3', '4', '5', '6', '7', '8']);
  });
  it('are not radio buttons any more, and there is no side menu', () => {
    const root = render(makeApp(), english);
    assert.equal(elements(root).filter((e) => e.attrs.name === 'screen').length, 0);
    assert.equal(elements(root).filter((e) => hasClass(e, 'shell') || hasClass(e, 'screens')).length, 0);
  });
});

describe('Working on', () => {
  const on = (screen, study = withImported, ui = {}, i18n = english) => {
    const root = render(makeApp({ study, ui: { screen, ...ui } }), i18n);
    return byId(root, 'working-on');
  };
  const options = (select) => elements(select).filter((e) => e.tag === 'option');

  it('is there for Paradigm, Scenario, Goal seek and Sweep, and not for the others', () => {
    for (const screen of Object.keys(SCREENS)) {
      assert.equal(on(screen, withImported) !== undefined, SCREENS_WORKING_ON.includes(screen), screen);
    }
    assert.deepEqual(SCREENS_WORKING_ON, ['paradigm', 'scenario', 'goal', 'sweep']);
  });
  it('has a label, and a description for a screen reader', () => {
    const root = render(makeApp({ ui: { screen: 'scenario' } }), english);
    const label = elements(root).find((e) => e.tag === 'label' && e.attrs.for === 'working-on');
    assert.equal(textOf(label), 'Working on');
    assert.equal(textOf(byId(root, 'working-hint')), en['working.hint']);
    assert.equal(byId(root, 'working-on').attrs['aria-describedby'], 'working-hint');
  });
  it('has the Paradigms that come with the app as Workbooks, and the others as Your Paradigms', () => {
    const groups = elements(on('scenario')).filter((e) => e.tag === 'optgroup');
    assert.deepEqual(groups.map((g) => g.attrs.label), ['Workbooks', 'Your Paradigms']);
    assert.deepEqual(options(groups[0]).filter((o) => o.attrs.value.startsWith('p:')).map((o) => o.attrs.value),
      ['p:NBM1', 'p:NBM2025', 'p:NBM2']);
    assert.deepEqual(options(groups[1]).map((o) => o.attrs.value), ['p:P1']);
  });
  it('has no group for your own when there are none', () => {
    const groups = elements(on('scenario', () => {})).filter((e) => e.tag === 'optgroup');
    assert.deepEqual(groups.map((g) => g.attrs.label), ['Workbooks']);
  });
  it('says for each Paradigm the economy, the year, the price base year and the currency', () => {
    const texts = Object.fromEntries(options(on('scenario')).filter((o) => o.attrs.value.startsWith('p:'))
      .map((o) => [o.attrs.value, textOf(o)]));
    assert.equal(texts['p:NBM1'], 'Norway · 1990 · 1985 prices · NOK');
    assert.equal(texts['p:NBM2025'], 'Norway · 2025 · 2025 prices · NOK');
    assert.equal(texts['p:NBM2'], 'Norway · 2026 · 2025 prices · NOK');
    assert.equal(texts['p:P1'], 'Greece P1 · 2022 · 2020 prices · EUR');
  });
  it('does without a year for a Paradigm that has none', () => {
    const select = on('scenario', (study) => { study.paradigms.push(imported('P1', { year: undefined })); });
    assert.equal(textOf(options(select).find((o) => o.attrs.value === 'p:P1')), 'Greece P1 · 2020 prices · EUR');
  });
  it('puts a Scenario under its Paradigm, and says that it is one', () => {
    const list = options(on('scenario', (study) => {
      withImported(study);
      study.scenarios.push({ id: 's9', paradigmId: 'P1', name: 'Austerity', changes: {} });
    })).map((o) => o.attrs.value);
    assert.deepEqual(list, ['start', 'p:NBM1', 's:s1', 's:s2', 's:s3', 'p:NBM2025', 'p:NBM2', 'p:P1', 's:s9']);
    const select = on('scenario');
    assert.match(textOf(options(select).find((o) => o.attrs.value === 's:s1')), /^\u00a0+Scenario: Higher rate$/);
  });
  it('marks a Scenario whose results have a warning, as the old list of Scenarios did', () => {
    const text = textOf(options(on('scenario')).find((o) => o.attrs.value === 's:s3'));
    assert.match(text, /⚠ Warning$/);
  });
  it('has the Scenario that is open chosen, and otherwise the Paradigm', () => {
    const chosen = (ui) => options(on('scenario', withImported, ui)).filter((o) => 'selected' in o.attrs).map((o) => o.attrs.value);
    assert.deepEqual(chosen({ paradigmId: 'NBM1', scenarioId: 's2' }), ['s:s2']);
    assert.deepEqual(chosen({ paradigmId: 'NBM2025', scenarioId: null }), ['p:NBM2025']);
    assert.deepEqual(chosen({ paradigmId: 'P1', scenarioId: 's1' }), ['p:P1'], 'a Scenario of another Paradigm is not open');
  });
  it('is in Norwegian too', () => {
    const select = on('scenario', withImported, {}, norwegian);
    assert.deepEqual(elements(select).filter((e) => e.tag === 'optgroup').map((g) => g.attrs.label), ['Arbeidsbøker', 'Dine paradigmer']);
    assert.equal(textOf(options(select)[0]), 'Velg et paradigme…');
    assert.equal(textOf(options(select)[1]), 'Norge · 1990 · 1985-priser · NOK');
  });
});

describe('what picking in Working on does', () => {
  const state = makeApp({ study: withImported }).store.get();
  it('a Paradigm opens it, with no Scenario', () => {
    assert.deepEqual(choose(state, 'p:NBM2025'), { paradigmId: 'NBM2025', scenarioId: null });
  });
  it('a Scenario opens it, and its Paradigm', () => {
    assert.deepEqual(choose(state, 's:s2'), { paradigmId: 'NBM1', scenarioId: 's2' });
  });
  it('refuses what is not an option', () => {
    for (const value of ['', 'p:', 'p:gone', 's:gone', 'NBM1', 's1', 'x:NBM1', 'p:s1', 's:NBM1', null, undefined, 3, {}, ['p:NBM1']]) {
      assert.equal(choose(state, value), null, String(value));
    }
  });
  it('does not take a Paradigm for a Scenario, or the other way round', () => {
    const same = makeApp({ study: (study) => { study.scenarios.push({ id: 'P1', paradigmId: 'NBM1', name: 'Same id', changes: {} }); withImported(study); } }).store.get();
    assert.deepEqual(choose(same, 'p:P1'), { paradigmId: 'P1', scenarioId: null });
    assert.deepEqual(choose(same, 's:P1'), { paradigmId: 'NBM1', scenarioId: 'P1' });
  });
  it('the open Scenario is none when it is of another Paradigm, or is not there', () => {
    assert.equal(selection(state, { paradigmId: 'NBM2025', scenarioId: 's1' }).scenario, null);
    assert.equal(selection(state, { paradigmId: 'NBM1', scenarioId: 'gone' }).scenario, null);
    assert.equal(selection(state, { paradigmId: 'NBM1', scenarioId: 's1' }).scenario.id, 's1');
    assert.equal(selection(state, { paradigmId: 'gone', scenarioId: null }).paradigm.id, 'NBM1');
  });
  it('a line for a Paradigm can be made for any Paradigm in the Study', () => {
    const ctx = contextFor(makeApp({ study: withImported }), english);
    for (const paradigm of ctx.state.paradigms) assert.match(paradigmLine(ctx, paradigm), / · \d{4} prices · [A-Z]{3}$|· \d{4} · \d{4} prices · [A-Z]{3}$/);
  });
});

describe('the screens that work on what is picked', () => {
  const main = (ui, i18n = english) => textOf(withTag(render(makeApp({ ui }), i18n), 'main')[0]);
  const pickers = (screen) => elements(render(makeApp({ ui: { screen } }), english))
    .filter((e) => e.tag === 'input' && e.attrs.type === 'radio' && ['paradigm', 'scenario'].includes(e.attrs.name));

  it('have no list to pick a Paradigm or a Scenario of their own', () => {
    for (const screen of SCREENS_WORKING_ON) assert.deepEqual(pickers(screen), [], screen);
  });
  it('Scenario says which Scenario it is working on', () => {
    assert.match(main({ screen: 'scenario', scenarioId: 's2' }), /Higher rate \+ investment, a Scenario on Norway 1990, 1985 prices/);
  });
  it('Scenario says so when the Paradigm has Scenarios and none is picked, and has no inputs to change', () => {
    const text = main({ screen: 'scenario', scenarioId: null });
    assert.ok(text.includes(en['scenario.choose']));
    assert.ok(!text.includes('Scenario name'));
  });
  it('Scenario says so when the Paradigm has none, and offers a new one', () => {
    assert.ok(main({ screen: 'scenario', paradigmId: 'NBM2025' }).includes(en['scenario.none']));
  });
  it('Goal seek and Sweep work on the Paradigm itself when no Scenario is picked, and name it', () => {
    for (const [screen, word] of [['goal', 'Goal seek'], ['sweep', 'Sweep']]) {
      assert.match(main({ screen, scenarioId: null }), new RegExp(`${word} · from Norway 1990, 1985 prices`));
      assert.match(main({ screen, scenarioId: 's3' }), new RegExp(`${word} · from Investment \\+50 bn`));
    }
  });
  it('Goal seek on the Paradigm and on a Scenario of it give different answers when the Scenario has changes', () => {
    const answer = (scenarioId) => main({ screen: 'goal', scenarioId }).match(/Required[\s\S]*?Inverse run/)?.[0];
    assert.ok(answer(null));
    assert.notEqual(answer(null), answer('s3'));
  });
});

describe('Study and Comparison share one selection', () => {
  const study = (ui = {}, columns, i18n = english) => render(makeApp({
    study: (s) => { withImported(s); s.scenarios.push({ id: 's9', paradigmId: 'P1', name: 'Austerity', changes: {} });
      if (columns) s.comparison.columns = columns; },
    ui: { screen: 'study', ...ui },
  }), i18n);
  const box = (root, id) => byId(root, id);

  it('lists every Paradigm, and under it its Scenarios, ticked or not', () => {
    const root = study({}, ['NBM1']);
    const tree = elements(root).find((e) => e.tag === 'ul' && hasClass(e, 'tree'));
    const top = tree.children.filter((li) => li.tag === 'li');
    assert.equal(top.length, 4);
    const idsIn = (li) => withTag(li, 'input').map((input) => input.attrs.value);
    assert.deepEqual(top.map(idsIn), [['NBM1', 's1', 's2', 's3'], ['NBM2025'], ['NBM2'], ['P1', 's9']]);
  });
  it('shows the Scenarios under their own Paradigm only', () => {
    const root = study({}, ['NBM1']);
    const tree = elements(root).find((e) => e.tag === 'ul' && hasClass(e, 'tree'));
    for (const li of tree.children.filter((child) => child.tag === 'li')) {
      const [own, ...nested] = withTag(li, 'input');
      const scenarios = makeApp({ study: (s) => { withImported(s); s.scenarios.push({ id: 's9', paradigmId: 'P1', name: 'A', changes: {} }); } }).store.get().scenarios;
      for (const input of nested) assert.equal(scenarios.find((s) => s.id === input.attrs.value).paradigmId, own.attrs.value);
    }
  });
  it('ticks what is a column of the Comparison, and nothing else', () => {
    const root = study({}, ['s2', 'NBM2', 's9']);
    const ticked = ['NBM1', 's1', 's2', 's3', 'NBM2025', 'NBM2', 'P1', 's9'].filter((id) => 'checked' in box(root, `include-${id}`).attrs);
    assert.deepEqual(ticked, ['s2', 'NBM2', 's9']);
  });
  it('and ticking one is the same action as ticking a column on the Comparison', () => {
    const root = study({}, ['NBM1']);
    assert.equal(box(root, 'include-s1').attrs['data-action'], 'column');
    const compare = render(makeApp({ ui: { screen: 'compare' } }), english);
    assert.equal(box(compare, 'column-s1').attrs['data-action'], 'column');
  });
  it('says so in one line on both screens', () => {
    const notes = (root) => elements(root).filter((e) => e.tag === 'p' && hasClass(e, 'note')).map(textOf);
    assert.ok(notes(study()).includes(en['study.shared']));
    assert.ok(notes(render(makeApp({ ui: { screen: 'compare' } }), english)).includes(en['compare.shared']));
    assert.ok(notes(study({}, undefined, norwegian)).includes(no['study.shared'].text));
  });
  it('has the report hold what is ticked on the Comparison', () => {
    const sheet = (columns) => textOf(elements(study({}, columns)).find((e) => hasClass(e, 'sheet')));
    assert.match(sheet(['NBM1', 's9']), /Austerity/);
    assert.doesNotMatch(sheet(['NBM1']), /Austerity/);
  });
  it('still has a choice for the Comparison table and the full sheet, which are not Paradigms or Scenarios', () => {
    const root = study({}, ['NBM1']);
    assert.equal(box(root, 'include-comparison').attrs['data-action'], 'include');
    assert.equal(box(root, 'study-full-sheet').attrs['data-action'], 'full-sheet');
  });
  it('lets the Study be ticked from nothing', () => {
    const root = study({}, []);
    assert.ok(box(root, 'include-NBM1'));
    assert.ok(!('checked' in box(root, 'include-NBM1').attrs));
  });
});

describe('a Study file from before the selection was shared', () => {
  const file = (excluded, columns = ['NBM1', 's1', 's2']) => {
    const state = makeApp().store.get();
    state.comparison.columns = columns;
    state.study.excluded = excluded;
    return JSON.stringify(state);
  };
  it('is read with a column that was left out of the report left out of the Comparison', () => {
    const read = parseStudy(file(['s2']));
    assert.deepEqual(read.comparison.columns, ['NBM1', 's1']);
    assert.deepEqual(read.study.excluded, []);
  });
  it('keeps what was left out of the report that is not a Paradigm or Scenario', () => {
    const read = parseStudy(file(['comparison', 's1']));
    assert.deepEqual(read.comparison.columns, ['NBM1', 's2']);
    assert.deepEqual(read.study.excluded, ['comparison']);
  });
  it('is read as it was when nothing was left out', () => {
    const read = parseStudy(file([]));
    assert.deepEqual(read.comparison.columns, ['NBM1', 's1', 's2']);
  });
  it('still refuses an id that is not in the file', () => {
    assert.throws(() => parseStudy(file(['gone'])));
  });
});

describe('the style sheet', () => {
  const css = read('../app/views/style.css').replace(/\/\*[\s\S]*?\*\//g, '');
  // What is in a rule of the screen, not of print.
  const screenCss = css.slice(0, css.indexOf('@media print'));
  const declarations = [...css.matchAll(/([a-z-]+)\s*:\s*([^;{}]+)(?=[;}])/g)].map(([, property, value]) => [property, value.trim()]);

  it('sizes text in rem or em, never in px', () => {
    // The labels inside a chart are the exception: they stand on bars that are placed in pixels, and zooming scales them.
    const inChart = /\.chart \.lab\s*\{[^}]*font-size:\s*12\.5px/.test(css);
    const bad = declarations.filter(([property, value]) => property === 'font-size' && /\d\s*px\b/.test(value));
    assert.deepEqual(bad, inChart ? [['font-size', '12.5px']] : []);
    assert.deepEqual(declarations.filter(([property, value]) => property === 'font' && /\d(\.\d+)?px\b/.test(value)), []);
  });
  it('uses vw only inside clamp(), and a clamp() has rem in it', () => {
    for (const [property, value] of declarations.filter(([, v]) => /\bvw\b/.test(v))) {
      assert.match(value, /^clamp\(.*rem.*vw.*rem\)$/, `${property}: ${value}`);
    }
    assert.ok(declarations.some(([property, value]) => property === 'font-size' && /^clamp\(/.test(value)));
  });
  it('grows the text from 15 px to 18 px, which is moderate', () => {
    const [, value] = declarations.find(([property, v]) => property === 'font-size' && /^clamp\(/.test(v));
    const [min, , max] = value.match(/clamp\(([\d.]+)rem,\s*([^,]+),\s*([\d.]+)rem\)/).slice(1);
    assert.equal(Number(min) * 16, 15);
    assert.equal(Number(max) * 16, 18);
  });
  it('does not stop the browser from zooming or from making the text larger', () => {
    const html = read('../app/index.html');
    const viewport = html.match(/<meta name="viewport" content="([^"]+)"/)[1];
    assert.doesNotMatch(viewport, /user-scalable\s*=\s*(no|0)|maximum-scale/);
    assert.doesNotMatch(css, /text-size-adjust:\s*none/);
  });
  it('keeps a readable line for prose, but not for tables', () => {
    assert.match(css, /\.work p[^{]*\{\s*max-width:\s*70ch/);
    assert.doesNotMatch(css, /(?:^|\n)\s*(?:table|\.pivot|\.res|\.fields)[^{]*\{[^}]*max-width:\s*\d+(rem|ch)/);
  });
  it('lets the row of tabs slide sideways, and frames the tab that has focus', () => {
    assert.match(css, /\.tabs\s*\{[^}]*overflow-x:\s*auto/);
    assert.match(css, /\.tab:focus-visible/);
    assert.match(css, /\.tab\[aria-current="page"\]/);
  });
  it('centres the tabs of a wide window, with Working on in the column at the right', () => {
    assert.match(css, /\.bar \{ display: grid; grid-template-columns: minmax\(0, 1fr\) minmax\(0, auto\) minmax\(12rem, 1fr\);/);
    assert.match(css, /\.bar > \.tabs \{ grid-column: 2; \}/);
    assert.match(css, /\.bar > \.working \{ grid-column: 3; justify-self: end;/);
  });
  it('and places them in no column inside the menu, which would set the settings on top of each other', () => {
    for (const [, selector, body] of screenCss.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      if (/grid-column:/.test(body)) assert.match(selector.trim(), /^\.bar > /, selector);
    }
  });
  it('has nothing left of the side menu', () => {
    assert.doesNotMatch(screenCss, /\.shell|\.screens/);
  });
});
