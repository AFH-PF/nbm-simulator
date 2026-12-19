// How a question is asked: a modal <dialog>, outside #app so that re-rendering
// the page does not touch it. Cancel, Esc and a click outside the box are all a
// no, and after a no the focus is on the button that opened the question.

/** Whether a mouse or touch event is on what surrounds the box of the dialog. */
function outside(dialog, { target, clientX, clientY }) {
  if (target !== dialog) return false; // on something in the box, or from the keyboard
  const box = dialog.getBoundingClientRect();
  return clientX < box.left || clientX > box.right || clientY < box.top || clientY > box.bottom;
}

/**
 * @param dialog the question, not yet on the page
 * @param {object} how
 * @param {function(string): boolean} how.yes whether a `returnValue` goes ahead
 * @param {string} how.opener the id of the button that opened the question
 * @returns {Promise<string>} the dialog's `returnValue`, which is empty after
 *   Esc or a click outside
 */
export function ask(dialog, { yes, opener }) {
  // A click counts only if it began outside too: text that is selected by
  // dragging, and let go outside the box, does not close it.
  let began = false;
  dialog.addEventListener('pointerdown', (event) => { began = outside(dialog, event); });
  dialog.addEventListener('click', (event) => { if (began && outside(dialog, event)) dialog.close(''); });
  document.body.append(dialog);
  return new Promise((resolve) => {
    dialog.addEventListener('close', () => {
      dialog.remove();
      // Looked up now: the page may have been rendered again meanwhile.
      if (!yes(dialog.returnValue)) document.getElementById(opener)?.focus();
      resolve(dialog.returnValue);
    }, { once: true });
    dialog.showModal();
  });
}
