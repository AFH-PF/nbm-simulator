// The engine against the three workbooks, plus its contract.

import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, test } from 'node:test';

import { INPUT_CELLS, ModelInputError, RESULT_CELLS, runModel } from '../app/engine/nbm.js';

const root = new URL('../', import.meta.url);
const fixture = (name) =>
  JSON.parse(readFileSync(new URL(`tests/fixtures/${name}.json`, root), 'utf8'));
const NAMES = ['NBM1', 'NBM2', 'NBM2025'];

describe('workbook results, full precision', () => {
  for (const name of NAMES) {
    const { workbook, inputs, expected } = fixture(name);

    test(`${name}.xls: all 45 numeric results are bit-for-bit what Excel stored`, () => {
      const sha256 = createHash('sha256')
        .update(readFileSync(new URL(workbook.file, root)))
        .digest('hex');
      assert.equal(sha256, workbook.sha256, 'fixture was extracted from this exact file');

      assert.equal(Object.keys(expected).length, 45);
      const results = runModel(inputs);
      const wrong = Object.keys(expected)
        .filter((cell) => !Object.is(results[cell], expected[cell]))
        .map((cell) => `${cell}: engine ${results[cell]}, Excel ${expected[cell]}`);
      assert.deepEqual(wrong, []);
    });
  }
});

describe('contract', () => {
  const { inputs } = fixture('NBM1');

  test('takes the 19 inputs of the fixtures', () => {
    assert.equal(INPUT_CELLS.length, 19);
    for (const name of NAMES) {
      assert.deepEqual(Object.keys(fixture(name).inputs), [...INPUT_CELLS]);
    }
  });

  test('returns the 45 results in the order of the workbook formulas', () => {
    // The order is read from the spec's table of formulas, not from the engine.
    const spec = readFileSync(new URL('docs/model-spec.md', root), 'utf8');
    const table = spec
      .split('## Formulas and calculated results')[1]
      .split('## Equations, one section per formula')[0];
    const sheetOrder = [...table.matchAll(/^\| \[([A-E]\d+)\]/gm)]
      .map((match) => match[1])
      .filter((cell) => !['B3', 'B14', 'C59'].includes(cell)); // text results
    assert.equal(sheetOrder.length, 45);
    assert.deepEqual(Object.keys(runModel(inputs)), sheetOrder);
    assert.deepEqual([...RESULT_CELLS], sheetOrder);
  });

  test('does not depend on the order of the input keys', () => {
    const reversed = Object.fromEntries(Object.entries(inputs).reverse());
    assert.deepEqual(runModel(reversed), runModel(inputs));
  });

  test('is pure: input untouched, result frozen, same answer twice', () => {
    const copy = { ...inputs };
    const first = runModel(copy);
    assert.deepEqual(copy, inputs);
    assert.ok(Object.isFrozen(first));
    assert.deepEqual(runModel(copy), first);
  });

  test('the engine imports nothing and uses no DOM or dynamic code', () => {
    const code = readFileSync(new URL('app/engine/nbm.js', root), 'utf8')
      .replace(/^\s*(\/\/|\/?\*).*$/gm, '');
    assert.doesNotMatch(code, /\bimport\b|\brequire\b/);
    assert.doesNotMatch(code, /\b(document|window|navigator|fetch|eval|Function)\b/);
  });
});

describe('invalid input is rejected', () => {
  const { inputs } = fixture('NBM1');
  const rejects = (value, code, cell = null) =>
    assert.throws(
      () => runModel(value),
      (error) => error instanceof ModelInputError && error.code === code && error.cell === cell,
    );

  test('not an object', () => {
    for (const value of [undefined, null, 42, 'A6', true, []]) rejects(value, 'not-an-object');
  });

  test('any one input missing', () => {
    for (const cell of INPUT_CELLS) {
      const partial = { ...inputs };
      delete partial[cell];
      rejects(partial, 'missing-input', cell);
    }
  });

  test('an inherited value does not count as an input', () => {
    const { A6, ...rest } = inputs;
    rejects(Object.assign(Object.create({ A6 }), rest), 'missing-input', 'A6');
  });

  test('wrong type, with no coercion', () => {
    for (const bad of ['0.06', '', null, undefined, true, 6n, [0.06], {}]) {
      rejects({ ...inputs, A27: bad }, 'not-a-number', 'A27');
    }
  });

  test('NaN and infinities', () => {
    for (const bad of [NaN, Infinity, -Infinity]) {
      rejects({ ...inputs, A9: bad }, 'not-finite', 'A9');
    }
  });

  test('unknown keys, including formula cells and __proto__', () => {
    rejects({ ...inputs, C50: 1 }, 'unknown-input');
    rejects({ ...inputs, a6: 1 }, 'unknown-input');
    rejects({ ...inputs, [Symbol('A6')]: 1 }, 'unknown-input');
    rejects(JSON.parse(`{"__proto__": 1}`), 'unknown-input');
  });

  test('error messages do not echo untrusted keys or values', () => {
    const marker = '<img src=x>';
    for (const value of [{ ...inputs, [marker]: 1 }, { ...inputs, A6: marker }]) {
      assert.throws(() => runModel(value), (error) => !error.message.includes(marker));
    }
  });
});

describe('divisors (spec, "Divisors")', () => {
  const { inputs } = fixture('NBM1');
  const undefinedCells = (changes) => {
    const results = runModel({ ...inputs, ...changes });
    for (const value of Object.values(results)) {
      assert.ok(value === null || Number.isFinite(value), 'never NaN or Infinity');
    }
    return RESULT_CELLS.filter((cell) => results[cell] === null);
  };
  const check = (changes, cells) =>
    assert.deepEqual(undefinedCells(changes), RESULT_CELLS.filter((c) => cells.includes(c)));

  // Everything that reads C44, directly or through C53.
  const fromC53 = ['C39', 'C40', 'C48', 'C49', 'C52', 'C53', 'C61', 'D71'];
  const fromC44 = [
    'C35', 'C42', 'C43', 'C44', 'C45', 'C46', 'C51', 'C62', 'C63', 'A71', 'A75', 'E75',
    ...fromC53,
  ];

  test('1 - (c - b) = 0: C37, C50 and everything downstream', () => {
    check({ A29: 1, A30: 0 }, [
      'C37', 'C50', 'C54', 'C55', 'C56', 'C57', 'C58', 'C60', 'C64', 'C65', 'C66', 'C67', 'C71',
      ...fromC44,
    ]);
  });

  test('1 - profit margin = 0: C38, C57', () => {
    check({ A28: 1 }, ['C38', 'C57']);
  });

  test('population = 0: C43, C60, C61, C67', () => {
    check({ A6: 0 }, ['C43', 'C60', 'C61', 'C67']);
  });

  test('labour force = 0: C46, C57', () => {
    check({ A7: 0 }, ['C46', 'C57']);
  });

  test('productivity = 0: C39, C53 and what reads them', () => {
    check({ A8: 0 }, fromC53);
  });

  test('labour cost = 0: C44 and everything downstream', () => {
    check({ A9: 0 }, fromC44);
  });

  // Small round inputs that give C50 = 100 exactly.
  const round = Object.fromEntries(INPUT_CELLS.map((cell) => [cell, 0]));
  Object.assign(round, { A6: 10, A7: 10, A8: 1, A9: 1, A23: 100, A29: 0.5, A30: 0.5 });

  test('employment = 0: C35, C53 and what reads C53', () => {
    check({ ...round, A22: 100, A27: 1 }, ['C35', ...fromC53]);
  });

  test('nominal net product = 0 (so price level = 0): C63, C39, C40, C48, C61', () => {
    check({ ...round, A23: 0, A22: -100, A27: 1 }, ['C63', 'C39', 'C40', 'C48', 'C61']);
  });

  test('overflow gives null, not Infinity', () => {
    const cells = undefinedCells({ A7: 1e200, A8: 1e200 });
    assert.ok(cells.includes('C47'));
  });
});

describe('the five findings are reproduced, not corrected (spec, "Findings for review")', () => {
  test('1. C39 stays below the employment effect the model itself produces', () => {
    const published = { NBM1: [4781, 6807], NBM2: [814, 1072], NBM2025: [842, 1119] };
    for (const name of NAMES) {
      const { inputs } = fixture(name);
      const before = runModel(inputs);
      const after = runModel({ ...inputs, A12: inputs.A12 + 1e9 });
      assert.deepEqual(
        [Math.round(before.C39 * 1e9), Math.round(after.C44 - before.C44)],
        published[name],
        name,
      );
    }
  });

  test('2. C60 is nominal despite its "real" label', () => {
    for (const name of NAMES) {
      const { inputs } = fixture(name);
      const r = runModel(inputs);
      assert.equal(r.C60, r.C50 / inputs.A6);
      assert.notEqual(r.C60, r.C61);
    }
  });

  test('3. C36 includes inventory accumulation', () => {
    const { inputs } = fixture('NBM1');
    const withInventories = runModel(inputs);
    const without = runModel({ ...inputs, A19: 0 });
    assert.equal(withInventories.C36 - without.C36, inputs.A19);
  });

  test('4. C33 is typed text: the engine computes no data test', () => {
    assert.ok(!RESULT_CELLS.includes('C33'));
    const nonsense = Object.fromEntries(INPUT_CELLS.map((cell) => [cell, -1]));
    assert.ok(!('C33' in runModel(nonsense)));
  });

  test('5. the base-year labels play no part: A5, B5 and C5 are not inputs', () => {
    const { inputs } = fixture('NBM2025');
    for (const cell of ['A5', 'B5', 'C5']) {
      assert.throws(() => runModel({ ...inputs, [cell]: 1985 }), { code: 'unknown-input' });
    }
  });
});
