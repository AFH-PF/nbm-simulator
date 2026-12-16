// Language text. One JSON file per language, listed in languages.json: adding
// a language is a new file and a new entry there.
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
  const fill = (text, params) => text.replace(/\{(\w+)\}/g,
    (match, name) => (has(params, name) ? String(params[name]) : match));
  return {
    lang: chosen._meta.lang,
    baseLang: base._meta.lang,
    baseLabel: base._meta.label,
    baseText: (key) => base[key],
    isBase: chosen === base,
    locale: {
      decimal: chosen._meta.decimal,
      group: chosen._meta.group,
      million: lookup('number.million').text,
    },
    unapprovedNames: chosen === base ? base._meta.unapprovedNames : [],
    t: (key, params = {}) => fill(lookup(key).text, params),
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
