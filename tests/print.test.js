// How the Comparison and the full sheets are printed: the parts of a wide
// Comparison, the pages that lie on their side, and "page N of M". Where a page
// ends cannot be measured here; see "The printed report" in docs/software.md.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { createTranslator } from '../app/i18n/i18n.js';
import { COMPARISON_ROWS } from '../app/views/fields.js';
import { pageNumberWords } from '../app/views/print-words.js';
import { PRINT_COLUMNS, printParts } from '../app/views/screens/compare.js';
import { elements, hasClass, installDom, makeApp, render, textOf } from './helpers/page.js';

installDom();
const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const [en, no] = ['en', 'no'].map((name) => JSON.parse(read(`../app/i18n/${name}.json`)));
const languages = { en: createTranslator(en, en), no: createTranslator(en, no) };
const css = read('../app/views/style.css').replace(/\/\*[\s\S]*?\*\//g, '');
const print = css.match(/@media print \{\n([\s\S]*?)\n\}/)[1];

const columnsOf = (n) => (study) => {
  study.scenarios = Array.from({ length: n - 1 }, (_, i) => ({ id: `s${i + 1}`, paradigmId: 'NBM1', name: `S${i + 1}`, changes: { A28: 0.08 + i / 1000 } }));
  study.comparison.columns = ['NBM1', ...study.scenarios.map((s) => s.id)];
};
const names = (n) => [en['paradigm.NBM1'], ...Array.from({ length: n - 1 }, (_, i) => `S${i + 1}`)];
const compare = (n, { ui = {}, display, i18n = languages.en } = {}) => render(
  makeApp({ study: columnsOf(n), ui: { screen: 'compare', display, ...ui } }, i18n.locale), i18n);
const withClass = (root, name) => elements(root).filter((e) => hasClass(e, name));
const withTag = (root, tag) => elements(root).filter((e) => e.tag === tag);
const tablesOf = (root) => withClass(root, 'cmp-table');
/** The names of the columns of one printed part. */
const headsIn = (table) => withTag(withTag(table, 'thead')[0], 'tr')[1].children.filter((e) => e.tag === 'th')
  .map((th) => th.children.filter((child) => child.tag !== 'small').map(textOf).join(''));
const captionOf = (table) => textOf(withClass(table, 'cmp-name')[0]);
const rowsOf = (table) => withTag(withTag(table, 'tbody')[0], 'tr').filter((row) => !hasClass(row, 'info-row'));

describe('the parts of a printed Comparison', () => {
  const sizes = { 1: [1], 2: [2], 6: [6], 7: [6, 2], 11: [6, 6], 12: [6, 6, 2] };
  it('are the first column and up to five others', () => assert.equal(PRINT_COLUMNS, 5));

  for (const [n, expected] of Object.entries(sizes)) {
    it(`${n} columns make ${expected.join(' + ')}, each column once and the first in every part`, () => {
      const parts = printParts(names(Number(n)));
      assert.deepEqual(parts.map((part) => part.shown.length), expected);
      assert.ok(parts.every((part) => part.shown[0] === names(1)[0]));
      assert.deepEqual([parts[0].shown[0], ...parts.flatMap((part) => part.shown.slice(1))], names(Number(n)));
    });
  }

  it('count the columns of the whole Comparison', () => {
    assert.deepEqual(printParts(names(12)).map(({ from, to }) => [from, to]), [[1, 6], [7, 11], [12, 12]]);
    assert.deepEqual(printParts(names(2)).map(({ from, to }) => [from, to]), [[1, 2]]);
  });
});

describe('the Comparison as it is printed', () => {
  it('says “columns x–y of z” on each part of a wide one, and nothing when there is one part', () => {
    assert.deepEqual(tablesOf(compare(12)).map(captionOf),
      ['Values · columns 1–6 of 12', 'Values · columns 7–11 of 12', 'Values · column 12 of 12']);
    assert.deepEqual(tablesOf(compare(6)).map(captionOf), ['Values']);
    assert.equal(captionOf(tablesOf(compare(7, { i18n: languages.no }))[1]), 'Verdier · kolonne 7 av 7');
  });

  it('has the labels and the first column on every part', () => {
    const tables = tablesOf(compare(12));
    for (const table of tables) {
      assert.equal(headsIn(table)[0], en['paradigm.NBM1']);
      // The nine results, the line that names the inputs, and one input: every Scenario changes A28.
      assert.equal(rowsOf(table).length, COMPARISON_ROWS.length + 2);
      assert.ok(rowsOf(table).every((row) => row.children[0].tag === 'th'));
    }
    assert.deepEqual(tables.flatMap((table) => headsIn(table).slice(1)), names(12).slice(1));
  });

  it('has the numbers of the table on the screen, in every mode and with every setting', () => {
    const numbers = (tables) => COMPARISON_ROWS.map((cell, i) => tables.flatMap((table, part) => (
      withTag(rowsOf(table).filter((row) => !hasClass(row, 'eqn-row'))[i], 'td').slice(part === 0 ? 0 : 1)
        .map(textOf))));
    for (const display of [{}, { equations: true }, { digits: 'rounded', addresses: false }]) {
      for (const mode of ['values', 'difference']) {
        for (const base of [null, 's8']) {
          const root = compare(12, { display, ui: { mode, base } });
          assert.deepEqual(numbers(tablesOf(root)), numbers(withClass(root, 'pivot')), `${mode} ${base}`);
        }
      }
    }
  });

  it('has a row for each input that differs, so that no row is taller than a page', () => {
    const root = render(makeApp({ study: (s) => { s.comparison.columns = ['NBM1', 'NBM2025', 's2']; }, ui: { screen: 'compare' } }), languages.en);
    const rows = rowsOf(tablesOf(root)[0]).slice(COMPARISON_ROWS.length);
    assert.equal(textOf(rows[0]), `Inputs that differ from ${en['paradigm.NBM1']}`);
    assert.ok(rows.length > 10);
    for (const row of rows.slice(1)) assert.equal(row.children.filter((e) => e.tag === 'td').length, 3);
    assert.equal(withClass(tablesOf(root)[0], 'chg').length, 0);
    const rate = rows.find((row) => textOf(row.children[0]).includes(en['field.A27']));
    assert.deepEqual(rate.children.slice(1).map(textOf), ['—', '4.2900 %', '6.8800 %']);
  });

  it('has no equations to open, and no boxes to tick', () => {
    const [sheet] = withClass(compare(7, { display: { equations: true } }), 'cmp-sheet');
    assert.deepEqual(elements(sheet).filter((e) => ['details', 'input', 'select', 'button'].includes(e.tag)), []);
  });

  it('prints the warnings, the review note and the chart', () => {
    const root = render(makeApp({ ui: { screen: 'compare' } }), languages.no);
    const [sheet] = withClass(root, 'cmp-sheet');
    assert.match(textOf(sheet), /Norwegian awaiting review/);
    assert.ok(textOf(sheet).includes(no['warning.unemployment-below-zero.title'].text));
    assert.equal(withClass(sheet, 'bar-row').length, 4);
  });

  it('is not there when nothing is ticked', () => {
    const root = render(makeApp({ study: (s) => { s.comparison.columns = []; }, ui: { screen: 'compare' } }), languages.en);
    assert.equal(withClass(root, 'cmp-sheet').length, 0);
  });
});

describe('the screen and the paper share no element', () => {
  // An element that is put in two places moves to the second. Draft Norwegian is an element.
  const many = (study) => {
    columnsOf(8)(study);
    study.paradigms.push({ id: 'P1', name: 'P1', baseYear: 2020, currency: 'SEK', inputs: { ...study.paradigms[1].inputs } });
  };
  for (const [what, study] of Object.entries({
    'one currency': columnsOf(8),
    'two currencies': (s) => { many(s); s.comparison.columns.push('P1'); },
  })) {
    for (const mode of ['values', 'difference']) {
      it(`${what}, ${mode}, in Norwegian`, () => {
        const root = render(makeApp({ study, ui: { screen: 'compare', mode } }, languages.no.locale), languages.no);
        const all = elements(root);
        assert.equal(all.length, new Set(all).size);
      });
    }
  }
});

describe('the pages', () => {
  it('are upright, but for the Comparison and the full sheets, which have a named page', () => {
    assert.match(print, /@page \{ size: A4 portrait;/);
    assert.match(print, /@page landscape \{ size: A4 landscape; \}/);
    assert.match(print, /\.sheet\.cmp-sheet, \.sheet \.full, \.sheet \.full ~ \.src \{ page: landscape; \}/);
  });
  it('show the printed Comparison only on paper', () => {
    assert.match(css.slice(0, css.indexOf('@media print')), /\.cmp-sheet \{ display: none; \}/);
    assert.match(print, /\.sheet\.cmp-sheet \{ display: block; \}/);
  });
  it('start each part after the first on a new page, with the head again on every page', () => {
    assert.match(print, /\.sheet \.cmp-table ~ \.cmp-table \{ break-before: page; \}/);
    assert.match(print, /\.sheet \.cmp-table thead \{ display: table-header-group; break-inside: avoid; \}/);
  });
  it('say “page N of M” in the margin, with words from the language files', () => {
    assert.match(print, /@bottom-right \{ content: var\(--page-before\) counter\(page\) var\(--page-between\) counter\(pages\) var\(--page-after\);/);
    assert.deepEqual(pageNumberWords(languages.en), { '--page-before': '"page "', '--page-between': '" of "', '--page-after': '""' });
    assert.deepEqual(pageNumberWords(languages.no), { '--page-before': '"side "', '--page-between': '" av "', '--page-after': '""' });
  });
  it('keep a quotation mark or backslash in a language file inside its CSS string', () => {
    const words = pageNumberWords({ t: (key, { n, total }) => `a"b\\ ${n} of ${total}` });
    assert.equal(words['--page-before'], '"a\\"b\\\\ "');
  });
  it('set those words as properties, not as a style attribute or a style element', () => {
    assert.match(read('../app/views/main.js'), /document\.documentElement\.style\.setProperty\(name, value\);/);
  });
});
