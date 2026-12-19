// The foot of every screen, the version it shows, CITATION.cff, and the name of the app.

import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { describe, it } from 'node:test';
import { createTranslator } from '../app/i18n/i18n.js';
import { DATE, RELEASED, VERSION } from '../app/version.js';
import { REPOSITORY, footerLinks } from '../app/views/footer.js';
import { SCREENS } from '../app/views/page.js';
import { elements, hasClass, installDom, makeApp, render, textOf } from './helpers/page.js';

installDom();
const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const [en, no] = ['en', 'no'].map((name) => JSON.parse(read(`app/i18n/${name}.json`)));
const languages = { en: createTranslator(en, en), no: createTranslator(en, no) };

const footOf = (i18n, ui = {}) => elements(render(makeApp({ ui }), i18n))
  .find((e) => e.tag === 'footer' && hasClass(e, 'foot'));
const linksIn = (foot) => elements(foot).filter((e) => e.tag === 'a');

describe('the foot', () => {
  for (const [lang, i18n] of Object.entries(languages)) {
    it(`is on every screen, with the same text (${lang})`, () => {
      const first = textOf(footOf(i18n));
      for (const screen of Object.keys(SCREENS)) assert.equal(textOf(footOf(i18n, { screen })), first, screen);
    });
  }

  it('says what the app is, which version, and that it runs in the browser', () => {
    const text = textOf(footOf(languages.en));
    assert.ok(text.includes('Cogrips-NBM: J. H. Østmoe’s National Budgeting Model (NØI-INDECO), produced by αναρχία.ελ'));
    assert.ok(text.includes(`Version ${VERSION} · ${DATE}`));
    assert.ok(text.includes('Runs in your browser. Nothing you enter leaves this device.'));
    assert.ok(textOf(footOf(languages.no)).includes(`Versjon ${VERSION} · ${DATE}`));
  });

  it('links to the licence, the source and the rest', () => {
    const main = `${REPOSITORY}/blob/main`;
    assert.deepEqual(linksIn(footOf(languages.en)).map((a) => [textOf(a.children[0]), a.attrs.href]), [
      ['Licence AGPL-3.0', `${main}/LICENSE`],
      ['Source code', 'https://github.com/AFH-PF/nbm-simulator'],
      ['Download', `${REPOSITORY}/archive/refs/heads/main.zip`],
      ['How to cite', `${main}/CITATION.cff`],
      ['Report a problem', `${REPOSITORY}/issues`],
      ['Security', `${main}/SECURITY.md`],
      ['How this was made', `${main}/docs/user-guide.md#how-this-was-made`],
      ['Contact', `${main}/CODE_OF_CONDUCT.md#enforcement`],
    ]);
  });

  it('points Download at the latest release once there is one, and at main until then', () => {
    const [, download] = footerLinks('en').find(([key]) => key === 'footer.download');
    assert.equal(download, RELEASED ? `${REPOSITORY}/releases/latest` : `${REPOSITORY}/archive/refs/heads/main.zip`);
  });

  for (const [lang, i18n] of Object.entries(languages)) {
    it(`opens each link in a new tab, and says so to a screen reader (${lang})`, () => {
      const links = linksIn(footOf(i18n));
      assert.equal(links.length, 8);
      for (const link of links) {
        assert.equal(link.attrs.target, '_blank');
        assert.equal(link.attrs.rel, 'noopener noreferrer');
        assert.ok(link.attrs.href.startsWith(`${REPOSITORY}`), link.attrs.href);
        const [hidden] = elements(link).filter((e) => hasClass(e, 'vh'));
        assert.equal(textOf(hidden).trim(), i18n.t('cite.newTab'));
      }
    });
  }

  it('links to files and sections that are in the repository', () => {
    const slug = (heading) => heading.toLowerCase().replace(/[^\p{L}\p{N} -]/gu, '').replace(/ /g, '-');
    for (const lang of ['en', 'nb']) {
      for (const [, href] of footerLinks(lang).filter(([, url]) => url.includes('/blob/main/'))) {
        const [path, anchor] = href.split('/blob/main/')[1].split('#');
        assert.ok(existsSync(new URL(path, root)), path);
        if (!anchor) continue;
        const headings = read(path).split('\n').filter((line) => /^#+ /.test(line)).map((line) => slug(line.replace(/^#+ /, '')));
        assert.ok(headings.includes(anchor), `${path}#${anchor}`);
      }
    }
  });

  it('has the Norwegian section of the guide in Norwegian', () => {
    assert.ok(linksIn(footOf(languages.no)).some((a) => a.attrs.href.endsWith('#slik-ble-dette-laget')));
  });
});

describe('what the foot promises: nothing you enter leaves this device', () => {
  const html = read('app/index.html');
  const policy = html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)[1];
  const directives = Object.fromEntries(policy.split(';').map((part) => {
    const [name, ...values] = part.trim().split(/\s+/);
    return [name, values.join(' ')];
  }));
  const sources = readdirSync(new URL('app/', root), { recursive: true }).filter((path) => path.endsWith('.js'))
    .map((path) => [path, read(`app/${path}`)]);

  it('the Content Security Policy lets the page load and send to its own origin only', () => {
    assert.deepEqual(directives, {
      'default-src': "'none'", 'script-src': "'self'", 'style-src': "'self'", 'connect-src': "'self'",
      'img-src': 'data:', 'base-uri': "'none'", 'form-action': "'none'",
    });
  });
  it('and no module has another way out', () => {
    for (const [path, source] of sources) {
      assert.doesNotMatch(source, /XMLHttpRequest|sendBeacon|WebSocket|EventSource|RTCPeerConnection|window\.open|location\.(href|assign|replace)\b/, path);
    }
  });
  it('the only requests are for the language files', () => {
    const asking = sources.filter(([, source]) => /\bfetch\(/.test(source)).map(([path]) => path).sort();
    assert.deepEqual(asking, ['i18n/i18n.js', 'views/main.js']);
    for (const [path, source] of sources) {
      for (const [, argument] of source.matchAll(/\bfetch\(([^)]*\)?)/g)) assert.match(argument, /^new URL\(/, path);
    }
  });
  it('the app holds no email address', () => {
    for (const [path, source] of [...sources, ['index.html', html], ['i18n/en.json', read('app/i18n/en.json')], ['i18n/no.json', read('app/i18n/no.json')]]) {
      assert.doesNotMatch(source, /[\w.+-]+@[\w-]+\.\w+|mailto:/, path);
    }
  });
});

describe('CITATION.cff', () => {
  const cff = read('CITATION.cff');
  const value = (key) => cff.match(new RegExp(`^${key}: "?([^"\\n]*)"?$`, 'm'))?.[1];

  it('has the version and the date of app/version.js', () => {
    assert.equal(value('version'), VERSION);
    assert.equal(value('date-released'), DATE);
  });
  it('is 0.9.0 until PF tags v1.0, with a date as CFF wants it', () => {
    assert.match(VERSION, /^\d+\.\d+\.\d+$/);
    assert.match(DATE, /^\d{4}-\d{2}-\d{2}$/);
  });
  it('says what is cited', () => {
    assert.equal(value('cff-version'), '1.2.0');
    assert.ok(value('message'));
    assert.equal(value('title'), 'Cogrips-NBM');
    assert.equal(value('type'), 'software');
    assert.equal(value('license'), 'AGPL-3.0-only');
    assert.equal(value('repository-code'), REPOSITORY);
    assert.ok(value('abstract'));
    assert.match(cff, /^authors:\n {2}- name: "αναρχία\.ελ"$/m);
  });
  it('refers to Østmoe’s model and its workbooks, and has no DOI yet', () => {
    const references = cff.slice(cff.indexOf('\nreferences:'));
    for (const part of ['National Budgeting Model', 'Østmoe', 'NØI-INDECO', 'https://www.indeco.no/archive/samgrep.htm']) {
      assert.ok(references.includes(part), part);
    }
    assert.doesNotMatch(cff, /\bdoi\b/i);
  });
});

describe('the name of the app', () => {
  const interfaceText = (dict) => Object.entries(dict).filter(([key]) => key !== '_meta')
    .map(([key, entry]) => [key, typeof entry === 'string' ? entry : entry.text]);

  // The repository and the web address are still called nbm-simulator.
  const named = (text) => /simulat/i.test((text ?? '').replace(/(https?:\/\/|github\.(com|io)\/)[\w./-]*/g, ''));

  it('only a web address may say it', () => {
    assert.equal(named('Open <https://afh-pf.github.io/nbm-simulator/> in a browser.'), false);
    assert.equal(named('Welcome to the NBM Simulator, at https://example.org/.'), true);
  });

  for (const [lang, dict] of Object.entries({ en, no })) {
    it(`no text says “simulator” (${lang})`, () => {
      assert.deepEqual(interfaceText(dict).filter(([, text]) => named(text)), []);
    });
    it(`the name, every title and the newer-version message say Cogrips-NBM (${lang})`, () => {
      const texts = Object.fromEntries(interfaceText(dict));
      assert.equal(texts['app.name'], 'Cogrips-NBM');
      const titles = Object.keys(texts).filter((key) => key.startsWith('title.'));
      // One for each tab, and one for Choose a Paradigm, which is not a tab.
      assert.equal(titles.length, Object.keys(SCREENS).length + 1);
      for (const key of titles) assert.match(texts[key], / – Cogrips-NBM$/, key);
      assert.match(texts['file.error.study-version'], /Cogrips-NBM/);
    });
  }
  it('the page is titled Cogrips-NBM before the app has started', () => {
    assert.match(read('app/index.html'), /<title>Cogrips-NBM<\/title>/);
    assert.doesNotMatch(read('app/index.html'), /simulat/i);
  });
  it('the explanation says that it was written for this app', () => {
    assert.equal(en['xp.kind.ours'], 'Explanation written for this app');
  });
  it('the guides name the app Cogrips-NBM', () => {
    for (const path of ['docs/user-guide.md', 'docs/tester-guide.md', 'docs/software.md', 'CONTRIBUTING.md', 'SECURITY.md', 'NOTICE', 'CLAUDE.md']) {
      assert.doesNotMatch(read(path), /NBM Simulator/i, path);
    }
  });
});
