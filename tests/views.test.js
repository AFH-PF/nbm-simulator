import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { INPUT_CELLS, RESULT_CELLS } from '../app/engine/nbm.js';
import { evaluate } from '../app/study/evaluate.js';
import { createStore } from '../app/study/store.js';
import { GROUPS, KIND } from '../app/views/fields.js';
import { editableText, formatCell, parseTyped } from '../app/views/format.js';
import { sameUnit } from '../app/views/screens/compare.js';
import { solve } from '../app/views/screens/goal.js';
import { warningsFor } from '../app/views/warnings.js';

const en = { decimal: '.', group: ',', million: 'million' };
const no = { decimal: ',', group: ' ', million: 'millioner' };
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
    ['C46', 11.301680435623275, ['11.3017', '11.30', '11.30', '11.3']],
    ['C44', 1899918.0050689494, ['1,899,918.005', '1,899,918', '1,899,918', '1.90 million']],
    ['C50', 567722000000.0001, ['567.722000', '567.722', '567.7', '568']],
    ['C53', 1.2691184880666688, ['1.269118', '1.2691', '1.27', '1.27']],
    ['A27', 0.06, ['6.0000', '6.00', '6.00', '6.0']],
    ['C61', 105259.98985214754, ['105,259.99', '105,260', '105,260', '105,300']],
    ['C39', 4.780806e-6, ['4.780806e-6', '4.781e-6', '4.78e-6', '4.8e-6']],
  ];
  const roles = ['insider', 'academic', 'student', 'public'];
  for (const [cell, value, expected] of cases) {
    it(`${cell} in each role`, () => {
      assert.deepEqual(roles.map((role) => formatCell(cell, value, role, en)), expected);
    });
  }
  it('uses a decimal comma in Norwegian', () => {
    assert.equal(formatCell('C46', 11.3017, 'academic', no), '11,30');
    assert.equal(formatCell('C44', 1899918, 'academic', no), '1 899 918');
  });
  it('uses a real minus sign, and signs differences', () => {
    assert.equal(formatCell('C46', -4.587214, 'academic', en), '−4.59');
    assert.equal(formatCell('C46', 5.513, 'academic', en, { signed: true }), '+5.51');
    assert.equal(formatCell('C50', 0, 'academic', en, { signed: true }), '0');
  });
  it('does not print a minus sign on a value that rounds to zero', () => {
    assert.equal(formatCell('C46', -0.0001, 'academic', en), '0.00');
  });
  it('gives null for an undefined result', () => {
    assert.equal(formatCell('C46', null, 'insider', en), null);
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
    ['1e9', en], ['Infinity', en], ['NaN', en], ['0x10', en], ['9'.repeat(65), en],
    ['<script>', en]]) {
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
});
