// A number written in digits only, as a CSV file and an input field need it.

/**
 * The shortest digits that read back as `x`. String() writes an exponent below
 * 0.000001 and from 10^21, as in 1e-7, and neither the CSV import nor an input
 * field reads exponents.
 * @param {number} x finite
 */
export function plainNumber(x) {
  const [coefficient, exponent] = String(x).split('e');
  if (exponent === undefined) return coefficient;
  const sign = coefficient.startsWith('-') ? '-' : '';
  const digits = coefficient.replace(/[-.]/g, '');
  const whole = 1 + Number(exponent); // how many digits come before the decimal point
  return whole > 0 ? sign + digits.padEnd(whole, '0') : `${sign}0.${'0'.repeat(-whole)}${digits}`;
}
