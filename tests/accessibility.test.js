// What the screens tell assistive technology. These are the parts of WCAG 2.2 AA
// that can be checked without a browser; docs/release-check.md has the rest.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { createTranslator } from '../app/i18n/i18n.js';
import { INPUT_CELLS } from '../app/engine/nbm.js';
import { unitText } from '../app/views/parts.js';
import { deleteScenario } from '../app/views/screens/scenario.js';
import { contextFor, elements, hasClass, installDom, makeApp, render, textOf } from './helpers/page.js';

installDom();

const read = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
const en = read('../app/i18n/en.json');
const no = read('../app/i18n/no.json');
const languages = { en: createTranslator(en, en), no: createTranslator(en, no) };

describe('WCAG 1.3.1: what is written around a field belongs to the field', () => {
  const described = (root, id) => {
    const all = elements(root);
    const input = all.find((e) => e.attrs.id === id);
    assert.ok(input, `a field #${id}`);
    return (input.attrs['aria-describedby'] ?? '').split(' ').filter(Boolean).map((target) => {
      const found = all.filter((e) => e.attrs.id === target);
      assert.equal(found.length, 1, `#${id} is described by #${target}, which is on the page once`);
      return textOf(found[0]);
    });
  };

  for (const [language, i18n] of Object.entries(languages)) {
    it(`every input of a Scenario is described by its unit (${language})`, () => {
      const app = makeApp({ ui: { screen: 'scenario' } });
      const root = render(app, i18n);
      const ctx = contextFor(app, i18n);
      let withUnit = 0;
      for (const cell of INPUT_CELLS) {
        const unit = unitText(ctx, cell, ctx.paradigm);
        const texts = described(root, `in-s1-${cell}`);
        if (unit === '') continue;
        withUnit += 1;
        assert.equal(texts[0], unit, cell);
      }
      assert.ok(withUnit >= 17);
    });

    it(`the goal seek target is described by its unit (${language})`, () => {
      const root = render(makeApp({ ui: { screen: 'goal' } }), i18n);
      assert.deepEqual(described(root, 'goal-target'), ['%']);
    });

    it(`the ends of a sweep's range are described by their unit (${language})`, () => {
      const root = render(makeApp({ ui: { screen: 'sweep' } }), i18n);
      assert.deepEqual(described(root, 'sweep-from'), ['%']);
      assert.deepEqual(described(root, 'sweep-to'), ['%']);
      assert.deepEqual(described(root, 'sweep-count'), []);
    });

    it(`a sweep's list of values is described by its unit (${language})`, () => {
      const root = render(makeApp({ ui: { screen: 'sweep', sweep: { mode: 'list' } } }), i18n);
      assert.deepEqual(described(root, 'sweep-list'), ['%']);
    });

    it(`the margin in the walkthrough is described by its unit (${language})`, () => {
      const root = render(makeApp({ ui: { role: 'student', screen: 'walkthrough', walk: { step: 2 } } }), i18n);
      assert.deepEqual(described(root, 'walk-margin'), ['%']);
    });
  }

  it('a changed input is also described by the value it has in the Paradigm', () => {
    const root = render(makeApp({ ui: { screen: 'scenario' } }), languages.en);
    const was = elements(root).find((e) => hasClass(e, 'was'));
    assert.deepEqual(described(root, 'in-s1-A27'), ['%', textOf(was)]);
    assert.match(textOf(was), /6\.0000/);
    assert.equal(described(root, 'in-s1-A28').length, 1);
  });

  it('a rejected input is also described by what is wrong with it', () => {
    const app = makeApp({ ui: { screen: 'scenario', rejected: new Map([['in-s1-A28', 'x']]) } });
    assert.deepEqual(described(render(app, languages.en), 'in-s1-A28'), ['%', en['input.invalid']]);
  });
});

describe('WCAG 2.4.3: deleting a Scenario keeps the focus on the page', () => {
  /** Delete the Scenario on screen, and say which button was given the focus, if any. */
  function deleting(app) {
    let root = render(app, languages.en);
    let focused = null;
    const find = (selector) => {
      const action = selector.match(/^button\[data-action="([\w-]+)"\]$/)[1];
      const found = elements(root).find((e) => e.tag === 'button' && e.attrs['data-action'] === action);
      return found ? { focus: () => { focused = action; } } : null;
    };
    deleteScenario(contextFor(app, languages.en), { render: () => { root = render(app, languages.en); }, find });
    return focused;
  }

  it('after the last Scenario of a Paradigm, the focus goes to New Scenario', () => {
    const app = makeApp({
      study: (study) => { study.scenarios = study.scenarios.filter((s) => s.id === 's1'); },
      ui: { screen: 'scenario' },
    });
    assert.equal(deleting(app), 'scenario-new');
    assert.deepEqual(app.store.get().scenarios, []);
  });

  it('it does so also when another Paradigm still has Scenarios', () => {
    const app = makeApp({
      study: (study) => {
        study.scenarios = [study.scenarios[0], { id: 's9', paradigmId: 'NBM2', name: 'Elsewhere', changes: {} }];
      },
      ui: { screen: 'scenario' },
    });
    assert.equal(deleting(app), 'scenario-new');
  });

  it('while another Scenario is left, the focus is not moved off Delete Scenario', () => {
    const app = makeApp({ ui: { screen: 'scenario' } });
    assert.equal(deleting(app), null);
    assert.deepEqual(app.store.get().scenarios.map((s) => s.id), ['s2', 's3']);
    assert.equal(app.ui.scenarioId, null);
  });
});
