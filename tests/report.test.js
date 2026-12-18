// The printed report of a Study: that its numbers are the numbers on the
// screens, that it holds what is ticked and nothing else, and that it is built
// so that a printer does not cut it in the wrong places. The layout on paper
// cannot be measured here; see "The printed report" in docs/software.md.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { createTranslator } from '../app/i18n/i18n.js';
import { COMPARISON_ROWS, REPORT_ROWS, RESULT_ROWS } from '../app/views/fields.js';
import { COLUMNS_PER_TABLE } from '../app/views/screens/study.js';
import { elements, hasClass, VIEWS, installDom, makeApp, render, textOf } from './helpers/page.js';

installDom();

const read = (name) => JSON.parse(readFileSync(new URL(`../app/i18n/${name}.json`, import.meta.url), 'utf8'));
const [en, no] = [read('en'), read('no')];
const languages = { en: createTranslator(en, en), no: createTranslator(en, no) };
const combinations = Object.entries(VIEWS)
  .flatMap(([view, display]) => Object.entries(languages).map(([lang, i18n]) => ({ view, display, lang, i18n })));

/** The example Study, with these Scenarios of NBM1 instead of its own. */
const withScenarios = (list, { excluded = [], columns } = {}) => (study) => {
  study.scenarios = list.map(([name, changes], i) => ({ id: `s${i + 1}`, paradigmId: 'NBM1', name, changes }));
  // What is in the report is what is in the Comparison, so a Paradigm or Scenario that is left out is not a column.
  study.comparison.columns = (columns ?? ['NBM1', ...study.scenarios.map((s) => s.id)]).filter((id) => !excluded.includes(id));
  study.study.excluded = excluded.filter((id) => id === 'comparison');
};
const scenarios = (n) => Array.from({ length: n }, (_, i) => [`Scenario ${i + 1}`, { A28: 0.08 + i / 1000 }]);

function screen(id, { study, display, i18n = languages.en, ui = {} } = {}) {
  return render(makeApp({ study, ui: { screen: id, display, ...ui } }, i18n.locale), i18n);
}
const withClass = (root, name) => elements(root).filter((e) => hasClass(e, name));
const withTag = (root, tag) => elements(root).filter((e) => e.tag === tag);
const numberIn = (element) => textOf(withClass(element, 'n')[0]);

const sheetOf = (options) => withClass(screen('study', options), 'sheet')[0];
const findings = (sheet) => withClass(sheet, 'finding');
const bars = (sheet) => withClass(sheet, 'bar-row');
const tables = (sheet) => withTag(sheet, 'table');
// The rows of numbers. With Equations on each has a row with its equation under it.
const rowsOf = (table) => withTag(withTag(table, 'tbody')[0], 'tr')
  .filter((row) => !hasClass(row, 'eqn-row') && !hasClass(row, 'info-row'));
const headsOf = (table) => withTag(withTag(table, 'thead')[0], 'th');

/** The numbers of the report's tables: for each row, one number per column, over all parts. */
function tableNumbers(sheet) {
  return Object.fromEntries(REPORT_ROWS.map((cell, i) => [cell,
    tables(sheet).flatMap((table) => withTag(rowsOf(table)[i], 'td').map(numberIn))]));
}

describe('the numbers in the report are the numbers on the screen', () => {
  const studies = {
    'the example Study': () => {},
    'more columns than fit in one table': withScenarios(scenarios(10)),
  };
  for (const [what, study] of Object.entries(studies)) {
    for (const { view, display, lang, i18n } of combinations) {
      it(`as on the Comparison screen: ${what}, ${view}, ${lang}`, () => {
        const options = { study, display, i18n };
        const sheet = sheetOf(options);
        const rows = rowsOf(withClass(screen('compare', options), 'pivot')[0]);
        const onScreen = (cell) => withTag(rows[COMPARISON_ROWS.indexOf(cell)], 'td').map(numberIn);
        assert.deepEqual(tableNumbers(sheet), Object.fromEntries(REPORT_ROWS.map((cell) => [cell, onScreen(cell)])), 'the table');
        assert.deepEqual(findings(sheet).map(numberIn), onScreen('C46'), 'the findings');
        assert.deepEqual(bars(sheet).map(numberIn), onScreen('C46'), 'the chart');
      });
    }
  }

  for (const { view, display, lang, i18n } of combinations) {
    it(`as on the Paradigm screen: ${view}, ${lang}`, () => {
      const strip = withTag(withClass(screen('paradigm', { display, i18n }), 'strip')[0], 'b').map(numberIn);
      const report = tableNumbers(sheetOf({ display, i18n }));
      // The headline results, in the order they stand on the Paradigm screen.
      const headline = ['C46', 'C44', 'C50', 'C53'];
      for (const cell of REPORT_ROWS) assert.equal(report[cell][0], strip[headline.indexOf(cell)], cell);
    });

    for (const [column, scenarioId] of [[1, 's1'], [2, 's2'], [3, 's3']]) {
      it(`as on the Scenario screen for ${scenarioId}: ${view}, ${lang}`, () => {
        const table = withClass(screen('scenario', { display, i18n, ui: { scenarioId } }), 'res')[0];
        const after = (cell) => numberIn(withTag(rowsOf(table)[RESULT_ROWS.indexOf(cell)], 'td')[1]);
        const report = tableNumbers(sheetOf({ display, i18n }));
        for (const cell of REPORT_ROWS) assert.equal(report[cell][column], after(cell), cell);
      });
    }
  }
});

describe('the report holds what is ticked, and nothing else', () => {
  const three = [['Alpha', { A27: 0.0688 }], ['Bravo', { A18: 157108000000 }], ['Charlie', { A28: 0.08 }]];
  const report = (excluded) => sheetOf({ study: withScenarios(three, { excluded }) });

  it('everything, when everything is ticked', () => {
    const sheet = report([]);
    assert.equal(findings(sheet).length, 4);
    assert.equal(headsOf(tables(sheet)[0]).length, 4);
    assert.equal(bars(sheet).length, 4);
    assert.match(textOf(sheet), /unemployment below zero/);
  });

  it('nothing of an unticked Scenario: not its finding, its column, its bar or its warning', () => {
    const sheet = report(['s2']);
    assert.doesNotMatch(textOf(sheet), /Bravo|below zero|Implausible/);
    assert.equal(findings(sheet).length, 3);
    assert.equal(headsOf(tables(sheet)[0]).length, 3);
    assert.equal(bars(sheet).length, 3);
  });

  it('nothing of an unticked Paradigm', () => {
    const sheet = report(['NBM1']);
    assert.doesNotMatch(textOf(sheet), /Norway 1990, 1985 prices/);
    assert.equal(findings(sheet).length, 3);
  });

  it('no table and no figure when the Comparison is unticked, but still the findings and their warnings', () => {
    const sheet = report(['comparison']);
    assert.equal(tables(sheet).length, 0);
    assert.equal(bars(sheet).length, 0);
    assert.doesNotMatch(textOf(sheet), /Table 1|Figure 1/);
    assert.equal(findings(sheet).length, 4);
    assert.match(textOf(findings(sheet)[2]), /^Bravo: .*unemployment below zero/);
  });

  it('only a message when no Paradigm or Scenario is ticked', () => {
    const sheet = report(['NBM1', 's1', 's2', 's3']);
    assert.match(textOf(sheet), /Nothing is included in the report\./);
    assert.equal(withClass(sheet, 'n').length, 0);
    assert.doesNotMatch(textOf(sheet), /Alpha|Bravo|Charlie|Findings|Table 1|Figure 1|\.xls/);
  });

  it('nothing of a Scenario that is not in the Comparison', () => {
    const sheet = sheetOf({ study: withScenarios(three, { columns: ['NBM1', 's1'] }) });
    assert.doesNotMatch(textOf(sheet), /Bravo|Charlie/);
  });

  it('only the workbooks that something ticked is built on', () => {
    const study = (s) => {
      s.comparison.columns = ['NBM1'];
    };
    const source = textOf(withClass(sheetOf({ study }), 'src')[0]);
    assert.match(source, /NBM1\.xls/);
    assert.doesNotMatch(source, /NBM2025\.xls/);
  });

  it('none of the Study screen around it', () => {
    const page = screen('study');
    const inside = new Set(elements(withClass(page, 'sheet')[0]));
    for (const name of ['items', 'actions', 'intro', 'tabs', 'top']) {
      const found = withClass(page, name);
      assert.ok(found.length > 0, name);
      assert.ok(found.every((element) => !inside.has(element)), name);
    }
  });
});

describe('warnings are printed with the results they belong to', () => {
  const expected = {
    'Below zero': [{ A18: 157108000000 }, ['unemployment-below-zero']],
    Propensities: [{ A29: 1.5 }, ['propensities-above-one']],
    Wage: [{ A9: -1 }, ['negative-wage']],
    'All three': [{ A29: 1.5, A9: -1 }, ['propensities-above-one', 'unemployment-below-zero', 'negative-wage']],
    Fine: [{ A27: 0.0688 }, []],
  };
  const study = withScenarios([
    ...Object.entries(expected).map(([name, [changes]]) => [name, changes]),
    ['No result', { A29: 1.4 }],
  ]);
  const findingOf = (sheet, name) => findings(sheet).find((f) => textOf(f).startsWith(`${name}: `));
  const notesOf = (finding) => withClass(finding, 'print-warn').map(textOf);

  for (const { view, display, lang, i18n } of combinations) {
    describe(`${view}, ${lang}`, () => {
      const sheet = sheetOf({ study, display, i18n });

      for (const [name, [, codes]] of Object.entries(expected)) {
        it(`${name}: ${codes.join(', ') || 'no warning'}`, () => {
          assert.deepEqual(notesOf(findingOf(sheet, name)),
            codes.map((code) => `⚠ ${name}: ${i18n.t(`warning.${code}.title`)}${i18n.t(`warning.${code}.text`)}`));
        });
      }

      it('a Scenario without a result says why', () => {
        assert.deepEqual(notesOf(findingOf(sheet, 'No result')), [`⚠ No result: ${i18n.t('error.near-zero-multiplier-divisor')}`]);
      });

      it('and has no unit after the words for "not defined"', () => {
        const line = textOf(withTag(findingOf(sheet, 'No result'), 'p')[0]);
        assert.equal(line.trim(), `No result: ${i18n.t('field.C46')} ${i18n.t('value.undefined')}`);
      });

      it('no warning stands outside the finding it belongs to', () => {
        const inFindings = new Set(findings(sheet).flatMap(elements));
        const loose = withClass(sheet, 'print-warn').filter((note) => !inFindings.has(note));
        assert.deepEqual(loose.map(textOf), i18n.awaitingReview ? [`${i18n.reviewNote.base} · ${i18n.reviewNote.own}`] : []);
      });
    });
  }
});

describe('a warning does not depend on colour', () => {
  const sheet = sheetOf({ study: withScenarios([['Below zero', { A18: 157108000000 }]]) });
  const [fine, flagged] = headsOf(tables(sheet)[0]);

  it('the column of a flagged result says so in words', () => {
    assert.match(textOf(flagged), /^Below zero⚠ Implausible$/);
    assert.doesNotMatch(textOf(fine), /Implausible/);
  });
  it('so does its bar, which is also hatched', () => {
    assert.match(textOf(bars(sheet)[1]), /⚠ Implausible/);
    assert.equal(withTag(bars(sheet)[1], 'pattern').length, 1);
    assert.doesNotMatch(textOf(bars(sheet)[0]), /Implausible/);
    assert.equal(withTag(bars(sheet)[0], 'pattern').length, 0);
  });
});

describe('the table of the Comparison', () => {
  const layouts = [[1, [1]], [4, [4]], [5, [4, 1]], [8, [4, 4]], [31, [4, 4, 4, 4, 4, 4, 4, 3]]];
  for (const [columns, sizes] of layouts) {
    it(`${columns} columns are printed as ${sizes.join(' + ')}`, () => {
      const list = scenarios(columns - 1);
      const sheet = sheetOf({ study: withScenarios(list) });
      assert.deepEqual(tables(sheet).map((table) => headsOf(table).length), sizes);
      assert.deepEqual(tables(sheet).flatMap((table) => headsOf(table).map(textOf)),
        [en['paradigm.NBM1'], ...list.map(([name]) => name)], 'each once, in order');
      assert.deepEqual(withTag(sheet, 'caption').map(textOf),
        sizes.length === 1 ? [] : sizes.map((size, i) => `Part ${i + 1} of ${sizes.length}`));
    });
  }

  it('no table is wider than the page has room for', () => {
    assert.equal(COLUMNS_PER_TABLE, 4);
  });

  it('every row has its unit', () => {
    const units = rowsOf(tables(sheetOf())[0]).map((row) => textOf(withClass(row, 'unit')[0]));
    assert.deepEqual(units, [en['unit.percent'], en['unit.workYears'], en['unit.ratio']]);
  });
});

describe('price indexes in the report', () => {
  /** The row of C53 in each part of the table: its heading, and its cell in each column. */
  function priceLevels(study) {
    return tables(sheetOf({ study })).map((table) => {
      const row = rowsOf(table)[REPORT_ROWS.indexOf('C53')];
      return { head: textOf(withTag(row, 'th')[0]), cells: withTag(row, 'td').map(textOf) };
    });
  }
  const columns = (ids) => (study) => { study.comparison.columns = ids; };
  const years = (cells) => cells.map((text) => text.match(/(\d{4})\s=\s1$/)?.[1] ?? null);

  it('say which year is 1, where the columns have different base years', () => {
    const [table] = priceLevels(columns(['NBM1', 's1', 'NBM2025']));
    assert.match(table.head, /1985\s=\s1$/);
    assert.deepEqual(years(table.cells), [null, null, '2025']);
  });

  it('say so in every part of the table, also a part that has one base year of its own', () => {
    const parts = priceLevels(columns(['NBM1', 's1', 's2', 's3', 'NBM2025', 'NBM2']));
    assert.equal(parts.length, 2);
    assert.match(parts[0].head, /1985\s=\s1$/);
    assert.match(parts[1].head, /2025\s=\s1$/);
    assert.deepEqual(parts.flatMap((part) => years(part.cells)), [null, null, null, null, null, null]);
  });

  it('say nothing about it where all columns share a base year', () => {
    const [table] = priceLevels(columns(['NBM1', 's1']));
    assert.doesNotMatch([table.head, ...table.cells].join(' '), /=\s1/);
  });

  it('have no year after the words for "not defined"', () => {
    const [table] = priceLevels((study) => {
      study.scenarios.push({ id: 's9', paradigmId: 'NBM2025', name: 'No result', changes: { A29: 1.4, A30: 0.4 } });
      study.comparison.columns = ['NBM1', 's9'];
    });
    assert.equal(table.cells[1], en['value.undefined']);
  });
});

describe('the figure', () => {
  it('has a bar for each ticked item, all on one scale', () => {
    const rows = bars(sheetOf());
    assert.equal(rows.length, 4);
    const perPoint = rows.map((row) => Number.parseFloat(withTag(row, 'rect')[0].attrs.width)
      / Math.abs(Number(numberIn(row).replace('−', '-'))));
    for (const width of perPoint) assert.ok(Math.abs(width / perPoint[0] - 1) < 0.01, perPoint.join(', '));
  });

  it('has a place for a result that is not defined', () => {
    const rows = bars(sheetOf({ study: withScenarios([['No result', { A29: 1.4 }]]) }));
    assert.equal(numberIn(rows[1]), en['value.undefined']);
    assert.equal(withTag(rows[1], 'rect')[0].attrs.width, '0.000%');
  });
});

describe('names in the report', () => {
  it('are printed whole, however long', () => {
    const name = 'Ø'.repeat(200);
    const sheet = sheetOf({ study: withScenarios([[name, { A27: 0.0688 }]]) });
    assert.ok(textOf(findings(sheet)[1]).startsWith(`${name}: `));
    assert.equal(textOf(headsOf(tables(sheet)[0])[1]), name);
    assert.ok(textOf(bars(sheet)[1]).startsWith(name));
  });

  it('are printed as text, whatever is in them', () => {
    const name = '<img src=x onerror=alert(1)><script>alert(2)</script>';
    const sheet = sheetOf({ study: (s) => {
      withScenarios([[name, { A18: 157108000000 }]])(s);
      s.study = { name, excluded: [] };
    } });
    assert.equal(textOf(withTag(sheet, 'h3')[0]), name);
    assert.equal(textOf(headsOf(tables(sheet)[0])[1]), `${name}⚠ Implausible`);
    assert.deepEqual(elements(sheet).filter((e) => ['img', 'script'].includes(e.tag)
      || Object.keys(e.attrs).some((attribute) => attribute.startsWith('on'))), []);
  });
});

describe('a Norwegian report', () => {
  const note = /Norwegian awaiting review · Norsk venter på gjennomgang/;
  for (const [view, display] of Object.entries(VIEWS)) {
    it(`says that the Norwegian awaits review: ${view}`, () => {
      assert.match(textOf(sheetOf({ display, i18n: languages.no })), note);
    });
  }
  it('says so when nothing is ticked too', () => {
    const study = withScenarios([], { excluded: ['NBM1'] });
    assert.match(textOf(sheetOf({ study, i18n: languages.no })), note);
  });
  it('an English report says nothing of the kind', () => {
    assert.doesNotMatch(textOf(sheetOf()), /awaiting review/);
  });
});

describe('the print stylesheet', () => {
  const css = readFileSync(new URL('../app/views/style.css', import.meta.url), 'utf8');
  const print = css.match(/@media print \{\n([\s\S]*?)\n\}/)[1];

  it('prints on A4', () => {
    assert.match(print, /@page \{ size: A4 portrait;/);
  });
  it('prints nothing but the report', () => {
    assert.match(print, /body:has\(\.sheet\) \*:not\(:has\(\.sheet\)\):not\(\.sheet\):not\(\.sheet \*\) \{ display: none !important; \}/);
  });
  it('lets nothing scroll, because what is scrolled out of view is not printed', () => {
    assert.match(print, /\.sheet \.scroll \{ overflow: visible; \}/);
  });

  const whole = print.match(/([^{}\n]+)\{ break-inside: avoid; \}/)[1].split(',').map((s) => s.trim());
  for (const name of ['keep', 'finding', 'scroll', 'bar-row']) {
    it(`does not end a page inside .${name}`, () => {
      assert.ok(whole.includes(`.sheet .${name}`), whole.join(', '));
    });
  }

  it('each heading is in one block with the first thing under it', () => {
    const sheet = sheetOf();
    const kept = withClass(sheet, 'keep');
    assert.deepEqual(kept.map((block) => textOf(withTag(block, 'h4')[0])),
      [en['study.findings'], en['study.table'], en['study.figure']]);
    assert.ok(elements(kept[0]).includes(findings(sheet)[0]));
    assert.ok(elements(kept[1]).includes(tables(sheet)[0]));
    assert.ok(elements(kept[2]).includes(bars(sheet)[0]));
  });
});
