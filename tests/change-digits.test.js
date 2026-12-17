// A column that shows a change never shows 0 for a change that is not zero, in any
// role. Where the digits of the role would hide it, there are more of them.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { createTranslator } from '../app/i18n/i18n.js';
import { KIND } from '../app/views/fields.js';
import { ROLES, formatCell } from '../app/views/format.js';
import { elements, installDom, makeApp, render, textNodes, textOf } from './helpers/page.js';

installDom();
const read = (name) => JSON.parse(readFileSync(new URL(`../app/i18n/${name}.json`, import.meta.url), 'utf8'));
const [en, no] = [read('en'), read('no')];
const locales = { en: { decimal: '.', group: ',', million: 'million' }, no: { decimal: ',', group: ' ', million: 'millioner' } };

/** One cell of each kind of number the app has. */
const KINDS = Object.entries(KIND).filter(([, kind], i, all) => all.findIndex(([, k]) => k === kind) === i).map(([cell]) => cell);

describe('a signed change that the role’s digits would round to nothing', () => {
  // In the unit of the model: kroner, persons, a fraction. Each is below the last digit of Public.
  const tiny = { money: 4.3e8, baseMoney: 4.3e8, persons: 0.43, workYears: 0.43, baseNokPerWorkYear: 0.43, nokPerWorkYear: 0.43,
    nokPerResident: 0.43, baseNokPerResident: 0.43, fractionAsPercent: 4.3e-5, percent: 0.0043, ratio: 0.0043,
    perMillion: 0.0043 };

  for (const cell of KINDS.filter((c) => KIND[c] !== 'effect')) {
    for (const role of ROLES) {
      for (const [lang, locale] of Object.entries(locales)) {
        for (const sign of [1, -1]) {
          it(`${cell} (${KIND[cell]}) is not 0: ${role}, ${lang}, ${sign > 0 ? 'up' : 'down'}`, () => {
            const text = formatCell(cell, sign * tiny[KIND[cell]], role, locale, { signed: true });
            assert.notEqual(text, '0');
            assert.match(text, /[1-9]/);
            assert.equal(text[0], sign > 0 ? '+' : '−');
          });
        }
      }
    }
  }

  it('is written with two digits that count, and the decimal sign of the language', () => {
    assert.equal(formatCell('C50', 4.28571428e8, 'public', locales.en, { signed: true }), '+0.43');
    assert.equal(formatCell('C50', 4.28571428e8, 'public', locales.no, { signed: true }), '+0,43');
    assert.equal(formatCell('C50', -4.28571428e8, 'public', locales.en, { signed: true }), '−0.43');
    assert.equal(formatCell('C44', 0.43, 'academic', locales.en, { signed: true }), '+0.43');
    assert.equal(formatCell('C46', -0.00043, 'academic', locales.en, { signed: true }), '−0.00043');
  });

  it('is written in digits, also where the number is so small that JavaScript writes an exponent', () => {
    assert.equal(formatCell('C44', 4.3e-7, 'academic', locales.en, { signed: true }), '+0.00000043');
  });

  it('is not written with more digits than the role has, where the role shows it', () => {
    assert.equal(formatCell('C50', 1.428571428e9, 'public', locales.en, { signed: true }), '+1');
    assert.equal(formatCell('C50', 4.28571428e8, 'academic', locales.en, { signed: true }), '+0.429');
    assert.equal(formatCell('C50', 4.28571428e8, 'student', locales.en, { signed: true }), '+0.4');
  });

  it('is 0 only for a change that is nothing', () => {
    for (const role of ROLES) assert.equal(formatCell('C50', 0, role, locales.en, { signed: true }), '0');
    assert.equal(formatCell('C50', -0, 'public', locales.en, { signed: true }), '0');
  });

  it('does not change what a value that is not a change looks like', () => {
    assert.equal(formatCell('C50', 4.28571428e8, 'public', locales.en), '0');
    assert.equal(formatCell('C46', -0.0001, 'academic', locales.en), '0.00');
  });
});

describe('the screens, for one billion more in public consumption with the same in tax', () => {
  const changes = { A12: 140.291e9, A11: 169.272e9 }; // Norway 1990: 139.291 and 168.272
  const cells = (root, cell, name = en[`field.${cell}`]) => {
    const row = elements(root).find((e) => e.tag === 'tr' && e.children.some((child) => child.tag === 'th'
      && textNodes(child)[0]?.text === name));
    return row.children.filter((child) => child.tag === 'td').map((td) => textOf(td).replace(/\s+/g, ' ').trim());
  };
  const app = (ui, i18n, locale) => render(makeApp({
    study: (study) => {
      study.scenarios.push({ id: 's9', paradigmId: 'NBM1', name: 'S9', changes });
      study.comparison.columns = ['NBM1', 's9'];
    },
    ui: { scenarioId: 's9', ...ui },
  }, locale), i18n);

  for (const role of ROLES) {
    it(`Scenario: the change in nominal net product is not 0 in ${role}`, () => {
      const [before, after, change] = cells(app({ role, screen: 'scenario' }, createTranslator(en, en), locales.en), 'C50');
      assert.notEqual(change, '0');
      assert.match(change, /^\+0?\.?\d/);
      if (role === 'public') assert.deepEqual([before, after, change], ['568', '568', '+0.43']);
    });
    it(`Comparison: the difference is not 0 in ${role}`, () => {
      const [, difference] = cells(app({ role, screen: 'compare', mode: 'difference' }, createTranslator(en, en), locales.en), 'C50');
      assert.notEqual(difference, '0');
      if (role === 'public') assert.equal(difference, '+0.43');
    });
  }

  it('Scenario, in Norwegian, with a decimal comma', () => {
    const [, , change] = cells(app({ role: 'public', screen: 'scenario' }, createTranslator(en, no), locales.no), 'C50',
      no['field.C50'].text);
    assert.equal(change, '+0,43');
  });
});
