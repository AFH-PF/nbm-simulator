// What the screens tell assistive technology. These are the parts of WCAG 2.2 AA
// that can be checked without a browser; docs/release-check.md has the rest.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { createTranslator } from '../app/i18n/i18n.js';
import { INPUT_CELLS } from '../app/engine/nbm.js';
import { SCREENS, pageTitle } from '../app/views/page.js';
import { unitText } from '../app/views/parts.js';
import { newsIn, resultStatus } from '../app/views/result-status.js';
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
      const root = render(makeApp({ ui: { screen: 'learn', walk: { step: 2 } } }), i18n);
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
    assert.equal(app.ui.scenarioId, 's2', 'the one after it is open now');
  });
});

describe('WCAG 4.1.3: new results are announced', () => {
  const { en: english, no: norwegian } = languages;
  /** What is said when `change` is made to an app that shows `ui`. */
  function after(ui, change, i18n = english) {
    const app = makeApp({ ui });
    const before = resultStatus(contextFor(app, i18n));
    change(app);
    return newsIn(before, resultStatus(contextFor(app, i18n)));
  }
  const scenario = { screen: 'scenario' };
  const goal = { screen: 'goal' };
  const sweep = { screen: 'sweep' };
  const margin = (app) => app.store.setChange('s1', 'A28', 0.0774576);

  it('a Scenario says its new unemployment rate', () => {
    assert.match(after(scenario, margin), /^Results updated\. Unemployment rate: \d+\.\d{4} %\.$/);
  });
  it('in the chosen language', () => {
    assert.match(after(scenario, margin, norwegian), /^Resultatene er oppdatert\. Arbeidsledighet i %: \d+,\d{4} %\.$/);
  });
  it('another Scenario being chosen is new results too', () => {
    assert.match(after(scenario, (app) => { app.ui.scenarioId = 's2'; }), /Unemployment rate: 1\.5000 %/);
  });
  it('renaming a Scenario is not', () => {
    assert.equal(after(scenario, (app) => app.store.renameScenario('s1', 'Another name')), null);
  });
  it('a change of display setting is not', () => {
    assert.equal(after(scenario, (app) => { app.ui.display = { ...app.ui.display, digits: 'rounded' }; }), null);
  });
  it('arriving at a screen is not', () => {
    assert.equal(after(goal, (app) => { app.ui.screen = 'scenario'; }), null);
  });
  it('a Scenario that cannot be calculated says nothing here: the screen has an alert', () => {
    assert.equal(after(scenario, (app) => {
      app.store.setChange('s1', 'A29', 1.4);
    }), null);
  });
  it('a Paradigm without Scenarios has no results to announce', () => {
    const app = makeApp({ study: (study) => { study.scenarios = []; }, ui: scenario });
    assert.equal(resultStatus(contextFor(app, english)), null);
  });

  it('goal seek says what is required when the target changes', () => {
    assert.match(after(goal, (app) => { app.ui.targetText = '3'; }),
      /^Results updated\. Required Private gross fixed investment: [\d,]+\.\d{6} NOK bn\.$/);
  });
  it('and when the instrument changes', () => {
    assert.match(after(goal, (app) => { app.ui.instrument = 'A9'; }), /Required Annual labour cost: /);
  });
  it('the same target written another way is not new', () => {
    assert.equal(after(goal, (app) => { app.ui.targetText = '1.50'; }), null);
  });
  it('a target that cannot be read says nothing here: the screen has an alert', () => {
    assert.equal(after(goal, (app) => { app.ui.targetText = 'x'; }), null);
  });
  it('an answer after such a target is announced', () => {
    const app = makeApp({ ui: { ...goal, targetText: 'x' } });
    const before = resultStatus(contextFor(app, english));
    app.ui.targetText = '1.5';
    assert.match(newsIn(before, resultStatus(contextFor(app, english))), /^Results updated\. Required /);
  });

  it('a sweep says how many values its table has', () => {
    assert.equal(after(sweep, (app) => { app.ui.sweep.texts.count = '4'; }), 'Results updated. Values in the table: 4.');
  });
  it('another input to vary is new results', () => {
    assert.equal(after(sweep, (app) => { app.ui.sweep.cell = 'A27'; }), 'Results updated. Values in the table: 5.');
  });
  it('another result in the chart is not', () => {
    assert.equal(after(sweep, (app) => { app.ui.sweep.measure = 'C44'; }), null);
  });
  it('a sweep that cannot run says nothing here: the screen has an alert', () => {
    assert.equal(after(sweep, (app) => { app.ui.sweep.texts.count = '1'; }), null);
  });

  for (const screen of ['paradigm', 'compare', 'study']) {
    it(`the ${screen} screen announces no results`, () => {
      assert.equal(resultStatus(contextFor(makeApp({ ui: { screen } }), english)), null);
    });
  }
});

describe('WCAG 3.3.1: a goal seek target that cannot be read is marked invalid', () => {
  const target = (ui) => {
    const all = elements(render(makeApp({ ui: { screen: 'goal', ...ui } }), languages.en));
    const input = all.find((e) => e.attrs.id === 'goal-target');
    const described = input.attrs['aria-describedby'].split(' ').map((id) => textOf(all.find((e) => e.attrs.id === id)));
    return { invalid: input.attrs['aria-invalid'], described, alerts: all.filter((e) => e.attrs.role === 'alert').map(textOf) };
  };

  for (const targetText of ['abc', '', '1,5,0']) {
    it(`“${targetText}” is invalid, and the field is described by what is wrong`, () => {
      assert.deepEqual(target({ targetText }), {
        invalid: 'true', described: ['%', en['input.invalid']], alerts: [en['input.invalid']],
      });
    });
  }

  it('a number is not', () => {
    assert.deepEqual(target({ targetText: '1.5' }), { invalid: undefined, described: ['%'], alerts: [] });
  });

  it('nor is a number that this instrument cannot reach', () => {
    const app = makeApp({
      study: (study) => { study.scenarios[0].changes.A28 = 1; },
      ui: { screen: 'goal' },
    });
    const all = elements(render(app, languages.en));
    assert.ok(all.some((e) => e.attrs.role === 'alert'), 'goal seek has no answer here');
    assert.equal(all.find((e) => e.attrs.id === 'goal-target').attrs['aria-invalid'], undefined);
  });
});

describe('WCAG 2.4.2: every screen has a title of its own', () => {
  for (const [language, i18n] of Object.entries(languages)) {
    const titleOf = (screen) => pageTitle(contextFor(makeApp({ ui: { screen } }), i18n));

    it(`no two screens have the same title (${language})`, () => {
      const titles = Object.keys(SCREENS).map(titleOf);
      assert.equal(new Set(titles).size, 8);
    });

    for (const screen of Object.keys(SCREENS)) {
      it(`${screen}: the name of the screen, then the name of the app (${language})`, () => {
        assert.equal(titleOf(screen), `${i18n.t(`screen.${screen}`)} – ${i18n.t('app.name')}`);
      });
    }
  }
});
