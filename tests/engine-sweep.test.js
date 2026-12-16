// Sensitivity sweeps over a list or range of one input.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, test } from 'node:test';

import { runModel } from '../app/engine/nbm.js';
import { MAX_POINTS, sweep } from '../app/engine/sweep.js';

const inputs = JSON.parse(
  readFileSync(new URL('fixtures/NBM1.json', import.meta.url), 'utf8'),
).inputs;

describe('sweep', () => {
  test('a list: each point is the model at that value, in the order given', () => {
    const values = [0.35, 0.25, 0.2977, 0.25];
    const { cell, points } = sweep(inputs, { cell: 'A28', values });
    assert.equal(cell, 'A28');
    assert.deepEqual(points, values.map((value) => ({
      value, results: runModel({ ...inputs, A28: value }), error: null,
    })));
  });

  test('matches the published lower-margin case (report p. 15)', () => {
    const { points } = sweep(inputs, { cell: 'A28', values: [0.0874576, 0.0774576] });
    assert.deepEqual(points.map((p) => Math.round(p.results.C44)), [1_899_918, 1_929_561]);
  });

  test('a range: evenly spaced, both ends exact', () => {
    const { points } = sweep(inputs, { cell: 'A27', from: 0.04, to: 0.08, count: 5 });
    assert.equal(points.length, 5);
    assert.equal(points[0].value, 0.04);
    assert.equal(points[4].value, 0.08);
    points.forEach((point, i) => assert.ok(Math.abs(point.value - (0.04 + i * 0.01)) < 1e-15));
  });

  test('a descending range', () => {
    const { points } = sweep(inputs, { cell: 'A27', from: 8, to: 4, count: 3 });
    assert.deepEqual(points.map((p) => p.value), [8, 6, 4]);
  });

  test('a range as wide as the number format does not overflow', () => {
    const max = Number.MAX_VALUE;
    const { points } = sweep(inputs, { cell: 'A19', from: -max, to: max, count: 3 });
    assert.deepEqual(points.map((p) => p.value), [-max, 0, max]);
  });

  test('a point with near-zero 1 - (c - b) is marked; its neighbours are not', () => {
    const { points } = sweep(inputs, { cell: 'A29', values: [0.7, 1.4, 0.8] });
    assert.deepEqual(points.map((p) => p.error), [null, 'near-zero-multiplier-divisor', null]);
    assert.equal(points[1].results, null);
  });

  test('base inputs that are near zero only in the swept cell can still be swept', () => {
    const { points } = sweep({ ...inputs, A29: 1.4 }, { cell: 'A29', values: [0.7] });
    assert.equal(points[0].error, null);
  });

  test('other undefined results stay null, as in the core', () => {
    const { points } = sweep(inputs, { cell: 'A6', values: [0] });
    assert.equal(points[0].error, null);
    assert.equal(points[0].results.C61, null);
  });

  test('does not change its arguments, and freezes what it returns', () => {
    const base = { ...inputs };
    const request = { cell: 'A27', values: [0.05] };
    const out = sweep(base, request);
    assert.deepEqual(base, inputs);
    assert.deepEqual(request, { cell: 'A27', values: [0.05] });
    assert.ok(Object.isFrozen(out) && Object.isFrozen(out.points) && Object.isFrozen(out.points[0]));
  });
});

describe('sweep rejects', () => {
  const rejects = (request, code) =>
    assert.throws(() => sweep(inputs, request), { name: 'SweepError', code });
  const range = { cell: 'A27', from: 0, to: 1, count: 3 };

  test('a request of the wrong shape', () => {
    for (const request of [undefined, null, 'A27', [], { ...range, extra: 1 },
      { ...range, values: [1] }]) {
      rejects(request, 'invalid-request');
    }
  });

  test('a cell that is not an input', () => {
    for (const cell of [undefined, 'C50', 'A5', '__proto__']) {
      rejects({ ...range, cell }, 'unknown-input');
    }
  });

  test('bad lists', () => {
    for (const values of [undefined, 'abc', [], [1, NaN], [1, '2'], [1, , 2], [Infinity]]) { // eslint-disable-line no-sparse-arrays
      rejects({ cell: 'A27', values }, 'invalid-values');
    }
  });

  test('bad ranges', () => {
    for (const change of [{ from: NaN }, { to: Infinity }, { from: '0' }, { count: 1 },
      { count: 2.5 }, { count: undefined }]) {
      rejects({ ...range, ...change }, 'invalid-range');
    }
  });

  test('more points than the limit', () => {
    rejects({ ...range, count: MAX_POINTS + 1 }, 'too-many-points');
    rejects({ cell: 'A27', values: new Array(MAX_POINTS + 1).fill(0.05) }, 'too-many-points');
  });

  test('malformed base inputs, as a ModelInputError', () => {
    assert.throws(() => sweep({ ...inputs, A9: NaN }, range), {
      name: 'ModelInputError', code: 'not-finite',
    });
  });
});
