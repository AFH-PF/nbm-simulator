// Input validation on top of the core.
//
// `runModel` stays the workbook as it is: it returns null where 1 - (c - b) is
// exactly zero. But a divisor that is merely very close to zero, typically
// rounding residue of one that is zero on paper, gives huge finite numbers that
// look like results. Callers that take inputs from a person or a file validate
// them here first. No formula is changed.
//
// No DOM, no user-facing text.

import { INPUT_CELLS, ModelInputError, runModel } from './nbm.js';

/**
 * Smallest accepted |1 - (c - b)|. At this limit the demand multiplier is one
 * million. Not from the workbooks, which do no validation.
 */
export const MIN_MULTIPLIER_DIVISOR = 1e-6;

/** The divisor of C37 and C50, computed as the core computes it. */
export function multiplierDivisor(inputs) {
  return 1 - (inputs.A29 - inputs.A30);
}

/**
 * Check that `inputs` can be given to the model and that 1 - (c - b) is not
 * zero or near zero. A negative divisor (c - b > 1) is not rejected.
 *
 * @param {Object<string, number>} inputs as for `runModel`
 * @returns {Object<string, number>} a new object with the 19 inputs
 * @throws {ModelInputError} the codes of `runModel`, and
 *   `near-zero-multiplier-divisor`
 */
export function validateInputs(inputs) {
  runModel(inputs); // shape, keys, types and finiteness
  const copy = Object.fromEntries(INPUT_CELLS.map((cell) => [cell, inputs[cell]]));
  if (Math.abs(multiplierDivisor(copy)) < MIN_MULTIPLIER_DIVISOR) {
    throw new ModelInputError('near-zero-multiplier-divisor');
  }
  return copy;
}
