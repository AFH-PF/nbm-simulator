// The equations that Equations turns on, against docs/model-spec.md and against the
// workbooks. A failure after a change to the spec usually means that
// app/views/equations-data.js has to be written again: node tests/helpers/equations.js

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { createTranslator } from '../app/i18n/i18n.js';
import { RESULT_ROWS, GOAL_ROWS, COMPARISON_ROWS } from '../app/views/fields.js';
import { toggleMessage } from '../app/views/equations.js';
import { FORMULAS } from '../app/views/equations-data.js';
import { SCREENS } from '../app/views/page.js';
import { moduleText, parseEquation, parseExpression } from './helpers/equations.js';
import { elements, hasClass, VIEWS, installDom, makeApp, render, textNodes, textOf } from './helpers/page.js';

installDom();

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const spec = read('../docs/model-spec.md');
const [en, no] = ['en', 'no'].map((id) => JSON.parse(read(`../app/i18n/${id}.json`)));
const languages = { en: createTranslator(en, en), no: createTranslator(en, no) };
const workbooks = Object.fromEntries(['NBM1', 'NBM2', 'NBM2025'].map((id) => {
  const fixture = JSON.parse(read(`./fixtures/${id}.json`));
  return [id, { ...fixture.inputs, ...fixture.expected }];
}));

// Read from the spec by this test itself, and not with the helper that writes
// the app's data, so that a formula the helper skipped would still be missed.
const sections = spec
  .slice(spec.indexOf('\n## Equations, one section per formula\n'), spec.indexOf('\n## Evaluation\n'))
  .split('\n### ').slice(1)
  .map((text) => ({
    cell: text.match(/^([A-E]\d+)\n/)[1],
    stored: text.match(/^- As stored: `([^`]+)`$/m)[1],
    pages: [...(text.match(/^- Report: (.*)$/m)[1].match(/\d+/g) ?? [])].map(Number),
    reported: [...text.matchAll(/^- Report equation, p\. (\d+)(, in words)?: `([^`]+)`$/gm)]
      .map(([, page, words, equation]) => ({ page: Number(page), words: words !== undefined, equation })),
  }));
const TEXT_CELLS = ['B3', 'B14', 'C59'];
const numeric = sections.filter((section) => !TEXT_CELLS.includes(section.cell));

const withClass = (root, name) => elements(root).filter((e) => hasClass(e, name));
const withTag = (root, tag) => elements(root).filter((e) => e.tag === tag);
const byId = (root, id) => {
  const found = elements(root).filter((e) => e.attrs.id === id);
  assert.equal(found.length, 1, `#${id} is on the page once`);
  return found[0];
};
const page = (screen, { display = { equations: true }, language = 'en', ...ui } = {}) => (
  render(makeApp({ ui: { screen, display, ...ui } }, languages[language].locale), languages[language]));
const equationOf = (root, cell) => byId(root, `eqn-${cell}`);
/** The equation with what stands beside it. */
const boxOf = (root, cell) => withClass(root, 'eqn-box').find((box) => box.children.includes(equationOf(root, cell)));
/** What is said beside Equation: the page of the report, as a link, or where else it is from. */
const besideOf = (root, cell) => {
  const [said] = withClass(boxOf(root, cell), 'eqn-src');
  const [a] = withTag(said, 'a');
  return textOf(a ? a.children[0] : said);
};

function calculate(tree, values) {
  if (typeof tree === 'number') return tree;
  if (typeof tree === 'string') {
    assert.equal(typeof values[tree], 'number', `the workbook has a value for ${tree}`);
    return values[tree];
  }
  const [a, b] = [calculate(tree[1], values), calculate(tree[2], values)];
  return { '+': a + b, '-': a - b, '*': a * b, '/': a / b }[tree[0]];
}

/** What a piece of MathML says, as an expression in cell addresses. */
function written(node) {
  const inside = () => node.children.map(written).join(' ');
  switch (node.tag) {
    case 'mrow': return inside();
    case 'mfrac': return `((${written(node.children[0])}) / (${written(node.children[1])}))`;
    case 'mo': return textOf(node);
    case 'mn': return textOf(node).replace(/[,\s]/g, '');
    case 'mi': case 'mtext': return node.attrs['data-cell'];
    default: throw new Error(`unexpected <${node.tag}> in an equation`);
  }
}
/** A drawn equation as { cell, tree }: what a reader of it would calculate. */
function drawn(math) {
  const [row] = math.children;
  const [left, equals, right] = row.children;
  assert.equal(textOf(equals), '=');
  return { cell: left.attrs['data-cell'], tree: parseExpression(written(right)) };
}

/** Rounding only: an equation with other terms does the same sum in another order. */
function assertSameNumber(actual, expected, what) {
  assert.ok(Math.abs(actual - expected) <= 1e-9 * Math.abs(expected), `${what}: ${actual}, the workbook has ${expected}`);
}

describe('equations: the model spec is the single source', () => {
  it('the app’s data is what the spec says (if not: node tests/helpers/equations.js)', () => {
    assert.equal(read('../app/views/equations-data.js'), moduleText(spec));
  });

  it('has all 48 formulas of the spec, in its order', () => {
    assert.equal(sections.length, 48);
    assert.deepEqual(FORMULAS.map((formula) => formula.cell), sections.map((section) => section.cell));
    assert.deepEqual(FORMULAS.map((formula) => formula.stored), sections.map((section) => section.stored));
  });

  it('has every report equation of the spec, and no other', () => {
    assert.deepEqual(
      FORMULAS.map((formula) => formula.report),
      sections.map((section) => section.reported.map(({ page: number, words, equation }) => (
        { page: number, words, tree: parseEquation(equation).tree }))));
  });

  it('cites a report equation only from a page that the section lists', () => {
    for (const { cell, pages, reported } of sections) {
      for (const { page: number } of reported) assert.ok(pages.includes(number), `${cell}: p. ${number}`);
    }
  });
});

describe('equations: every formula in model-spec.md has its equation shown', () => {
  for (const language of Object.keys(languages)) {
    const root = page('paradigm', { language });

    for (const { cell, stored } of numeric) {
      it(`${cell} (${language}): drawn in MathML, said in words, with the formula as stored`, () => {
        const shown = equationOf(root, cell);
        const maths = withTag(shown, 'math');
        assert.ok(maths.length > 0);
        for (const math of maths) assert.equal(drawn(math).cell, cell);
        for (const box of withClass(shown, 'eqn-math')) {
          assert.match(textOf(withClass(box, 'vh')[0]), /\S/);
        }
        assert.equal(textOf(withTag(withClass(shown, 'eqn-stored')[0], 'code')[0]), stored);
      });
    }

    for (const cell of TEXT_CELLS) {
      it(`${cell} (${language}): returns text, so the formula is shown and said to have no equation`, () => {
        const shown = equationOf(root, cell);
        assert.deepEqual(withTag(shown, 'math'), []);
        assert.ok(textOf(shown).includes(languages[language].t('eqn.text')));
        assert.equal(textOf(withClass(shown, 'eqn-stored')[0]), sections.find((s) => s.cell === cell).stored);
      });
    }

    it(`and no others (${language})`, () => {
      assert.deepEqual(withClass(root, 'eqn').map((e) => e.attrs.id).sort(),
        sections.map((section) => `eqn-${section.cell}`).sort());
    });
  }

  for (const paradigmId of Object.keys(workbooks)) {
    it(`whichever Paradigm is open: ${paradigmId}`, () => {
      assert.equal(withClass(page('paradigm', { paradigmId }), 'eqn').length, 48);
    });
  }
});

describe('equations: what is shown is what the workbooks calculate', () => {
  const root = page('paradigm');

  for (const [id, values] of Object.entries(workbooks)) {
    it(`${id}: every formula as stored gives the stored value, bit for bit`, () => {
      const worked = FORMULAS.filter((formula) => formula.tree !== null);
      assert.equal(worked.length, 45);
      for (const { cell, tree } of worked) assert.ok(Object.is(calculate(tree, values), values[cell]), cell);
    });
  }

  for (const { cell, reported } of numeric) {
    const from = reported.length === 0 ? 'the workbook formula' : `the report, ${reported.map((r) => `p. ${r.page}`).join(' and ')}`;
    it(`${cell}, from ${from}: the MathML, read back and calculated, gives the workbooks’ number`, () => {
      const maths = withTag(equationOf(root, cell), 'math');
      assert.equal(maths.length, Math.max(1, reported.length));
      for (const math of maths) {
        for (const [id, values] of Object.entries(workbooks)) {
          assertSameNumber(calculate(drawn(math).tree, values), values[cell], `${cell} in ${id}`);
        }
      }
    });
  }
});

describe('equations: where each one is from', () => {
  for (const [language, i18n] of Object.entries(languages)) {
    const root = page('paradigm', { language });

    it(`an equation from the report has its page, and says if the report has it in words (${language})`, () => {
      const cited = numeric.filter((section) => section.reported.length > 0);
      assert.ok(cited.length >= 16);
      for (const { cell, reported } of cited) {
        // Each is a link into the report, and says after its words that it opens a PDF.
        const links = withClass(equationOf(root, cell), 'eqn-from').map((from) => withTag(from, 'a')[0]);
        assert.deepEqual(links.map((a) => textOf(a.children[0])), reported.map((r) => (
          i18n.t(r.words ? 'eqn.from.words' : 'eqn.from.printed', { page: String(r.page) }))), cell);
        assert.deepEqual(links.map((a) => a.attrs.href),
          reported.map((r) => `sources/NBM_Economic_Report.pdf#page=${r.page}`), cell);
      }
    });

    it(`every other one is marked as written from the workbook formula (${language})`, () => {
      const own = numeric.filter((section) => section.reported.length === 0);
      assert.ok(own.length > 0);
      for (const { cell } of own) {
        assert.deepEqual(withClass(equationOf(root, cell), 'eqn-from').map(textOf), [i18n.t('eqn.from.workbook')], cell);
      }
    });
  }

  const root = page('paradigm');
  const warns = (cell) => textOf(equationOf(root, cell)).includes(en['eqn.otherTerms']);

  it('says so when the report uses other terms than the workbook', () => {
    for (const cell of ['C54', 'C66', 'C57', 'C48']) assert.ok(warns(cell), cell);
  });
  it('and not when it uses the same', () => {
    for (const cell of ['C44', 'C45', 'C51', 'C64']) assert.ok(!warns(cell), cell);
  });
});

describe('equations: the workbook formula has its cells under the workbook’s own labels', () => {
  const root = page('paradigm');

  for (const { cell, stored } of numeric) {
    it(cell, () => {
      const list = withClass(equationOf(root, cell), 'eqn-cells')[0];
      const addresses = [...new Set([cell, ...stored.replaceAll('$', '').match(/[A-E]\d+/g)])];
      assert.deepEqual(withTag(list, 'dt').map(textOf), addresses);
      for (const description of withTag(list, 'dd')) {
        const [label] = textNodes(description);
        assert.ok(spec.includes(`\`${label.text}\``), `the spec quotes “${label.text}”`);
        assert.equal(label.inside.at(-1).attrs.lang, 'nb');
      }
    });
  }

  it('each label is the one of its own cell', () => {
    const list = withClass(equationOf(root, 'C51'), 'eqn-cells')[0];
    assert.deepEqual(withTag(list, 'dd').map(textOf), [
      'Nettoprodukt (volum): (A51)',
      '<-- ARBEIDSPRODUKTIVITET (NETTO) (BasisårKr/årsverk) (B8)',
      'Sysselsetting: (A44)',
    ]);
  });

  it('a cell of an identity row has the heading of the row and the unit under the cell', () => {
    const list = withClass(equationOf(root, 'D71'), 'eqn-cells')[0];
    assert.match(textOf(withTag(list, 'dd')[0]), /^\(\*\) +SYSSELSETTING = .* · Kr\/BasisårKr \(A70\)$/);
  });
});

describe('equations: screen readers', () => {
  const said = (language, cell) => withClass(equationOf(page('paradigm', { language }), cell), 'eqn-math')
    .map((box) => textOf(withClass(box, 'vh')[0]));

  const cases = [
    ['en', 'C45', ['Unemployment equals Labour force minus Employment']],
    ['en', 'C37', ['Demand multiplier equals 1 divided by open bracket 1 minus Marginal net domestic purchasing propensity close bracket']],
    ['en', 'C40', [`${en['field.C40']} equals 1,000,000 times ${en['field.C39']}`]],
    ['en', 'C66', [`${en['field.C66']} equals ${en['field.A14']} plus c times ${en['field.C65']}`]],
    ['en', 'A71', ['A71 equals Employment']],
    ['no', 'C51', ['Nettoprodukt (volum) er lik ARBEIDSPRODUKTIVITET (NETTO) ganger Sysselsetting']],
    ['no', 'C45', ['Arbeidsledighet er lik ARBEIDSSTYRKEN minus Sysselsetting']],
  ];
  for (const [language, cell, sentences] of cases) {
    it(`${cell} is read as: ${sentences[0]}`, () => assert.deepEqual(said(language, cell), sentences));
  }

  it('says where brackets are, so that two different equations cannot sound the same', () => {
    const [printed] = said('en', 'C44');
    assert.equal(printed, `${en['field.C44']} equals open bracket open bracket 1 minus ${en['field.A28']} close bracket times ${en['field.C50']}`
      + ` minus ${en['field.A27']} times ${en['field.A22']} close bracket divided by ${en['field.A9']}`);
  });

  it('no two of the 45 workbook formulas with an equation of their own are read alike', () => {
    const root = page('paradigm');
    const all = numeric.flatMap(({ cell }) => withClass(equationOf(root, cell), 'eqn-math')
      .map((box) => textOf(withClass(box, 'vh')[0])));
    assert.deepEqual(all.filter((sentence, i) => all.indexOf(sentence) !== i), []);
  });

  it('the MathML is hidden from them, so that no equation is read twice', () => {
    for (const math of withTag(page('paradigm'), 'math')) assert.equal(math.attrs['aria-hidden'], 'true');
  });

  it('the box of an equation can be reached with the keyboard, since it may scroll, and has a name', () => {
    for (const box of withClass(equationOf(page('paradigm'), 'C57'), 'eqn-math')) {
      assert.equal(box.attrs.tabindex, '0');
      assert.equal(box.attrs.role, 'group');
      assert.equal(box.attrs['aria-label'], `Equation for ${en['field.C57']}`);
    }
  });

  it('each disclosure says which cell its equation is for', () => {
    const root = page('paradigm');
    const summary = withTag(equationOf(root, 'C44'), 'summary')[0];
    assert.equal(textOf(summary), 'Equation for Employment');
    assert.equal(besideOf(root, 'C44'), 'NBM report, p. 3');
    assert.equal(withTag(summary, 'a').length, 0, 'a link inside a summary cannot be reached');
  });
});

describe('equations: beside the numbers', () => {
  /** For each row of numbers in a table, the cell of the equation in the row below it. */
  function below(table) {
    // The row of an ⓘ text, closed until it is asked for, stands between the two.
    const rows = withTag(withTag(table, 'tbody')[0], 'tr').filter((row) => !hasClass(row, 'info-row'));
    return rows.flatMap((row, i) => (hasClass(row, 'eqn-row') ? []
      : [rows[i + 1] && hasClass(rows[i + 1], 'eqn-row') ? rows[i + 1].attrs.id.replace('eqn-row-', '') : null]));
  }

  it('Scenario: under every result', () => {
    assert.deepEqual(below(withClass(page('scenario'), 'res')[0]), RESULT_ROWS);
  });
  it('Goal seek: under every result', () => {
    assert.deepEqual(below(withClass(page('goal'), 'res')[0]), GOAL_ROWS);
  });
  for (const mode of ['values', 'difference']) {
    it(`Comparison, ${mode}: under every result, and not under the row of changed inputs`, () => {
      assert.deepEqual(below(withClass(page('compare', { mode }), 'pivot')[0]), [...COMPARISON_ROWS, null]);
    });
  }
  it('Sweep: under the table, whose results are columns', () => {
    const list = withClass(page('sweep'), 'eqn-list')[0];
    assert.deepEqual(withClass(list, 'eqn').map((e) => e.attrs.id), GOAL_ROWS.map((cell) => `eqn-${cell}`));
  });
  it('Paradigm: under every result, and under no input', () => {
    const tables = withClass(page('paradigm'), 'fields');
    const [inputs, ...results] = tables;
    assert.ok(below(inputs).every((cell) => cell === null));
    assert.ok(results.flatMap(below).every((cell) => cell !== null));
  });

  it('they are closed until they are asked for', () => {
    assert.ok(withClass(page('paradigm'), 'eqn').every((e) => !('open' in e.attrs)));
  });
  it('they hold none of the calculated numbers', () => {
    for (const equation of withClass(page('paradigm'), 'eqn')) assert.deepEqual(withClass(equation, 'n'), []);
  });
});

describe('equations: only where Equations turns them on', () => {
  const hasEquations = (root) => elements(root).some((e) => e.tag === 'math' || (e.attrs.class ?? '').includes('eqn'));

  for (const [view, display] of Object.entries(VIEWS).filter(([, display]) => !display.equations)) {
    for (const screen of Object.keys(SCREENS)) {
      for (const language of Object.keys(languages)) {
        it(`none ${view} on ${screen} (${language})`, () => {
          assert.equal(hasEquations(page(screen, { display, language })), false);
        });
      }
    }
  }

  for (let step = 0; step < 6; step += 1) {
    it(`no equations in step ${step + 1} of the walkthrough, even with Equations on`, () => {
      assert.equal(hasEquations(page('learn', { walk: { step, text: '7.74576' } })), false);
    });
  }

  it('nor in the printed report', () => {
    assert.equal(hasEquations(withClass(page('study'), 'sheet')[0]), false);
  });

  it('are there without cell addresses too', () => {
    const root = page('paradigm', { display: { equations: true, addresses: false } });
    assert.equal(withClass(root, 'cell').length, 0);
    assert.ok(withClass(root, 'eqn').length > 40);
  });
});

describe('equations: a spec that cannot be read is refused', () => {
  const changed = (from, to) => {
    assert.equal(spec.split(from).length, 2, from);
    return spec.replace(from, () => to);
  };

  it('a formula whose two lines disagree', () => {
    assert.throws(() => moduleText(changed('- Cells: `C51 = A8 × C44`', '- Cells: `C51 = A7 × C44`')), /C51: the "Cells" line/);
  });
  it('a formula without its stored form', () => {
    assert.throws(() => moduleText(changed('- As stored: `=$A$8*$C$44`\n', '')), /C51 has no "As stored" line/);
  });
  it('a numeric formula without its cells', () => {
    assert.throws(() => moduleText(changed('- Cells: `C51 = A8 × C44`\n', '')), /C51 has no "Cells" line/);
  });
  it('a report equation without a page', () => {
    assert.throws(() => moduleText(changed('- Report equation, p. 3, in words: `C51 = A8 × C44`',
      '- Report equation: `C51 = A8 × C44`')), /C51: cannot read the line/);
  });
  it('a report equation under the wrong cell', () => {
    assert.throws(() => moduleText(changed('- Report equation, p. 3, in words: `C51 = A8 × C44`',
      '- Report equation, p. 3, in words: `C52 = A8 × C44`')), /C51: a report equation for C52/);
  });

  for (const text of ['', 'SUM(A8)', 'A8 +', '(A8', 'A8)', 'A8 ^ 2', 'A8 C44', 'window']) {
    it(`an expression that is not one: ${JSON.stringify(text)}`, () => {
      assert.throws(() => parseExpression(text), /cannot read the expression/);
    });
  }
});

describe('equations: tester guide, sheet 3', () => {
  const guide = read('../docs/tester-guide.md');
  const sheet = guide.slice(guide.indexOf('\n## Sheet 3. '), guide.indexOf('\n## Sheet 4. '));
  const rows = [...sheet.matchAll(/^\| \*\*([^*]+)\*\* \| ([A-E]\d+) \| ([^|]+) \|$/gm)]
    .map(([, name, cell, from]) => ({ name, cell, from }))
    .filter((row) => /formula|report/.test(row.from));
  const root = page('scenario');

  it('says of four equations where they are from', () => {
    assert.deepEqual(rows.map((row) => row.cell), ['C46', 'C44', 'C50', 'C54']);
  });
  for (const { name, cell, from } of rows) {
    it(`and the app says the same of ${cell}: ${from}`, () => {
      assert.equal(name, en[`field.${cell}`]);
      assert.equal(besideOf(root, cell), from);
    });
  }
});

describe('equations: opening and closing', () => {
  const ctx = (lang) => ({ i18n: languages[lang] });
  const details = (cell, open) => ({ dataset: { cell }, open });

  it('each disclosure carries the cell of its equation, for the page to say what it did', () => {
    const element = equationOf(page('paradigm'), 'C44');
    assert.equal(element.attrs['data-cell'], 'C44');
  });

  it('says which equation was expanded, and which collapsed, and not the equation', () => {
    assert.equal(toggleMessage(ctx('en'), details('C44', true)), 'Equation for Employment expanded');
    assert.equal(toggleMessage(ctx('en'), details('C44', false)), 'Equation for Employment collapsed');
    for (const open of [true, false]) assert.doesNotMatch(toggleMessage(ctx('en'), details('C44', open)), /plus|minus|times|divided|equals/);
  });

  it('says it in Norwegian', () => {
    assert.equal(toggleMessage(ctx('no'), details('C44', true)), `Ligning til ${no['field.C44'].text} er åpnet`);
    assert.equal(toggleMessage(ctx('no'), details('C44', false)), `Ligning til ${no['field.C44'].text} er lukket`);
  });

  it('says nothing for any other <details>, or for a cell that has no equation', () => {
    assert.equal(toggleMessage(ctx('en'), { dataset: {}, open: true }), null);
    assert.equal(toggleMessage(ctx('en'), details('A99', true)), null);
    assert.equal(toggleMessage(ctx('en'), details('constructor', true)), null);
    assert.equal(toggleMessage(ctx('en'), null), null);
  });
});
