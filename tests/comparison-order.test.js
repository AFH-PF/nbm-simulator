// The order of the columns of the Comparison and the Study, and the column that
// differences and changed inputs are counted from.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { createTranslator } from '../app/i18n/i18n.js';
import { baseId, orderColumns } from '../app/views/screens/compare.js';
import { elements, hasClass, installDom, makeApp, render, textOf } from './helpers/page.js';

installDom();
const read = (name) => JSON.parse(readFileSync(new URL(`../app/i18n/${name}.json`, import.meta.url), 'utf8'));
const [en, no] = [read('en'), read('no')];
const english = createTranslator(en, en);

// The Study that comes with the app: Paradigms NBM1, NBM2 and NBM2025, and on NBM1 the
// Scenarios s1 (A27 only), s2 and s3.
const scenarios = makeApp().store.get().scenarios;
const name = (id) => en[`paradigm.${id}`] ?? en[scenarios.find((s) => s.id === id)?.nameKey];

describe('the order of the columns', () => {
  const order = (ids) => orderColumns(ids, scenarios);

  it('is the order they were ticked in', () => {
    assert.deepEqual(order(['NBM2', 'NBM1', 'NBM2025']), ['NBM2', 'NBM1', 'NBM2025']);
    assert.deepEqual(order(['s2', 's1']), ['s2', 's1']);
  });
  it('has a Paradigm before its Scenarios, when the Scenario was ticked first', () => {
    assert.deepEqual(order(['s1', 'NBM1']), ['NBM1', 's1']);
    assert.deepEqual(order(['s2', 's1', 'NBM1']), ['NBM1', 's2', 's1']);
  });
  it('brings the Paradigm only as far as the first of its Scenarios, and leaves the rest where they are', () => {
    assert.deepEqual(order(['NBM2', 's1', 'NBM2025', 'NBM1']), ['NBM2', 'NBM1', 's1', 'NBM2025']);
  });
  it('does not make up a column for a Paradigm that is not ticked', () => {
    assert.deepEqual(order(['s1']), ['s1']);
    assert.deepEqual(order([]), []);
  });
  it('does not repeat a column', () => {
    const ordered = order(['s1', 's2', 'NBM1', 's3']);
    assert.equal(new Set(ordered).size, ordered.length);
    assert.deepEqual(ordered, ['NBM1', 's1', 's2', 's3']);
  });
  it('does not change what is stored, which is the order of the ticks', () => {
    const app = makeApp({ study: (study) => { study.comparison.columns = ['s1', 'NBM1']; } });
    assert.deepEqual(app.store.get().comparison.columns, ['s1', 'NBM1']);
  });
});

describe('the column that differences are counted from', () => {
  it('is the one that was chosen, and otherwise the first', () => {
    assert.equal(baseId(['a', 'b', 'c'], 'b'), 'b');
    assert.equal(baseId(['a', 'b', 'c'], null), 'a');
    assert.equal(baseId(['a', 'b', 'c'], undefined), 'a');
  });
  it('is the first when the one that was chosen is not a column any more', () => {
    assert.equal(baseId(['a', 'b'], 'gone'), 'a');
  });
});

describe('the Comparison screen with a Scenario ticked before its Paradigm', () => {
  const compare = (ui = {}, columns = ['s1', 'NBM1'], i18n = english) => render(makeApp({
    study: (study) => { study.comparison.columns = columns; },
    ui: { screen: 'compare', mode: 'values', ...ui },
  }), i18n);
  const headers = (root) => elements(root).filter((e) => e.tag === 'th' && e.attrs.scope === 'col').map(textOf);
  const row = (root, start) => elements(root).find((e) => e.tag === 'tr'
    && e.children.some((c) => c.tag === 'th' && textOf(c).startsWith(start)));
  const inputsRow = (root) => row(root, en['compare.inputs'].replace(' {name}', ''));
  const cellsOf = (tr) => tr.children.filter((c) => c.tag === 'td').map(textOf);

  it('has the Paradigm first', () => {
    const [first, second] = headers(compare());
    assert.match(first, new RegExp(`^${en['compare.paradigm']}${name('NBM1')}`));
    assert.match(second, new RegExp(`^Scenario on NBM1${name('s1')}`));
  });

  it('says what the row is counted from, with the name of that column', () => {
    assert.equal(textOf(inputsRow(compare()).children[0]), `Inputs that differ from ${name('NBM1')}`);
  });

  it('lists the Scenario’s own changes, and not the Paradigm’s values as changes', () => {
    const [paradigm, scenario] = cellsOf(inputsRow(compare()));
    assert.equal(paradigm, '—');
    assert.match(scenario, /A27/);
    assert.equal(scenario.match(/\bA\d+\b/g).length, 1, scenario);
  });

  it('has the differences from the Paradigm, and a dash for the Paradigm', () => {
    const root = compare({ mode: 'difference' });
    assert.equal(textOf(elements(root).find((e) => e.tag === 'caption')), `Difference from ${name('NBM1')}`);
    const [paradigm, scenario] = cellsOf(row(root, en['field.C46']));
    assert.equal(paradigm, '—');
    assert.match(scenario, /^[+−]\d/);
  });

  describe('when another column is chosen as the base', () => {
    const chosen = () => compare({ mode: 'difference', base: 's1' });
    it('counts the differences from it, and has a dash for it', () => {
      const root = chosen();
      assert.equal(textOf(elements(root).find((e) => e.tag === 'caption')), `Difference from ${name('s1')}`);
      const [paradigm, scenario] = cellsOf(row(root, en['field.C46']));
      assert.match(paradigm, /^[+−]\d/);
      assert.equal(scenario, '—');
    });
    it('and lists the inputs that differ from it', () => {
      const root = chosen();
      assert.equal(textOf(inputsRow(root).children[0]), `Inputs that differ from ${name('s1')}`);
      const [paradigm, scenario] = cellsOf(inputsRow(root));
      assert.match(paradigm, /A27/);
      assert.equal(scenario, '—');
    });
    it('and the difference is the other way round', () => {
      const number = (text) => Number(text.replace(/,/g, '').replace('−', '-'));
      const [, scenarioFromParadigm] = cellsOf(row(compare({ mode: 'difference' }), en['field.C44']));
      const [paradigmFromScenario] = cellsOf(row(chosen(), en['field.C44']));
      assert.notEqual(number(scenarioFromParadigm), 0);
      assert.equal(number(scenarioFromParadigm) + number(paradigmFromScenario), 0);
    });
  });

  it('falls back to the first column when the base is not among the columns', () => {
    const root = compare({ mode: 'difference', base: 'NBM2' });
    assert.equal(textOf(elements(root).find((e) => e.tag === 'caption')), `Difference from ${name('NBM1')}`);
  });

  describe('the choice', () => {
    const choice = (root) => elements(root).find((e) => e.tag === 'select' && e.attrs.id === 'compare-base');
    it('lists the columns in the order they are shown, with the base chosen', () => {
      const select = choice(compare({ base: 's1' }));
      const options = elements(select).filter((e) => e.tag === 'option');
      assert.deepEqual(options.map((o) => o.attrs.value), ['NBM1', 's1']);
      assert.deepEqual(options.map((o) => 'selected' in o.attrs), [false, true]);
    });
    it('chooses the first column when nothing has been chosen', () => {
      const options = elements(choice(compare())).filter((e) => e.tag === 'option');
      assert.deepEqual(options.map((o) => 'selected' in o.attrs), [true, false]);
    });
    it('has a label', () => {
      const label = elements(compare()).find((e) => e.tag === 'label' && e.attrs.for === 'compare-base');
      assert.equal(textOf(label), en['compare.base']);
    });
    it('is not there with one column, where there is nothing to choose between', () => {
      assert.equal(choice(compare({}, ['NBM1'])), undefined);
    });
    it('names a Scenario with its Paradigm, since two Scenarios can have the same name', () => {
      const [, scenario] = elements(choice(compare())).filter((e) => e.tag === 'option').map(textOf);
      assert.equal(scenario, `${name('s1')} · Scenario on NBM1`);
    });
  });

  it('says it in Norwegian, as drafts', () => {
    const root = compare({}, ['s1', 'NBM1'], createTranslator(en, no));
    const label = elements(root).find((e) => e.tag === 'label' && e.attrs.for === 'compare-base');
    assert.equal(textOf(label), no['compare.base'].text);
    assert.ok(elements(label).some((e) => hasClass(e, 'unreviewed')));
    const heading = row(root, 'Inndata som skiller seg fra')?.children[0];
    assert.ok(heading, 'the row has its Norwegian heading');
    assert.ok(elements(heading).some((e) => hasClass(e, 'unreviewed')));
  });
});

describe('the Study report with a Scenario ticked before its Paradigm', () => {
  const tableHeads = (columns) => {
    const root = render(makeApp({
      study: (study) => { study.comparison.columns = columns; },
      ui: { screen: 'study' },
    }), english);
    const table = elements(root).find((e) => e.tag === 'table' && hasClass(e, 'mini'));
    return elements(table).filter((e) => e.tag === 'th' && e.attrs.scope === 'col').map(textOf);
  };
  it('has the Paradigm first in the table, as the Comparison has', () => {
    assert.deepEqual(tableHeads(['s1', 'NBM1']), [name('NBM1'), name('s1')]);
  });
  it('keeps the other columns in the order they were ticked in', () => {
    assert.deepEqual(tableHeads(['NBM2', 's1', 'NBM1']), [name('NBM2'), name('NBM1'), name('s1')]);
  });
});
