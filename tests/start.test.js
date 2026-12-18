// "Choose a Paradigm", and the Comparison before anything is ticked.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { createTranslator } from '../app/i18n/i18n.js';
import { BUILTIN_PARADIGMS } from '../app/study/builtin.js';
import { createStore, defaultStudy, examplesIn, freshStudy } from '../app/study/store.js';
import { PARADIGM_GROUPS, paradigmGroups } from '../app/views/paradigm-groups.js';
import { SCREENS, pageTitle } from '../app/views/page.js';
import { elements, hasClass, installDom, makeApp, render, contextFor, textOf } from './helpers/page.js';

installDom();

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const en = JSON.parse(read('../app/i18n/en.json'));
const english = createTranslator(en, en);

const start = (study = () => {}, ui = {}) => makeApp({ study, ui: { screen: 'start', ...ui } });
const main = (root) => elements(root).find((e) => e.attrs.id === 'main');
const withClass = (root, name) => elements(root).filter((e) => hasClass(e, name));
const actions = (root, action) => elements(root).filter((e) => e.attrs['data-action'] === action);
const picks = (root) => actions(root, 'choose').map((e) => e.attrs['data-value']);
const imported = { id: 'P1', name: 'Greece', baseYear: 2020, currency: 'EUR', inputs: BUILTIN_PARADIGMS[0].inputs };

describe('Choose a Paradigm', () => {
  it('is not one of the tabs', () => {
    assert.ok(!Object.hasOwn(SCREENS, 'start'));
    const root = render(start(), english);
    assert.equal(elements(root).filter((e) => hasClass(e, 'tab')).length, 8);
    assert.equal(elements(root).filter((e) => e.attrs['aria-current'] === 'page').length, 0);
    assert.equal(pageTitle(contextFor(start(), english)), 'Choose a Paradigm – Cogrips-NBM');
  });

  it('lists the three Paradigms of the workbooks, with the report’s Scenarios under Norway 1990', () => {
    const root = render(start(), english);
    assert.deepEqual(picks(root), ['p:NBM1', 's:s1', 's:s2', 's:s3', 'p:NBM2025', 'p:NBM2']);
    assert.deepEqual(actions(root, 'choose').filter((e) => e.attrs['data-value'].startsWith('p:')).map(textOf), [
      'Norway · 1990 · 1985 prices · NOKNBM1.xls',
      'Norway · 2025 · 2025 prices · NOKNBM2025.xls',
      'Norway · 2026 · 2025 prices · NOKNBM2.xls',
    ]);
    const first = withClass(root, 'choices')[0].children[0];
    assert.equal(first.children[1].tag, 'ul');
    assert.equal(textOf(first.children[1].children[0]), 'Scenario: Higher rate');
  });

  it('has a group for your own, empty at first', () => {
    const root = render(start(), english);
    const headings = elements(main(root)).filter((e) => e.tag === 'h3').map(textOf);
    assert.deepEqual(headings, ['Workbooks', 'Your Paradigms', 'New Paradigm', 'Study file', 'From a spreadsheet']);
    assert.match(textOf(main(root)), /None yet\./);
    const own = render(start((s) => { s.paradigms.push(imported); }), english);
    assert.equal(picks(own).at(-1), 'p:P1');
    assert.doesNotMatch(textOf(main(own)), /None yet\./);
  });

  it('takes its groups from one list, where a later group needs no other change', () => {
    assert.deepEqual(PARADIGM_GROUPS.map((g) => g.id), ['workbooks', 'yours']);
    const groups = paradigmGroups([...BUILTIN_PARADIGMS, imported]);
    assert.deepEqual(groups.map((g) => g.paradigms.map((p) => p.id)), [['NBM1', 'NBM2025', 'NBM2'], ['P1']]);
    for (const view of ['working-on.js', 'screens/start.js']) {
      assert.match(read(`../app/views/${view}`), /paradigmGroups\(state\.paradigms\)/, view);
    }
  });

  it('offers New Paradigm, a Study file and Import beside the lists', () => {
    const root = render(start(), english);
    assert.equal(textOf(actions(root, 'new-empty')[0]), 'Empty');
    assert.equal(actions(root, 'new-copy').length, 1);
    assert.equal(textOf(actions(root, 'open')[0]), 'Open Study file');
    assert.equal(textOf(actions(root, 'import')[0]), 'Import a Paradigm from CSV');
    assert.ok(elements(root).some((e) => e.attrs.id === 'open-file') && elements(root).some((e) => e.attrs.id === 'import-file'));
  });

  it('copies any Paradigm that is complete, and begins with the one that is open', () => {
    const study = (s) => {
      s.paradigms.push(imported, { id: 'P2', name: 'Half', inputs: {}, draft: true });
    };
    const select = (ui) => elements(render(start(study, ui), english)).find((e) => e.attrs.id === 'copy-from');
    assert.deepEqual(select().children.map((o) => o.attrs.value), ['NBM1', 'NBM2025', 'NBM2', 'P1']);
    assert.equal(select().children.find((o) => 'selected' in o.attrs).attrs.value, 'NBM1');
    assert.equal(select({ copyFrom: 'P1' }).children.find((o) => 'selected' in o.attrs).attrs.value, 'P1');
    assert.equal(select({ paradigmId: 'P2' }).children.filter((o) => 'selected' in o.attrs).length, 0);
  });

  it('is the first item of Working on', () => {
    const root = render(makeApp(), english);
    const select = elements(root).find((e) => e.attrs.id === 'working-on');
    assert.equal(select.children[0].tag, 'option');
    assert.equal(select.children[0].attrs.value, 'start');
    assert.equal(textOf(select.children[0]), 'Choose a Paradigm…');
    assert.match(textOf(elements(root).find((e) => e.attrs.id === 'working-hint')), /“Choose a Paradigm…”/);
  });

  it('is where a first visit and a new Study begin, and a saved Study does not', () => {
    const app = read('../app/views/main.js');
    assert.match(app, /\.\.\.\(!persistence\.restored\(\) && \{ screen: START \}\)/);
    assert.match(app, /store\.replace\(freshStudy\(\)\);\s*go\(\{ \.\.\.atStart\(\), screen: START \}\);/);
  });
});

describe('the Comparison with nothing ticked', () => {
  const compare = (study = (s) => { s.comparison.columns = []; }) => render(makeApp({ study, ui: { screen: 'compare' } }), english);
  const steps = (root) => withClass(root, 'steps')[0];

  it('is how the app starts', () => {
    assert.deepEqual(createStore().get().comparison.columns, []);
    assert.deepEqual(createStore().get(), freshStudy());
  });

  it('shows INDECO’s three steps, each with a button, and cites the page', () => {
    const root = compare();
    const items = elements(steps(root)).filter((e) => e.tag === 'li');
    assert.equal(items.length, 3);
    assert.match(textOf(items[0]), /^Choose the baseline Paradigm\.Choose a Paradigm…$/);
    assert.match(textOf(items[1]), /marks them with <---\.Open Scenario$/);
    assert.match(textOf(items[2]), /difference column\..*Compare Norway 1990 with the NBM report’s examples$/s);
    const link = elements(steps(root)).find((e) => e.tag === 'a');
    assert.equal(link.attrs.href, 'https://www.indeco.no/archive/samgrep3.htm');
    assert.equal(link.attrs.rel, 'noopener noreferrer');
    assert.equal(elements(root).filter((e) => e.tag === 'table').length, 0);
  });

  it('shows the table and no steps once anything is ticked', () => {
    const root = compare((s) => { s.comparison.columns = ['NBM2']; });
    assert.equal(steps(root), undefined);
    assert.ok(elements(root).some((e) => hasClass(e, 'pivot')));
  });

  it('ticks the report’s examples only while they are as the app made them', () => {
    const state = defaultStudy();
    assert.deepEqual(examplesIn(state), ['s1', 's2', 's3']);
    state.scenarios[0].changes.A27 = 0.07;
    delete state.scenarios[1].nameKey;
    state.scenarios[1].name = 'Mine';
    assert.deepEqual(examplesIn(state), ['s3']);
    state.scenarios.pop();
    assert.deepEqual(examplesIn(state), []);
    const root = compare((s) => { s.comparison.columns = []; s.scenarios = []; });
    assert.equal(actions(root, 'compare-examples').length, 0);
  });
});
