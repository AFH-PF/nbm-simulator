// The full sheet of the printed report: that it has every input and every
// result, that they are the model's numbers, and that a change and a
// difference say what they should.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { INPUT_CELLS, RESULT_CELLS } from '../app/engine/nbm.js';
import { createTranslator } from '../app/i18n/i18n.js';
import { evaluate } from '../app/study/evaluate.js';
import { createStore, defaultStudy } from '../app/study/store.js';
import { parseStudy, validateStudy } from '../app/study/study-file.js';
import { LABELS } from '../app/views/equations-data.js';
import { formatCell, parseTyped } from '../app/views/format.js';
import { sameUnit } from '../app/views/screens/compare.js';
import { elements, hasClass, VIEWS, installDom, makeApp, render, textOf } from './helpers/page.js';

installDom();

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const [en, no] = ['en', 'no'].map((name) => JSON.parse(read(`../app/i18n/${name}.json`)));
const languages = { en: createTranslator(en, en), no: createTranslator(en, no) };
const combinations = Object.entries(VIEWS)
  .flatMap(([view, display]) => Object.entries(languages).map(([lang, i18n]) => ({ view, display, lang, i18n })));

// Written out, and not taken from the code under test: the order is the point.
const WORKBOOK_ORDER = [
  'A6', 'A7', 'A8', 'A9', 'A10', 'A11', 'A12', 'A13', 'A14', 'A15', 'A16', 'A17', 'A18', 'A19', 'A20', 'A21',
  'A22', 'A23', 'A24', 'A25', 'A26', 'A27', 'A28', 'A29', 'A30', 'A31',
  'C35', 'C36', 'C37', 'C38', 'C39', 'C40',
  'C42', 'C43', 'C44', 'C45', 'C46', 'C47', 'C48', 'C49',
  'C50', 'C51', 'C52', 'C53', 'C54', 'C55', 'C56', 'C57', 'C58',
  'C60', 'C61', 'C62', 'C63', 'C64', 'C65', 'C66', 'C67',
  'A71', 'C71', 'D71', 'E71',
  'A75', 'C75', 'E75',
];
/** The cells of the two identity rows, and the cell each one shows again. */
const REPEATS = { A71: 'C44', C71: 'C50', D71: 'C53', E71: 'A8', A75: 'C45', C75: 'A7', E75: 'C44' };
const as = (cell) => REPEATS[cell] ?? cell;

/**
 * The default Study with these Scenarios of NBM1, `s1` and up, and the full
 * sheet ticked. All of them are in the report unless `columns` says otherwise.
 */
const withScenarios = (list, { excluded = [], columns } = {}) => (study) => {
  study.scenarios = list.map(([name, changes], i) => ({ id: `s${i + 1}`, paradigmId: 'NBM1', name, changes }));
  // What is in the report is what is in the Comparison, so a Paradigm or Scenario that is left out is not a column.
  study.comparison.columns = (columns ?? ['NBM1', ...study.scenarios.map((s) => s.id)]).filter((id) => !excluded.includes(id));
  study.study = { nameKey: 'study.default', excluded: excluded.filter((id) => id === 'comparison'), fullSheet: true };
};
const measure = [['Measure', { A27: 0.0688, A18: 155338000000 }]];

function studyScreen({ study, display, i18n = languages.en }) {
  return render(makeApp({ study, ui: { screen: 'study', display } }, i18n.locale), i18n);
}
const withClass = (root, name) => elements(root).filter((e) => hasClass(e, name));
const withTag = (root, tag) => elements(root).filter((e) => e.tag === tag);
const sheets = (options) => withClass(studyScreen(options), 'full');
const rowsOf = (sheet) => withTag(withTag(sheet, 'tbody')[0], 'tr');
const rowOf = (sheet, cell) => rowsOf(sheet).find((row) => row.attrs['data-cell'] === cell);
const valueIn = (sheet, cell) => textOf(withClass(rowOf(sheet, cell), 'full-value')[0]);
const differenceIn = (sheet, cell) => textOf(withClass(rowOf(sheet, cell), 'full-diff')[0]);

const store = createStore(defaultStudy());
const paradigmInputs = store.inputsOf('NBM1');
const valuesFor = (changes) => {
  const run = evaluate({ ...paradigmInputs, ...changes });
  return { ...run.inputs, ...run.results };
};
const shown = (cell, value, display, i18n, options) => formatCell(as(cell), value, display?.digits ?? 'exact', i18n.locale, options);

describe('full sheet: whether it is printed', () => {
  it('not until it is ticked', () => {
    const root = render(makeApp({ ui: { screen: 'study' } }), languages.en);
    assert.equal(withClass(root, 'full').length, 0);
    const box = elements(root).find((e) => e.attrs.id === 'study-full-sheet');
    assert.equal(box.attrs['data-action'], 'full-sheet');
    assert.ok(!('checked' in box.attrs));
  });

  it('the list to tick in has it, by name, and shows that it is ticked', () => {
    for (const [i18n, name] of [[languages.en, 'Full sheet'], [languages.no, 'Hele arket']]) {
      const list = withClass(studyScreen({ study: withScenarios(measure), i18n }), 'items').at(-1);
      const item = withTag(list, 'li').at(-1);
      assert.equal(textOf(item), name);
      assert.ok('checked' in withTag(item, 'input')[0].attrs);
    }
  });

  it('one for each Paradigm and Scenario in the report, in their order', () => {
    const study = withScenarios([['Alpha', {}], ['Bravo', {}], ['Charlie', {}]], { excluded: ['s2'] });
    assert.deepEqual(sheets({ study }).map((sheet) => textOf(withTag(sheet, 'h4')[0])),
      [`Full sheet: ${en['paradigm.NBM1']}`, 'Full sheet: Alpha', 'Full sheet: Charlie']);
  });

  it('none when no Paradigm or Scenario is ticked', () => {
    assert.equal(sheets({ study: withScenarios([], { excluded: ['NBM1'] }) }).length, 0);
  });

  it('also when the Comparison is unticked', () => {
    assert.equal(sheets({ study: withScenarios(measure, { excluded: ['comparison'] }) }).length, 2);
  });

  for (const { view, display, lang, i18n } of combinations) {
    it(`and the summary before it is exactly what it is without it: ${view}, ${lang}`, () => {
      const report = (on) => withClass(studyScreen({ display, i18n, study: (s) => {
        if (on) s.study.fullSheet = true;
      } }), 'sheet')[0];
      const [without, ticked] = [report(false), report(true)];
      const summary = ticked.children.filter((child) => !(child.tag === 'section' && hasClass(child, 'full')));
      assert.equal(ticked.children.length, summary.length + 4);
      assert.deepEqual(summary, without.children);
    });
  }
});

describe('full sheet: every input and every result', () => {
  const columns = ['NBM1', 'NBM2', 'NBM2025', 's1'];
  const study = withScenarios(measure, { columns });

  it('which is 19 and 45', () => {
    assert.equal(INPUT_CELLS.length, 19);
    assert.equal(RESULT_CELLS.length, 45);
    assert.deepEqual([...WORKBOOK_ORDER].sort(), [...INPUT_CELLS, ...RESULT_CELLS].sort());
  });

  for (const { view, display, lang, i18n } of combinations) {
    describe(`${view}, ${lang}`, () => {
      const printed = sheets({ study, display, i18n });
      const state = defaultStudy();
      withScenarios(measure, { columns })(state);
      const own = createStore(state);

      columns.forEach((id, n) => {
        const run = evaluate(own.inputsOf(id));
        const values = { ...run.inputs, ...run.results };

        it(`${id}: all 64 cells, in the order of the workbook, with their addresses`, () => {
          const rows = rowsOf(printed[n]);
          assert.deepEqual(rows.map((row) => row.attrs['data-cell']), WORKBOOK_ORDER);
          assert.deepEqual(rows.map((row) => textOf(withTag(row, 'code')[0])), WORKBOOK_ORDER);
        });

        it(`${id}: each under the workbook’s own label`, () => {
          for (const cell of WORKBOOK_ORDER) {
            const quotes = elements(rowOf(printed[n], cell)).filter((e) => e.attrs['data-quote'] === 'workbook');
            assert.deepEqual(quotes.map(textOf), [LABELS[cell].label, LABELS[cell].unit].filter(Boolean), cell);
            assert.ok(quotes.every((e) => e.attrs.lang === 'nb'), cell);
          }
        });

        it(`${id}: each with its value, in the chosen number format`, () => {
          for (const cell of WORKBOOK_ORDER) {
            if (id === 's1' && ['A18', 'A27'].includes(cell)) continue; // changed: see below
            assert.equal(valueIn(printed[n], cell), shown(cell, values[cell], display, i18n), cell);
          }
        });
      });
    });
  }
});

describe('full sheet: the numbers INDECO’s measure gives', () => {
  // 6.88 % and 155.338 bn, read as a person types them.
  const changes = { A27: parseTyped('6.88', 'fractionAsPercent', languages.en.locale), A18: parseTyped('155.338', 'money', languages.en.locale) };
  const [, scenario] = sheets({ study: withScenarios([['Measure', changes]]) });

  for (const [what, cell, printed] of [
    ['employment', 'C44', '2,110,122.587'], ['unemployment rate', 'C46', '1.4882'], ['price level', 'C53', '1.281372'],
  ]) {
    it(`${what} (${cell}) is printed as ${printed} with exact digits`, () => {
      assert.equal(valueIn(scenario, cell), printed);
    });
  }
});

describe('full sheet: an input that has been changed', () => {
  const second = (options) => sheets({ study: withScenarios(measure), ...options })[1];
  const cases = [
    ['exact', 'en', '6.0000 →changed to 6.8800'],
    ['rounded', 'en', '6.0 →changed to 6.9'],
    ['exact', 'no', '6,0000 →endret til 6,8800'],
  ];
  for (const [digits, lang, text] of cases) {
    it(`says what it was and what it is: ${digits}, ${lang}`, () => {
      assert.equal(valueIn(second({ display: { digits }, i18n: languages[lang] }), 'A27'), text);
    });
  }

  it('with the arrow for the eye and the words for a screen reader', () => {
    const value = withClass(rowOf(second({}), 'A27'), 'full-value')[0];
    const arrow = elements(value).find((e) => textOf(e) === '→');
    assert.equal(arrow.attrs['aria-hidden'], 'true');
    assert.equal(textOf(withClass(value, 'vh')[0]), 'changed to');
  });

  for (const { view, display, lang, i18n } of combinations) {
    it(`only the two that were changed have the arrow: ${view}, ${lang}`, () => {
      const marked = rowsOf(second({ display, i18n })).filter((row) => textOf(row).includes('→'));
      assert.deepEqual(marked.map((row) => row.attrs['data-cell']), ['A18', 'A27']);
      assert.deepEqual(marked, rowsOf(second({ display, i18n })).filter((row) => hasClass(row, 'changed')));
    });
  }

  it('a Paradigm has no arrows', () => {
    assert.doesNotMatch(textOf(sheets({ study: withScenarios(measure) })[0]), /→/);
  });

  it('nor has an input that a file lists as changed to the value it already had', () => {
    const [, sheet] = sheets({ study: withScenarios([['Same', { A27: paradigmInputs.A27 }]]) });
    assert.doesNotMatch(textOf(sheet), /→/);
  });

  it('it is marked without the Paradigm being in the report', () => {
    const [sheet] = sheets({ study: withScenarios(measure, { columns: ['s1'] }) });
    assert.equal(valueIn(sheet, 'A27'), '6.0000 →changed to 6.8800');
  });

  describe('by less than the chosen digits show', () => {
    const small = (digits, cell, value) => valueIn(sheets({ display: { digits }, study: withScenarios([['Small', { [cell]: value }]]) })[1], cell);
    it('is printed with more digits, not as the same number twice', () => {
      assert.equal(formatCell('A12', 139291000000, 'rounded', languages.en.locale), formatCell('A12', 139391000000, 'rounded', languages.en.locale));
      assert.equal(small('rounded', 'A12', 139391000000), '139.291000 →changed to 139.391000');
    });
    it('and with all of them, if the exact digits do not show it either', () => {
      assert.equal(small('exact', 'A29', 0.7000000123), '0.7 →changed to 0.7000000123');
    });
  });
});

describe('full sheet: the difference column', () => {
  const changes = measure[0][1];
  const [before, after] = [valuesFor({}), valuesFor(changes)];

  for (const { view, display, lang, i18n } of combinations) {
    it(`is after − before in every row: ${view}, ${lang}`, () => {
      const [, scenario] = sheets({ study: withScenarios(measure), display, i18n });
      for (const cell of WORKBOOK_ORDER) {
        assert.equal(differenceIn(scenario, cell), shown(cell, after[cell] - before[cell], display, i18n, { signed: true }), cell);
      }
    });
  }

  it('the rule for when two values can be subtracted is the Comparison’s, and holds for a Scenario and its Paradigm', () => {
    const paradigm = defaultStudy().paradigms.find((p) => p.id === 'NBM1');
    for (const cell of WORKBOOK_ORDER) assert.ok(sameUnit(as(cell), { paradigm }, { paradigm }), cell);
  });

  const columnsOf = (sheet) => withTag(withTag(sheet, 'thead')[0], 'tr')[1].children.map(textOf);
  const plain = ['Cell', 'Label in the workbook', 'Unit', 'Value'];

  it('has the Paradigm’s name over it', () => {
    assert.deepEqual(columnsOf(sheets({ study: withScenarios(measure) })[1]), [...plain, `Difference from ${en['paradigm.NBM1']}`]);
  });

  it('is there whichever of the two is ticked first', () => {
    // The Paradigm is shown first, whichever way round they were ticked.
    for (const columns of [['s1', 'NBM1'], ['NBM1', 's1']]) {
      const [paradigm, scenario] = sheets({ study: withScenarios(measure, { columns }) });
      assert.equal(withClass(scenario, 'full-diff').length, 64, columns.join());
      assert.equal(withClass(paradigm, 'full-diff').length, 0, columns.join());
    }
  });

  const without = {
    'on a Paradigm': [withScenarios(measure), 0],
    'when the Paradigm is unticked': [withScenarios(measure, { excluded: ['NBM1'] }), 0],
    'when the Paradigm is not in the Comparison': [withScenarios(measure, { columns: ['s1'] }), 0],
    'when the only Paradigm in the report is another one': [withScenarios(measure, { columns: ['NBM2', 's1'] }), 1],
    'between two Scenarios': [withScenarios([...measure, ['Other', { A28: 0.08 }]], { columns: ['s1', 's2'] }), 1],
  };
  for (const [when, [study, n]] of Object.entries(without)) {
    it(`is not there ${when}`, () => {
      const sheet = sheets({ study })[n];
      assert.equal(withClass(sheet, 'full-diff').length, 0);
      assert.deepEqual(columnsOf(sheet), plain);
    });
  }
});

describe('full sheet: a Scenario without a result', () => {
  const [, sheet] = sheets({ study: withScenarios([['No result', { A29: 1.4 }]]) });

  it('says why, above the sheet', () => {
    assert.equal(textOf(withClass(sheet, 'print-warn')[0]), `⚠ No result: ${en['error.near-zero-multiplier-divisor']}`);
  });
  it('has its inputs', () => {
    assert.equal(valueIn(sheet, 'A6'), shown('A6', paradigmInputs.A6, undefined, languages.en));
  });
  it('and its results and their differences as not defined', () => {
    for (const cell of RESULT_CELLS) {
      assert.equal(valueIn(sheet, cell), en['value.undefined'], cell);
      assert.equal(differenceIn(sheet, cell), en['value.undefined'], cell);
    }
  });
});

describe('full sheet: warnings and names', () => {
  const name = '<img src=x onerror=alert(1)>';
  const [paradigm, scenario] = sheets({ study: withScenarios([[name, { A18: 157108000000 }]]) });

  it('a warning is printed with the sheet it belongs to', () => {
    assert.equal(withClass(paradigm, 'print-warn').length, 0);
    assert.ok(textOf(withClass(scenario, 'print-warn')[0]).startsWith(`⚠ ${name}: ${en['warning.unemployment-below-zero.title']}`));
  });
  it('and the head of the table, which is on every page of it, says so in words', () => {
    assert.match(textOf(withTag(scenario, 'thead')[0]), /⚠ Implausible/);
    assert.doesNotMatch(textOf(withTag(paradigm, 'thead')[0]), /Implausible/);
  });
  it('the head of the table says whose sheet it is', () => {
    assert.match(textOf(withClass(scenario, 'full-name')[0]), /^Full sheet: <img src=x onerror=alert\(1\)>Scenario on NBM1/);
  });
  it('a name is text, whatever is in it', () => {
    assert.deepEqual(elements(scenario).filter((e) => e.tag === 'img'
      || Object.keys(e.attrs).some((attribute) => attribute.startsWith('on'))), []);
  });
});

describe('full sheet: the choice is part of the Study', () => {
  it('can be turned on, and off again without leaving anything behind', () => {
    const own = createStore(defaultStudy());
    own.setFullSheet(true);
    assert.equal(own.get().study.fullSheet, true);
    own.setFullSheet(false);
    assert.deepEqual(own.get(), defaultStudy());
  });

  it('is kept by a Study file', () => {
    const own = createStore(defaultStudy());
    own.setFullSheet(true);
    assert.deepEqual(parseStudy(JSON.stringify(own.get())), own.get());
  });

  it('a Study file from before there was a choice opens with it off', () => {
    assert.ok(!('fullSheet' in validateStudy(defaultStudy()).study));
  });

  for (const value of [false, 'true', 1, null, {}]) {
    it(`a file that has ${JSON.stringify(value)} there is refused`, () => {
      const file = defaultStudy();
      file.study.fullSheet = value;
      assert.throws(() => validateStudy(file), { code: 'study-invalid' });
    });
  }
});

describe('full sheet: on paper', () => {
  const print = read('../app/views/style.css').match(/@media print \{\n([\s\S]*?)\n\}/)[1];
  const rules = {
    'is on A4, on its side': /\.sheet \.full, \.sheet \.full ~ \.src \{ page: landscape; \}/,
    'starts on a page of its own': /\.sheet \.full \{ break-before: page;/,
    'may run over to the next page': /\.sheet \.scroll\.full-scroll \{ break-inside: auto; \}/,
    'has the head of its table on every page': /\.sheet \.full-sheet thead \{ display: table-header-group; break-inside: avoid; \}/,
    'is not divided inside a row': /\.sheet \.full-sheet tr \{ break-inside: avoid; \}/,
    'is not held wider than the page': /\.sheet \.full-sheet \{ min-width: 0; \}/,
  };
  for (const [what, rule] of Object.entries(rules)) {
    it(what, () => assert.match(print, rule));
  }
});
