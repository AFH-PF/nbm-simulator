// The equations that the app shows when Equations is on, as the module
// app/views/equations-data.js. docs/model-spec.md is the only source of them.
// After changing the spec, write the module again with
//
//   node tests/helpers/equations.js
//
// tests/equations.test.js fails while the module and the spec disagree. The
// app has to have a file of its own because only app/ is served.

import { readFileSync, writeFileSync } from 'node:fs';
import { argv } from 'node:process';
import { pathToFileURL } from 'node:url';

/**
 * An expression in cell addresses, as a tree. A tree is a cell address, a
 * number, or [operator, left, right] with one of + - * /. Reads both ways the
 * spec writes a formula: `$A$8*$C$44` as stored, and `A8 × C44`. Operators of
 * the same rank group from the left, as in Excel.
 */
export function parseExpression(text) {
  const tokens = text.match(/\$?[A-E]\$?\d+|\d+(?:\.\d+)?|\S/g) ?? [];
  let at = 0;
  const fail = () => { throw new Error(`cannot read the expression: ${text}`); };

  function operand() {
    const token = tokens[at++];
    if (token === '(') {
      const inside = sum();
      if (tokens[at++] !== ')') fail();
      return inside;
    }
    if (/^\$?[A-E]\$?\d+$/.test(token ?? '')) return token.replaceAll('$', '');
    if (/^\d/.test(token ?? '')) return Number(token);
    return fail();
  }
  function chain(next, operators) {
    let tree = next();
    while (Object.hasOwn(operators, tokens[at] ?? '')) {
      const operator = operators[tokens[at++]];
      tree = [operator, tree, next()];
    }
    return tree;
  }
  function product() { return chain(operand, { '*': '*', '×': '*', '/': '/' }); }
  function sum() { return chain(product, { '+': '+', '-': '-', '−': '-' }); }

  const tree = sum();
  if (at !== tokens.length) fail();
  return tree;
}

/** `C51 = A8 × C44` as { cell, tree }. */
export function parseEquation(text) {
  const match = text.match(/^([A-E]\d+) = (.+)$/);
  if (!match) throw new Error(`not an equation: ${text}`);
  return { cell: match[1], tree: parseExpression(match[2]) };
}

function between(markdown, from, to) {
  const start = markdown.indexOf(`\n## ${from}\n`);
  const end = markdown.indexOf(`\n## ${to}\n`);
  if (start < 0 || end < start) throw new Error(`the spec has no section "${from}" before "${to}"`);
  return markdown.slice(start, end);
}

function readFormula(section) {
  const cell = section.match(/^([A-E]\d+)\n/)?.[1];
  if (!cell) throw new Error(`a section without a cell address: ${section.slice(0, 40)}`);
  const stored = section.match(/^- As stored: `(=[^`]+)`$/m)?.[1];
  if (!stored) throw new Error(`${cell} has no "As stored" line`);

  const inCells = section.match(/^- Cells: `([^`]+)`$/m)?.[1];
  // The three formulas that return text have no "Cells" line, and no equation.
  if (inCells === undefined) {
    if (!/^=".*"$/.test(stored)) throw new Error(`${cell} has no "Cells" line`);
    return { cell, stored, tree: null, report: [] };
  }
  const tree = parseExpression(stored.slice(1));
  const written = parseEquation(inCells);
  if (written.cell !== cell || JSON.stringify(written.tree) !== JSON.stringify(tree)) {
    throw new Error(`${cell}: the "Cells" line is not the formula as stored`);
  }

  const report = section.split('\n').filter((line) => /^- Report equation/i.test(line)).map((line) => {
    const match = line.match(/^- Report equation, p\. (\d+)(, in words)?: `([^`]+)`$/);
    if (!match) throw new Error(`${cell}: cannot read the line: ${line}`);
    const equation = parseEquation(match[3]);
    if (equation.cell !== cell) throw new Error(`${cell}: a report equation for ${equation.cell}`);
    return { page: Number(match[1]), words: match[2] !== undefined, tree: equation.tree };
  });
  return { cell, stored, tree, report };
}

/** What the workbooks write beside each cell, from the two tables of the spec. */
function readLabels(markdown) {
  const tables = between(markdown, 'Inputs', 'Equations, one section per formula');
  const labels = {};
  for (const line of tables.split('\n')) {
    const columns = line.split('|').map((column) => column.trim());
    const cell = columns[1]?.match(/^(?:\[([A-E]\d+)\]\(#[a-z]\d+\)|([A-E]\d+))$/)?.slice(1).find(Boolean);
    const label = columns[3]?.match(/^`([^`]+)` \(([A-E]\d+)[);]/);
    if (!cell || !label) continue;
    labels[cell] = { label: label[1], at: label[2] };
    // Rows 71 and 75 share one heading. What tells their cells apart is the unit under each.
    if (/(71|75)$/.test(cell)) labels[cell].unit = columns[6].match(/^`([^`]+)`$/)[1];
  }
  return labels;
}

function readLetters(markdown) {
  const match = markdown.match(/\*\*(\w)\*\* is the marginal propensity to consume \((A\d+)\) and \*\*(\w)\*\* the marginal propensity to import \((A\d+)\)/);
  if (!match) throw new Error('the spec no longer says which cells c and b are');
  return { [match[2]]: match[1], [match[4]]: match[3] };
}

const cellsIn = (tree) => (Array.isArray(tree) ? [...cellsIn(tree[1]), ...cellsIn(tree[2])]
  : typeof tree === 'string' ? [tree] : []);

/** The unit that the workbooks write beside a cell of rows 35 to 67, in column D. */
function readUnits(markdown) {
  const tables = between(markdown, 'Inputs', 'Equations, one section per formula');
  const units = {};
  for (const line of tables.split('\n')) {
    const columns = line.split('|').map((column) => column.trim());
    const cell = columns[1]?.match(/^(?:\[(C\d+)\]\(#c\d+\)|(C\d+))$/)?.slice(1).find(Boolean);
    const unit = columns[6]?.match(/^`([^`]+)`$/);
    if (cell && unit && Number(cell.slice(1)) < 70) units[cell] = unit[1];
  }
  return units;
}

/** The contents of app/views/equations-data.js, for the spec in `markdown`. */
export function moduleText(markdown) {
  const formulas = between(markdown, 'Equations, one section per formula', 'Evaluation')
    .split('\n### ').slice(1).map(readFormula);
  const all = readLabels(markdown);
  const used = new Set(formulas.filter((f) => f.tree !== null).flatMap((f) => [f.cell, ...cellsIn(f.tree)]));
  const labels = [...used].map((cell) => {
    if (!all[cell]) throw new Error(`${cell} has no workbook label in the tables of the spec`);
    return `  ${cell}: ${JSON.stringify(all[cell])},\n`;
  });
  return `// Written by tests/helpers/equations.js from docs/model-spec.md. Do not edit by hand.
//
// \`stored\` is a formula as the workbooks have it, and \`tree\` is the same formula as
// a cell address, a number, or [operator, left, right]. \`report\` has the equations
// that the NBM report prints for the cell, or states in words, with their pages.
// The three formulas that return text have no tree.

/** The cells that are written as a letter in an equation. */
export const LETTERS = ${JSON.stringify(readLetters(markdown))};

/** What the workbooks write beside each cell, and the cell it is written in. */
export const LABELS = {
${labels.join('')}};

/** The unit that the workbooks write in column D, beside the cells of rows 35 to 67. */
export const UNITS = ${JSON.stringify(readUnits(markdown))};

/** All ${formulas.length} formulas, in sheet order. */
export const FORMULAS = [
${formulas.map((formula) => `  ${JSON.stringify(formula)},\n`).join('')}];
`;
}

if (argv[1] && import.meta.url === pathToFileURL(argv[1]).href) {
  const spec = readFileSync(new URL('../../docs/model-spec.md', import.meta.url), 'utf8');
  writeFileSync(new URL('../../app/views/equations-data.js', import.meta.url), moduleText(spec));
}
