// What the header does: the menu it folds into in a narrow window, when that
// closes and where the focus goes, and keeping what has the focus out from under
// the header. main.js passes in how to render and how to find.

/** A window narrower than 1024 px, which also covers a desktop at 200 % zoom. */
export const NARROW = '(max-width: 1023.98px)';

/** Close the menu, if it is open, and put the focus back on the button that opened it. */
export function closeMenu(ui, { render, find }) {
  if (!ui.menu) return false;
  ui.menu = false;
  render();
  find('#menu')?.focus();
  return true;
}

/** Esc closes the menu. */
export function menuKey(event, ui, page) {
  if (event.key !== 'Escape' || !ui.menu) return;
  event.preventDefault();
  closeMenu(ui, page);
}

/**
 * The focus has moved, or a click has landed, on `target`. Outside the header
 * the menu closes without moving the focus, so that it never covers what has it.
 */
export function leftMenu(ui, target) {
  // Not any <header>: the screens have their own, for their titles.
  if (!ui.menu || !target || target.closest('.head')) return false;
  ui.menu = false;
  return true;
}

/** What is on the slim bar itself, and so within reach while the menu is closed. */
const ON_THE_BAR = ['menu', 'home'];

/** The id to focus for `id`, which is out of reach while it is inside a closed menu. */
export const reachable = (ui, id) => (ui.narrow && !ui.menu && !ON_THE_BAR.includes(id) ? 'menu' : id);

/** Room above a focused element for its frame, which is drawn outside it. */
export const FRAME = 8;

/**
 * How far the page has to move for an element at `top` to be below a header that
 * ends at `bottom`: a number below zero, or 0 if it is clear already. A browser
 * does not scroll for an element that is in the window but behind the header.
 */
export const hiddenBy = (top, bottom) => Math.min(0, Math.floor(top - bottom - FRAME));
