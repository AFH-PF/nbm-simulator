// The one place where the model is run on inputs that came from a person or a
// file. validateInputs always comes first; views never call runModel directly.

import { ModelInputError, runModel } from '../engine/nbm.js';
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
