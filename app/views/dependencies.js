// Which inputs each result is computed from, read off the workbook formulas of
// docs/model-spec.md (equations-data.js). While a Paradigm is being made, a
// result is shown once all of its inputs have a value. tests/draft.test.js
// proves the lists against the engine.

import { INPUT_CELLS, RESULT_CELLS } from '../engine/nbm.js';
import { FORMULAS } from './equations-data.js';

const TREES = Object.fromEntries(FORMULAS.map((formula) => [formula.cell, formula.tree]));

// A tree is a cell address, a number, or [operator, left, right]. A cell that
// is not an input has a formula of its own, which is followed.
function collect(tree, into) {
  if (Array.isArray(tree)) {
    collect(tree[1], into);
    collect(tree[2], into);
  } else if (typeof tree === 'string') {
    if (INPUT_CELLS.includes(tree)) into.add(tree);
    else collect(TREES[tree], into);
  }
  return into;
}

/** The inputs of each result, in sheet order. */
export const DEPENDENCIES = Object.freeze(Object.fromEntries(RESULT_CELLS.map((cell) => {
  const used = collect(TREES[cell], new Set());
  return [cell, Object.freeze(INPUT_CELLS.filter((input) => used.has(input)))];
})));

/** The results from those that need the fewest inputs to those that need the most; in sheet order where equal. */
export const RESULT_ORDER = Object.freeze([...RESULT_CELLS]
  .sort((a, b) => DEPENDENCIES[a].length - DEPENDENCIES[b].length));

/** Whether every input that a result is computed from has a value in `inputs`. */
export const isKnown = (cell, inputs) => DEPENDENCIES[cell].every((input) => Object.hasOwn(inputs, input));
