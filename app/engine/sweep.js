// Sensitivity sweep: the model's results over a list or range of values of one
// input, with every other input held fixed.
//
// No DOM, no user-facing text.

import { INPUT_CELLS, ModelInputError, runModel } from './nbm.js';
import { validateInputs } from './validate.js';

/** Most points one sweep may have. */
export const MAX_POINTS = 10_000;

/**
 * Thrown when the description of a sweep is not usable. `code` is a stable
 * identifier for the views to translate: `invalid-request`, `unknown-input`,
 * `invalid-values`, `invalid-range` or `too-many-points`.
 */
export class SweepError extends Error {
  constructor(code) {
    super(code);
    this.name = 'SweepError';
    this.code = code;
  }
}

const fail = (code) => {
  throw new SweepError(code);
};
const isFiniteNumber = (value) => typeof value === 'number' && Number.isFinite(value);

function readValues(request) {
  if (typeof request !== 'object' || request === null || Array.isArray(request)) {
    fail('invalid-request');
  }
  const keys = Reflect.ownKeys(request);
  const isList = Object.hasOwn(request, 'values');
  const allowed = isList ? ['cell', 'values'] : ['cell', 'from', 'to', 'count'];
  if (keys.some((key) => !allowed.includes(key))) fail('invalid-request');
  if (!INPUT_CELLS.includes(request.cell)) fail('unknown-input');

  if (isList) {
    const { values } = request;
    if (!Array.isArray(values) || values.length === 0) fail('invalid-values');
    if (values.length > MAX_POINTS) fail('too-many-points');
    const copy = Array.from(values);
    if (!copy.every(isFiniteNumber)) fail('invalid-values');
    return copy;
  }

  const { from, to, count } = request;
  if (!isFiniteNumber(from) || !isFiniteNumber(to)) fail('invalid-range');
  if (!Number.isInteger(count) || count < 2) fail('invalid-range');
  if (count > MAX_POINTS) fail('too-many-points');
  return Array.from({ length: count }, (_, i) => {
    if (i === 0) return from;
    if (i === count - 1) return to;
    const t = i / (count - 1);
    return from * (1 - t) + to * t; // `to - from` could overflow
  });
}

/**
 * Run the model once for each value of one input.
 *
 * @param {Object<string, number>} inputs as for `runModel`. The swept input's
 *   own value here is not used.
 * @param {{cell: string, values: number[]} |
 *         {cell: string, from: number, to: number, count: number}} request
 *   either a list of values, kept in the order given, or `count` evenly spaced
 *   values from `from` to `to`, both included. `to` may be below `from`.
 * @returns {{cell: string, points: Array<
 *   {value: number, results: Object<string, number|null>, error: null} |
 *   {value: number, results: null, error: string}>}} one point per value. A
 *   point that fails `validateInputs` has the error's code and no results; the
 *   other points are unaffected.
 * @throws {ModelInputError} if `inputs` itself is malformed
 * @throws {SweepError}
 */
export function sweep(inputs, request) {
  runModel(inputs);
  const values = readValues(request);
  const { cell } = request;
  const points = values.map((value) => {
    try {
      const results = runModel(validateInputs({ ...inputs, [cell]: value }));
      return Object.freeze({ value, results, error: null });
    } catch (error) {
      if (!(error instanceof ModelInputError)) throw error;
      return Object.freeze({ value, results: null, error: error.code });
    }
  });
  return Object.freeze({ cell, points: Object.freeze(points) });
}
