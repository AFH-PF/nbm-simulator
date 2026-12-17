// Numbers as text, and text as numbers. A role chooses the precision and a
// language chooses the separators. Neither changes a value.

import { KIND } from './fields.js';

const MINUS = '−';
const DECIMALS = {
  //                  insider academic student public
  money: [6, 3, 1, 0],
  baseMoney: [6, 3, 1, 0],
  persons: [3, 0, 0, 0],
  workYears: [3, 0, 0, 0],
  baseNokPerWorkYear: [2, 0, 0, 0],
  nokPerWorkYear: [2, 0, 0, 0],
  nokPerResident: [2, 0, 0, 0],
  baseNokPerResident: [2, 0, 0, 0],
  fractionAsPercent: [4, 2, 2, 1],
  percent: [4, 2, 2, 1],
  ratio: [6, 4, 2, 2],
  effect: [6, 3, 2, 1],
  perMillion: [6, 4, 2, 2],
};
export const ROLES = ['insider', 'academic', 'student', 'public'];

/** Powers of ten between the unit a person reads and the unit the model uses. */
const SHIFT = { money: 9, baseMoney: 9, fractionAsPercent: -2 };

function toDisplayUnit(value, kind) {
  if (kind === 'fractionAsPercent') return value * 100;
  return value / 10 ** (SHIFT[kind] ?? 0);
}

function localise(plain, locale, grouped) {
  const [whole, fraction] = plain.split('.');
  const integer = grouped ? whole.replace(/\B(?=(\d{3})+(?!\d))/g, locale.group) : whole;
  return fraction === undefined ? integer : integer + locale.decimal + fraction;
}

function magnitude(x, kind, role, locale) {
  const decimals = DECIMALS[kind][ROLES.indexOf(role)];
  if (kind === 'effect') {
    return x === 0 ? '0' : localise(x.toExponential(decimals).split('e')[0], locale, false)
      + 'e' + x.toExponential(decimals).split('e')[1];
  }
  if (role === 'public') {
    if ((kind === 'persons' || kind === 'workYears') && x >= 1e6) {
      return `${localise((x / 1e6).toFixed(2), locale, true)} ${locale.million}`;
    }
    if (kind === 'persons' || kind === 'workYears') x = Math.round(x / 1000) * 1000;
    else if (/PerWorkYear|PerResident/.test(kind)) x = Math.round(x / 100) * 100;
  }
  return localise(x.toFixed(decimals), locale, true);
}

/**
 * The value of a cell as text, without its unit.
 * @param {number|null} value in model units
 * @param {{signed?: boolean}} options `signed` is for differences. A difference that is not
 *   zero but would round to zero in the role's digits has more digits instead.
 */
export function formatCell(cell, value, role, locale, { signed = false } = {}) {
  if (value === null || !Number.isFinite(value)) return null;
  const kind = KIND[cell];
  const x = toDisplayUnit(value, kind);
  let text = magnitude(Math.abs(x), kind, role, locale);
  if (!/[1-9]/.test(text)) {
    if (!signed || x === 0) return signed ? '0' : text;
    // A change that is not zero is never written as 0. The role's digits hide
    // it, so it is written with two significant digits instead.
    text = localise(inDigits(Number(Math.abs(x).toPrecision(2))), locale, true);
  }
  if (x < 0) return MINUS + text;
  return signed ? `+${text}` : text;
}

// A number in digits only. String() writes an exponent below 0.000001 and from
// 10^21, as in 1e-7, and parseTyped does not read exponents.
function inDigits(x) {
  const [coefficient, exponent] = String(x).split('e');
  if (exponent === undefined) return coefficient;
  const sign = coefficient.startsWith('-') ? '-' : '';
  const digits = coefficient.replace(/[-.]/g, '');
  const whole = 1 + Number(exponent); // how many digits come before the decimal point
  return whole > 0 ? sign + digits.padEnd(whole, '0') : `${sign}0.${'0'.repeat(-whole)}${digits}`;
}

/** A model value as the text an input field starts with. */
export function editableText(cell, value, locale) {
  const x = Number(toDisplayUnit(value, KIND[cell]).toPrecision(12));
  return inDigits(x).replace('-', MINUS).replace('.', locale.decimal);
}

/**
 * Read what a person typed. Returns a finite number in model units, or null.
 * No thousands separators except spaces: "1,234" must not silently become 1.234
 * in English or 1234 in Norwegian.
 */
export function parseTyped(text, kind, locale) {
  if (typeof text !== 'string' || text.length > 64) return null;
  let plain = text.replace(/\s/g, '').replace(MINUS, '-');
  if (locale.decimal !== '.') {
    // A point is read as the decimal sign too, unless the language groups digits with it.
    if (plain.includes('.') && (plain.includes(locale.decimal) || locale.group === '.')) return null;
    plain = plain.replace(locale.decimal, '.');
  }
  if (!/^[+-]?(\d+(\.\d*)?|\.\d+)$/.test(plain)) return null;
  // Shifting the exponent in the text rounds once: 6.88% is exactly 0.0688.
  const value = Number(`${plain}e${SHIFT[kind] ?? 0}`);
  return Number.isFinite(value) ? value : null;
}

/**
 * What a person typed, as it is written in another language. Only the decimal
 * sign changes, so it reads as exactly the same number. Text that is not a
 * number is returned as it is.
 */
export function relocalise(text, from, to) {
  if (parseTyped(text, 'ratio', from) === null) return text;
  return text.replace(from.decimal, '.').replace('.', to.decimal);
}
