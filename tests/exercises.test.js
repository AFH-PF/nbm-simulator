// The Exercises in docs/user-guide.md, in both languages, and the sheets in
// docs/tester-guide.md: their texts against the language files, and their
// numbers against what the app shows when the exercise is done as written.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { createTranslator } from '../app/i18n/i18n.js';
import { BUILTIN_PARADIGMS } from '../app/study/builtin.js';
import { evaluate } from '../app/study/evaluate.js';
import { readParadigmSpreadsheet } from '../app/study/spreadsheet.js';
import { createStore, defaultStudy } from '../app/study/store.js';
import { KIND } from '../app/views/fields.js';
import { formatCell, formatStored, parseTyped } from '../app/views/format.js';
import { loweredText } from '../app/views/walkthrough.js';
import { elements, hasClass, installDom, makeApp, render, textNodes, textOf } from './helpers/page.js';

installDom();

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const guide = read('../docs/user-guide.md');
const sheets = read('../docs/tester-guide.md');
const files = { en: JSON.parse(read('../app/i18n/en.json')), no: JSON.parse(read('../app/i18n/no.json')) };
const text = (lang, key) => (lang === 'en' ? files.en[key] : files.no[key].text);
const spaces = (s) => s.replace(/\s+/g, ' ').trim();

/** What is under a heading, down to the next heading of the same or a higher level. */
function under(document, level, title) {
  const lines = document.split('\n');
  const start = lines.indexOf(`${'#'.repeat(level)} ${title}`);
  assert.notEqual(start, -1, `there is a section "${title}"`);
  let fenced = false;
  const end = lines.slice(start + 1).findIndex((line) => {
    if (line.startsWith('```')) fenced = !fenced;
    return !fenced && (line.match(/^(#+) /)?.[1].length ?? Infinity) <= level;
  });
  return lines.slice(start + 1, end === -1 ? undefined : start + 1 + end).join('\n');
}

/** The rows of the table in `markdown` that start with the name of a field, each as its cells. */
function rows(markdown) {
  return markdown.split('\n').filter((line) => line.startsWith('| **'))
    .map((line) => line.split('|').slice(1, -1).map(spaces));
}

for (const lang of ['en', 'no']) {
  const i18n = createTranslator(files.en, files[lang]);
  const exercises = under(guide, 2, text(lang, 'guide.ex.title'));
  const exercise = (id) => rows(under(exercises, 3, text(lang, `guide.ex.${id}.title`)));
  const typed = (english) => (lang === 'en' ? english : english.replace('.', ','));
  /** The number that typing `english`, in this language, puts into `cell`. */
  const value = (cell, english) => {
    assert.ok(exercises.includes(`\`${typed(english)}\``), `an exercise says to type ${typed(english)}`);
    return parseTyped(typed(english), KIND[cell], i18n.locale);
  };

  /** A page of the app, with a Scenario `s9` on Norway 1990 that has `changes`. */
  const page = ({ changes = {}, columns, ...ui }) => render(makeApp({
    study: (study) => {
      study.scenarios.push({ id: 's9', paradigmId: 'NBM1', name: 'S9', changes });
      if (columns) study.comparison.columns = columns;
    },
    ui: { scenarioId: 's9', ...ui },
  }, i18n.locale), i18n);

  /** The values beside a field in the tables on a page. */
  function shown(root, cell) {
    const row = elements(root).find((e) => e.tag === 'tr' && e.children.some((child) => child.tag === 'th'
      && textNodes(child)[0]?.text === text(lang, `field.${cell}`)));
    assert.ok(row, `a row for ${cell}`);
    return row.children.filter((child) => child.tag === 'td').map((td) => spaces(textOf(td)));
  }

  const rate = value('A27', '6.88');
  const investment = value('A18', '155.300892');

  describe(`exercises (${lang}): the text`, () => {
    for (const key of Object.keys(files.en).filter((k) => k.startsWith('guide.ex.') && k !== 'guide.ex.title')) {
      it(`has ${key} as the language file has it`, () => {
        assert.ok(exercises.includes(text(lang, key)), text(lang, key));
      });
    }

    it('quotes INDECO’s three steps, with the link', () => {
      const quote = exercises.split('\n').filter((line) => line.startsWith('> ')).join('\n');
      const [first, last] = lang === 'en'
        ? ['First, print out the spreadsheet as it is.', 'this will reveal the consequences of the measure.']
        : ['Først print ut regnearket som det er.', 'så ser du konsekvensene av tiltaket.'];
      assert.ok(quote.includes(first) && quote.includes(last));
      assert.match(exercises, /\(https:\/\/indeco\.no\/archive\/samgrep3\.htm\)/);
    });
  });

  describe(`exercises (${lang}): the numbers are the ones the app shows`, () => {
    ['exact', 'rounded'].forEach((digits, i) => {
      it(`for everybody: both printouts, with ${digits} digits`, () => {
        const table = exercise('common');
        assert.equal(table.length, 6);
        ['NBM1', 's9'].forEach((column, printout) => {
          const root = page({ display: { digits }, screen: 'study', columns: [column], changes: { A27: rate, A18: investment } });
          const report = elements(root).find((e) => hasClass(e, 'sheet'));
          ['C46', 'C44', 'C53'].forEach((cell, n) => {
            assert.deepEqual(shown(report, cell), [table[printout * 3 + n][2 + i]], `${cell} of ${column}`);
          });
        });
      });
    });

    describe('for everybody: what the full sheet says', () => {
      const sheetOfScenario = (columns) => {
        const root = render(makeApp({
          study: (study) => {
            study.scenarios.push({ id: 's9', paradigmId: 'NBM1', name: 'S9', changes: { A27: rate, A18: investment } });
            study.comparison.columns = columns;
            study.study.fullSheet = true;
          },
          ui: { screen: 'study' },
        }, i18n.locale), i18n);
        return elements(root).find((e) => hasClass(e, 'full')
          && textOf(e).startsWith(text(lang, 'sheet.of').replace('{name}', 'S9')));
      };
      const inRow = (sheet, cell, name) => {
        const row = elements(sheet).find((e) => e.attrs['data-cell'] === cell);
        const found = elements(row).find((e) => hasClass(e, name));
        return found && spaces(textOf(found));
      };
      const step = (n) => text(lang, `guide.ex.common.step${n}`);

      it('A27 with its arrow, as step 3 has it', () => {
        const said = step(3).match(/`([^`]+→[^`]+)`/)[1];
        const [before, after] = said.split(' → ');
        const shownThere = inRow(sheetOfScenario(['s9']), 'A27', 'full-value');
        assert.equal(shownThere, spaces(`${before} →${text(lang, 'sheet.changedTo')} ${after}`));
      });

      it('no difference column with the Scenario alone, and at C44 the one of step 5 with both', () => {
        assert.equal(inRow(sheetOfScenario(['s9']), 'C44', 'full-diff'), undefined);
        const said = step(5).match(/`(\+[^`]+)`/)[1];
        assert.equal(inRow(sheetOfScenario(['s9', 'NBM1']), 'C44', 'full-diff'), spaces(said));
      });
    });

    it('for everybody: 48.23 billion gives the 1.4882 % of the note', () => {
      const root = page({ screen: 'scenario', changes: { A27: rate, A18: value('A18', '155.338') } });
      assert.equal(shown(root, 'C46')[1], typed('1.4882'));
    });

    it('goal seek: before it', () => {
      const root = page({ screen: 'scenario', scenarioId: 's1' });
      const table = exercise('goal');
      assert.deepEqual([shown(root, 'C46')[1], shown(root, 'C44')[1]], [table[0][3], table[1][3]]);
    });

    it('goal seek: what it finds', () => {
      const root = page({ screen: 'goal', scenarioId: 's1' });
      const table = exercise('goal');
      const change = spaces(textOf(elements(root).find((e) => hasClass(e, 'd'))));
      assert.ok(change.startsWith(table[2][3]), change);
      ['C46', 'C44', 'C53', 'C56'].forEach((cell, n) => assert.equal(shown(root, cell)[1], table[3 + n][3], cell));
    });

    it('the margin', () => {
      const root = page({ display: { equations: true }, screen: 'scenario', changes: { A28: value('A28', '7.74576') } });
      const table = exercise('margin');
      assert.equal(table.length, 6);
      for (const [, cell, , inApp] of table) assert.equal(shown(root, cell)[1], inApp, cell);
    });

    it('the walkthrough', () => {
      const root = page({ screen: 'learn', walk: { step: 2, text: loweredText(i18n.locale) } });
      const table = exercise('walk');
      ['C46', 'C44', 'C53', 'C63', 'C50'].forEach((cell, n) => {
        assert.deepEqual(shown(root, cell).slice(0, 2), table[n].slice(3), cell);
      });
    });

    const spending = value('A12', '140.291');
    const variants = [
      ['one billion more', { A12: spending }, 3],
      ['one billion more, with the tax', { A12: spending, A11: value('A11', '169.272') }, 5],
    ];
    for (const [name, changes, column] of variants) {
      it(`${name}`, () => {
        const root = page({ display: { digits: 'rounded' }, screen: 'scenario', changes });
        const table = exercise('billion');
        ['C46', 'C44', 'C50', 'C54'].forEach((cell, n) => {
          assert.deepEqual(shown(root, cell).slice(0, 2), [table[n][1], table[n][column]], cell);
        });
        const change = under(exercises, 3, text(lang, 'guide.ex.billion.title')).split('\n')
          .find((line) => line.startsWith(`| ${text(lang, 'guide.ex.table.change')} |`));
        assert.equal(spaces(change.split('|')[column + 1]), shown(root, 'C44')[2]);
        // The change that rounds to nothing is not written as 0.
        const product = under(exercises, 3, text(lang, 'guide.ex.billion.title')).split('\n')
          .find((line) => line.startsWith(`| ${text(lang, 'guide.ex.table.changeProduct')} |`));
        assert.equal(spaces(product.split('|')[column + 1]), shown(root, 'C50')[2]);
      });
    }
  });
}

describe('tester guide', () => {
  const english = under(guide, 2, 'Exercises');
  const blocks = english.split(/\n\n+/).filter((block) => !block.startsWith('### ')
    && ![files.en['guide.ex.intro'], files.en['guide.ex.pages']].includes(block.trim()));

  it('has every step, table, equation and quotation of the Exercises in the user guide', () => {
    assert.ok(blocks.length > 25);
    assert.deepEqual(blocks.filter((block) => !sheets.includes(block.trim())), []);
  });

  it('has eight sheets, each with somewhere to write down how it went', () => {
    assert.equal(sheets.match(/^## Sheet \d\. /gm).length, 8);
    assert.equal(sheets.match(/^Browser and date: /gm).length, 8);
    assert.equal(sheets.match(/^- \[ \] Every number was as in the table$/gm).length, 7);
  });

  it('sheet 8 has the numbers that the app shows', async () => {
    const table = rows(under(sheets, 2, 'Sheet 8. Import a spreadsheet')).map((row) => row.at(-1));
    const { locale } = createTranslator(files.en, files.en);
    const rates = BUILTIN_PARADIGMS.map((p) => [p.id, formatCell('C46', evaluate(p.inputs).results.C46, 'exact', locale)]);
    const changed = new URL('./fixtures/spreadsheets/NBM1-changed-C44.xls', import.meta.url);
    const { check } = await readParadigmSpreadsheet(new Uint8Array(readFileSync(changed)));
    const c44 = check.differences.find((d) => d.cell === 'C44');
    const rate = Object.fromEntries(rates);
    assert.deepEqual(table, [rate.NBM1, rate.NBM2, rate.NBM2025,
      formatStored(c44.file, locale), formatStored(c44.computed, locale), String(check.differences.length)]);
  });

  it('sheet 7 has the numbers that the app shows', () => {
    const table = rows(under(sheets, 2, 'Sheet 7. Choose, make and export a Paradigm'));
    const at = (row) => row.at(-1).replace('−', '-');
    const i18n = createTranslator(files.en, files.en);
    const made = (inputs) => render(makeApp({
      study: (study) => { study.paradigms.push({ id: 'P1', name: 'P1', inputs, draft: true }); },
      ui: { paradigmId: 'P1', scenarioId: null },
    }), i18n);
    const result = (inputs, cell) => {
      const row = elements(made(inputs)).find((e) => e.tag === 'tr'
        && textNodes(e)[0]?.text === cell);
      return spaces(textOf(row.children.at(-2))).replace('−', '-');
    };
    const [NBM1] = BUILTIN_PARADIGMS;
    const higher = { ...NBM1.inputs, A27: 0.0688 };
    assert.equal(table.length, 9);
    assert.equal(result({ A28: 0.2 }, 'C38'), at(table[0]));
    assert.deepEqual([result(NBM1.inputs, 'C46'), result(NBM1.inputs, 'C44')], [at(table[1]), at(table[2])]);
    assert.deepEqual([result(higher, 'C46'), result(higher, 'C44')], [at(table[3]), at(table[4])]);
    const store = createStore(defaultStudy());
    ['NBM1', 's1', 's2', 's3'].forEach((id, n) => {
      assert.equal(evaluate(store.inputsOf(id)).results.C46.toFixed(4), at(table[5 + n]), id);
    });
  });
});
