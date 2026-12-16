// Saving, opening and importing. The views call only this interface, and show
// each control as available or not from the `can` flags.
//
// Package 4 implements it here, on top of `store.get()`, `store.replace()` and
// `store.addParadigm()`. File contents are untrusted: validate them in this
// module before they reach the store. Methods reject with an Error whose
// message is a code; the views show their own translated text.

export function createPersistence(/* store */) {
  const unavailable = async () => {
    throw new Error('not-available');
  };
  return {
    can: { save: false, open: false, importParadigm: false },
    saveFile: unavailable, //       () => Promise<void>
    openFile: unavailable, //       (File) => Promise<void>
    importParadigm: unavailable, // (File) => Promise<void>
  };
}
