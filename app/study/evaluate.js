// The one place where the model is run on inputs that came from a person or a
// file. validateInputs always comes first; views never call runModel directly.

import { ModelInputError, runModel } from '../engine/nbm.js';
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
