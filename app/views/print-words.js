// The words of "page N of M" on a printed page. The style sheet puts the numbers
// in, between words that come from the language files: see @page in style.css.

const quoted = (text) => `"${text.replace(/[\\"]/g, '\\$&')}"`;

/** The custom properties that the page margin reads, and their values as CSS strings. */
export function pageNumberWords(i18n) {
  const [before, between, after] = i18n.t('print.page', { n: '\u0000', total: '\u0000' }).split('\u0000');
  return { '--page-before': quoted(before), '--page-between': quoted(between), '--page-after': quoted(after) };
}
