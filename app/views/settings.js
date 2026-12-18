// What is remembered on this device apart from the Study: the display settings,
// the language and which intros are folded away. A stored value is untrusted and is used only if it is in the
// allowed list. A display setting changes how the numbers are shown and
// explained, never the numbers.

import { DIGITS } from './format.js';

/** The display settings that are on or off. */
export const SWITCHES = Object.freeze(['addresses', 'equations', 'explanations']);

export const DEFAULT_DISPLAY = Object.freeze({
  digits: 'exact', addresses: true, equations: false, explanations: true,
});

const browser = () => window.localStorage;

export function remembered(key, allowed, fallback, storage = browser) {
  try {
    const value = storage().getItem(`nbm.${key}`);
    return allowed.includes(value) ? value : fallback;
  } catch {
    return fallback;
  }
}

export function remember(key, value, storage = browser) {
  try {
    storage().setItem(`nbm.${key}`, value);
  } catch {
    // Storage can be switched off. The choice then lasts for this visit.
  }
}

const word = (on) => (on ? 'on' : 'off');

/** The display settings as they were left, or as they start. */
export function rememberedDisplay(storage = browser) {
  return {
    digits: remembered('digits', DIGITS, DEFAULT_DISPLAY.digits, storage),
    ...Object.fromEntries(SWITCHES.map((name) => (
      [name, remembered(name, ['on', 'off'], word(DEFAULT_DISPLAY[name]), storage) === 'on']))),
  };
}

/**
 * Change one display setting, and remember it.
 * @param display the settings in use, changed in place
 * @param {string} name `digits` or one of SWITCHES
 * @param {string|boolean} value one of DIGITS, or whether the switch is on
 */
export function setDisplay(display, name, value, storage = browser) {
  display[name] = value;
  remember(name, name === 'digits' ? value : word(value), storage);
}

/** Which of the screens have their intro folded away, as it was left. It is open until someone folds it. */
export function rememberedFolds(screens, storage = browser) {
  return Object.fromEntries(screens.map((screen) => (
    [screen, remembered(`intro.${screen}`, ['open', 'folded'], 'open', storage) === 'folded'])));
}

/**
 * Fold the intro of one screen away, or open it, and remember it.
 * @param folds what `rememberedFolds` gave, changed in place
 */
export function toggleFold(folds, screen, storage = browser) {
  folds[screen] = !folds[screen];
  remember(`intro.${screen}`, folds[screen] ? 'folded' : 'open', storage);
}
