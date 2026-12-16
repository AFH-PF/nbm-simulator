// Things worth a second look. These are warnings only: the numbers are always
// calculated and shown. Not workbook formulas, and not part of the core.

/** Instruments for which a solved value below zero makes no sense. */
const NEVER_NEGATIVE = {
  A9: 'negative-wage',
  A18: 'negative-investment',
  A25: 'negative-imports',
};

/** Warning codes for one evaluated set of inputs. */
export function warningsFor(inputs, results) {
  const codes = [];
  if (inputs.A29 - inputs.A30 > 1) codes.push('propensities-above-one');
  if (results.C46 !== null && results.C46 < 0) codes.push('unemployment-below-zero');
  if (inputs.A9 < 0) codes.push('negative-wage');
  return codes;
}

/** Warning codes for a goal-seek answer. */
export function warningsForSolution(solution) {
  const codes = new Set(warningsFor(solution.after.inputs, solution.after.results));
  const { cell, to } = solution.instrument;
  if (to < 0 && Object.hasOwn(NEVER_NEGATIVE, cell)) codes.add(NEVER_NEGATIVE[cell]);
  return [...codes];
}
