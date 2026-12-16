// Language text. One JSON file per language, listed in languages.json: adding
// a language is a new file and a new entry there.
//
// In the base language an entry is a string. In any other language it is
// { text, source } when the text is quoted from a source, or
// { text, source: null, approved } for a draft. A draft is shown only once the
// maintainer has set approved to true; until then the base text is shown.

async function readJson(name) {
  const response = await fetch(new URL(`./${name}.json`, import.meta.url));
  if (!response.ok) throw new Error('language-file');
  return response.json();
}

/** The text to show for one entry, or null if the base language must be used. */
export function usableText(entry) {
  if (typeof entry === 'string') return entry;
  if (!entry || typeof entry.text !== 'string') return null;
  return entry.source || entry.approved === true ? entry.text : null;
}

export function createTranslator(base, chosen) {
  const has = (dict, key) => Object.hasOwn(dict, key);
  const lookup = (key) => {
    const own = has(chosen, key) ? usableText(chosen[key]) : null;
    if (own !== null) return { text: own, fallback: false };
    if (!has(base, key)) throw new Error('missing-text-key');
    return { text: base[key], fallback: chosen !== base };
  };
  const fill = (text, params) => text.replace(/\{(\w+)\}/g,
    (match, name) => (has(params, name) ? String(params[name]) : match));
  return {
    lang: chosen._meta.lang,
    baseLang: base._meta.lang,
    isBase: chosen === base,
    locale: {
      decimal: chosen._meta.decimal,
      group: chosen._meta.group,
      million: lookup('number.million').text,
    },
    unapprovedNames: chosen === base ? base._meta.unapprovedNames : [],
    t: (key, params = {}) => fill(lookup(key).text, params),
    isFallback: (key) => lookup(key).fallback,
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
