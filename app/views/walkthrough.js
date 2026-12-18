// The walkthrough of the Learn screen: the competition test on the 1990 economy. No DOM
// here. It calculates on the built-in Paradigm NBM1 and never touches the
// open Study.

import { BUILTIN_PARADIGMS } from '../study/builtin.js';
import { evaluate } from '../study/evaluate.js';
import { editableText, parseTyped } from './format.js';

export const PARADIGM = BUILTIN_PARADIGMS.find((p) => p.id === 'NBM1');
const CELL = 'A28';
const POINT = 0.01; // one percentage point, in model units

/** The claims shown in each step, in order. The number of entries is the number of steps. */
export const STEPS = Object.freeze([
  { id: 'meet', claims: ['S04'] },
  { id: 'predict', claims: [] },
  { id: 'run', claims: [] },
  { id: 'same', claims: [] },
  { id: 'why', claims: ['S03', 'S05'] },
  { id: 'limits', claims: ['S16', 'R03', 'R04', 'A01'] },
]);

export const PREDICTIONS = ['down', 'same', 'up'];
export const CANDIDATES = ['C44', 'C50', 'C53'];
export const UNCHANGED = 'C50';

export const newWalk = () => ({ step: 0, prediction: null, text: null, answer: null, done: false });

export const startText = (locale) => editableText(CELL, PARADIGM.inputs[CELL], locale);
export const loweredText = (locale) => editableText(CELL, PARADIGM.inputs[CELL] - POINT, locale);

/**
 * The test as it stands: the economy before, and after if the margin typed so
 * far can be run. `state` is 'untouched', 'invalid' or 'ran'.
 */
export function readTest(text, locale) {
  const before = evaluate(PARADIGM.inputs);
  if (text === null) return { state: 'untouched', before };
  const value = parseTyped(text, 'fractionAsPercent', locale);
  if (value === null) return { state: 'invalid', before };
  if (editableText(CELL, value, locale) === startText(locale)) return { state: 'untouched', before };
  const after = evaluate({ ...PARADIGM.inputs, [CELL]: value });
  if (!after.ok || after.results.C46 === null) return { state: 'invalid', before };
  return { state: 'ran', before, after };
}

export function direction(test) {
  const change = test.after.results.C46 - test.before.results.C46;
  if (change === 0) return 'same';
  return change > 0 ? 'up' : 'down';
}

/** The profit given up or gained, and the work-years that changes. */
export function explainJobs(test) {
  const margin = test.before.inputs[CELL] - test.after.inputs[CELL];
  return {
    less: margin > 0,
    amount: Math.abs(margin) * test.before.results.C50,
    jobs: Math.abs(test.after.results.C44 - test.before.results.C44),
  };
}

/** Whether the person has done what the current step asks for. */
export function canContinue(walk, locale) {
  switch (STEPS[walk.step].id) {
    case 'predict': return PREDICTIONS.includes(walk.prediction);
    case 'run': return readTest(walk.text, locale).state === 'ran';
    case 'same': return CANDIDATES.includes(walk.answer) && readTest(walk.text, locale).state === 'ran';
    case 'why': return readTest(walk.text, locale).state === 'ran';
    default: return true;
  }
}
