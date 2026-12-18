// The groups that Paradigms are listed in, in "Working on" and on "Choose a
// Paradigm". A later group, such as further Paradigms from a plug-in, is one
// more entry here, before the last: each Paradigm is listed in the first group
// that has it, and the last group has all the rest.

import { BUILTIN_PARADIGMS } from '../study/builtin.js';

const BUILTIN_IDS = new Set(BUILTIN_PARADIGMS.map((p) => p.id));

export const isBuiltin = (paradigm) => BUILTIN_IDS.has(paradigm.id);

/** `title` is the key of the heading, and `none` of what is said of an empty group, if anything. */
export const PARADIGM_GROUPS = Object.freeze([
  Object.freeze({ id: 'workbooks', title: 'working.workbooks', none: null, has: isBuiltin }),
  Object.freeze({ id: 'yours', title: 'working.yours', none: 'start.noneYours', has: () => true }),
]);

/** The groups, each with its Paradigms, in the order they are in the Study. */
export function paradigmGroups(paradigms) {
  const groupOf = (paradigm) => PARADIGM_GROUPS.find((group) => group.has(paradigm));
  return PARADIGM_GROUPS.map((group) => ({ ...group, paradigms: paradigms.filter((p) => groupOf(p) === group) }));
}
