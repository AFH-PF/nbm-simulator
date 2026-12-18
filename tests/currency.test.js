/* global File */
// The currency of a Paradigm: where it comes from, what is accepted as one,
// that the screens show amounts in it, and that nothing is subtracted across two.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { createTranslator } from '../app/i18n/i18n.js';
import { BUILTIN_PARADIGMS } from '../app/study/builtin.js';
import { readParadigmCsv } from '../app/study/csv.js';
import { CURRENCIES, isCurrency } from '../app/study/currency.js';
import { STORAGE_KEY, createPersistence } from '../app/study/persistence.js';
import { createStore, defaultStudy } from '../app/study/store.js';
import { MAX_PARADIGMS, VERSION, parseStudy } from '../app/study/study-file.js';
import { askCurrency } from '../app/views/ask-currency.js';
import { COMPARISON_ROWS } from '../app/views/fields.js';
import { sameUnit, unitMismatch } from '../app/views/screens/compare.js';
import { contextFor, elements, hasClass, VIEWS, installDom, makeApp, render, textOf } from './helpers/page.js';

installDom();

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const texts = { en: JSON.parse(read('../app/i18n/en.json')), no: JSON.parse(read('../app/i18n/no.json')) };
const english = createTranslator(texts.en, texts.en);
const norwegian = createTranslator(texts.en, texts.no);
const en = texts.en;

const nbm1 = BUILTIN_PARADIGMS.find((p) => p.id === 'NBM1');
const imported = (id, currency, over = {}) => ({
  id, name: `${id} in ${currency}`, baseYear: 2000, currency, year: 2001, inputs: { ...nbm1.inputs }, ...over,
});

describe('currency codes', () => {
  for (const code of ['NOK', 'SEK', 'DKK', 'ISK', 'EUR', 'USD', 'JPY', 'DEM', 'FIM', 'XOF']) {
    it(`${code} is one`, () => assert.ok(isCurrency(code)));
  }
  for (const value of ['', 'nok', ' NOK', 'NOK ', 'kr', 'kroner', 'XYZ', 'XXX', 'XAU', 'NOKK', 'N0K', '<b>', '__proto__',
    'toString', null, undefined, 42, ['NOK'], { toString: () => 'NOK' }]) {
    it(`${JSON.stringify(value) ?? 'undefined'} is not`, () => assert.equal(isCurrency(value), false));
  }
  it('each is three capital letters, listed once', () => {
    for (const code of CURRENCIES) assert.match(code, /^[A-Z]{3}$/);
    assert.deepEqual([...CURRENCIES], [...new Set(CURRENCIES)].sort());
  });
  it('the Paradigms that come with the app are in Norwegian kroner', () => {
    assert.deepEqual(BUILTIN_PARADIGMS.map((p) => p.currency), ['NOK', 'NOK', 'NOK']);
  });
});

const example = read('../docs/examples/paradigm-nbm1.csv');
/** The example file, with `text` as what is written in cell D5. */
function withD5(text) {
  const lines = example.split('\n');
  assert.ok(lines[4].endsWith(',NOK'));
  lines[4] = lines[4].slice(0, -3) + text;
  return lines.join('\n');
}

describe('the currency in a CSV file', () => {
  for (const [written, currency] of [['NOK', 'NOK'], ['SEK', 'SEK'], ['eur', 'EUR'], [' Dkk ', 'DKK'], ['"ISK"', 'ISK']]) {
    it(`is read from D5: ${written}`, () => {
      const file = readParadigmCsv(withD5(written));
      assert.equal(file.currency, currency);
      assert.ok(!('unknownCurrency' in file));
    });
  }

  it('is read from D5 of a semicolon file', () => {
    const semicolons = example.split('\n').map((line) => line.replaceAll(',', ';')).join('\n');
    assert.equal(readParadigmCsv(semicolons).currency, 'NOK');
  });

  for (const written of ['', '   ']) {
    it(`is not guessed when D5 is ${JSON.stringify(written)}, although the labels say Kr`, () => {
      const file = readParadigmCsv(withD5(written));
      assert.equal(file.currency, null);
      assert.ok(!('unknownCurrency' in file));
    });
  }

  it('is not there when the row ends before column D', () => {
    const lines = example.split('\n');
    lines[4] = '1990,<-- PERIODE (Basisår 1985)';
    assert.equal(readParadigmCsv(lines.join('\n')).currency, null);
  });

  // The workbooks as LibreOffice saves them, untouched.
  for (const id of ['NBM1', 'NBM2', 'NBM2025']) {
    it(`is not in ${id}.xls`, () => {
      assert.equal(readParadigmCsv(read(`./fixtures/csv/${id}.csv`)).currency, null);
    });
  }

  for (const written of ['kroner', 'kr', 'SEK bn', 'XYZ', '578', '=NOK', '<script>alert(1)</script>']) {
    it(`is not taken from ${written}, and the file is marked as saying something unknown`, () => {
      const file = readParadigmCsv(withD5(written));
      assert.equal(file.currency, null);
      assert.equal(file.unknownCurrency, true);
      assert.doesNotMatch(JSON.stringify(file), /script|kroner|XYZ/, 'the text from the file goes no further');
    });
  }
});

describe('importing a Paradigm in a currency', () => {
  function setup() {
    const items = new Map();
    const storage = {
      getItem: (key) => (items.has(key) ? items.get(key) : null),
      setItem: (key, value) => { items.set(key, String(value)); },
    };
    const store = createStore(defaultStudy());
    return { store, storage, items, persistence: createPersistence(store, { storage, events: null }) };
  }
  const csvFile = (text) => new File([text], 'Sverige 2001.csv');
  const silent = withD5('');
  const never = () => assert.fail('nothing should have been asked');
  const full = (store, count) => {
    while (store.get().paradigms.length < count) {
      store.addParadigm(imported(`X${store.get().paradigms.length}`, 'NOK'));
    }
  };

  it('takes the currency from the file, without asking', async () => {
    const app = setup();
    const id = await app.persistence.importParadigm(csvFile(withD5('SEK')), never);
    assert.deepEqual(app.store.get().paradigms.at(-1), {
      id, name: 'Sverige 2001', baseYear: 1985, year: 1990, currency: 'SEK', inputs: nbm1.inputs,
    });
  });

  it('asks when the file does not say, and takes the answer', async () => {
    const app = setup();
    const questions = [];
    await app.persistence.importParadigm(csvFile(silent), async (question) => {
      questions.push(question);
      return 'DKK';
    });
    assert.deepEqual(questions, [{ unknown: false }]);
    assert.equal(app.store.get().paradigms.at(-1).currency, 'DKK');
  });

  it('says so when the file has something in D5 that is not a code', async () => {
    const app = setup();
    const questions = [];
    await app.persistence.importParadigm(csvFile(withD5('kronor')), async (question) => {
      questions.push(question);
      return 'SEK';
    });
    assert.deepEqual(questions, [{ unknown: true }]);
    assert.ok(!('unknownCurrency' in app.store.get().paradigms.at(-1)));
  });

  it('imports nothing when the person says no', async () => {
    const app = setup();
    assert.equal(await app.persistence.importParadigm(csvFile(silent), async () => null), null);
    assert.deepEqual(app.store.get(), defaultStudy());
    assert.equal(app.items.size, 0);
  });

  for (const answer of ['XYZ', 'nok', '', undefined]) {
    it(`imports nothing on an answer that is not a currency: ${JSON.stringify(answer) ?? 'undefined'}`, async () => {
      const app = setup();
      await assert.rejects(app.persistence.importParadigm(csvFile(silent), async () => answer));
      assert.deepEqual(app.store.get(), defaultStudy());
    });
  }

  it('refuses a file that cannot be used before asking anything about it', async () => {
    const app = setup();
    const broken = silent.replace('0.0874576,', 'abc,');
    await assert.rejects(app.persistence.importParadigm(csvFile(broken), never), { code: 'csv-not-a-number' });
  });

  it('does not ask when there is no room for another Paradigm', async () => {
    const app = setup();
    full(app.store, MAX_PARADIGMS);
    await assert.rejects(app.persistence.importParadigm(csvFile(silent), never), { code: 'too-many-paradigms' });
  });

  it('looks for room again after the question, in case another tab took it', async () => {
    const app = setup();
    await assert.rejects(app.persistence.importParadigm(csvFile(silent), async () => {
      full(app.store, MAX_PARADIGMS);
      return 'SEK';
    }), { code: 'too-many-paradigms' });
    assert.equal(app.store.get().paradigms.length, MAX_PARADIGMS);
  });

  it('picks the id after the question, in case another tab took that', async () => {
    const app = setup();
    const id = await app.persistence.importParadigm(csvFile(silent), async () => {
      app.store.addParadigm(imported('P1', 'NOK'));
      return 'SEK';
    });
    assert.equal(id, 'P2');
  });

  it('the currency is there on the next visit', async () => {
    const app = setup();
    await app.persistence.importParadigm(csvFile(silent), async () => 'ISK');
    const next = createStore(defaultStudy());
    createPersistence(next, { storage: app.storage, events: null });
    assert.equal(next.get().paradigms.at(-1).currency, 'ISK');
  });
});

describe('the currency in a Study file', () => {
  const study = (change = () => {}) => {
    const state = defaultStudy();
    state.paradigms.push(imported('P1', 'SEK'));
    change(state);
    return JSON.stringify(state);
  };

  it('is saved and read back', () => {
    assert.deepEqual(parseStudy(study()).paradigms.map((p) => p.currency), ['NOK', 'NOK', 'NOK', 'SEK']);
  });

  for (const [what, value] of Object.entries({
    'lower case': 'sek', 'not a code': 'XYZ', 'empty': '', 'null': null, 'a number': 752, 'a list': ['SEK'],
    'an object': { code: 'SEK' }, 'markup': '<img src=x onerror=alert(1)>',
  })) {
    it(`is refused if it is ${what}`, () => {
      assert.throws(() => parseStudy(study((s) => { s.paradigms[3].currency = value; })), { code: 'study-invalid' });
    });
  }

  it('has to be there', () => {
    assert.throws(() => parseStudy(study((s) => { delete s.paradigms[3].currency; })), { code: 'study-invalid' });
    assert.throws(() => parseStudy(study((s) => { delete s.paradigms[0].currency; })), { code: 'study-invalid' });
  });

  it('cannot be another one for a Paradigm that comes with the app', () => {
    assert.throws(() => parseStudy(study((s) => { s.paradigms[0].currency = 'SEK'; })), { code: 'study-invalid' });
  });

  describe('a Study from before Paradigms had one', () => {
    const before = (change = () => {}) => study((state) => {
      state.version = 1;
      for (const paradigm of state.paradigms) delete paradigm.currency;
      change(state);
    });

    it('opens, with all of it in kroner', () => {
      const opened = parseStudy(before());
      assert.equal(opened.version, VERSION);
      assert.deepEqual(opened.paradigms.map((p) => [p.id, p.currency]),
        [['NBM1', 'NOK'], ['NBM2025', 'NOK'], ['NBM2', 'NOK'], ['P1', 'NOK']]);
    });

    it('opens to what it would be if it had said NOK', () => {
      assert.deepEqual(parseStudy(before()), parseStudy(study((s) => { s.paradigms[3].currency = 'NOK'; })));
    });

    it('may not have a currency in it', () => {
      assert.throws(() => parseStudy(before((s) => { s.paradigms[3].currency = 'SEK'; })), { code: 'study-invalid' });
      assert.throws(() => parseStudy(before((s) => { s.paradigms[0].currency = 'NOK'; })), { code: 'study-invalid' });
    });

    it('is still checked like any other', () => {
      assert.throws(() => parseStudy(before((s) => { s.paradigms[0].inputs.A28 = 0.09; })), { code: 'study-invalid' });
      assert.throws(() => parseStudy(before((s) => { s.paradigms[3].extra = 1; })), { code: 'study-invalid' });
    });

    it('is picked up from the browser, and saved as version 3 after the next change', () => {
      const items = new Map([[STORAGE_KEY, before()]]);
      const storage = {
        getItem: (key) => (items.has(key) ? items.get(key) : null),
        setItem: (key, value) => { items.set(key, String(value)); },
      };
      const store = createStore(defaultStudy());
      const persistence = createPersistence(store, { storage, events: null });
      assert.equal(persistence.status(), 'on');
      assert.equal(store.get().paradigms[3].currency, 'NOK');
      store.renameScenario('s1', 'Mine');
      assert.equal(JSON.parse(items.get(STORAGE_KEY)).version, 3);
    });
  });
});

/** A Study with an economy in kronor beside the ones that come with the app, and a Scenario of it. */
const withKronor = (columns) => (study) => {
  study.paradigms.push(imported('P1', 'SEK'));
  study.scenarios.push({ id: 's9', paradigmId: 'P1', name: 'Higher rate in Sweden', changes: { A27: 0.0688 } });
  if (columns) study.comparison.columns = columns;
};
const show = (ui, { columns, i18n = english } = {}) => render(makeApp({ study: withKronor(columns), ui }, i18n.locale), i18n);
const withClass = (root, name) => elements(root).filter((e) => hasClass(e, name));
const unitsIn = (root) => [...new Set(withClass(root, 'unit').map(textOf))];

describe('amounts are shown in the currency of the Paradigm', () => {
  const units = {
    en: ['SEK bn', '2000 SEK bn', 'SEK / work-year', '2000 SEK / work-year', 'SEK / resident', '2000 SEK / resident'],
    no: ['mrd. SEK', 'mrd. SEK i 2000-priser', 'SEK/årsverk', 'SEK/årsverk i 2000-priser', 'SEK/person', 'SEK/person i 2000-priser'],
  };
  const kroner = { en: /\bNOK\b/, no: /mrd\. kr|Kr\/|-kr\b/ };

  for (const [lang, i18n] of [['en', english], ['no', norwegian]]) {
    for (const [view, display] of Object.entries(VIEWS)) {
      it(`every unit on the Paradigm screen: ${view}, ${lang}`, () => {
        const root = show({ display, screen: 'paradigm', paradigmId: 'P1' }, { i18n });
        for (const unit of units[lang]) assert.ok(unitsIn(root).includes(unit), unit);
        assert.deepEqual(unitsIn(root).filter((unit) => kroner[lang].test(unit)), []);
      });
    }
  }

  it('the three balance checks', () => {
    const root = show({ screen: 'paradigm', paradigmId: 'P1' });
    assert.deepEqual(withClass(withClass(root, 'checks')[0], 'note').map(textOf),
      ['SEK bn', '2000 SEK bn', 'SEK bn of additional direct demand']);
  });

  it('and they are in kroner, as before, for a Paradigm that comes with the app', () => {
    const root = show({ screen: 'paradigm', paradigmId: 'NBM1' });
    assert.deepEqual(withClass(withClass(root, 'checks')[0], 'note').map(textOf),
      ['NOK bn', '1985 NOK bn', 'NOK bn of additional direct demand']);
    const inNorwegian = show({ screen: 'paradigm', paradigmId: 'NBM1' }, { i18n: norwegian });
    assert.ok(unitsIn(inNorwegian).includes('Kr/årsverk'));
    assert.ok(unitsIn(inNorwegian).includes('mrd. 1985-kr'));
  });

  const screens = {
    'the Scenario screen': { screen: 'scenario', paradigmId: 'P1', scenarioId: 's9' },
    'goal seek, by investment': { screen: 'goal', paradigmId: 'P1', scenarioId: 's9', instrument: 'A18' },
    'goal seek, by the wage': { screen: 'goal', paradigmId: 'P1', scenarioId: 's9', instrument: 'A9' },
    'a sweep of investment': { screen: 'sweep', paradigmId: 'P1', scenarioId: 's9', sweep: { cell: 'A18' } },
    'a sweep of the wage': { screen: 'sweep', paradigmId: 'P1', scenarioId: 's9', sweep: { cell: 'A9' } },
  };
  for (const [what, ui] of Object.entries(screens)) {
    for (const [view, display] of Object.entries(VIEWS)) {
      it(`${what}: ${view}`, () => {
        const root = show({ ...ui, display });
        // Not the list of Working on, which has every Paradigm in its own money.
        const main = textOf(elements(root).find((e) => e.tag === 'main'));
        assert.match(main, /SEK (bn|\/ work-year)/);
        assert.doesNotMatch(main, /\bNOK\b/);
      });
    }
  }

  it('the labels of the bars in a sweep of an amount', () => {
    const root = show({ screen: 'sweep', paradigmId: 'P1', scenarioId: 's9', sweep: { cell: 'A18' } });
    const labels = elements(root).filter((e) => e.tag === 'text' && hasClass(e, 'lab')).map(textOf);
    assert.equal(labels.length, 5);
    for (const label of labels) assert.match(label, /SEK bn/);
  });

  it('what is read out about the sweep names the currency too', () => {
    const root = show({ screen: 'sweep', paradigmId: 'P1', scenarioId: 's9', sweep: { cell: 'A18' } });
    const titles = elements(root).filter((e) => e.tag === 'title').map(textOf);
    assert.ok(titles.length > 0);
    for (const title of titles) assert.match(title, /SEK bn/);
  });

  it('the sentence about the numbers beside a screen', () => {
    const root = show({ screen: 'goal', paradigmId: 'P1', scenarioId: 's9' });
    const facts = textOf(withClass(root, 'model')[0]);
    assert.match(facts, /SEK bn/);
    assert.doesNotMatch(facts, /\bNOK\b/);
  });
});

describe('a Comparison with more than one currency', () => {
  const column = (currency, baseYear = 2025) => ({ paradigm: { currency, baseYear } });
  for (const cell of ['C50', 'C51', 'C53', 'C54', 'C56', 'C61']) {
    it(`${cell} is not in the same unit in NOK and in SEK, even with the same base year`, () => {
      assert.equal(sameUnit(cell, column('NOK'), column('SEK')), false);
      assert.equal(sameUnit(cell, column('SEK'), column('SEK')), true);
    });
  }
  for (const cell of ['C46', 'C44', 'C45']) {
    it(`${cell} is the same in any currency`, () => {
      assert.equal(sameUnit(cell, column('NOK', 1985), column('SEK', 2025)), true);
    });
  }
  it('two Paradigms in one currency still differ by their base years', () => {
    assert.equal(sameUnit('C51', column('SEK', 2000), column('SEK', 2025)), false);
    assert.equal(sameUnit('C50', column('SEK', 2000), column('SEK', 2025)), true);
  });

  const units = [
    // [cell, first column, other column, what keeps them apart]
    ['C53', column('NOK', 1985), column('NOK', 1985), null],
    ['C53', column('SEK', 1985), column('SEK', 1985), null],
    ['C53', column('NOK', 1985), column('SEK', 1985), 'currency'],
    ['C53', column('SEK', 2000), column('SEK', 2025), 'baseYear'],
    ['C53', column('NOK', 1985), column('SEK', 2025), 'both'],
    ['C51', column('NOK', 1985), column('SEK', 1985), 'currency'],
    ['C51', column('SEK', 2000), column('SEK', 2025), 'baseYear'],
    ['C61', column('NOK', 1985), column('SEK', 2025), 'both'],
    ['C50', column('SEK', 2000), column('SEK', 2025), null], // current prices: no base year in the unit
    ['C50', column('NOK', 1985), column('SEK', 2025), 'currency'],
    ['C46', column('NOK', 1985), column('SEK', 2025), null],
  ];
  for (const [cell, a, b, expected] of units) {
    const name = (c) => `${c.paradigm.currency} ${c.paradigm.baseYear}`;
    it(`${cell} in ${name(a)} and in ${name(b)}: ${expected ?? 'the same unit'}`, () => {
      assert.equal(unitMismatch(cell, a, b), expected);
      assert.equal(sameUnit(cell, a, b), expected === null);
    });
  }

  /** The cells of each row of results, as text, in the Comparison of these columns. */
  function rows(columns, mode) {
    const root = show({ screen: 'compare', mode }, { columns });
    const body = elements(withClass(root, 'pivot')[0]).filter((e) => e.tag === 'tr');
    return Object.fromEntries(COMPARISON_ROWS.map((cell) => {
      const row = body.find((tr) => textOf(tr).startsWith(en[`field.${cell}`]));
      return [cell, row.children.filter((child) => child.tag === 'td').map(textOf)];
    }));
  }

  describe('differences', () => {
    const table = rows(['NBM1', 'P1', 's9'], 'difference');
    // NBM1 has 1985 as its base year and P1 has 2000, so constant prices and the price index differ in both.
    for (const [cell, key] of [
      ['C50', 'currency'], ['C54', 'currency'], ['C56', 'currency'], ['C51', 'both'], ['C53', 'both'], ['C61', 'both'],
    ]) {
      it(`${cell} has a dash in both columns that are in kronor, with the reason`, () => {
        const dash = `—${en[`compare.dash.${key}`]}`;
        assert.deepEqual(table[cell], ['—', dash, dash]);
      });
    }
    for (const cell of ['C46', 'C44', 'C45']) {
      it(`${cell} has its differences`, () => {
        assert.equal(table[cell][1], '0'); // the same numbers as NBM1, in another currency
        assert.match(table[cell][2], /^[+−]/);
      });
    }
    it('the dash is for the columns in another currency than the first, wherever they stand', () => {
      const amounts = rows(['P1', 'NBM1', 's9'], 'difference').C50;
      assert.equal(amounts[1], `—${en['compare.dash.currency']}`);
      assert.equal(amounts[2], '0'); // in kronor like the first column is, and the same amount
    });
    it('a Scenario has all its differences from its own Paradigm', () => {
      const own = rows(['P1', 's9'], 'difference');
      for (const cell of COMPARISON_ROWS) assert.doesNotMatch(own[cell][1], /—/, cell);
    });
  });

  describe('the difference in the price level of the net product', () => {
    // NBM1 is in kroner with 1985 as its base year. P1 has that base year too, and another profit margin.
    function shown(columns, { mode = 'difference', currency = 'SEK', i18n = english } = {}) {
      const study = (s) => {
        s.paradigms.push(
          imported('P1', currency, { baseYear: 1985, inputs: { ...nbm1.inputs, A28: 0.12 } }),
          imported('P2', 'NOK', { baseYear: 2000 }),
          imported('P3', 'SEK', { baseYear: 2000 }),
        );
        s.comparison.columns = columns;
      };
      const root = render(makeApp({ study, ui: { screen: 'compare', mode } }, i18n.locale), i18n);
      const body = elements(withClass(root, 'pivot')[0]).filter((e) => e.tag === 'tr');
      const row = body.find((tr) => textOf(tr).startsWith(i18n.t('field.C53')));
      const tds = row.children.filter((child) => child.tag === 'td');
      return {
        cells: tds.map(textOf),
        reasons: tds.map((td) => withClass(td, 'dash-reason').map(textOf).join()),
        reasonsInAll: withClass(root, 'dash-reason').length,
      };
    }
    const number = /^[+−]\d+\.\d+$/;

    it('is shown when the currency and the price base year are the same', () => {
      const same = shown(['NBM1', 'P1'], { currency: 'NOK' });
      assert.match(same.cells[1], number);
      assert.equal(same.reasonsInAll, 0);
    });
    it('is a dash in another currency, also with the same base year', () => {
      assert.deepEqual(shown(['NBM1', 'P1']).cells, ['—', '—Different currency']);
    });
    it('is a dash with another base year, also in the same currency', () => {
      assert.deepEqual(shown(['NBM1', 'P2']).cells, ['—', '—Different price base year']);
    });
    it('is a dash that gives both reasons when both differ', () => {
      assert.deepEqual(shown(['NBM1', 'P3']).cells, ['—', '—Different currency and price base year']);
    });
    it('has the reason whichever of the two currencies comes first', () => {
      assert.deepEqual(shown(['P1', 'NBM1']).cells, ['—', '—Different currency']);
    });
    it('gives each column its own reason', () => {
      assert.deepEqual(shown(['NBM1', 'P2', 'P1', 'P3']).reasons,
        ['', en['compare.dash.baseYear'], en['compare.dash.currency'], en['compare.dash.both']]);
    });
    it('has the reasons in Norwegian', () => {
      assert.deepEqual(shown(['NBM1', 'P2', 'P1', 'P3'], { i18n: norwegian }).reasons,
        ['', ...['baseYear', 'currency', 'both'].map((key) => texts.no[`compare.dash.${key}`].text)]);
    });
    it('gives no reason under Values, where nothing is subtracted', () => {
      assert.equal(shown(['NBM1', 'P2', 'P1', 'P3'], { mode: 'values' }).reasonsInAll, 0);
    });
    it('has no note about price growth left in either language', () => {
      for (const file of [texts.en, texts.no]) assert.ok(!Object.hasOwn(file, 'compare.priceGrowth'));
    });
  });

  describe('values', () => {
    const table = rows(['NBM1', 'P1'], 'values');
    it('an amount in another currency than the first column says which', () => {
      assert.match(table.C50[1], /SEK bn$/);
      assert.doesNotMatch(table.C50[0], /NOK|SEK/);
    });
    it('a price index says which currency and which year is 1', () => {
      assert.match(table.C53[1], /SEK, 2000\s=\s1$/);
    });
    it('unemployment needs no such thing', () => {
      assert.doesNotMatch(table.C46.join(' '), /SEK/);
    });
  });

  describe('the explanation', () => {
    const said = (columns, mode = 'values') => {
      const root = show({ screen: 'compare', mode }, { columns });
      const region = elements(root).filter((e) => e.attrs.role === 'status');
      return { regions: region.length, text: withClass(root, 'currencies').map(textOf) };
    };
    for (const mode of ['values', 'difference']) {
      it(`is there when the columns are in two currencies: ${mode}`, () => {
        assert.deepEqual(said(['NBM1', 'P1'], mode).text, [en['compare.currencies']]);
      });
    }
    it('is not there when they are all in kroner', () => {
      assert.deepEqual(said(['NBM1', 's1', 'NBM2025']).text, []);
    });
    it('is not there when they are all in kronor', () => {
      assert.deepEqual(said(['P1', 's9']).text, []);
    });
    it('arrives in a live region that is there before it', () => {
      assert.equal(said(['NBM1']).regions, said(['NBM1', 'P1']).regions);
    });
  });

  describe('the inputs that changed', () => {
    const listed = (study, ui = {}) => {
      const root = render(makeApp({ study, ui: { screen: 'compare', ...ui } }), english);
      const row = elements(root).find((e) => e.tag === 'tr' && textOf(e).startsWith(en['compare.inputs'].replace(' {name}', '')));
      return withClass(row.children.at(-1), 'chg')
        .map((e) => textOf(elements(e).find((child) => hasClass(child, 'cell'))));
    };
    it('include every amount that is in another currency, also where the digits are the same', () => {
      assert.deepEqual(listed(withKronor(['NBM1', 'P1'])),
        ['A8', 'A9', 'A10', 'A11', 'A12', 'A14', 'A17', 'A18', 'A19', 'A20', 'A22', 'A23', 'A25']);
    });
    it('but not an amount that is nothing in both', () => {
      const none = { ...nbm1.inputs, A19: 0 };
      const study = (s) => {
        s.paradigms.push(imported('P1', 'NOK', { inputs: none }), imported('P2', 'SEK', { inputs: { ...none } }));
        s.comparison.columns = ['P1', 'P2'];
      };
      assert.ok(!listed(study).includes('A19'));
      assert.ok(listed(study).includes('A18'));
    });
    it('and in one currency only what differs', () => {
      assert.deepEqual(listed(withKronor(['P1', 's9'])), ['A27']);
    });
  });

  describe('the chart', () => {
    const chart = (measure, columns) => {
      const root = show({ screen: 'compare', measure }, { columns });
      return withClass(root, 'chart')[0];
    };
    it('has no bars for amounts in two currencies, and says why', () => {
      const figure = chart('C56', ['NBM1', 'P1']);
      assert.equal(elements(figure).some((e) => e.tag === 'svg'), false);
      assert.match(textOf(figure), new RegExp(en['chart.currencies']));
    });
    it('gives each of those amounts with its own unit, and no unit for them together', () => {
      const figure = chart('C56', ['NBM1', 'P1']);
      const values = elements(figure).filter((e) => e.tag === 'li').map((li) => textOf(withClass(li, 'unit')[0]));
      assert.deepEqual(values, ['NOK bn', 'SEK bn']);
      assert.equal(withClass(elements(figure).find((e) => e.tag === 'figcaption'), 'unit').length, 0);
    });
    it('has its bars for unemployment, whatever the currencies', () => {
      assert.ok(elements(chart('C46', ['NBM1', 'P1'])).some((e) => e.tag === 'svg'));
    });
    it('has its bars for amounts that are all in kronor, with that unit', () => {
      const figure = chart('C56', ['P1', 's9']);
      assert.ok(elements(figure).some((e) => e.tag === 'svg'));
      assert.equal(textOf(withClass(elements(figure).find((e) => e.tag === 'figcaption'), 'unit')[0]), 'SEK bn');
    });
  });

  describe('the printed report', () => {
    const priceLevel = (columns) => {
      const root = show({ screen: 'study' }, { columns });
      const row = elements(withClass(root, 'sheet')[0]).find((e) => e.tag === 'tr' && textOf(e).startsWith(en['field.C53']));
      return {
        head: textOf(withClass(row, 'unit')[0] ?? { children: [] }),
        cells: row.children.filter((child) => child.tag === 'td').map(textOf),
      };
    };
    it('says which currency each price index is in', () => {
      const { head, cells } = priceLevel(['NBM1', 'P1']);
      assert.match(head, /^NOK, 1985\s=\s1$/);
      assert.match(cells[1], /SEK, 2000\s=\s1$/);
    });
    it('says nothing about currencies when there is only one', () => {
      const { head, cells } = priceLevel(['P1', 's9']);
      assert.doesNotMatch([head, ...cells].join(' '), /SEK|=/);
    });
  });
});

describe('the question about the currency', () => {
  function dialog(unknown, i18n = english) {
    askCurrency(contextFor(makeApp({}, i18n.locale), i18n), { unknown });
    return globalThis.document.body.children.at(-1);
  }

  it('offers every code, and has none chosen to begin with', () => {
    const select = elements(dialog(false)).find((e) => e.tag === 'select');
    assert.deepEqual(select.children.map((option) => option.attrs.value), ['', ...CURRENCIES]);
    assert.ok(select.children.every((option) => !('selected' in option.attrs)));
  });

  it('says that the file does not say', () => {
    assert.match(textOf(dialog(false)), new RegExp(en['currency.missing']));
  });

  it('says that the app does not know the code, when there is one', () => {
    const text = textOf(dialog(true));
    assert.match(text, /not a currency code we know/);
    assert.doesNotMatch(text, /The file does not say/);
  });

  it('can be left without importing anything', () => {
    const buttons = elements(dialog(false)).filter((e) => e.tag === 'button').map(textOf);
    assert.deepEqual(buttons, [en['currency.cancel'], en['currency.import']]);
  });

  it('is named and described for a screen reader', () => {
    const root = dialog(false);
    const ids = new Set(elements(root).map((e) => e.attrs.id).filter(Boolean));
    assert.ok(ids.has(root.attrs['aria-labelledby']));
    assert.ok(ids.has(root.attrs['aria-describedby']));
    const select = elements(root).find((e) => e.tag === 'select');
    assert.ok(elements(root).some((e) => e.tag === 'label' && e.attrs.for === select.attrs.id));
  });
});
