// Validation of a whole Study, as read from a file or from browser storage.
// Both are untrusted. Nothing reaches the store unless all of it passes.

import { INPUT_CELLS } from '../engine/nbm.js';
import { BUILTIN_PARADIGMS, EARLIER_INPUTS } from './builtin.js';
import { WORKBOOK_CURRENCY, isCurrency } from './currency.js';
import { evaluate } from './evaluate.js';
import { FileError } from './file-error.js';

/**
 * Version 2 gave every Paradigm a `currency`. Version 3 added drafts: Paradigms
 * being made in the app, which do not yet have everything. Older files are
 * still read, and everything in a version 1 file is in NOK.
 */
export const VERSION = 3;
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
export const isYear = (value) => Number.isInteger(value) && value >= 1000 && value <= 9999;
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

// A draft may lack its year, price base year, currency and any of its inputs.
// What it does have is checked as in a Paradigm.
function readDraft(value, version) {
  need(version >= 3 && value.draft === true);
  need(hasOnly(value, ['id', 'name', 'baseYear', 'year', 'currency', 'inputs', 'draft']));
  need(isName(value.name) && hasOnly(value.inputs, INPUT_CELLS));
  const given = (key) => Object.hasOwn(value, key);
  need(!given('baseYear') || isYear(value.baseYear));
  need(!given('year') || isYear(value.year));
  need(!given('currency') || isCurrency(value.currency));
  const inputs = {};
  for (const cell of INPUT_CELLS.filter((c) => Object.hasOwn(value.inputs, c))) {
    const number = value.inputs[cell];
    need(typeof number === 'number' && Number.isFinite(number));
    inputs[cell] = number + 0;
  }
  return {
    id: value.id, name: value.name,
    ...Object.fromEntries(['baseYear', 'year', 'currency'].filter(given).map((key) => [key, value[key]])),
    inputs, draft: true,
  };
}

function readParadigm(value, version) {
  need(isObject(value) && isId(value.id));
  // Version 1 has no `currency`, and may not have one.
  const added = version === 1 ? [] : ['currency'];
  const builtin = BUILTIN_PARADIGMS.find((p) => p.id === value.id);
  if (builtin) {
    // A file may not pass off other numbers, or another currency, as one of the workbooks.
    const same = ['nameKey', 'workbook', 'year', 'baseYear', ...added];
    need(hasOnly(value, ['id', 'inputs', ...same]) && hasOnly(value.inputs, INPUT_CELLS));
    need(same.every((k) => value[k] === builtin[k]));
    // The inputs of today, or all of those of an earlier version: never a mix with anything else.
    const known = [{}, ...(EARLIER_INPUTS[builtin.id] ?? [])].map((earlier) => ({ ...builtin.inputs, ...earlier }));
    need(known.some((inputs) => INPUT_CELLS.every((cell) => value.inputs[cell] === inputs[cell])));
    return structuredClone(builtin);
  }
  if (Object.hasOwn(value, 'draft')) return readDraft(value, version);
  need(hasOnly(value, ['id', 'name', 'baseYear', 'year', 'inputs', ...added]));
  need(isName(value.name) && isYear(value.baseYear));
  need(!Object.hasOwn(value, 'year') || isYear(value.year));
  const currency = version === 1 ? WORKBOOK_CURRENCY : value.currency;
  need(isCurrency(currency));
  const run = evaluate(value.inputs);
  need(run.ok);
  return {
    id: value.id, name: value.name, baseYear: value.baseYear, currency,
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
  need([1, 2, VERSION].includes(data.version));
  need(hasOnly(data, ['version', 'paradigms', 'scenarios', 'comparison', 'study']));

  need(Array.isArray(data.paradigms) && data.paradigms.length >= 1 && data.paradigms.length <= MAX_PARADIGMS);
  const paradigms = data.paradigms.map((p) => readParadigm(p, data.version));
  // A draft has no Scenarios and no column: there is nothing to compute from it yet.
  const complete = new Set(paradigms.filter((p) => !p.draft).map((p) => p.id));

  need(Array.isArray(data.scenarios) && data.scenarios.length <= MAX_SCENARIOS);
  const scenarios = data.scenarios.map((s) => readScenario(s, complete));
  need(new Set([...paradigms, ...scenarios].map((item) => item.id)).size === paradigms.length + scenarios.length);
  const ids = new Set([...complete, ...scenarios.map((s) => s.id)]);

  need(hasOnly(data.comparison, ['columns']));
  need(hasOnly(data.study, ['name', 'nameKey', 'excluded', 'fullSheet']));
  // Only there when it is on, so a Study without it is the file it always was.
  need(!Object.hasOwn(data.study, 'fullSheet') || data.study.fullSheet === true);
  // A Study saved before the report and the Comparison shared one selection could leave a column
  // out of the report. Those columns are now left out of the Comparison, which is the same selection.
  const excluded = readIds(data.study.excluded, new Set([...ids, 'comparison']));
  return {
    version: VERSION,
    paradigms,
    scenarios,
    comparison: { columns: readIds(data.comparison.columns, ids).filter((id) => !excluded.includes(id)) },
    study: {
      ...readName(data.study, STUDY_NAME_KEYS),
      excluded: excluded.filter((id) => id === 'comparison'),
      ...(data.study.fullSheet === true && { fullSheet: true }),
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
