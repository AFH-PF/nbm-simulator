import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { INPUT_CELLS, RESULT_CELLS } from '../app/engine/nbm.js';
import { createTranslator } from '../app/i18n/i18n.js';
import { evaluate } from '../app/study/evaluate.js';
import { createStore } from '../app/study/store.js';
import { MAX_SCENARIOS } from '../app/study/study-file.js';
import { VIEWS, elements, hasClass, installDom, makeApp, render, textOf } from './helpers/page.js';
import { GROUPS, KIND } from '../app/views/fields.js';
import { DIGITS, editableText, formatCell, parseTyped } from '../app/views/format.js';
import { sameUnit } from '../app/views/screens/compare.js';
import { solve } from '../app/views/screens/goal.js';
import { MAX_VALUES, defaultTexts, readRequest } from '../app/views/screens/sweep.js';
import { evaluateSweep } from '../app/study/evaluate.js';
import { warningsFor } from '../app/views/warnings.js';

const en = { decimal: '.', group: ',', million: 'million' };
const no = { decimal: ',', group: ' ', million: 'millioner' };
const texts = JSON.parse(readFileSync(new URL('../app/i18n/en.json', import.meta.url), 'utf8'));
const english = createTranslator(texts, texts);
installDom();

const store = createStore();
const nbm1 = store.inputsOf('NBM1');

describe('fields', () => {
  it('every input and every listed result has a kind', () => {
    for (const cell of GROUPS.flatMap((g) => g.cells)) assert.ok(KIND[cell], cell);
  });
  it('lists all 19 inputs and the 38 results that are not identity displays', () => {
    assert.deepEqual(GROUPS[0].cells, [...INPUT_CELLS]);
    const listed = GROUPS.slice(1).flatMap((g) => g.cells).sort();
    assert.deepEqual(listed, RESULT_CELLS.filter((c) => !/7[15]$/.test(c)).sort());
  });
});

describe('number formatting', () => {
  const cases = [
    ['C46', 11.301680435623275, ['11.3017', '11.3']],
    ['C44', 1899918.0050689494, ['1,899,918.005', '1.90 million']],
    ['C50', 567722000000.0001, ['567.722000', '568']],
    ['C53', 1.2691184880666688, ['1.269118', '1.27']],
    ['A27', 0.06, ['6.0000', '6.0']],
    ['C61', 105259.98985214754, ['105,259.99', '105,300']],
    ['C39', 4.780806e-6, ['4.780806e-6', '4.8e-6']],
  ];
  for (const [cell, value, expected] of cases) {
    it(`${cell}, exact and rounded for quoting`, () => {
      assert.deepEqual(DIGITS.map((digits) => formatCell(cell, value, digits, en)), expected);
    });
  }
  it('uses a decimal comma in Norwegian', () => {
    assert.equal(formatCell('C46', 11.3017, 'exact', no), '11,3017');
    assert.equal(formatCell('C44', 1899918, 'exact', no), '1\u00a0899\u00a0918,000');
  });
  it('uses a real minus sign, and signs differences', () => {
    assert.equal(formatCell('C46', -4.587214, 'exact', en), '−4.5872');
    assert.equal(formatCell('C46', 5.513, 'exact', en, { signed: true }), '+5.5130');
    assert.equal(formatCell('C50', 0, 'exact', en, { signed: true }), '0');
  });
  it('does not print a minus sign on a value that rounds to zero', () => {
    assert.equal(formatCell('C46', -0.00001, 'exact', en), '0.0000');
  });
  it('gives null for an undefined result', () => {
    assert.equal(formatCell('C46', null, 'exact', en), null);
  });
});

describe('reading typed numbers', () => {
  it('converts display units to model units with one rounding', () => {
    assert.equal(parseTyped('6.88', 'fractionAsPercent', en), 0.0688);
    assert.equal(parseTyped('157.108', 'money', en), 157108000000);
    assert.equal(parseTyped('−25.432', 'money', en), -25432000000);
    assert.equal(parseTyped('4 249 817', 'persons', en), 4249817);
  });
  it('accepts a comma or a point as the decimal sign in Norwegian', () => {
    assert.equal(parseTyped('6,88', 'fractionAsPercent', no), 0.0688);
    assert.equal(parseTyped('6.88', 'fractionAsPercent', no), 0.0688);
  });
  for (const [text, locale] of [['1,234', en], ['1.234,5', no], ['1,2,3', no], ['', en], ['abc', en],
    ['1e9', en], ['1e-7', en], ['1e−7', en], ['Infinity', en], ['NaN', en], ['0x10', en],
    ['9'.repeat(65), en], ['<script>', en]]) {
    it(`rejects ${JSON.stringify(text.slice(0, 20))} (${locale.decimal})`, () => {
      assert.equal(parseTyped(text, 'money', locale), null);
    });
  }
  it('round-trips the text shown in an input field', () => {
    assert.equal(editableText('A27', 0.0688, en), '6.88');
    assert.equal(editableText('A27', 0.0688, no), '6,88');
    assert.equal(editableText('A10', -25432000000, en), '−25.432');
  });
});

describe('the text an input field starts with', () => {
  it('has a very small number in digits', () => {
    assert.equal(editableText('A30', 1e-7, en), '0.0000001');
    assert.equal(editableText('A30', -1.5e-7, no), '−0,00000015');
    assert.equal(editableText('A18', 100, en), '0.0000001'); // 100 kroner, in billions
  });
  it('has a very large number in digits', () => {
    assert.equal(editableText('A6', 1e21, en), '1000000000000000000000');
    assert.equal(editableText('A6', -2.5e22, en), '−25000000000000000000000');
  });

  // A ratio is typed in the unit the model uses, so what is read back can be compared exactly.
  const values = [1.23456789012e-50, 1.5e-9, 8e-7, 9.99999999999e-7, 0.000001, 0.1, 42, 999999999999, 1e21, 1e62];
  for (const locale of [en, no]) {
    for (const value of values.flatMap((v) => [v, -v])) {
      it(`is read back as the same number: ${value} (${locale.decimal})`, () => {
        const text = editableText('A30', value, locale);
        assert.doesNotMatch(text, /e/i);
        assert.equal(parseTyped(text, 'ratio', locale), Number(value.toPrecision(12)));
      });
    }
  }
});

describe('warnings', () => {
  const codes = (changes) => {
    const run = evaluate({ ...nbm1, ...changes });
    return warningsFor(run.inputs, run.results);
  };
  it('none for NBM1', () => assert.deepEqual(codes({}), []));
  it('none at c - b exactly below the line', () => {
    assert.ok(!codes({ A29: 1.39 }).includes('propensities-above-one'));
  });
  it('c - b > 1', () => assert.ok(codes({ A29: 1.5 }).includes('propensities-above-one')));
  it('unemployment below zero', () => {
    assert.deepEqual(codes({ A18: 157108000000 }), ['unemployment-below-zero']);
  });
  it('a negative wage typed as an input', () => {
    assert.ok(codes({ A9: -1 }).includes('negative-wage'));
  });
});

describe('goal seek for the screen', () => {
  it('finds the published 48.193 bn from Scenario 1', () => {
    const { solution } = solve(store.inputsOf('s1'), 1.5, 'A18');
    assert.equal(Math.round(solution.instrument.change), 48192891949);
  });
  it('validates before solving', () => {
    assert.deepEqual(solve({ ...nbm1, A29: 1.4 }, 1.5, 'A18'), { error: 'error.near-zero-multiplier-divisor' });
  });
  it('reports an unreadable target', () => {
    assert.deepEqual(solve(nbm1, null, 'A18'), { error: 'input.invalid' });
  });
});

describe('comparison units', () => {
  const column = (baseYear) => ({ paradigm: { baseYear } });
  it('does not subtract base-year prices of different years', () => {
    assert.equal(sameUnit('C51', column(1985), column(2025)), false);
    assert.equal(sameUnit('C51', column(2025), column(2025)), true);
    assert.equal(sameUnit('C46', column(1985), column(2025)), true);
  });
  it('does not subtract price indexes with different base years', () => {
    assert.equal(sameUnit('C53', column(1985), column(2025)), false);
    assert.equal(sameUnit('C53', column(2025), column(2025)), true);
  });

  /** The row of C53 on the Comparison screen: its heading, and its cell in each column. */
  function priceLevel(columns, mode) {
    const root = render(makeApp({
      study: (study) => { study.comparison.columns = columns; },
      ui: { screen: 'compare', mode },
    }), english);
    const row = elements(root).find((e) => e.tag === 'tr' && textOf(e).startsWith(texts['field.C53']));
    return {
      head: textOf(row.children.find((child) => child.tag === 'th')),
      cells: row.children.filter((child) => child.tag === 'td').map(textOf),
    };
  }
  const signed = /^[+−]\d+\.\d+$/;
  const dash = `—${texts['compare.dash.baseYear']}`;

  it('the price level has a dash for a difference across base years, with the reason, and a number within one', () => {
    const { cells } = priceLevel(['NBM1', 's1', 'NBM2025'], 'difference');
    assert.equal(cells.length, 3);
    assert.match(cells[1], signed);
    assert.equal(cells[2], dash);
  });
  it('the dash is for the columns with another base year than the first, wherever they stand', () => {
    const { cells } = priceLevel(['NBM2025', 'NBM1', 'NBM2'], 'difference');
    assert.equal(cells[1], dash);
    assert.match(cells[2], signed);
  });
  it('the price level says which year is 1, where the columns have different base years', () => {
    const { head, cells } = priceLevel(['NBM1', 's1', 'NBM2025'], 'values');
    assert.match(head, /1985\s=\s1$/);
    assert.deepEqual(cells.map((text) => text.match(/(\d{4})\s=\s1$/)?.[1]), [undefined, undefined, '2025']);
  });
  it('and says nothing about it where they share one', () => {
    const { head, cells } = priceLevel(['NBM1', 's1', 's2'], 'values');
    assert.doesNotMatch([head, ...cells].join(' '), /=\s1/);
  });
});

describe('what C53 is called', () => {
  const norwegianTexts = JSON.parse(readFileSync(new URL('../app/i18n/no.json', import.meta.url), 'utf8'));
  const languages = [
    ['English', english, texts['paradigm.priceLevelNote']],
    ['Norwegian', createTranslator(texts, norwegianTexts), norwegianTexts['paradigm.priceLevelNote'].text],
  ];
  const paradigm = (i18n, display) => render(makeApp({ ui: { screen: 'paradigm', display } }, i18n.locale), i18n);
  // Not the reference line of a claim, which links to the seminar note too.
  const noteOf = (root) => elements(root).find((e) => e.tag === 'p' && !hasClass(e, 'cite')
    && elements(e).some((part) => part.tag === 'a' && part.attrs.href.startsWith('sources/Cogrips_Seminar_Source.pdf')));

  it('the label of the workbook, in Norwegian and translated', () => {
    assert.equal(norwegianTexts['field.C53'].text, 'Prisnivå for nettoproduktet');
    assert.equal(texts['field.C53'], 'Price level of the net product');
  });
  it('the Norwegian note is approved, and is composed, not quoted', () => {
    const { source, approved } = norwegianTexts['paradigm.priceLevelNote'];
    assert.deepEqual({ source, approved }, { source: null, approved: true });
  });
  for (const [language, i18n, text] of languages) {
    const opening = text.split('{')[0];
    for (const [view, display] of Object.entries(VIEWS)) {
      const shown = display.equations === true;
      it(`${language}, ${view}: ${shown ? 'shows' : 'does not show'} the price level note`, () => {
        assert.equal(textOf(paradigm(i18n, display)).includes(opening), shown);
      });
    }
    it(`${language}: the price level note links to the price equation, p. 101, and the price index, p. 96`, () => {
      const note = noteOf(paradigm(i18n, { equations: true }));
      assert.ok(textOf(note).startsWith(opening));
      assert.deepEqual(elements(note).filter((e) => e.tag === 'a').map((a) => a.attrs.href),
        ['101', '96'].map((page) => `sources/Cogrips_Seminar_Source.pdf#page=${page}`));
    });
  }
});

describe('the Scenario screen of a Study with as many Scenarios as it can hold', () => {
  function screen(count) {
    return elements(render(makeApp({
      study: (study) => {
        // On another Paradigm than the open one, which keeps the list of Scenarios on screen short.
        while (study.scenarios.length < count) {
          study.scenarios.push({ id: `x${study.scenarios.length}`, paradigmId: 'NBM2', name: 'x', changes: {} });
        }
      },
      ui: { screen: 'scenario' },
    }), english));
  }
  const button = (all) => all.find((e) => e.attrs['data-action'] === 'scenario-new');
  const message = (all) => all.find((e) => e.attrs.id === 'scenario-full');

  it('says why there cannot be another, and marks New Scenario as unavailable', () => {
    const all = screen(MAX_SCENARIOS);
    assert.ok(message(all), 'the message');
    assert.equal(textOf(message(all)), texts['scenario.full']);
    assert.equal(button(all).attrs['aria-disabled'], 'true');
    assert.equal(button(all).attrs['aria-describedby'], 'scenario-full');
    assert.ok(!('disabled' in button(all).attrs), 'the button can still be reached with the keyboard');
  });
  it('the message arrives in a live region that is there before it', () => {
    const before = screen(MAX_SCENARIOS - 1);
    const after = screen(MAX_SCENARIOS);
    const region = after.find((e) => e.attrs.role === 'status' && elements(e).includes(message(after)));
    assert.ok(region);
    assert.equal(before.filter((e) => e.attrs.role === 'status').length, after.filter((e) => e.attrs.role === 'status').length);
  });
  it('says nothing while there is room for one more', () => {
    const all = screen(MAX_SCENARIOS - 1);
    assert.equal(message(all), undefined);
    assert.ok(!('aria-disabled' in button(all).attrs));
  });
});

describe('sweep for the screen', () => {
  const fields = (over) => ({ ...defaultTexts('A28', 0.25, en), ...over });
  const read = (mode, over, locale = en) => readRequest('A28', mode, fields(over), locale);

  it('starts 20% either side of the current value', () => {
    assert.deepEqual(fields({}), { from: '20', to: '30', count: '5', list: '20; 25; 30' });
  });
  for (const [locale, mode] of [[en, 'range'], [en, 'list'], [no, 'range'], [no, 'list']]) {
    it(`starts with values it can read when the input is very small (${mode}, ${locale.decimal})`, () => {
      const { error } = readRequest('A30', mode, defaultTexts('A30', 0.000001, locale), locale);
      assert.equal(error, undefined);
    });
  }
  it('reads a range in display units', () => {
    assert.deepEqual(read('range', {}), { request: { cell: 'A28', from: 0.2, to: 0.3, count: 5 } });
  });
  it('reads a list, with a decimal comma in Norwegian', () => {
    assert.deepEqual(read('list', { list: '25; 29,77; 35' }, no),
      { request: { cell: 'A28', values: [0.25, 0.2977, 0.35] } });
  });
  for (const list of ['', ' ; ', '25; abc', '25, 30', '25; 1e9']) {
    it(`rejects the list ${JSON.stringify(list)}`, () => {
      assert.deepEqual(read('list', { list }), { error: 'sweep.invalidList' });
    });
  }
  for (const count of ['', '1', '2.5', '-3', 'many']) {
    it(`rejects ${JSON.stringify(count)} as a number of values`, () => {
      assert.deepEqual(read('range', { count }), { error: 'sweep.invalidCount' });
    });
  }
  it('limits the number of values in both modes', () => {
    assert.deepEqual(read('range', { count: String(MAX_VALUES + 1) }), { error: 'sweep.tooMany' });
    assert.deepEqual(read('list', { list: Array(MAX_VALUES + 1).fill('1').join(';') }), { error: 'sweep.tooMany' });
  });
  it('rejects an unreadable end of a range', () => {
    assert.deepEqual(read('range', { to: 'x' }), { error: 'input.invalid' });
  });
  it('gives the same result at a point as running those inputs alone', () => {
    const run = evaluateSweep(nbm1, { cell: 'A27', values: [0.0688] });
    assert.deepEqual(run.points[0].results, evaluate(store.inputsOf('s1')).results);
  });
  it('validates the starting inputs first', () => {
    assert.deepEqual(evaluateSweep({ ...nbm1, A29: 1.4 }, { cell: 'A28', values: [0.1] }),
      { ok: false, code: 'near-zero-multiplier-divisor', cell: null });
  });
  it('marks one bad point without losing the others', () => {
    const run = evaluateSweep(nbm1, { cell: 'A29', values: [0.7, 1.4] });
    assert.deepEqual(run.points.map((p) => p.error), [null, 'near-zero-multiplier-divisor']);
  });
});
