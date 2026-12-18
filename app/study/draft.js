// A draft is a Paradigm that is being made in the app and does not yet have
// everything a Paradigm has. It is kept in the Study, marked `draft: true`.

import { INPUT_CELLS } from '../engine/nbm.js';
import { evaluate } from './evaluate.js';

/**
 * What a draft still needs before it can be saved as a Paradigm.
 * @param {{inputs: Object<string, number>, baseYear?: number, currency?: string}} draft
 * @returns {{inputs: string[], baseYear: boolean, currency: boolean, error: string|null, ready: boolean}}
 *   the input cells without a value; whether the price base year and the
 *   currency are missing; and, when all inputs are there, why the model cannot
 *   use them, if it cannot
 */
export function draftMissing(draft) {
  const inputs = INPUT_CELLS.filter((cell) => !Object.hasOwn(draft.inputs, cell));
  const run = inputs.length === 0 ? evaluate(draft.inputs) : null;
  const missing = {
    inputs,
    baseYear: draft.baseYear === undefined,
    currency: draft.currency === undefined,
    error: run && !run.ok ? run.code : null,
  };
  return { ...missing, ready: inputs.length === 0 && !missing.baseYear && !missing.currency && missing.error === null };
}
