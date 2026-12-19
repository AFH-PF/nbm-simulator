// Where a person is: what is open at the start, and going to another screen by a
// choice on the page. Neither touches the Study, the display settings or the
// language.

import { editableText } from './format.js';
import { newWalk } from './walkthrough.js';

/** What is open and typed in at the start of a visit and of a new Study. */
export const atStart = (locale) => ({
  screen: 'paradigm',
  paradigmId: 'NBM1',
  scenarioId: 's1',
  instrument: 'A18',
  targetText: editableText('C46', 1.5, locale),
  mode: 'values',
  measure: 'C46',
  base: null, // the id of the Comparison column that differences are counted from; null is the first
  // texts holds only the fields someone has typed in; the rest show defaults.
  sweep: { cell: 'A28', mode: 'range', measure: 'C46', texts: {} },
  fileError: null, // { where, code, params } after a file could not be used
  notice: null, // { key, params } shown on the Paradigm screen until the person moves on
  rejected: new Map(), // input id -> text that could not be read as a number
  typed: new Map(), // field id of a draft -> what was typed in it
  copyFrom: null, // the Paradigm chosen to be copied on Choose a Paradigm
  checks: new Map(), // id of an imported Paradigm -> what the check of its stored results found
  walk: newWalk(), // progress through the walkthrough
  info: new Set(), // the ⓘ texts that are open, as screen.place
});

export const focusTitle = () => document.getElementById('screen-title')?.focus({ preventScroll: true });

/** Another screen, from a choice on the page: the focus goes to its heading. */
export function go(ui, change, render) {
  Object.assign(ui, change, { fileError: null, notice: null, menu: false });
  render();
  window.scrollTo(0, 0);
  focusTitle();
}
