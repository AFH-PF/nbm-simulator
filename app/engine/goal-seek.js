// Forward and inverse runs of the model.
//
// Forward: change inputs, read the results. Inverse (goal seek): choose a value
// for one result and find the value of one input, the instrument, that gives it.
// Both evaluate the model only through `runModel`; no formula is changed here.
//
// No DOM, no user-facing text.

import { INPUT_CELLS, ModelInputError, RESULT_CELLS, runModel } from './nbm.js';
import { MIN_MULTIPLIER_DIVISOR, multiplierDivisor, validateInputs } from './validate.js';

/**
 * Thrown when a goal seek cannot give an answer. `code` is a stable identifier
 * for the views to translate:
 *
 * - `invalid-request`: the request is not an object of the documented shape
 * - `unknown-target`, `unknown-instrument`: not a result cell, not an input cell
 * - `invalid-target-value`: the target value is not a finite number
 * - `invalid-bracket`: not two finite numbers in increasing order
 * - `bracket-required`: this target needs the numeric solver, which needs a bracket
 * - `no-closed-form`: `method: 'closed-form'` was asked for a target that has none
 * - `no-effect`: the instrument cannot move the target from these inputs
 * - `no-solution`: no finite value of the instrument (in the bracket) gives the target
 * - `outside-bracket`: the closed-form solution lies outside the given bracket
 * - `near-zero-multiplier-divisor`: the solution, or a value inside the bracket,
 *   makes 1 - (c - b) zero or near zero
 * - `target-undefined`: the target has no value where it had to be evaluated
 * - `target-not-reached`: a candidate was found but a forward run does not
 *   reproduce the target (a discontinuity in the bracket, or lost precision)
 */
export class GoalSeekError extends Error {
  constructor(code) {
    super(code);
    this.name = 'GoalSeekError';
    this.code = code;
  }
}

const fail = (code) => {
  throw new GoalSeekError(code);
};

function snapshot(inputs) {
  return Object.freeze({ inputs: Object.freeze(inputs), results: runModel(inputs) });
}

/**
 * Forward run: apply `changes` to `inputs` and run the model on both.
 *
 * @param {Object<string, number>} inputs as for `runModel`
 * @param {Object<string, number>} changes new values for some of the inputs
 * @returns {{before: {inputs, results}, after: {inputs, results}}}
 * @throws {ModelInputError}
 */
export function forwardRun(inputs, changes) {
  const before = validateInputs(inputs);
  if (typeof changes !== 'object' || changes === null || Array.isArray(changes)) {
    throw new ModelInputError('not-an-object');
  }
  if (Reflect.ownKeys(changes).some((key) => !INPUT_CELLS.includes(key))) {
    throw new ModelInputError('unknown-input');
  }
  const after = validateInputs({ ...before, ...changes });
  return Object.freeze({ before: snapshot(before), after: snapshot(after) });
}

// Closed forms.
//
// Five quantities have one for every instrument that can move them. Each either
// is nominal net product (C50) or fixes the employment (C44) that is required.
const requiredEmployment = {
  C44: (value) => value,
  C45: (value, x) => x.A7 - value,
  C46: (value, x) => x.A7 * (1 - value / 100),
  C51: (value, x) => value / x.A8,
};
// Cells that only display another cell.
const displayOf = { A71: 'C44', E75: 'C44', A75: 'C45', C71: 'C50' };

// d(A16 + A21 + A23 - A26) / d(instrument), for the inputs that enter it with a
// coefficient that does not depend on themselves.
const demandCoefficient = {
  A10: (x) => x.A29 - x.A30,
  A11: (x) => -x.A29,
  A12: () => 1,
  A14: () => 1,
  A17: () => 1,
  A18: () => 1,
  A19: () => 1,
  A20: () => -1,
  A23: () => 1,
  A25: () => -1,
};

function divide(numerator, divisor, code = 'no-effect') {
  return divisor === 0 ? fail(code) : numerator / divisor;
}

/** The instrument value at which nominal net product (C50) equals `product`. */
function solveForProduct(product, cell, x, results) {
  if (cell === 'A29') {
    const rest = x.A12 + x.A14 + x.A17 + x.A18 + x.A19 - x.A20 + x.A23 - x.A30 * x.A10 - x.A25;
    return divide(product * (1 + x.A30) - rest, x.A10 - x.A11 + product);
  }
  if (cell === 'A30') {
    const rest = x.A12 + x.A14 + x.A29 * (x.A10 - x.A11)
      + x.A17 + x.A18 + x.A19 - x.A20 + x.A23 - x.A25;
    return divide(rest - product * (1 - x.A29), product + x.A10);
  }
  if (Object.hasOwn(demandCoefficient, cell)) {
    if (results.C50 === null) fail('target-undefined');
    const impulse = (product - results.C50) * multiplierDivisor(x);
    return x[cell] + divide(impulse, demandCoefficient[cell](x));
  }
  return fail('no-effect');
}

/** The instrument value at which `target` equals `value`. Algebra only. */
function closedForm(target, value, cell, x, results) {
  if (target === 'C50') return solveForProduct(value, cell, x, results);

  // These move the target without going through employment.
  if (cell === 'A7' && (target === 'C45' || target === 'C46')) {
    if (results.C44 === null) fail('target-undefined');
    return target === 'C45'
      ? value + results.C44
      : divide(results.C44, 1 - value / 100, 'no-solution');
  }
  if (cell === 'A8' && target === 'C51') {
    if (results.C44 === null) fail('target-undefined');
    return divide(value, results.C44);
  }
  if (['A6', 'A7', 'A8'].includes(cell)) fail('no-effect');
  if ((target === 'C46' && x.A7 === 0) || (target === 'C51' && x.A8 === 0)) {
    fail('target-undefined');
  }

  // C44 = (C50 * (1 - A28) - A27 * A22) / A9, solved for one of its terms.
  const employment = requiredEmployment[target](value, x);
  const labourCosts = employment * x.A9;
  if (['A9', 'A22', 'A27', 'A28'].includes(cell)) {
    const product = results.C50;
    if (product === null) fail('target-undefined');
    const income = product * (1 - x.A28);
    switch (cell) {
      case 'A9': return divide(income - x.A27 * x.A22, employment, 'no-solution');
      case 'A22': return divide(income - labourCosts, x.A27);
      case 'A27': return divide(income - labourCosts, x.A22);
      default: return 1 - divide(labourCosts + x.A27 * x.A22, product);
    }
  }
  if (x.A9 === 0) fail('target-undefined');
  const product = divide(labourCosts + x.A27 * x.A22, 1 - x.A28);
  return solveForProduct(product, cell, x, results);
}

// Bisection, until the two ends are neighbouring floating-point numbers. It
// needs the target to be on opposite sides of `value` at the two ends.
function bisect(gap, [low, high]) {
  let gapLow = gap(low);
  let gapHigh = gap(high);
  if (gapLow === 0) return low;
  if (gapHigh === 0) return high;
  if (Math.sign(gapLow) === Math.sign(gapHigh)) fail('no-solution');
  for (;;) {
    const middle = low / 2 + high / 2;
    if (middle <= low || middle >= high) {
      return Math.abs(gapLow) <= Math.abs(gapHigh) ? low : high;
    }
    const gapMiddle = gap(middle);
    if (gapMiddle === 0) return middle;
    if (Math.sign(gapMiddle) === Math.sign(gapLow)) {
      [low, gapLow] = [middle, gapMiddle];
    } else {
      [high, gapHigh] = [middle, gapMiddle];
    }
  }
}

const REQUEST_KEYS = ['target', 'value', 'instrument', 'bracket', 'method'];
const METHODS = ['auto', 'closed-form', 'bracketed'];

function readRequest(request) {
  if (typeof request !== 'object' || request === null || Array.isArray(request)
    || Reflect.ownKeys(request).some((key) => !REQUEST_KEYS.includes(key))) {
    fail('invalid-request');
  }
  const { target, value, instrument, bracket = null, method = 'auto' } = request;
  if (!RESULT_CELLS.includes(target)) fail('unknown-target');
  if (!INPUT_CELLS.includes(instrument)) fail('unknown-instrument');
  if (typeof value !== 'number' || !Number.isFinite(value)) fail('invalid-target-value');
  if (!METHODS.includes(method)) fail('invalid-request');
  if (bracket === null) return { target, value, instrument, bracket, method };
  if (!Array.isArray(bracket) || bracket.length !== 2) fail('invalid-bracket');
  const [low, high] = bracket;
  if (typeof low !== 'number' || typeof high !== 'number'
    || !Number.isFinite(low) || !Number.isFinite(high) || !(low < high)) {
    fail('invalid-bracket');
  }
  return { target, value, instrument, bracket: [low, high], method };
}

/** A forward run at the solution must reproduce the target this closely. */
const TOLERANCE = 1e-9;

/**
 * Inverse run: find the value of `instrument` at which `target` equals `value`,
 * with every other input as given.
 *
 * With `method: 'auto'` (the default) the closed form is used for unemployment
 * (C45, C46), employment (C44), real net product (C51), nominal net product
 * (C50) and the cells that display them, and bisection for every other result.
 * Bisection needs a `bracket` with the target value between the results at its
 * two ends; if there are several solutions in it, one of them is returned. With
 * the closed form a bracket is optional and limits the accepted solution.
 *
 * The answer is not checked for economic plausibility (a negative wage, say).
 *
 * @param {Object<string, number>} inputs as for `runModel`
 * @param {object} request
 * @param {string} request.target a cell in RESULT_CELLS
 * @param {number} request.value the value wanted there (C43, C46, C63: percent)
 * @param {string} request.instrument a cell in INPUT_CELLS
 * @param {[number, number]} [request.bracket] bounds for the instrument
 * @param {'auto'|'closed-form'|'bracketed'} [request.method]
 * @returns {{
 *   method: 'closed-form'|'bracketed',
 *   target: {cell: string, value: number},
 *   instrument: {cell: string, from: number, to: number, change: number},
 *   before: {inputs, results}, after: {inputs, results}
 * }} `after` is a forward run at the solution.
 * @throws {ModelInputError} if `inputs` does not pass `validateInputs`
 * @throws {GoalSeekError}
 */
export function goalSeek(inputs, request) {
  const start = validateInputs(inputs);
  const { target, value, instrument, bracket, method } = readRequest(request);
  const before = snapshot(start);

  const closedTarget = displayOf[target] ?? target;
  const hasClosedForm = closedTarget === 'C50' || Object.hasOwn(requiredEmployment, closedTarget);
  if (method === 'closed-form' && !hasClosedForm) fail('no-closed-form');
  const used = hasClosedForm && method !== 'bracketed' ? 'closed-form' : 'bracketed';

  let solution;
  if (used === 'closed-form') {
    solution = closedForm(closedTarget, value, instrument, start, before.results);
    if (!Number.isFinite(solution)) fail('no-solution');
    if (bracket !== null && (solution < bracket[0] || solution > bracket[1])) {
      fail('outside-bracket');
    }
  } else {
    if (bracket === null) fail('bracket-required');
    if (instrument === 'A29' || instrument === 'A30') {
      // 1 - (c - b) is monotonic in c and in b, so the two ends decide whether
      // the bracket reaches the pole. A sign change across it is not a root.
      const ends = bracket.map((end) => multiplierDivisor({ ...start, [instrument]: end }));
      const clear = ends.every((d) => d >= MIN_MULTIPLIER_DIVISOR)
        || ends.every((d) => d <= -MIN_MULTIPLIER_DIVISOR);
      if (!clear) fail('near-zero-multiplier-divisor');
    }
    solution = bisect((x) => {
      const result = runModel({ ...start, [instrument]: x })[target];
      return result === null ? fail('target-undefined') : result - value;
    }, bracket);
  }

  const solved = { ...start, [instrument]: solution };
  if (Math.abs(multiplierDivisor(solved)) < MIN_MULTIPLIER_DIVISOR) {
    fail('near-zero-multiplier-divisor');
  }
  const after = snapshot(solved);
  const achieved = after.results[target];
  if (achieved === null) fail('target-undefined');
  const scale = Math.max(1, Math.abs(value), Math.abs(before.results[target] ?? 0));
  if (!(Math.abs(achieved - value) <= TOLERANCE * scale)) fail('target-not-reached');

  return Object.freeze({
    method: used,
    target: Object.freeze({ cell: target, value }),
    instrument: Object.freeze({
      cell: instrument,
      from: start[instrument],
      to: solution,
      change: solution - start[instrument],
    }),
    before,
    after,
  });
}
