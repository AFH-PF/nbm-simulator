// Validation of a whole Study, as read from a file or from browser storage.
// Both are untrusted. Nothing reaches the store unless all of it passes.

import { INPUT_CELLS } from '../engine/nbm.js';
import { BUILTIN_PARADIGMS } from './builtin.js';
import { evaluate } from './evaluate.js';
import { FileError } from './file-error.js';

export const VERSION = 1;
export const MAX_PARADIGMS = 200;
export const MAX_SCENARIOS = 10_000;
const MAX_NAME = 200;

const SCENARIO_NAME_KEYS = ['scenario.higherRate', 'scenario.higherRateInvestment', 'scenario.investment50'];
const STUDY_NAME_KEYS = ['study.default'];

const invalid = () => {
  throw new FileError('study-invalid');
};
const need = (condition) => condition || invalid();
const isObject = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);
const hasOnly = (value, keys) => isObject(value) && Reflect.ownKeys(value).every((k) => keys.includes(k));
const isYear = (value) => Number.isInteger(value) && value >= 1000 && value <= 9999;
const isName = (value) => typeof value === 'string' && value.trim() !== '' && value.length <= MAX_NAME;
const isId = (value) => typeof value === 'string' && /^[A-Za-z0-9_-]{1,64}$/.test(value)
  && value !== 'comparison';

/** Exactly one of `name` (any text) and `nameKey` (a key the app itself uses). */
function readName(value, allowedKeys) {
  const hasName = Object.hasOwn(value, 'name');
  need(hasName !== Object.hasOwn(value, 'nameKey'));
  if (hasName) {
    need(isName(value.name));
    return { name: value.name };
  }
  need(allowedKeys.includes(value.nameKey));
  return { nameKey: value.nameKey };
}

function readParadigm(value) {
  need(isObject(value) && isId(value.id));
  const builtin = BUILTIN_PARADIGMS.find((p) => p.id === value.id);
  if (builtin) {
    // A file may not pass off other numbers as one of the workbooks.
    need(hasOnly(value, Object.keys(builtin)) && hasOnly(value.inputs, INPUT_CELLS));
    need(['nameKey', 'workbook', 'year', 'baseYear'].every((k) => value[k] === builtin[k]));
    need(INPUT_CELLS.every((cell) => value.inputs[cell] === builtin.inputs[cell]));
    return structuredClone(builtin);
  }
  need(hasOnly(value, ['id', 'name', 'baseYear', 'year', 'inputs']));
  need(isName(value.name) && isYear(value.baseYear));
  need(!Object.hasOwn(value, 'year') || isYear(value.year));
  const run = evaluate(value.inputs);
  need(run.ok);
  return {
    id: value.id, name: value.name, baseYear: value.baseYear,
    ...(Object.hasOwn(value, 'year') && { year: value.year }),
    inputs: run.inputs,
  };
}

// A Scenario's changes are checked one by one and not run through the model:
// the editor lets a person type c and b so that 1 - (c - b) is zero, shows
// that there is no result, and that Scenario must still reopen.
function readScenario(value, paradigmIds) {
  need(hasOnly(value, ['id', 'paradigmId', 'name', 'nameKey', 'changes']));
  need(isId(value.id) && paradigmIds.has(value.paradigmId));
  need(hasOnly(value.changes, INPUT_CELLS));
  const changes = {};
  for (const [cell, number] of Object.entries(value.changes)) {
    need(typeof number === 'number' && Number.isFinite(number));
    changes[cell] = number;
  }
  return { id: value.id, paradigmId: value.paradigmId, ...readName(value, SCENARIO_NAME_KEYS), changes };
}

function readIds(value, allowed) {
  need(Array.isArray(value) && value.length <= allowed.size);
  need(value.every((id) => allowed.has(id)) && new Set(value).size === value.length);
  return [...value];
}

/**
 * @param {unknown} data parsed JSON
 * @returns {object} a new Study state containing only what was validated
 * @throws {FileError} `study-version` or `study-invalid`
 */
export function validateStudy(data) {
  need(isObject(data));
  if (Number.isInteger(data.version) && data.version > VERSION) throw new FileError('study-version');
  need(data.version === VERSION);
  need(hasOnly(data, ['version', 'paradigms', 'scenarios', 'comparison', 'study']));

  need(Array.isArray(data.paradigms) && data.paradigms.length >= 1 && data.paradigms.length <= MAX_PARADIGMS);
  const paradigms = data.paradigms.map(readParadigm);
  const paradigmIds = new Set(paradigms.map((p) => p.id));

  need(Array.isArray(data.scenarios) && data.scenarios.length <= MAX_SCENARIOS);
  const scenarios = data.scenarios.map((s) => readScenario(s, paradigmIds));
  const ids = new Set([...paradigmIds, ...scenarios.map((s) => s.id)]);
  need(ids.size === paradigms.length + scenarios.length);

  need(hasOnly(data.comparison, ['columns']));
  need(hasOnly(data.study, ['name', 'nameKey', 'excluded']));
  return {
    version: VERSION,
    paradigms,
    scenarios,
    comparison: { columns: readIds(data.comparison.columns, ids) },
    study: {
      ...readName(data.study, STUDY_NAME_KEYS),
      excluded: readIds(data.study.excluded, new Set([...ids, 'comparison'])),
    },
  };
}

/** @throws {FileError} */
export function parseStudy(text) {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new FileError('study-not-json');
  }
  return validateStudy(data);
}
