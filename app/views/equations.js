// The model's equations, shown when Equations is on. What is shown comes from
// docs/model-spec.md by way of equations-data.js, and nothing here calculates.
//
// An equation is drawn in MathML, and said in words for screen readers. Both
// are made from the same tree, so the two cannot say different things. The
// MathML is hidden from screen readers: not all of them can read it, and the
// ones that can would otherwise read the equation twice.

import { h } from './dom.js';
import { FORMULAS, LABELS, LETTERS } from './equations-data.js';
import { NBM_REPORT } from './documents.js';
import { cellRef, fieldName, pdfLink, tx } from './parts.js';

const BY_CELL = Object.fromEntries(FORMULAS.map((formula) => [formula.cell, formula]));

const SIGNS = { '+': '+', '-': '−', '*': '×' };
const WORDS = { '+': 'plus', '-': 'minus', '*': 'times', '/': 'over' };
const RANK = { '+': 1, '-': 1, '*': 2, '/': 3 };

const cellsIn = (tree) => (Array.isArray(tree) ? [...cellsIn(tree[1]), ...cellsIn(tree[2])]
  : typeof tree === 'string' ? [tree] : []);
const unique = (cells) => [...new Set(cells)];
const sameCells = (a, b) => String(unique(cellsIn(a)).sort()) === String(unique(cellsIn(b)).sort());

// Whether a cell has a name in the app. The cells of the identity rows and the
// cells that hold text have none, and are called by their address.
const named = (cell) => !/(71|75)$/.test(cell) && BY_CELL[cell]?.tree !== null;
const nameOf = (ctx, cell) => (named(cell) ? ctx.i18n.t(`field.${cell}`) : cell);
const digits = (ctx, number) => String(number).replace(/\B(?=(\d{3})+(?!\d))/g, ctx.i18n.locale.group);

/** Whether `child` needs brackets as the left or right side of `operator`. A fraction never does. */
function bracketed(child, operator, side) {
  if (!Array.isArray(child) || child[0] === '/' || operator === '/') return false;
  return RANK[child[0]] < RANK[operator] || (operator === '-' && side === 'right' && RANK[child[0]] === 1);
}

function draw(ctx, tree) {
  if (typeof tree === 'number') return h('mn', {}, digits(ctx, tree));
  if (typeof tree === 'string') {
    if (Object.hasOwn(LETTERS, tree)) return h('mi', { 'data-cell': tree }, LETTERS[tree]);
    if (!named(tree)) return h('mi', { 'data-cell': tree, mathvariant: 'normal' }, tree);
    return h('mtext', { 'data-cell': tree }, tx(ctx, `field.${tree}`));
  }
  const [operator, left, right] = tree;
  if (operator === '/') return h('mfrac', {}, h('mrow', {}, draw(ctx, left)), h('mrow', {}, draw(ctx, right)));
  const side = (child, which) => (bracketed(child, operator, which)
    ? h('mrow', {}, h('mo', {}, '('), draw(ctx, child), h('mo', {}, ')'))
    : draw(ctx, child));
  return h('mrow', {}, side(left, 'left'), h('mo', {}, SIGNS[operator]), side(right, 'right'));
}

function say(ctx, tree) {
  if (typeof tree === 'number') return digits(ctx, tree);
  if (typeof tree === 'string') return Object.hasOwn(LETTERS, tree) ? LETTERS[tree] : nameOf(ctx, tree);
  const [operator, left, right] = tree;
  // Out loud there is no fraction bar, so what is above or below one needs brackets too.
  const side = (child, which) => {
    const words = say(ctx, child);
    const group = Array.isArray(child)
      && (operator === '/' || child[0] === '/' || bracketed(child, operator, which));
    return group ? ctx.i18n.t('eqn.say.brackets', { inner: words }) : words;
  };
  return ctx.i18n.t(`eqn.say.${WORDS[operator]}`, { left: side(left, 'left'), right: side(right, 'right') });
}

/** The equation `cell = tree` as it is said to someone who cannot see it. */
export function spoken(ctx, cell, tree) {
  return ctx.i18n.t('eqn.say.equals', { left: nameOf(ctx, cell), right: say(ctx, tree) });
}

function one(ctx, formula, tree, from, note) {
  return h('div', { class: 'eqn-one' },
    h('p', { class: 'eqn-from' }, from),
    h('div', { class: 'eqn-math', tabindex: 0, role: 'group',
      'aria-label': ctx.i18n.t('eqn.box', { name: nameOf(ctx, formula.cell) }) },
    h('math', { display: 'block', 'aria-hidden': 'true' },
      h('mrow', {}, draw(ctx, formula.cell), h('mo', {}, '='), draw(ctx, tree))),
    h('span', { class: 'vh' }, spoken(ctx, formula.cell, tree))),
    note && h('p', { class: 'eqn-note' }, note));
}

function economic(ctx, formula) {
  if (formula.report.length === 0) return [one(ctx, formula, formula.tree, tx(ctx, 'eqn.from.workbook'), false)];
  return formula.report.map((equation) => one(ctx, formula, equation.tree,
    pdfLink(ctx, NBM_REPORT, equation.page,
      tx(ctx, equation.words ? 'eqn.from.words' : 'eqn.from.printed', { page: String(equation.page) })),
    !sameCells(equation.tree, formula.tree) && tx(ctx, 'eqn.otherTerms')));
}

function letters(ctx, formula) {
  const trees = formula.report.length > 0 ? formula.report.map((equation) => equation.tree) : [formula.tree];
  return unique(trees.flatMap(cellsIn)).filter((cell) => Object.hasOwn(LETTERS, cell)).sort().map((cell) => (
    h('p', { class: 'eqn-note' }, tx(ctx, 'eqn.where', { letter: LETTERS[cell], name: nameOf(ctx, cell) }))));
}

// What the workbooks say is quoted as it is, in Norwegian, whatever the language of the app.
const quoted = (text) => h('span', { lang: 'nb', 'data-quote': 'workbook' }, text);

function cells(ctx, formula) {
  return h('dl', { class: 'eqn-cells' }, unique([formula.cell, ...cellsIn(formula.tree)]).map((cell) => {
    const { label, at, unit } = LABELS[cell];
    return h('div', {}, h('dt', {}, h('code', {}, cell)),
      h('dd', {}, quoted(label), unit && [' · ', quoted(unit)], ' ', h('span', { class: 'eqn-at' }, '(', at, ')')));
  }));
}

/** What is said beside Equation where no page of the report is. */
function short(ctx, formula) {
  if (formula.tree === null) return tx(ctx, 'eqn.short.text');
  return formula.report.length === 0 && tx(ctx, 'eqn.short.workbook');
}

/**
 * What to say when an equation is opened or closed: which one, and which way.
 * Not the equation, which is read when someone goes to it. Chrome does not
 * tell Orca that a <summary> was expanded, so the page says it itself.
 * @param details the <details> of `equation`, or any element with its `data-cell` and `open`
 * @returns {string|null} null for anything that is not the details of an equation
 */
export function toggleMessage(ctx, details) {
  const cell = details?.dataset?.cell;
  if (typeof cell !== 'string' || !Object.hasOwn(BY_CELL, cell)) return null;
  return ctx.i18n.t(details.open ? 'eqn.opened' : 'eqn.closed', { name: nameOf(ctx, cell) });
}

/** The equation and the workbook formula of one cell, closed until it is asked for. */
export function equation(ctx, cell) {
  const formula = BY_CELL[cell];
  const own = short(ctx, formula);
  const [first] = formula.report;
  const details = h('details', { class: 'eqn', id: `eqn-${cell}`, 'data-cell': cell },
    h('summary', {}, tx(ctx, 'eqn.summary'),
      h('span', { class: 'vh' }, ' ', ctx.i18n.t('eqn.summaryFor', { name: nameOf(ctx, cell) })),
      own && [' ', h('span', { class: 'eqn-src' }, own)]),
    h('div', { class: 'eqn-body' },
      formula.tree === null
        ? h('p', { class: 'eqn-note' }, tx(ctx, 'eqn.text'))
        : [economic(ctx, formula), letters(ctx, formula)],
      h('p', { class: 'eqn-head' }, tx(ctx, 'eqn.formula')),
      h('p', { class: 'eqn-stored' }, h('code', { 'data-quote': 'workbook' }, formula.stored)),
      formula.tree !== null && [h('p', { class: 'eqn-head' }, tx(ctx, 'eqn.cells')), cells(ctx, formula)]));
  // A link cannot be inside a <summary>, which is a button. So the page is
  // beside it, and gives way to the ones inside when the equation is open.
  return h('div', { class: 'eqn-box' }, details, first && h('span', { class: 'eqn-src eqn-ref' },
    pdfLink(ctx, NBM_REPORT, first.page, tx(ctx, 'eqn.short.report', { page: String(first.page) }))));
}

/**
 * The row under a row of numbers, in a table of `columns` columns, with the
 * equation of `cell`. Nothing when Equations is off, and nothing for an input.
 */
export function equationRow(ctx, cell, columns) {
  if (!ctx.display.equations || !Object.hasOwn(BY_CELL, cell)) return false;
  return h('tr', { class: 'eqn-row', id: `eqn-row-${cell}` },
    h('td', { colspan: columns }, equation(ctx, cell)));
}

/** The equations of the results that are the columns of a table, to go under it. */
export function equationList(ctx, list) {
  if (!ctx.display.equations) return false;
  return h('section', { class: 'eqn-list' },
    h('h3', {}, tx(ctx, 'eqn.list')),
    list.map((cell) => h('div', {},
      h('p', { class: 'eqn-of' }, fieldName(ctx, cell), cellRef(ctx, cell)),
      equation(ctx, cell))));
}
