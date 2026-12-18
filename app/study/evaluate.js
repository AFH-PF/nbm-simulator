// The one place where the model is run on inputs that came from a person or a
// file; views never call runModel directly. validateInputs comes first, except
// for a Paradigm that is still being made (evaluatePartial).

import { INPUT_CELLS, ModelInputError, runModel } from '../engine/nbm.js';
import { sweep } from '../engine/sweep.js';
import { validateInputs } from '../engine/validate.js';

/**
 * @param {Object<string, number>} inputs the 19 inputs
 * @returns {{ok: true, inputs, results} | {ok: false, code: string, cell: string|null}}
 */
export function evaluate(inputs) {
  try {
    const valid = validateInputs(inputs);
    return { ok: true, inputs: valid, results: runModel(valid) };
  } catch (error) {
    if (error instanceof ModelInputError) return { ok: false, code: error.code, cell: error.cell };
    throw error;
  }
}

/**
 * The results while some inputs still have no value. The model takes all 19, so
 * 0 stands in for a missing one. A result that does not read a missing input is
 * not affected by what stands in for it, and the caller shows only those
 * (tests/draft.test.js). No formula is changed.
 *
 * @param {Object<string, number>} inputs some of the 19 inputs, as validated numbers
 * @returns {{results: Object<string, number|null>, code: string|null}} `code`
 *   is why the results that read both A29 and A30 cannot be used, if they cannot
 */
export function evaluatePartial(inputs) {
  const filled = Object.fromEntries(INPUT_CELLS.map((cell) => [cell, Object.hasOwn(inputs, cell) ? inputs[cell] : 0]));
  const results = runModel(filled);
  if (!Object.hasOwn(inputs, 'A29') || !Object.hasOwn(inputs, 'A30')) return { results, code: null };
  const run = evaluate(filled);
  return { results, code: run.ok ? null : run.code };
}

/**
 * A sensitivity sweep from inputs that came from a person or a file. The
 * starting inputs are validated here, and the engine validates every point.
 *
 * @returns {{ok: true, points} | {ok: false, code: string, cell: string|null}}
 */
export function evaluateSweep(inputs, request) {
  try {
    return { ok: true, points: sweep(validateInputs(inputs), request).points };
  } catch (error) {
    if (error instanceof ModelInputError) return { ok: false, code: error.code, cell: error.cell };
    throw error;
  }
}
