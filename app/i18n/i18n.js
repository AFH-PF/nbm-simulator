// Language text. One JSON file per language, listed in languages.json: adding
// a language is a new file and a new entry there, with no code change.
//
// `_meta` describes the language: `lang` (BCP 47), `label` (on the language
// switch), `decimal` and `group` (number separators) and, in a translated file,
// `name` and `nameInBase` (what the language is called in itself and in the
// base language, for the "awaiting review" note).
//
// In the base language an entry is a string. In any other language it is
// { text, source } when the text is quoted from a source, or
// { text, source: null, approved } for a draft. A draft is shown, marked as
// awaiting review until the maintainer has set approved to true. An entry with
// text: null has no translation yet, and the base text is shown.

async function readJson(name) {
  const response = await fetch(new URL(`./${name}.json`, import.meta.url));
  if (!response.ok) throw new Error('language-file');
  return response.json();
}

/**
 * How one entry of a translated file can be shown: its text, and whether that
 * text still awaits review. null if there is no text and the base must be used.
 */
export function readEntry(entry) {
  if (!entry || typeof entry.text !== 'string') return null;
  return { text: entry.text, draft: !entry.source && entry.approved !== true };
}

export function createTranslator(base, chosen) {
  const has = (dict, key) => Object.hasOwn(dict, key);
  // status: 'final', 'draft' (translated, awaiting review) or 'untranslated'.
  const lookup = (key) => {
    if (!has(base, key)) throw new Error('missing-text-key');
    if (chosen === base) return { text: base[key], status: 'final' };
    const own = has(chosen, key) ? readEntry(chosen[key]) : null;
    if (own === null) return { text: base[key], status: 'untranslated' };
    // A draft that is letter for letter the base text has nothing to review on screen.
    return { text: own.text, status: own.draft && own.text !== base[key] ? 'draft' : 'final' };
  };
  // The text in pieces, with each {name} replaced by params.name as it is, so a
  // view can put an element where a text has a placeholder.
  const parts = (key, params = {}) => lookup(key).text.split(/\{(\w+)\}/)
    .map((piece, i) => (i % 2 === 0 ? piece : has(params, piece) ? params[piece] : `{${piece}}`));

  const meta = chosen._meta;
  const named = (text, name) => text.replace('{language}', () => name ?? meta.label);
  const note = lookup('notice.review');
  return {
    lang: meta.lang,
    baseLang: base._meta.lang,
    baseLabel: base._meta.label,
    isBase: chosen === base,
    /** True until every text in the language is sourced or approved. */
    awaitingReview: chosen !== base && Object.keys(base).some((key) => key !== '_meta'
      && (!has(chosen, key) || (readEntry(chosen[key])?.draft ?? true))),
    /** "Norwegian awaiting review" in the base language, and in the language itself if it has the words. */
    reviewNote: {
      base: named(base['notice.review'], meta.nameInBase),
      own: note.status === 'untranslated' ? null : named(note.text, meta.name),
      draft: note.status === 'draft',
    },
    locale: {
      decimal: meta.decimal ?? base._meta.decimal,
      group: meta.group ?? base._meta.group,
      million: lookup('number.million').text,
    },
    unapprovedNames: chosen === base ? base._meta.unapprovedNames : [],
    t: (key, params) => parts(key, params).map(String).join(''),
    parts,
    status: (key) => lookup(key).status,
  };
}

export async function loadLanguages() {
  const index = await readJson('languages');
  const files = await Promise.all(index.files.map(readJson));
  const byId = Object.fromEntries(index.files.map((id, i) => [id, files[i]]));
  return {
    default: index.default,
    list: index.files.map((id) => ({ id, label: byId[id]._meta.label })),
    translator: (id) => createTranslator(byId[index.default], byId[id]),
  };
}
