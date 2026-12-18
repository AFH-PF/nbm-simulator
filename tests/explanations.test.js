/* global structuredClone */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { createTranslator } from '../app/i18n/i18n.js';
import { BUILTIN_PARADIGMS } from '../app/study/builtin.js';
import { evaluate } from '../app/study/evaluate.js';
import { createStore, defaultStudy } from '../app/study/store.js';
import { CLAIMS } from '../app/views/claims.js';
import { PANEL_CLAIMS, explanation } from '../app/views/explain.js';
import { comparisonColumns } from '../app/views/screens/compare.js';
import { solve } from '../app/views/screens/goal.js';
import {
  PARADIGM, STEPS, UNCHANGED, canContinue, direction, explainJobs, loweredText, newWalk, readTest, startText,
} from '../app/views/walkthrough.js';
import { VIEWS, elements, hasClass, installDom, makeApp, render, textOf } from './helpers/page.js';

installDom();

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const en = JSON.parse(read('../app/i18n/en.json'));
const no = JSON.parse(read('../app/i18n/no.json'));
const review = read('../docs/role-content-review.md');
const screens = Object.keys(PANEL_CLAIMS);

const store = createStore(defaultStudy());
const nbm1 = store.get().paradigms[0];
const run = evaluate(nbm1.inputs);
const scenario = store.get().scenarios[0];

/** What each screen hands to the explanation panel, for the default Study. */
function screenData() {
  const state = store.get();
  return {
    paradigm: { paradigm: nbm1, run },
    scenario: { paradigm: nbm1, scenario, base: run, run: evaluate(store.inputsOf(scenario.id)) },
    goal: { paradigm: nbm1, outcome: solve(store.inputsOf(scenario.id), 1.5, 'A18'), warned: false },
    sweep: {
      paradigm: nbm1, cell: 'A28', measure: 'C46',
      points: [0.07, 0.08, 0.09].map((value) => ({
        value, error: null, codes: [], results: evaluate({ ...nbm1.inputs, A28: value }).results,
      })),
    },
    compare: { columns: comparisonColumns({ state, store }) },
    study: { count: 4 },
  };
}

describe('the explanation of each screen', () => {
  for (const screen of screens) {
    it(`${screen}: has a title, an explanation and facts, all in the language files`, () => {
      const content = explanation(screen, screenData()[screen]);
      assert.ok(content.facts.length > 0);
      for (const key of [content.title, content.own, ...content.facts.map((f) => f.key)]) {
        assert.ok(Object.hasOwn(en, key), key);
      }
    });
  }
});

describe('the facts show the numbers that were calculated', () => {
  const numbersIn = (content) => content.facts.flatMap((f) => Object.values(f.values).filter((v) => v.cell));

  it('every number a panel shows is the calculated value', () => {
    const data = screenData();
    const scenarioRun = data.scenario.run.results;
    const all = { ...run.inputs, ...run.results };
    for (const { cell, value } of numbersIn(explanation('paradigm', data.paradigm))) {
      assert.ok(Object.is(value, all[cell]), cell);
    }
    for (const { cell, value } of numbersIn(explanation('scenario', data.scenario))) {
      assert.ok(value === run.results[cell] || value === scenarioRun[cell], cell);
    }
    const { solution } = data.goal.outcome;
    const solved = [solution.target.value, solution.instrument.from, solution.instrument.to];
    for (const { value } of numbersIn(explanation('goal', data.goal))) assert.ok(solved.includes(value));
    const swept = data.sweep.points.flatMap((p) => [p.value, p.results.C46]);
    for (const { value } of numbersIn(explanation('sweep', data.sweep))) assert.ok(swept.includes(value));
    const rates = data.compare.columns.map((c) => c.results.C46);
    for (const { value } of numbersIn(explanation('compare', data.compare))) assert.ok(rates.includes(value));
  });

  it('building the panels changes neither the Study nor the data', () => {
    const study = store.get();
    const data = screenData();
    const copy = structuredClone(data);
    for (const screen of screens) explanation(screen, data[screen]);
    assert.deepStrictEqual(data, copy);
    assert.deepStrictEqual(store.get(), study);
  });
});

describe('the Explanations switch', () => {
  const places = [
    ...screens.map((screen) => [screen, { screen }]),
    ['learn, done', { screen: 'learn', walk: { done: true } }],
    ...STEPS.map((step, i) => [`learn, step ${i + 1}`, { screen: 'learn', walk: { step: i, text: '7.74576' } }]),
  ];
  const shown = (ui) => elements(render(makeApp({ ui }), createTranslator(en, en)));

  for (const [name, ui] of places) {
    it(`off leaves no intro, no ⓘ and no claim: ${name}`, () => {
      const off = shown({ ...ui, display: { explanations: false } });
      const explains = (e) => ['intro', 'info', 'info-at', 'info-text', 'info-row', 'xp-claims'].some((c) => hasClass(e, c))
        || 'data-claim' in e.attrs;
      assert.equal(off.some(explains), false);
      assert.equal(shown(ui).some((e) => hasClass(e, 'intro')), true);
    });
  }

  it('each screen has the claims that are its own, and no other', () => {
    for (const screen of screens) {
      const ids = shown({ screen }).filter((e) => 'data-claim' in e.attrs).map((e) => e.attrs['data-claim']);
      assert.deepEqual(ids.sort(), [...PANEL_CLAIMS[screen]].sort(), screen);
    }
  });

  it('the last step of the walkthrough points at the sources only when they are there', () => {
    const ui = { screen: 'learn', walk: { step: STEPS.length - 1 } };
    const says = (display) => textOf(render(makeApp({ ui: { ...ui, display } }), createTranslator(en, en)))
      .includes(en['walk.limits.sources']);
    for (const display of Object.values(VIEWS)) assert.equal(says(display), display.explanations !== false);
  });
});

describe('explanations stay true when the inputs are edited', () => {
  const scenarioWith = (changes) => explanation('scenario', {
    scenario: { changes }, base: run, run: evaluate({ ...nbm1.inputs, ...changes }),
  }).facts[0].key;

  it('says higher when unemployment is higher', () => assert.equal(scenarioWith({ A27: 0.08 }), 'fact.scenario.up'));
  it('says lower when it is lower', () => assert.equal(scenarioWith({ A27: 0.04 }), 'fact.scenario.down'));
  it('says about the same when nothing changed', () => assert.equal(scenarioWith({}), 'fact.scenario.same'));
  it('says there is no result when there is none', () => assert.equal(scenarioWith({ A29: 1.4 }), 'fact.noResult'));
  it('says so when the Paradigm has no Scenario', () => {
    assert.equal(explanation('scenario', { scenario: null }).facts[0].key, 'fact.scenario.none');
  });

  it('does not describe unused labour when employment exceeds the labour force', () => {
    const over = evaluate({ ...nbm1.inputs, A18: 400e9 });
    assert.ok(over.results.C45 < 0);
    assert.deepEqual(explanation('paradigm', { run: over }).facts.map((f) => f.key),
      ['fact.overCapacity', 'fact.paradigm.relation']);
  });

  it('goal seek with no answer', () => {
    assert.equal(explanation('goal', { outcome: { error: 'x' } }).facts[0].key, 'fact.goal.none');
  });
  it('goal seek with a warned answer says there is a warning', () => {
    const data = { ...screenData().goal, warned: true };
    assert.ok(explanation('goal', data).facts.some((f) => f.key === 'fact.hasWarning'));
  });
  it('a sweep with fewer than two results', () => {
    for (const points of [null, [], [{ error: 'x' }]]) {
      assert.equal(explanation('sweep', { cell: 'A28', measure: 'C46', points }).facts[0].key, 'fact.sweep.none');
    }
  });
  it('a Comparison with no columns, and with one', () => {
    const [first] = screenData().compare.columns;
    assert.equal(explanation('compare', { columns: [] }).facts[0].key, 'fact.compare.none');
    assert.equal(explanation('compare', { columns: [first] }).facts[0].key, 'fact.compare.one');
  });
  it('a Comparison with a flagged column says there is a warning', () => {
    const columns = screenData().compare.columns.map((c, i) => ({ ...c, bad: i === 1 }));
    assert.ok(explanation('compare', { columns }).facts.some((f) => f.key === 'fact.hasWarning'));
  });
  it('an empty report', () => {
    assert.equal(explanation('study', { count: 0 }).facts[0].key, 'fact.study.none');
  });

  it('no text in a panel, a claim or the walkthrough has a number typed into it', () => {
    const keys = Object.keys(en).filter((k) => /^(xp|fact|claim|walk)\./.test(k));
    assert.ok(keys.length > 80);
    for (const key of keys) {
      for (const text of [en[key], no[key].text]) {
        assert.doesNotMatch(text.replace(/\{\w+\}/g, '').replace(/\b[AC]\d{2}\b/g, ''), /\d/, key);
      }
    }
  });
});

describe('claims', () => {
  const placed = [
    ...screens.flatMap((s) => PANEL_CLAIMS[s]),
    ...STEPS.flatMap((step) => step.claims),
  ];
  const ids = Object.keys(CLAIMS);

  it('every claim that is shown is in the registry, and every registered claim is shown', () => {
    assert.deepEqual([...new Set(placed)].sort(), [...ids].sort());
  });

  for (const id of ids) {
    const { source, approved } = CLAIMS[id];
    const text = en[`claim.${id}`];
    const section = review.split(/^### /m).find((part) => part.startsWith(`${id}\n`));

    it(`${id} is in the review document with its exact text`, () => {
      assert.ok(section, id);
      assert.ok(section.includes(`> ${text}\n`), text);
    });

    it(`${id} is listed under every screen it appears on`, () => {
      const places = [
        ...screens.filter((screen) => PANEL_CLAIMS[screen].includes(id)).map((screen) => en[`screen.${screen}`]),
        ...STEPS.flatMap((step, i) => (step.claims.includes(id) ? [`${en['screen.learn']}, step ${i + 1}`] : [])),
      ];
      assert.equal(section.match(/^- Appears in: (.*)$/m)?.[1], places.join('; '));
    });

    it(`${id} carries its real reference`, () => {
      if (source.kind === 'seminar') {
        assert.match(source.pages, /^\d+(–\d+)?$/);
        assert.match(section, new RegExp(`Seminar page: pp?\\. ${source.pages}\\b`));
      } else {
        assert.match(section, /Seminar page: \*\*none\. Unsourced in the seminar note\.\*\*/);
        if (source.kind === 'report') assert.match(section, new RegExp(`NBM report, p\\. ${source.page}\\b`));
        else for (const href of Object.values(source.href)) assert.ok(section.includes(href), href);
      }
    });

    it(`${id} is approved in the app exactly when its box is ticked in the review document`, () => {
      const box = section.match(/^- \[([ xX])\] Approved$/m);
      assert.ok(box, id);
      assert.equal(approved, box[1] !== ' ');
    });

    it(`${id} names whose claim it is`, () => {
      if (source.kind === 'seminar') assert.match(text, /Østmoe|NØI-INDECO/);
      else assert.doesNotMatch(text, /Østmoe/);
      if (source.kind === 'anarchia') assert.match(text, /^αναρχία\.ελ /);
    });
  }

  it('R02 cites the employment formula as its reason, in both languages', () => {
    assert.match(en['claim.R02'], /The reason is the employment formula \(C44\)/);
    assert.match(no['claim.R02'].text, /Grunnen er sysselsettingsformelen \(C44\)/);
  });

  it('links go only to https pages on αναρχία.ελ, except the map link for Norwegian', () => {
    const allowedElsewhere = ['https://www.anarchy.no/epmapx.html'];
    const host = new URL('https://www.αναρχια.ελ').host;
    for (const { source } of Object.values(CLAIMS).filter((c) => c.source.kind === 'anarchia')) {
      for (const href of Object.values(source.href)) {
        assert.equal(new URL(href).protocol, 'https:');
        if (!allowedElsewhere.includes(href)) assert.equal(new URL(href).host, host, href);
      }
    }
  });

  it('the map is linked, never embedded', () => {
    for (const path of ['parts.js', 'explain.js', 'claims.js', 'screens/walkthrough.js']) {
      assert.doesNotMatch(read(`../app/views/${path}`), /iframe|<embed|'embed'|'object'/);
    }
  });
});

describe('walkthrough: the 1990 competition test', () => {
  const locale = { decimal: '.', group: ',', million: 'million' };
  const comma = { decimal: ',', group: ' ', million: 'millioner' };

  for (const [name, l] of [['a decimal point', locale], ['a decimal comma', comma]]) {
    it(`can be completed from start to finish, with ${name}`, () => {
      const walk = newWalk();
      const does = {
        predict: () => { walk.prediction = 'down'; },
        run: () => { walk.text = loweredText(l); },
        same: () => { walk.answer = UNCHANGED; },
      };
      for (walk.step = 0; walk.step < STEPS.length; walk.step += 1) {
        does[STEPS[walk.step].id]?.();
        assert.ok(canContinue(walk, l), STEPS[walk.step].id);
      }
      assert.equal(walk.step, STEPS.length);
    });
  }

  it('gives the figures published in the NBM report, pp. 3 and 15', () => {
    const test = readTest(loweredText(locale), locale);
    assert.equal(test.after.inputs.A28, 0.0774576);
    const { results } = test.after;
    assert.equal(Math.round(results.C44), 1929561);
    assert.equal(results.C46.toFixed(3), '9.918');
    assert.equal(results.C53.toFixed(5), '1.24962');
    assert.equal(results.C63.toFixed(3), '65.093');
    assert.equal(results[UNCHANGED], test.before.results[UNCHANGED]);
    assert.equal(direction(test), 'down');
  });

  it('traces the new jobs to the profit given up', () => {
    const test = readTest(loweredText(locale), locale);
    const { less, amount, jobs } = explainJobs(test);
    assert.equal(less, true);
    assert.equal((amount / 1e9).toFixed(3), '5.677');
    assert.equal(Math.round(jobs), 29643);
    assert.ok(Math.abs(amount / test.before.inputs.A9 - jobs) < 1e-6);
  });

  it('a higher margin is explained as fewer jobs', () => {
    const test = readTest('9.75', locale);
    assert.equal(direction(test), 'up');
    assert.equal(explainJobs(test).less, false);
  });

  it('starts from the workbook margin, untouched', () => {
    assert.equal(readTest(null, locale).state, 'untouched');
    assert.equal(readTest(startText(locale), locale).state, 'untouched');
  });

  for (const text of ['', ' ', 'abc', '1,234', '<b>7</b>', 'Infinity', 'NaN', '7e400', '9'.repeat(100)]) {
    it(`does not run ${JSON.stringify(text.slice(0, 12))}`, () => {
      assert.equal(readTest(text, locale).state, 'invalid');
      for (const id of ['run', 'same', 'why']) {
        const walk = { ...newWalk(), text, answer: UNCHANGED, step: STEPS.findIndex((s) => s.id === id) };
        assert.equal(canContinue(walk, locale), false, id);
      }
    });
  }

  it('waits for a prediction and for an answer', () => {
    assert.equal(canContinue({ ...newWalk(), step: 1 }, locale), false);
    assert.equal(canContinue({ ...newWalk(), step: 1, prediction: 'sideways' }, locale), false);
    assert.equal(canContinue({ ...newWalk(), step: 3, text: loweredText(locale) }, locale), false);
  });

  it('calculates on the built-in economy and leaves it as it was', () => {
    const before = structuredClone(BUILTIN_PARADIGMS);
    readTest(loweredText(locale), locale);
    assert.deepStrictEqual(BUILTIN_PARADIGMS, before);
    assert.equal(PARADIGM.id, 'NBM1');
  });
});
