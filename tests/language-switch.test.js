// Switching language changes every label and no number, apart from the decimal
// comma and the grouping of digits.
//
// Every screen is built here as main.js builds it: with each display setting both
// ways, and in the states that show other text. Each state is built in English, switched to
// Norwegian the way the language switch does it, and compared.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { createTranslator } from '../app/i18n/i18n.js';
import { BUILTIN_PARADIGMS } from '../app/study/builtin.js';
import { CURRENCIES } from '../app/study/currency.js';
import { FILE_ERROR_CODES } from '../app/study/file-error.js';
import { MAX_PARADIGMS, MAX_SCENARIOS } from '../app/study/study-file.js';
import { askCurrency } from '../app/views/ask-currency.js';
import { CLAIMS } from '../app/views/claims.js';
import { confirmDelete } from '../app/views/confirm-delete.js';
import { confirmReset } from '../app/views/confirm-reset.js';
import { h } from '../app/views/dom.js';
import { FORMULAS, LABELS } from '../app/views/equations-data.js';
import { switchLanguage } from '../app/views/page.js';
import { tx } from '../app/views/parts.js';
import {
  VIEWS, contextFor, elements, hasClass, installDom, makeApp, render, textNodes, textOf,
} from './helpers/page.js';

installDom();

const read = (name) => JSON.parse(readFileSync(new URL(`../app/i18n/${name}.json`, import.meta.url), 'utf8'));
const [en, no] = [read('en'), read('no')];
const english = createTranslator(en, en);
const norwegian = createTranslator(en, no);
const NBSP = '\u00a0';

const withScenario = (changes) => (study) => {
  study.scenarios.push({ id: 's9', paradigmId: 'NBM1', name: 'S9', changes });
};
const withColumns = (columns) => (study) => { study.comparison.columns = columns; };
const withImported = (changes = {}, currency = 'NOK') => (study) => {
  study.paradigms.push({ id: 'P1', name: 'P1', baseYear: 2000, currency, year: 2001,
    inputs: { ...BUILTIN_PARADIGMS[0].inputs, ...changes } });
};
// An economy in kronor, with a Scenario of its own, beside the ones in kroner.
const withKronor = (columns) => (study) => {
  withImported({}, 'SEK')(study);
  study.scenarios.push({ id: 's9', paradigmId: 'P1', name: 'S9', changes: { A27: 0.0688 } });
  if (columns) study.comparison.columns = columns;
};
// On another Paradigm than the open one, which keeps the list of Scenarios on screen short.
const withAllTheScenariosThereCanBe = (study) => {
  while (study.scenarios.length < MAX_SCENARIOS) {
    study.scenarios.push({ id: `x${study.scenarios.length}`, paradigmId: 'NBM2', name: 'x', changes: {} });
  }
};
const withManyColumns = (n) => (study) => {
  while (study.scenarios.length < n - 1) {
    study.scenarios.push({ id: `m${study.scenarios.length}`, paradigmId: 'NBM1', name: 'S9', changes: {} });
  }
  study.comparison.columns = ['NBM1', ...study.scenarios.map((s) => s.id)];
};
const on = (screen, ui = {}) => ({ screen, ...ui });
// A Paradigm that is being made: `has` is what it has so far, beside its name.
const withDraft = (has = {}) => (study) => {
  study.paradigms.push({ id: 'P1', name: 'P1', inputs: {}, draft: true, ...has });
};
const allInputs = (changes = {}) => ({ baseYear: 2000, currency: 'SEK', year: 2001, inputs: { ...BUILTIN_PARADIGMS[0].inputs, ...changes } });
const onDraft = (screen = 'paradigm') => on(screen, { paradigmId: 'P1', scenarioId: null });
const walkAt = (walk) => ({ screen: 'learn', walk });
const LOWER = '7.74576';
const HIGHER = '10.25';

/** A Paradigm imported in this visit, with what the check of its file found. */
function imported(status, differences = []) {
  const { inputs } = BUILTIN_PARADIGMS[0];
  return {
    study: (study) => { study.paradigms.push({ id: 'P1', name: 'P1', baseYear: 1985, currency: 'NOK', inputs: { ...inputs } }); },
    ui: on('paradigm', { paradigmId: 'P1', scenarioId: null, checks: new Map([['P1', { inputs, status, differences }]]) }),
  };
}

const cases = {
  'Paradigm, 1990': {},
  'Paradigm, 2025': { ui: { paradigmId: 'NBM2025' } },
  'Paradigm, 2026': { ui: { paradigmId: 'NBM2' } },
  'Paradigm, imported': { study: withImported(), ui: { paradigmId: 'P1' } },
  'Paradigm in another currency': { study: withKronor(), ui: { paradigmId: 'P1' } },
  'Paradigm without a result': { study: withImported({ A29: 1.4 }), ui: { paradigmId: 'P1' } },
  'Paradigm, unemployment below zero': { study: withImported({ A18: 157108000000 }), ui: { paradigmId: 'P1' } },
  'Paradigm, after a delete that was not saved': { ui: { notice: { key: 'paradigm.deletedNotSaved', params: { name: 'P1' } } } },
  'Paradigm, after a delete elsewhere': { ui: { notice: { key: 'paradigm.deleteGone' } } },
  // Seven and twelve columns, so that the printed Comparison has parts.
  'Comparison, printed in parts': { study: withManyColumns(7), ui: on('compare') },
  'Comparison, printed with one column on the last page': { study: withManyColumns(12), ui: on('compare') },

  'Scenario, higher rate': { ui: on('scenario') },
  'Scenario, higher rate and investment': { ui: on('scenario', { scenarioId: 's2' }) },
  'Scenario, unemployment below zero': { ui: on('scenario', { scenarioId: 's3' }) },
  'Scenario, c - b above 1': { study: withScenario({ A29: 1.5 }), ui: on('scenario', { scenarioId: 's9' }) },
  'Scenario, negative wage': { study: withScenario({ A9: -1 }), ui: on('scenario', { scenarioId: 's9' }) },
  'Scenario without a result': { study: withScenario({ A29: 1.4 }), ui: on('scenario', { scenarioId: 's9' }) },
  'Scenario, unemployment unchanged': { study: withScenario({ A6: 4300000 }), ui: on('scenario', { scenarioId: 's9' }) },
  'Scenario, with something typed that is not a number': { ui: on('scenario'), rejected: ['in-s1-A27', 'abc'] },
  'Scenario, none yet': { ui: on('scenario', { paradigmId: 'NBM2' }) },
  'Scenario, an imported Paradigm that has no year': {
    study: (study) => { study.paradigms.push({ id: 'P1', name: 'P1', baseYear: 2000, currency: 'NOK', inputs: { ...BUILTIN_PARADIGMS[0].inputs } }); },
    ui: on('scenario'),
  },
  'Scenario, none chosen': { ui: on('scenario', { scenarioId: null }) },
  'Scenario in another currency': { study: withKronor(), ui: on('scenario', { paradigmId: 'P1', scenarioId: 's9' }) },
  'Scenario, no room for another': { views: ['as it starts'], study: withAllTheScenariosThereCanBe, ui: on('scenario') },

  'Goal seek': { ui: on('goal') },
  'Goal seek, a typed target': { ui: on('goal', { targetText: '2.75' }) },
  'Goal seek, by imports': { ui: on('goal', { instrument: 'A25' }) },
  'Goal seek, by the wage': { ui: on('goal', { instrument: 'A9' }) },
  'Goal seek in another currency': { study: withKronor(), ui: on('goal', { paradigmId: 'P1', scenarioId: 's9' }) },
  'Goal seek in another currency, by the wage': { study: withKronor(), ui: on('goal', { paradigmId: 'P1', scenarioId: 's9', instrument: 'A9' }) },
  'Goal seek, negative investment': { ui: on('goal', { targetText: '60' }) },
  'Goal seek, negative imports': { ui: on('goal', { instrument: 'A25', targetText: '-40' }) },
  'Goal seek, negative wage': { ui: on('goal', { instrument: 'A9', targetText: '150' }) },
  'Goal seek, no solution': { ui: on('goal', { instrument: 'A9', targetText: '100' }) },
  'Goal seek, no effect': { study: withScenario({ A28: 1 }), ui: on('goal', { scenarioId: 's9' }) },
  'Goal seek, target without a value': { study: withScenario({ A9: 0 }), ui: on('goal', { scenarioId: 's9' }) },
  'Goal seek, a target that is not a number': { ui: on('goal', { targetText: 'abc' }) },
  'Goal seek without a result to start from': { study: withScenario({ A29: 1.4 }), ui: on('goal', { scenarioId: 's9' }) },

  'Sweep, the default range': { ui: on('sweep') },
  'Sweep, a typed range': { ui: on('sweep', { sweep: { texts: { from: '5.25', to: '12.5', count: '4' } } }) },
  'Sweep, a typed list': { ui: on('sweep', { sweep: { mode: 'list', texts: { list: '25; 29.77;35.125' } } }) },
  'Sweep in another currency': { study: withKronor(), ui: on('sweep', { paradigmId: 'P1', scenarioId: 's9', sweep: { cell: 'A18', measure: 'C50' } }) },
  'Sweep in another currency, of the wage': { study: withKronor(), ui: on('sweep', { paradigmId: 'P1', scenarioId: 's9', sweep: { cell: 'A9', measure: 'C56' } }) },
  'Sweep, past the pole': { ui: on('sweep', { sweep: { cell: 'A29', mode: 'list', measure: 'C50', texts: { list: '0.7; 1.4; 1.6' } } }) },
  'Sweep of the population': { ui: on('sweep', { sweep: { cell: 'A6', measure: 'C44' } }) },
  'Sweep, a list that cannot be read': { ui: on('sweep', { sweep: { mode: 'list', texts: { list: 'abc' } } }) },
  'Sweep, too many values': { ui: on('sweep', { sweep: { texts: { count: '999' } } }) },
  'Sweep, not a number of values': { ui: on('sweep', { sweep: { texts: { count: '1' } } }) },
  'Sweep, an end that is not a number': { ui: on('sweep', { sweep: { texts: { to: 'abc' } } }) },
  'Sweep without a result to start from': { study: withScenario({ A29: 1.4 }), ui: on('sweep', { scenarioId: 's9' }) },

  'Comparison': { ui: on('compare') },
  'Comparison, differences': { ui: on('compare', { mode: 'difference', measure: 'C56' }) },
  'Comparison across base years': { study: withColumns(['NBM1', 'NBM2025', 'NBM2']), ui: on('compare') },
  'Comparison across base years, differences': { study: withColumns(['NBM1', 'NBM2025', 'NBM2']), ui: on('compare', { mode: 'difference' }) },
  'Comparison across currencies': { study: withKronor(['NBM1', 'P1', 's9']), ui: on('compare') },
  'Comparison across currencies, differences': { study: withKronor(['NBM1', 'P1', 's9']), ui: on('compare', { mode: 'difference' }) },
  'Comparison across currencies with one base year, differences': {
    study: (s) => { withKronor(['NBM1', 'P1'])(s); s.paradigms.at(-1).baseYear = 1985; },
    ui: on('compare', { mode: 'difference' }),
  },
  'Comparison across currencies, a chart of amounts': { study: withKronor(['NBM1', 'P1', 's3']), ui: on('compare', { measure: 'C56' }) },
  'Comparison in one other currency, a chart of amounts': { study: withKronor(['P1', 's9']), ui: on('compare', { measure: 'C56' }) },
  'Comparison of one column': { study: withColumns(['NBM1']), ui: on('compare') },
  'Comparison of a column without a result': { study: (s) => { withScenario({ A29: 1.4 })(s); s.comparison.columns = ['s9']; }, ui: on('compare') },
  'Comparison with nothing ticked': { study: withColumns([]), ui: on('compare') },

  'Comparison, nothing ticked and no example left': { study: (s) => { s.comparison.columns = []; s.scenarios = []; }, ui: on('compare') },

  'Choose a Paradigm': { study: (s) => { s.comparison.columns = []; }, ui: on('start') },
  'Choose a Paradigm, with your own and a draft': {
    study: (s) => { withImported()(s); s.paradigms.push({ id: 'P2', name: 'S9', inputs: {}, draft: true }); },
    ui: on('start'),
  },
  'Choose a Paradigm, after a Study file was opened': { ui: on('start', { notice: { key: 'start.opened', params: { file: 'P1' } } }) },
  'Choose a Paradigm, a Study file that could not be used': {
    views: ['as it starts'], ui: on('start', { fileError: { where: 'start-open', code: 'study-invalid', params: {} } }),
  },
  'Choose a Paradigm, a CSV file that could not be used': {
    views: ['as it starts'], ui: on('start', { fileError: { where: 'start-import', code: 'csv-not-nbm', params: {} } }),
  },
  'Choose a Paradigm, no room for another': {
    views: ['as it starts'],
    study: (s) => { while (s.paradigms.length < MAX_PARADIGMS) s.paradigms.push({ id: `x${s.paradigms.length}`, name: 'x', inputs: {}, draft: true }); },
    ui: on('start'),
  },

  'Draft, empty': { study: withDraft(), ui: onDraft() },
  'Draft, partly filled in': { study: withDraft({ currency: 'SEK', inputs: { A29: 0.7, A30: 0.4, A11: 1e9 } }), ui: onDraft() },
  'Draft, complete': { study: withDraft(allInputs()), ui: onDraft() },
  'Draft, unemployment below zero': { study: withDraft(allInputs({ A18: 157108000000 })), ui: onDraft() },
  'Draft, c and b that give no multiplier': { study: withDraft(allInputs({ A29: 1.4 })), ui: onDraft() },
  'Draft, a year and a number that cannot be read': {
    study: withDraft(allInputs()), ui: onDraft(), rejected: ['new-P1-year', 'abc'],
  },
  'Draft, a number that cannot be read': { study: withDraft(), ui: onDraft(), rejected: ['new-P1-A6', 'abc'] },
  'Scenario on a draft': { study: withDraft(), ui: onDraft('scenario') },
  'Goal seek on a draft': { study: withDraft(), ui: onDraft('goal') },
  'Sweep on a draft': { study: withDraft(), ui: onDraft('sweep') },
  'Narrow window on Choose a Paradigm': { ui: on('start', { narrow: true }) },

  'Sources': { ui: on('sources') },
  'Study': { ui: on('study') },
  'Study, not saved in the browser': { status: 'unavailable', ui: on('study') },
  'Study, unreadable in the browser': { status: 'unreadable', ui: on('study') },
  'Study without the Comparison': { study: (s) => { s.study.excluded = ['comparison']; }, ui: on('study') },
  'Study with nothing included': { study: (s) => { s.comparison.columns = []; }, ui: on('study') },
  'Study, more columns than fit in one table': { study: withColumns(['NBM1', 's1', 's2', 's3', 'NBM2025', 'NBM2']), ui: on('study') },
  'Study, a column without a result': { study: (s) => { withScenario({ A29: 1.4 })(s); s.comparison.columns = ['NBM1', 's9']; }, ui: on('study') },
  'Study with the full sheet': { study: (s) => { s.study.fullSheet = true; }, ui: on('study') },
  'Study with the full sheet of a Scenario without a result': { study: (s) => { withScenario({ A29: 1.4 })(s); s.comparison.columns = ['NBM1', 's9']; s.study.fullSheet = true; }, ui: on('study') },
  'Study across base years': { study: withColumns(['NBM1', 'NBM2025']), ui: on('study') },
  'Study across currencies': { study: withKronor(['NBM1', 'P1']), ui: on('study') },

  'Walkthrough, meet the economy': { ui: walkAt({ step: 0 }) },
  'Walkthrough, prediction': { ui: walkAt({ step: 1, prediction: 'down' }) },
  'Walkthrough, before the test': { ui: walkAt({ step: 2 }) },
  'Walkthrough, a margin that is not a number': { ui: walkAt({ step: 2, text: 'abc' }) },
  'Walkthrough, a lower margin': { ui: walkAt({ step: 2, prediction: 'down', text: LOWER }) },
  'Walkthrough, a higher margin': { ui: walkAt({ step: 2, prediction: 'down', text: HIGHER }) },
  'Walkthrough, the right answer': { ui: walkAt({ step: 3, text: LOWER, answer: 'C50' }) },
  'Walkthrough, a wrong answer': { ui: walkAt({ step: 3, text: LOWER, answer: 'C44' }) },
  'Walkthrough, a question before the test': { ui: walkAt({ step: 3 }) },
  'Walkthrough, more jobs': { ui: walkAt({ step: 4, text: LOWER }) },
  'Walkthrough, fewer jobs': { ui: walkAt({ step: 4, text: HIGHER }) },
  'Walkthrough, why before the test': { ui: walkAt({ step: 4 }) },
  'Walkthrough, limits': { ui: walkAt({ step: 5, text: LOWER }) },
  'Walkthrough, finished': { ui: walkAt({ done: true }) },

  'Narrow window, menu closed': { ui: { narrow: true } },
  'Narrow window, menu open on a Scenario': { ui: on('scenario', { narrow: true, menu: true }) },

  'Paradigm, imported, the stored results agree': imported('agree'),
  'Paradigm, imported, no stored results': imported('none'),
  'Paradigm, imported, stored results that differ': imported('differ', [
    { cell: 'C44', file: 1918917.18511964, computed: 1899918.0050689494 },
    { cell: 'C35', file: null, computed: -1352689.9545892416 },
    { cell: 'D71', file: Number.NaN, computed: 1.2691184880666688 },
    { cell: 'C49', file: 0.000004828613765992204, computed: null },
  ]),

  ...Object.fromEntries([...FILE_ERROR_CODES, 'something-else'].map((code) => [`Paradigm, file error ${code}`,
    { views: ['as it starts'], ui: { fileError: { where: 'paradigm', code, params: { row: 7, cell: 'A9' } } } }])),
  'Study, file error': { views: ['as it starts'], ui: on('study', { fileError: { where: 'study', code: 'study-invalid', params: {} } }) },
};

/** Each case in each view it applies to, as [name, options]. */
const states = Object.entries(cases).flatMap(([name, options]) => (options.views ?? Object.keys(VIEWS))
  .map((view) => [`${name} · ${view}`, { ...options, ui: { ...options.ui, display: VIEWS[view] } }]));

/** The app in one state, ready to be shown in English. */
function start(options) {
  const app = makeApp(options, english.locale);
  if (options.rejected) app.ui.rejected.set(...options.rejected);
  return app;
}

/** The page in English, and the same page after switching to `i18n`. */
function both(options, i18n = norwegian) {
  const app = start(options);
  const before = render(app, english);
  switchLanguage(app.ui, english.locale, i18n.locale);
  // Text that was never a number is dropped by the switch. Put it back, so that
  // both pages show the same state.
  if (options.rejected) app.ui.rejected.set(...options.rejected);
  return { app, before, after: render(app, i18n, undefined, 'no') };
}

const NUMBER = {
  en: /\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?/g,
  // "v. 3.4" has a point in Norwegian too.
  no: new RegExp(`\\d{1,3}(?:${NBSP}\\d{3})+(?:,\\d+)?|\\d+(?:[.,]\\d+)?`, 'g'),
};
const plain = {
  en: (token) => token.replaceAll(',', ''),
  no: (token) => token.replaceAll(NBSP, '').replace(',', '.'),
};
const GEOMETRY = ['x', 'y', 'x1', 'x2', 'y1', 'y2', 'width', 'height'];

/**
 * Every number on a page, without separators: in text, in fields, in the
 * labels read out by a screen reader and in the drawing of a chart. Sorted,
 * because a translated sentence may put its numbers in another order.
 */
function numbers(root, lang) {
  const found = [];
  const scan = (text) => found.push(...(text.match(NUMBER[lang]) ?? []).map(plain[lang]));
  for (const { text } of textNodes(root)) scan(text);
  for (const element of elements(root)) {
    for (const name of ['value', 'aria-label']) if (name in element.attrs) scan(element.attrs[name]);
    for (const name of GEOMETRY) if (name in element.attrs) found.push(`${name}=${element.attrs[name]}`);
  }
  return found.sort();
}

describe('switching to Norwegian changes no number', () => {
  for (const [name, options] of states) {
    it(name, () => {
      const { before, after } = both(options);
      assert.deepEqual(numbers(after, 'no'), numbers(before, 'en'));
    });
  }
});

describe('switching to Norwegian changes only the separators of a formatted number', () => {
  const formatted = (root) => elements(root).filter((e) => hasClass(e, 'n')).map(textOf);
  const inNorwegian = (text) => (text === en['value.undefined'] ? no['value.undefined'].text
    : text.replace(/[,.]/g, (sign) => (sign === ',' ? NBSP : ',')).replace(/ million$/, ` ${no['number.million'].text}`));
  for (const [name, options] of states) {
    it(name, () => {
      const { before, after } = both(options);
      assert.deepEqual(formatted(after), formatted(before).map(inNorwegian));
    });
  }

  it('the pages above do contain grouped digits, decimals and the word for million', () => {
    const all = formatted(both({}).after).join(' | ');
    assert.match(all, new RegExp(`1${NBSP}899${NBSP}918,005`));
    assert.match(all, /11,3017/);
    assert.match(formatted(both({ ui: { display: { digits: 'rounded' } } }).after).join(' | '), /1,90 millioner/);
  });
});

describe('what was typed is carried over', () => {
  const typed = (ui) => {
    const app = start({ ui });
    switchLanguage(app.ui, english.locale, norwegian.locale);
    return app.ui;
  };

  it('a goal seek target', () => {
    assert.equal(typed({ targetText: '2.75' }).targetText, '2,75');
  });
  it('with every digit that was typed', () => {
    assert.equal(typed({ targetText: '2.750000000000000001' }).targetText, '2,750000000000000001');
    assert.equal(typed({ targetText: '−3.10' }).targetText, '−3,10');
  });
  it('the margin in the walkthrough', () => {
    assert.equal(typed({ walk: { text: '7.74576' } }).walk.text, '7,74576');
    assert.equal(typed({ walk: { text: null } }).walk.text, null);
  });
  it('the ends of a sweep, and the values in a list', () => {
    assert.deepEqual(typed({ sweep: { texts: { from: '5.25', to: '12.5', count: '4' } } }).sweep.texts,
      { from: '5,25', to: '12,5', count: '4' });
    assert.deepEqual(typed({ sweep: { texts: { list: '25; 29.77;35.125' } } }).sweep.texts, { list: '25; 29,77;35,125' });
  });
  it('but text that is not a number is left as it is', () => {
    assert.equal(typed({ targetText: 'abc.d' }).targetText, 'abc.d');
    assert.equal(typed({ targetText: '1,234.5' }).targetText, '1,234.5');
  });
  it('and it comes back the same', () => {
    const app = start({ ui: { targetText: '2.75', walk: { text: '7.74576' }, sweep: { texts: { list: '25; 29.77' } } } });
    switchLanguage(app.ui, english.locale, norwegian.locale);
    switchLanguage(app.ui, norwegian.locale, english.locale);
    assert.equal(app.ui.targetText, '2.75');
    assert.equal(app.ui.walk.text, '7.74576');
    assert.equal(app.ui.sweep.texts.list, '25; 29.77');
  });
});

// "Every label changes" is three things: all text on screen comes from the
// language files, every text in the files has Norwegian, and the Norwegian is
// not the English.
describe('switching to Norwegian changes every label', () => {
  // The same in both languages, and meant to be.
  const same = new Set([
    'app.name', 'screen.scenario', 'table.scenario', 'title.scenario',
    'eqn.say.minus', // the word is the same
    'unit.fractionAsPercent', 'unit.percent', 'unit.ratio',
    'study.finding', 'study.warning', 'working.scenario', 'unit.indexBase', 'unit.indexBaseCurrency', // placeholders, digits and punctuation only
    // Names of people and organisations, and titles quoted as their works have them.
    'link.pdfMark', 'sources.anarchia.heading',
    'sources.by.anarchia', 'sources.by.fsf', 'sources.by.iifor', 'sources.by.indeco', 'sources.by.indecoOse', 'sources.by.ostmoe',
    'sources.budget.title', 'sources.greek.title', 'sources.rate.title', 'sources.report.title',
    'sources.samgrep3.title', 'sources.seminar.title', 'sources.seminarReport.title', 'sources.ssb.title',
  ]);

  it('every text has Norwegian that differs from the English, except a known few', () => {
    const unchanged = Object.keys(en).filter((key) => key !== '_meta' && (no[key]?.text ?? en[key]) === en[key]);
    assert.deepEqual(unchanged.sort(), [...same].sort());
  });

  for (const [name, options] of states) {
    it(`no English is left on screen: ${name}`, () => {
      const { after } = both(options);
      assert.deepEqual(elements(after).filter((e) => hasClass(e, 'untranslated')), []);
    });
  }

  it('says that the Norwegian awaits review, and says nothing of the kind in English', () => {
    const { before, after } = both({});
    const notice = elements(after).find((e) => hasClass(e, 'no-notice'));
    assert.match(textOf(notice), /^Norwegian awaiting review · Norsk venter på gjennomgang/);
    assert.equal(elements(before).some((e) => hasClass(e, 'no-notice')), false);
  });

  it('says so on the printed report too', () => {
    const { before, after } = both({ ui: { screen: 'study' } });
    const printed = (root) => textOf(elements(root).find((e) => hasClass(e, 'sheet')));
    assert.match(printed(after), /Norwegian awaiting review/);
    assert.doesNotMatch(printed(before), /awaiting review/);
  });

  it('says nothing once every text is approved', () => {
    const approved = Object.fromEntries(Object.entries(no).map(([key, entry]) => (
      [key, key === '_meta' || entry.source ? entry : { ...entry, approved: true }])));
    const { after } = both({ ui: { screen: 'study' } }, createTranslator(en, approved));
    assert.doesNotMatch(textOf(after), /awaiting review|venter på gjennomgang/);
    assert.equal(elements(after).some((e) => hasClass(e, 'unreviewed')), false);
  });
});

// The same pages with every text replaced by its key: what is left over was
// not taken from a language file.
describe('text on screen comes from the language files', () => {
  const holes = (text) => (text.match(/\{\w+\}/g) ?? []).join(' ');
  const keyed = (make) => Object.fromEntries(Object.entries(en)
    .filter(([key]) => key !== '_meta').map(([key, text]) => [key, make(key, holes(text))]));
  const base = {
    _meta: { ...en._meta, label: '⟦base⟧', unapprovedNames: [] },
    ...keyed((key, rest) => `⟦${key}⟧${rest}`),
  };
  const drafts = createTranslator(base, {
    _meta: { lang: 'zz', label: '⟦label⟧', decimal: '.', group: ',', name: '⟦name⟧', nameInBase: '⟦nameInBase⟧' },
    ...keyed((key, rest) => ({ text: `⟦draft:${key}⟧${rest}`, source: null, approved: false })),
  });
  const languages = [{ id: 'en', label: '⟦en⟧' }, { id: 'no', label: '⟦no⟧' }];

  // What may be on screen without coming from a language file: cell addresses,
  // the ids and file names of Paradigms, the names of the test's own Scenarios,
  // the currency codes of the Paradigms, and the e of 4.78e-6.
  const allowed = /⟦[^⟧]*⟧|\b[A-E]\d{1,2}\b|\bNBM(?:1|2|2025)(?:\.xls)?\b|\bP1\b|\bS9\b|\bx\b|\b(?:NOK|SEK)\b|\de[+-]?\d/g;
  const letters = (text) => (/\p{L}/u.test(text.replace(allowed, ' ')) ? text : null);
  // An equation writes two of the cells as c and b, as the workbooks do, and
  // quotes formulas and labels from the workbooks as they are.
  const withoutSymbols = ({ text, inside }) => (inside.some((e) => hasClass(e, 'eqn'))
    ? text.replace(/(?<!\p{L})[bc](?!\p{L})/gu, ' ') : text);
  const quoted = ({ inside }) => inside.some((e) => e.attrs['data-quote'] === 'workbook');
  const fromWorkbooks = new Set([
    ...FORMULAS.map((formula) => formula.stored),
    ...Object.values(LABELS).flatMap(({ label, unit }) => (unit ? [label, unit] : [label])),
  ]);

  const seen = new Set();
  const note = (text) => {
    for (const [, key] of text.matchAll(/⟦(?:draft:)?([^⟧]+)⟧/g)) seen.add(key);
  };
  function check(root) {
    const texts = textNodes(root);
    const labels = elements(root).flatMap((e) => ['aria-label', 'title', 'placeholder', 'label']
      .filter((name) => name in e.attrs).map((name) => e.attrs[name]));
    for (const text of [...texts.map((node) => node.text), ...labels]) note(text);
    // A list of currencies is a list of ISO codes, which are not words of any language.
    const code = ({ text, inside }) => inside.at(-1)?.tag === 'option' && CURRENCIES.includes(text);
    assert.deepEqual(texts.filter((node) => !quoted(node) && !code(node))
      .map((node) => letters(withoutSymbols(node))).filter(Boolean), [], 'text on the page');
    assert.deepEqual(texts.filter((node) => quoted(node) && !fromWorkbooks.has(node.text)).map((node) => node.text),
      [], 'text marked as a quotation from the workbooks that is not one');
    assert.deepEqual(labels.map(letters).filter(Boolean), [], 'aria-label, title or placeholder');

    // Draft text is marked wherever markup is possible. An <option> and an SVG
    // <title> hold plain text only, and text for screen readers has no underline.
    const unmarked = texts.filter(({ text, inside }) => text.includes('⟦draft:')
      && !inside.some((e) => hasClass(e, 'unreviewed') || hasClass(e, 'vh') || e.tag === 'option' || e.tag === 'title'));
    assert.deepEqual(unmarked.map((node) => node.text), [], 'draft text without its mark');
  }

  for (const [name, options] of states) {
    it(name, () => {
      const app = start(options);
      check(render(app, drafts, languages));
    });
  }

  describe('the question before a Paradigm is deleted', () => {
    const variants = {
      'with Scenarios and columns that stay': (study) => {
        withImported()(study);
        study.scenarios.push({ id: 's9', paradigmId: 'P1', name: 'S9', changes: {} });
        study.comparison.columns.push('P1', 's9');
      },
      'with the only columns': (study) => {
        withImported()(study);
        study.comparison.columns = ['P1'];
      },
      'with the column that differences are counted from': (study) => {
        withImported()(study);
        study.comparison.columns.unshift('P1');
      },
      'without Scenarios or columns': withImported(),
    };
    for (const [name, study] of Object.entries(variants)) {
      for (const changed of [false, true]) {
        it(`${name}${changed ? ', asked again' : ''}`, () => {
          const app = makeApp({ study, ui: { paradigmId: 'P1' } });
          confirmDelete(contextFor(app, drafts), app.store.removalOf('P1'), changed);
          check(globalThis.document.body.children.at(-1));
        });
      }
    }
  });

  describe('the question before a new Study, and before the data is removed', () => {
    const questions = {
      'New Study': { title: 'newStudy.title', text: ['newStudy.text', 'newStudy.stays'], confirm: 'newStudy.confirm' },
      'Forget': { title: 'forget.title', text: ['forget.text', 'forget.tabs'], confirm: 'forget.confirm' },
    };
    for (const [name, question] of Object.entries(questions)) {
      it(name, () => {
        confirmReset(contextFor(makeApp(), drafts), question);
        check(globalThis.document.body.children.at(-1));
      });
    }
  });

  describe('the question about the currency of a file', () => {
    for (const unknown of [false, true]) {
      it(unknown ? 'for a file with a code the app does not know' : 'for a file that says nothing', () => {
        askCurrency(contextFor(makeApp(), drafts), { unknown });
        const dialog = globalThis.document.body.children.at(-1);
        // The choices are ISO codes, which are not words of any language.
        const select = elements(dialog).find((e) => e.tag === 'select');
        const [placeholder, ...codes] = select.children;
        assert.deepEqual(codes.map(textOf), CURRENCIES);
        select.children = [placeholder];
        check(dialog);
      });
    }

    // What the dialog says when Import is pressed before anything is chosen. Nothing is pressed here.
    it('and what it says when no currency has been chosen', () => {
      check(h('p', {}, tx(contextFor(makeApp(), drafts), 'currency.required')));
    });
  });

  it('and between them these pages show every text there is, but for a known few', () => {
    const elsewhere = [
      'app.loadError', // before the app has started
      'newStudy.done', 'forget.failed', // said after an answer
      'reset.saved', // said when Save Study file has been pressed in a question
      'print.page', // in the margin of a printed page, which the style sheet fills
      'scenario.confirmDelete', 'study.confirmOpen', // the browser's own confirm box
      'scenario.newName', // becomes the name of the new Scenario
      'draft.newName', 'draft.copyName', // become the name of the new Paradigm
      'compare.shown', 'draft.saved', 'draft.announce', // read out by a screen reader
      'paradigm.deleted', 'announce.scenario', 'announce.goal', 'announce.sweep', // read out by a screen reader
      'eqn.opened', 'eqn.closed', // read out when an equation is opened or closed
      'goalError.generic', 'goalError.target-not-reached', // no state here provokes them
      'walk.run.same', // needs a margin that leaves unemployment exactly where it was
      // shown only while a claim is waiting to be approved
      ...(Object.values(CLAIMS).every((claim) => claim.approved) ? ['xp.claimDraft'] : []),
      'unapprovedName', // only English names can be unapproved
      ...Object.keys(en).filter((key) => key.startsWith('title.')), // the browser tab: see accessibility.test.js
      ...Object.keys(en).filter((key) => key.startsWith('guide.')), // in docs/user-guide.md, not in the app
    ];
    const missing = Object.keys(en).filter((key) => key !== '_meta' && !seen.has(key));
    assert.deepEqual(missing.sort(), elsewhere.sort());
  });
});
