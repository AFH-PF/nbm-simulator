// Adding a language must not require a code change. This serves the app one
// more language that no code has heard of, as a file and a line in
// languages.json, and uses it.

import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { createTranslator, loadLanguages } from '../app/i18n/i18n.js';
import { parseTyped } from '../app/views/format.js';
import { SCREENS, switchLanguage } from '../app/views/page.js';
import { elements, hasClass, installDom, makeApp, render, textOf } from './helpers/page.js';

installDom();

const app = new URL('../app/', import.meta.url);
const read = (name) => JSON.parse(readFileSync(new URL(`i18n/${name}.json`, app), 'utf8'));
const index = read('languages');
const en = read(index.default);

// Every text is the English with a mark in front, one text is left out, and
// numbers are written 1.899.918,5.
const invented = {
  _meta: { lang: 'x-test', label: 'XX', decimal: ',', group: '.', name: 'Prøvisk', nameInBase: 'Testish' },
  ...Object.fromEntries(Object.entries(en).filter(([key]) => key !== '_meta')
    .map(([key, text]) => [key, { text: text === '' ? '' : `¤ ${text}`, source: null, approved: false }])),
  'screen.goal': { text: null, source: null, approved: false },
};

const served = {
  ...Object.fromEntries(index.files.map((id) => [id, read(id)])),
  languages: { ...index, files: [...index.files, 'xx'] },
  xx: invented,
};
globalThis.fetch = async (url) => {
  const name = new URL(url).pathname.split('/').at(-1).replace(/\.json$/, '');
  if (!Object.hasOwn(served, name)) return { ok: false };
  const text = JSON.stringify(served[name]);
  return { ok: true, json: async () => JSON.parse(text) };
};

const languages = await loadLanguages();
const xx = languages.translator('xx');
const show = (options) => render(makeApp(options, xx.locale), xx, languages.list, 'xx');

/**
 * Whether the source of a module names the language with this code: asks for its
 * file, or has the code as a string on a line about languages. The code alone
 * says nothing, since 'id' is also an attribute and 'tr' a table row.
 */
function names(source, id) {
  const quoted = `['"\`]${id}['"\`]`;
  const language = '\\b(lang|language)\\b';
  return new RegExp([
    `\\b${id}\\.json\\b`,
    `\\btranslator\\(\\s*${quoted}`,
    `${language}.*${quoted}`,
    `${quoted}.*${language}`,
  ].join('|')).test(source);
}

describe('a language added as a file and a line in languages.json', () => {
  it('is offered on the language switch, after the others', () => {
    assert.deepEqual(languages.list.map((l) => l.id), [...index.files, 'xx']);
    const root = show();
    const choice = elements(root).find((e) => e.attrs.name === 'language' && e.attrs.value === 'xx');
    assert.ok(choice && 'checked' in choice.attrs);
    const offered = elements(elements(root).find((e) => hasClass(e, 'lang')))
      .filter((e) => e.tag === 'label').map(textOf);
    assert.deepEqual(offered, [...index.files.map((id) => read(id)._meta.label), 'XX']);
  });

  for (const screen of Object.keys(SCREENS)) {
    it(`has its own words on the ${screen} screen`, () => {
      const root = show({ ui: { screen, role: 'student' } });
      assert.match(textOf(elements(root).find((e) => e.tag === 'main')), /¤/);
      assert.match(textOf(root), /¤ View as/);
    });
  }

  it('shows English, tagged, for a text it does not have yet', () => {
    const tagged = elements(show()).filter((e) => hasClass(e, 'untranslated'));
    assert.deepEqual(tagged.map((e) => [textOf(e), e.attrs['data-tag'], e.attrs.lang]), [['Goal seek', 'EN', 'en']]);
  });

  it('says under its own name that it awaits review', () => {
    const notice = elements(show()).find((e) => hasClass(e, 'no-notice'));
    assert.match(textOf(notice), /^Testish awaiting review · ¤ Prøvisk awaiting review/);
  });

  it('writes numbers with its own decimal sign and grouping', () => {
    const numbers = elements(show({ ui: { role: 'academic' } })).filter((e) => hasClass(e, 'n')).map(textOf);
    assert.ok(numbers.includes('11,30'), numbers.join(' | '));
    assert.ok(numbers.includes('1.899.918'), numbers.join(' | '));
  });

  it('reads numbers typed with its decimal sign', () => {
    assert.equal(parseTyped('6,88', 'fractionAsPercent', xx.locale), 0.0688);
    assert.equal(parseTyped('1 234,5', 'persons', xx.locale), 1234.5);
  });

  for (const text of ['1.234', '6.88', '1.234,5', '1,2,3']) {
    it(`does not read ${text}, since it groups digits with a point`, () => {
      assert.equal(parseTyped(text, 'persons', xx.locale), null);
    });
  }

  it('takes over what was typed in English', () => {
    const { ui } = makeApp({ ui: { targetText: '2.75', sweep: { texts: { list: '25; 29.77' } } } });
    switchLanguage(ui, languages.translator('en').locale, xx.locale);
    assert.equal(ui.targetText, '2,75');
    assert.deepEqual(ui.sweep.texts, { list: '25; 29,77' });
  });

  it('gets the English version of a linked page it has no link of its own for', () => {
    const root = show({ ui: { screen: 'compare', role: 'public' } });
    const links = elements(root).filter((e) => e.tag === 'a' && e.attrs.href.startsWith('https:'));
    assert.ok(links.some((e) => e.attrs.href.endsWith('/economy/economic-plutarchy-en.html#chapter-1')));
  });

  const modules = readdirSync(app, { recursive: true }).filter((path) => path.endsWith('.js'))
    .map((path) => ({ path, source: readFileSync(new URL(path, app), 'utf8') }));

  it('takes no code change: no module of the app names a language other than the default', () => {
    assert.ok(modules.length > 10);
    for (const { path, source } of modules) {
      for (const id of index.files.filter((file) => file !== index.default)) {
        assert.ok(!names(source, id), `${path} names ${id}`);
      }
      // The code has no other use for 'no', so for Norwegian it can be stricter.
      assert.doesNotMatch(source, /['"`/]no(\.json)?['"`]/, `${path} names no`);
    }
  });

  // Indonesian, Limburgish, Thai, Tongan and Turkish: codes that are also words in the code.
  for (const id of ['id', 'li', 'th', 'to', 'tr']) {
    it(`would take none for a language with the code ${id}`, () => {
      assert.deepEqual(modules.filter(({ source }) => names(source, id)).map(({ path }) => path), []);
    });
  }

  for (const source of ["if (i18n.lang === 'tr') decimals = 0;", "if ('tr' === lang) return;",
    "let language = 'tr';", "languages.translator('tr')", "fetch('./tr.json')"]) {
    it(`would notice ${source}`, () => {
      assert.ok(names(source, 'tr'));
    });
  }
});

describe('a language file that is not as it should be', () => {
  it('stops the app from starting with half its languages, if it is missing', async () => {
    const saved = served.xx;
    delete served.xx;
    await assert.rejects(loadLanguages(), /language-file/);
    served.xx = saved;
  });

  for (const [what, entry] of Object.entries({
    'no entry': undefined, 'null': null, 'a number for its text': { text: 42 }, 'a bare string': 'Målsøking',
  })) {
    it(`falls back to English for a text with ${what}`, () => {
      const tr = createTranslator(en, { ...invented, 'screen.goal': entry });
      assert.equal(tr.t('screen.goal'), 'Goal seek');
      assert.equal(tr.status('screen.goal'), 'untranslated');
    });
  }

  it('cannot put markup on the page', () => {
    const markup = { text: '<img src=x onerror=alert(1)>{name} {warning}', source: null, approved: false };
    const hostile = createTranslator(en, { ...invented, 'study.warning': markup, 'app.name': markup });
    const root = render(makeApp({ ui: { screen: 'study' } }), hostile, languages.list, 'xx');
    assert.match(textOf(root), /<img src=x onerror=alert\(1\)>/);
    assert.equal(elements(root).some((e) => e.tag === 'img' || 'onerror' in e.attrs), false);
  });
});
