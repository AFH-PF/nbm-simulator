// Forward and inverse runs, and the guard against a near-zero 1 - (c - b).

import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { describe, test } from 'node:test';

import { forwardRun, GoalSeekError, goalSeek } from '../app/engine/goal-seek.js';
import { INPUT_CELLS, ModelInputError, runModel } from '../app/engine/nbm.js';
import { MIN_MULTIPLIER_DIVISOR, validateInputs } from '../app/engine/validate.js';

const inputsOf = (name) =>
  JSON.parse(readFileSync(new URL(`fixtures/${name}.json`, import.meta.url), 'utf8')).inputs;

const nbm1 = inputsOf('NBM1');
const nbm2 = inputsOf('NBM2');
const nbm2025 = inputsOf('NBM2025');
const at1990 = { ...nbm1, A27: 0.0688 };
const at2027 = { ...nbm2, A27: 0.0444577614 };
const unemployment = { target: 'C46', value: 1.5, instrument: 'A18' };

const close = (actual, expected, relative = 1e-9) =>
  assert.ok(
    Math.abs(actual - expected) <= relative * Math.max(1, Math.abs(expected)),
    `${actual} is not close to ${expected}`,
  );

describe('goal seek: the published targets', () => {
  const cases = [
    { method: 'auto', used: 'closed-form', bracket: undefined },
    { method: 'bracketed', used: 'bracketed', bracket: [0, 5e12] },
  ];

  for (const { method, used, bracket } of cases) {
    const request = { ...unemployment, method, ...(bracket && { bracket }) };

    test(`NBM1 at 6.88%: 1.50% unemployment needs NOK 48,192,891,949 (${used})`, () => {
      const run = goalSeek(at1990, request);
      assert.equal(run.method, used);
      assert.equal(Math.round(run.instrument.change), 48_192_891_949);
      close(run.after.results.C46, 1.5);
      assert.equal(Math.round(run.after.results.C44), 2_109_870);
    });

    test(`NBM2 at 4.44577614%: 1.50% unemployment needs NOK 115.990339 bn (${used})`, () => {
      const run = goalSeek(at2027, request);
      assert.equal(run.method, used);
      assert.equal((run.instrument.change / 1e9).toFixed(6), '115.990339');
      close(run.after.results.C46, 1.5);
      assert.equal(Math.round(run.after.results.C44), 2_759_970);
    });
  }

  test('NBM2 at 4.45% as displayed needs NOK 116.781682 bn (report p. 11)', () => {
    const run = goalSeek({ ...nbm2, A27: 0.0445 }, unemployment);
    assert.equal((run.instrument.change / 1e9).toFixed(6), '116.781682');
  });
});

describe('forward and inverse runs side by side (report p. 7)', () => {
  test('forward: NOK 48.23 bn added gives 1.4882% unemployment', () => {
    const run = forwardRun(at1990, { A18: at1990.A18 + 48.23e9 });
    assert.equal(run.before.results.C46.toFixed(3), '16.815');
    assert.equal(run.after.results.C46.toFixed(4), '1.4882');
    assert.equal(Math.round(run.after.results.C44), 2_110_123);
  });

  test('inverse: the solution, run forward, gives the target', () => {
    const inverse = goalSeek(at1990, unemployment);
    const forward = forwardRun(at1990, { A18: inverse.instrument.to });
    assert.deepEqual(forward, { before: inverse.before, after: inverse.after });
    assert.equal(forward.after.results.C46.toFixed(4), '1.5000');
  });

  test('a forward run with no changes is the baseline twice', () => {
    const run = forwardRun(nbm1, {});
    assert.deepEqual(run.after, run.before);
    assert.deepEqual(run.before.results, runModel(nbm1));
  });

  test('neither run touches the objects it is given; results are frozen', () => {
    const inputs = { ...at1990 };
    const changes = { A18: 2e11 };
    const run = forwardRun(inputs, changes);
    goalSeek(inputs, unemployment);
    assert.deepEqual(inputs, at1990);
    assert.deepEqual(changes, { A18: 2e11 });
    assert.ok(Object.isFrozen(run.after.inputs) && Object.isFrozen(run.after.results));
  });

  test('a forward run validates its changes', () => {
    for (const [changes, code] of [
      [null, 'not-an-object'],
      [[], 'not-an-object'],
      [{ C50: 1 }, 'unknown-input'],
      [{ A18: '1' }, 'not-a-number'],
      [{ A18: Infinity }, 'not-finite'],
    ]) {
      assert.throws(() => forwardRun(nbm1, changes), { name: 'ModelInputError', code });
    }
  });
});

describe('closed forms', () => {
  // For each instrument, move it by a known amount, read the target there, then
  // ask goal seek for that target from the unmoved inputs. It must find the move.
  const demand = ['A10', 'A11', 'A12', 'A14', 'A17', 'A18', 'A19', 'A20', 'A23', 'A25'];
  const instruments = {
    C50: [...demand, 'A29', 'A30'],
    C44: [...demand, 'A29', 'A30', 'A9', 'A22', 'A27', 'A28'],
    C45: [...demand, 'A29', 'A30', 'A7', 'A9', 'A22', 'A27', 'A28'],
    C46: [...demand, 'A29', 'A30', 'A7', 'A9', 'A22', 'A27', 'A28'],
    C51: [...demand, 'A29', 'A30', 'A8', 'A9', 'A22', 'A27', 'A28'],
  };

  for (const [target, cells] of Object.entries(instruments)) {
    test(`${target}: every instrument that moves it, in all three workbooks`, () => {
      for (const inputs of [nbm1, nbm2, nbm2025]) {
        for (const cell of cells) {
          const moved = inputs[cell] * 1.03;
          const value = runModel({ ...inputs, [cell]: moved })[target];
          const run = goalSeek(inputs, { target, value, instrument: cell });
          assert.equal(run.method, 'closed-form');
          close(run.instrument.to, moved, 1e-7);
        }
      }
    });

    test(`${target}: every other instrument is refused as having no effect`, () => {
      for (const cell of INPUT_CELLS.filter((c) => !cells.includes(c))) {
        assert.throws(
          () => goalSeek(nbm1, { target, value: 1, instrument: cell }),
          { name: 'GoalSeekError', code: 'no-effect' },
          cell,
        );
      }
    });
  }

  test('the cells that display C44, C45 and C50 use the same closed forms', () => {
    const results = runModel(nbm1);
    for (const [display, source] of [
      ['A71', 'C44'], ['E75', 'C44'], ['A75', 'C45'], ['C71', 'C50'],
    ]) {
      const value = results[source] * 1.01;
      assert.deepEqual(
        goalSeek(nbm1, { target: display, value, instrument: 'A18' }).instrument,
        goalSeek(nbm1, { target: source, value, instrument: 'A18' }).instrument,
      );
    }
  });

  test('a bracket limits the accepted solution', () => {
    assert.equal(
      goalSeek(at1990, { ...unemployment, bracket: [1e11, 2e11] }).method,
      'closed-form',
    );
    assert.throws(
      () => goalSeek(at1990, { ...unemployment, bracket: [0, 1.5e11] }),
      { code: 'outside-bracket' },
    );
  });
});

describe('bracketed solver', () => {
  const cases = [
    ['C53', 'A18', [5e10, 3e11]], // price level
    ['C61', 'A12', [5e10, 3e11]], // real net product per resident
    ['C56', 'A23', [1e11, 6e11]], // net financial investment abroad
    ['C63', 'A28', [0.01, 0.3]], // labour share
    ['C35', 'A27', [0.01, 0.1]], // capital intensity
    ['C37', 'A29', [0.5, 0.9]], // multiplier, with c as instrument
    ['C54', 'A30', [0.2, 0.6]], // imports, with b as instrument
  ];

  for (const [target, instrument, bracket] of cases) {
    test(`${target} by ${instrument}`, () => {
      const moved = nbm1[instrument] * 1.03;
      const value = runModel({ ...nbm1, [instrument]: moved })[target];
      const run = goalSeek(nbm1, { target, value, instrument, bracket });
      assert.equal(run.method, 'bracketed');
      close(run.instrument.to, moved, 1e-7);
    });
  }

  test('a solution at either end of the bracket is found', () => {
    const value = runModel(nbm1).C53;
    for (const bracket of [[nbm1.A18, 3e11], [5e10, nbm1.A18]]) {
      const run = goalSeek(nbm1, { target: 'C53', value, instrument: 'A18', bracket });
      assert.equal(run.instrument.to, nbm1.A18);
    }
  });
});

describe('goal seek says why it has no answer', () => {
  const refuses = (inputs, request, code) =>
    assert.throws(
      () => goalSeek(inputs, request),
      (error) => error instanceof GoalSeekError && error.code === code,
    );

  test('malformed requests', () => {
    for (const request of [undefined, null, 'C46', [], { ...unemployment, extra: 1 },
      { ...unemployment, method: 'guess' }]) {
      refuses(nbm1, request, 'invalid-request');
    }
  });

  test('targets and instruments that are not cells of the right kind', () => {
    for (const target of [undefined, 'A18', 'C33', 'B3', '__proto__', 'toString']) {
      refuses(nbm1, { ...unemployment, target }, 'unknown-target');
    }
    for (const instrument of [undefined, 'C46', 'A5', '__proto__', 'constructor']) {
      refuses(nbm1, { ...unemployment, instrument }, 'unknown-instrument');
    }
  });

  test('target values that are not finite numbers', () => {
    for (const value of [undefined, null, '1.5', NaN, Infinity, -Infinity]) {
      refuses(nbm1, { ...unemployment, value }, 'invalid-target-value');
    }
  });

  test('brackets that are not two finite numbers in increasing order', () => {
    for (const bracket of [5, [], [1], [1, 2, 3], [2, 1], [1, 1], [0, Infinity], [NaN, 1],
      ['0', '1']]) {
      refuses(nbm1, { ...unemployment, bracket }, 'invalid-bracket');
    }
  });

  test('a numeric target without a bracket', () => {
    refuses(nbm1, { target: 'C53', value: 1.3, instrument: 'A18' }, 'bracket-required');
  });

  test('closed form demanded where there is none', () => {
    refuses(nbm1, { target: 'C53', value: 1.3, instrument: 'A18', method: 'closed-form' },
      'no-closed-form');
  });

  test('no solution inside the bracket', () => {
    refuses(nbm1, { ...unemployment, method: 'bracketed', bracket: [0, 1e9] }, 'no-solution');
  });

  test('no finite solution at all', () => {
    refuses(nbm1, { target: 'C46', value: 100, instrument: 'A7' }, 'no-solution');
    refuses(nbm1, { target: 'C44', value: 0, instrument: 'A9' }, 'no-solution');
  });

  test('target undefined inside the bracket', () => {
    refuses({ ...nbm1, A6: 0 }, { target: 'C61', value: 1, instrument: 'A12',
      bracket: [5e10, 3e11] }, 'target-undefined');

    // Defined at both ends, but employment is exactly zero at the midpoint.
    const inputs = Object.fromEntries(INPUT_CELLS.map((cell) => [cell, 0]));
    Object.assign(inputs, { A6: 10, A7: 10, A8: 1, A9: 1, A23: 100, A29: 0.5, A30: 0.5 });
    refuses({ ...inputs, A22: 100 }, { target: 'C53', value: 0.5, instrument: 'A27',
      bracket: [0.5, 1.5] }, 'target-undefined');
  });

  test('target undefined at the closed-form solution', () => {
    refuses({ ...nbm1, A7: 0 }, unemployment, 'target-undefined');
    refuses({ ...nbm1, A9: 0 }, unemployment, 'target-undefined');
  });

  test('a sign change across a discontinuity is not reported as a solution', () => {
    // Employment passes through zero at a margin of 0.999, so the price level jumps
    // there from large and positive to large and negative. It is above 10 on one
    // side and negative on the other: it is never 0.5.
    const inputs = Object.fromEntries(INPUT_CELLS.map((cell) => [cell, 0]));
    Object.assign(inputs, {
      A6: 10, A7: 10, A8: 1, A9: 1, A22: 0.1, A23: 100, A27: 1, A29: 0.5, A30: 0.5,
    });
    refuses(inputs, { target: 'C53', value: 0.5, instrument: 'A28',
      bracket: [0.9, 0.9995] }, 'target-not-reached');
  });
});

describe('near-zero 1 - (c - b)', () => {
  const at = (A29, A30) => ({ ...nbm1, A29, A30 });
  const rejected = { name: 'ModelInputError', code: 'near-zero-multiplier-divisor' };

  test('the case guarded against: the core gives a finite, meaningless result', () => {
    const results = runModel(at(1, 1e-12));
    assert.ok(Number.isFinite(results.C37) && Math.abs(results.C37) > 1e11);
  });

  test('the core is unchanged: exactly zero is still null, not an exception', () => {
    assert.equal(runModel(at(1, 0)).C50, null);
  });

  test('validation rejects zero and near zero, from either side', () => {
    for (const b of [0, 1e-12, -1e-12, 9e-7, -9e-7]) {
      assert.throws(() => validateInputs(at(1, b)), rejected, `b = ${b}`);
    }
  });

  test('validation accepts divisors outside the limit, including negative ones', () => {
    for (const b of [2 * MIN_MULTIPLIER_DIVISOR, -2 * MIN_MULTIPLIER_DIVISOR, 0.4, -0.5]) {
      assert.deepEqual(validateInputs(at(1, b)), at(1, b));
    }
  });

  test('validation accepts all three workbooks', () => {
    for (const inputs of [nbm1, nbm2, nbm2025]) assert.deepEqual(validateInputs(inputs), inputs);
  });

  test('validation still applies the checks of the core', () => {
    assert.throws(() => validateInputs(null), { code: 'not-an-object' });
    assert.throws(() => validateInputs({ ...nbm1, A29: '0.7' }), { code: 'not-a-number' });
  });

  test('goal seek refuses to start from near-zero inputs', () => {
    assert.throws(() => goalSeek(at(1, 1e-12), unemployment), rejected);
  });

  test('a forward run refuses to start from, or move to, near-zero inputs', () => {
    assert.throws(() => forwardRun(at(1, 1e-12), {}), rejected);
    assert.throws(() => forwardRun(nbm1, { A29: 1.4 }), rejected);
  });

  test('a closed-form solution for c or b inside the limit is refused', () => {
    // Choose the net product that these inputs have only when c - b is almost 1.
    for (const instrument of ['A29', 'A30']) {
      const near = instrument === 'A29' ? 1 + nbm1.A30 - 1e-8 : nbm1.A29 - 1 + 1e-8;
      const value = runModel({ ...nbm1, [instrument]: near }).C50;
      assert.throws(
        () => goalSeek(nbm1, { target: 'C50', value, instrument }),
        { name: 'GoalSeekError', code: 'near-zero-multiplier-divisor' },
        instrument,
      );
    }
  });

  test('a bracket for c or b that reaches or straddles the pole is refused', () => {
    for (const [instrument, bracket] of [
      ['A29', [0.5, 2]], ['A29', [0.5, 1.4]], ['A29', [1.4, 2]],
      ['A30', [-1, 0.5]], ['A30', [-0.3, 0.5]],
    ]) {
      assert.throws(
        () => goalSeek(nbm1, { target: 'C53', value: 1.3, instrument, bracket }),
        { name: 'GoalSeekError', code: 'near-zero-multiplier-divisor' },
        `${instrument} in [${bracket}]`,
      );
    }
  });
});

describe('the new engine modules', () => {
  test('import only from the engine and use no DOM or dynamic code', () => {
    const dir = new URL('../app/engine/', import.meta.url);
    const files = readdirSync(dir);
    for (const file of ['goal-seek.js', 'sweep.js', 'validate.js']) {
      assert.ok(files.includes(file));
      const code = readFileSync(new URL(file, dir), 'utf8')
        .replace(/^\s*(\/\/|\/?\*).*$/gm, '')
        .replace(/\/\/.*$/gm, '');
      for (const [, path] of code.matchAll(/\bfrom\s+'([^']+)'/g)) {
        assert.match(path, /^\.\/[a-z-]+\.js$/, file);
      }
      assert.doesNotMatch(code, /\brequire\b|\bimport\s*\(/, file);
      assert.doesNotMatch(code, /\b(document|window|navigator|fetch|eval|Function)\b/, file);
    }
  });

  test('errors are ModelInputError or GoalSeekError, with no input text in them', () => {
    const marker = '<img src=x>';
    for (const [inputs, request] of [
      [{ ...nbm1, [marker]: 1 }, unemployment],
      [nbm1, { ...unemployment, target: marker }],
      [nbm1, { ...unemployment, [marker]: 1 }],
    ]) {
      assert.throws(() => goalSeek(inputs, request), (error) =>
        (error instanceof ModelInputError || error instanceof GoalSeekError)
        && !error.message.includes(marker));
    }
  });
});
