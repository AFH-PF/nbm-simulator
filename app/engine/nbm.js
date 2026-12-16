// J. H. Østmoe's National Budgeting Model: the 45 numeric formulas of sheet `NBM`.
//
// Reference: docs/model-spec.md. Each line below is the formula "as stored" in
// the workbooks, with the same operations and parentheses, so that results are
// bit-for-bit those of Excel. Algebraically equal rewrites can change the last
// digits: do not simplify, reorder or "correct" anything here. That includes
// what the spec lists under "Findings for review" (C39, C60, C36, C33, labels).
//
// No DOM, no imports, no user-facing text.

/** The 19 economic inputs, by cell address, in sheet order. */
export const INPUT_CELLS = Object.freeze([
  'A6', 'A7', 'A8', 'A9', 'A10', 'A11', 'A12', 'A14',
  'A17', 'A18', 'A19', 'A20', 'A22', 'A23', 'A25',
  'A27', 'A28', 'A29', 'A30',
]);

/** The 45 numeric formula cells, in sheet order. */
export const RESULT_CELLS = Object.freeze([
  'A13', 'A15', 'A16', 'A21', 'A24', 'A26', 'A31',
  'C35', 'C36', 'C37', 'C38', 'C39', 'C40',
  'C42', 'C43', 'C44', 'C45', 'C46', 'C47', 'C48', 'C49',
  'C50', 'C51', 'C52', 'C53', 'C54', 'C55', 'C56', 'C57', 'C58',
  'C60', 'C61', 'C62', 'C63', 'C64', 'C65', 'C66', 'C67',
  'A71', 'C71', 'D71', 'E71',
  'A75', 'C75', 'E75',
]);

/**
 * Thrown when the input object is not usable. `code` is a stable identifier for
 * the views to translate; `cell` is set only when it is one of INPUT_CELLS.
 */
export class ModelInputError extends Error {
  constructor(code, cell = null) {
    super(cell === null ? code : `${code}: ${cell}`);
    this.name = 'ModelInputError';
    this.code = code;
    this.cell = cell;
  }
}

function readInputs(inputs) {
  if (typeof inputs !== 'object' || inputs === null || Array.isArray(inputs)) {
    throw new ModelInputError('not-an-object');
  }
  if (Reflect.ownKeys(inputs).some((key) => !INPUT_CELLS.includes(key))) {
    throw new ModelInputError('unknown-input');
  }
  const values = {};
  for (const cell of INPUT_CELLS) {
    if (!Object.hasOwn(inputs, cell)) throw new ModelInputError('missing-input', cell);
    const value = inputs[cell];
    if (typeof value !== 'number') throw new ModelInputError('not-a-number', cell);
    if (!Number.isFinite(value)) throw new ModelInputError('not-finite', cell);
    values[cell] = value;
  }
  return values;
}

// JavaScript returns Infinity for x/0, and a later x/Infinity would turn that
// back into a finite, wrong number. NaN instead propagates to every dependent
// cell, as #DIV/0! does in Excel.
function div(numerator, divisor) {
  return divisor === 0 || !Number.isFinite(divisor) ? NaN : numerator / divisor;
}

// An overflowing cell is an error too (#NUM! in Excel).
function finite(value) {
  return Number.isFinite(value) ? value : NaN;
}

/**
 * Run the model.
 *
 * @param {Object<string, number>} inputs exactly the keys in INPUT_CELLS, all
 *   finite numbers. Money in NOK, rates and margins as fractions (0.06 = 6%).
 * @returns {Readonly<Object<string, number|null>>} the keys in RESULT_CELLS, in
 *   that order. C43, C46 and C63 are percentages. A result is `null` where it is
 *   undefined for these inputs (division by zero or overflow, directly or in a
 *   cell it depends on).
 * @throws {ModelInputError}
 */
export function runModel(inputs) {
  const { A6, A7, A8, A9, A10, A11, A12, A14, A17, A18, A19, A20, A22, A23, A25,
    A27, A28, A29, A30 } = readInputs(inputs);

  // Sheet order is not evaluation order (C35 reads C44, for example), so the
  // cells are computed in the order given under "Evaluation" in the spec and
  // returned in sheet order.

  // 1. From inputs only
  const A13 = finite(A29 * A11);
  const A15 = finite(A29 * A10);
  const A16 = finite(A12 - (A29 * A11) + A14 + (A29 * A10));
  const A21 = finite(A17 + A18 + A19 - A20);
  const A24 = finite(A30 * A10);
  const A26 = finite((A30 * A10) + A25);
  const A31 = finite(A29 - A30);

  // 2.
  const C36 = finite((A21 + A22));
  const C37 = finite(div(1, 1 - A31));
  const C38 = finite((div(1, 1 - A28)));
  const C47 = finite(A8 * A7);

  // 3. Nominal net product
  const C50 = finite(div(A16 + A21 + A23 - A26, 1 - A31));

  // 4. From C50 and inputs
  const C54 = finite(A26 + A30 * C50);
  const C55 = finite(A23 - C54);
  const C56 = finite(A23 - C54 + A10);
  const C57 = finite((1 - A29 + A30) * ((div((A9 + (A27 * div(A22, A7))) * A7, 1 - A28)) - C50));
  const C58 = finite(C50 - A21 - A23 + C54);
  const C60 = finite((div(C50, A6)));
  const C64 = finite(C50 + A10);
  const C65 = finite(C50 + A10 - A11);
  const C66 = finite(C58 - A12);
  const C67 = finite(div(C66, A6));
  const C71 = C50;

  // 5. Employment
  const C44 = finite(div((C50 * (1 - A28)) - (A27 * A22), A9));

  // 6. From C44
  const C45 = finite(A7 - C44);
  const C46 = finite(div(100 * (A7 - C44), A7));
  const C51 = finite(A8 * C44);
  const C53 = finite(div(C50, A8 * C44));
  const C35 = finite(div(A22, C44));
  const C42 = finite((A6 - C44));
  const C43 = finite(div(100 * (A6 - C44), A6));
  const C62 = finite(A9 * C44);
  const C63 = finite(div(100 * (A9 * C44), C50));
  const A71 = C44;
  const E75 = C44;

  // 7. From C53
  const C39 = finite((div(div(1, A8 * (1 - A31)), C53)));
  const C40 = finite(1000000 * C39);
  const C48 = finite(C47 - div(C50, C53));
  const C49 = finite(C53 * A8 * A7);
  const C52 = finite((C47 * C53) - C50);
  const C61 = finite(div(C50, C53 * A6));
  const D71 = C53;

  // 8. Remaining displays
  const E71 = A8;
  const C75 = A7;
  const A75 = C45;

  const values = {
    A13, A15, A16, A21, A24, A26, A31,
    C35, C36, C37, C38, C39, C40,
    C42, C43, C44, C45, C46, C47, C48, C49,
    C50, C51, C52, C53, C54, C55, C56, C57, C58,
    C60, C61, C62, C63, C64, C65, C66, C67,
    A71, C71, D71, E71,
    A75, C75, E75,
  };
  const results = {};
  for (const address of RESULT_CELLS) {
    results[address] = Number.isNaN(values[address]) ? null : values[address];
  }
  return Object.freeze(results);
}
