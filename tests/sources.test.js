// Tab 8, Sources, and the references to pages: what each link leads to and what
// it says it will do.

import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { createTranslator } from '../app/i18n/i18n.js';
import { CLAIMS } from '../app/views/claims.js';
import { DOCUMENTS } from '../app/views/documents.js';
import { SCREENS, pageTitle } from '../app/views/page.js';
import { STEPS } from '../app/views/walkthrough.js';
import { DATE, VERSION } from '../app/version.js';
import { contextFor, elements, hasClass, installDom, makeApp, render, textNodes, textOf } from './helpers/page.js';

installDom();

const read = (path) => JSON.parse(readFileSync(new URL(`../app/i18n/${path}.json`, import.meta.url), 'utf8'));
const [en, no] = [read('en'), read('no')];
const languages = { en: createTranslator(en, en), no: createTranslator(en, no) };

const withTag = (root, tag) => elements(root).filter((e) => e.tag === tag);
const shown = (ui, i18n = languages.en, language = 'en') => render(makeApp({ ui }, i18n.locale), i18n, undefined, language);
const tab = (language = 'en') => shown({ screen: 'sources' }, languages[language], language);

const SITE = 'https://www.αναρχια.ελ';
const INDECO = 'https://www.indeco.no/archive';
const GITHUB = 'https://github.com/AFH-PF/nbm-simulator';
const project = (path) => `${GITHUB}/blob/main/${path}`;

const workbook = (file) => [`data/workbooks/${file}`, `${INDECO}/${file}`];
const EXPECTED = {
  model: {
    samgrep: [`${INDECO}/samgrep.htm`],
    samgrep3: [`${INDECO}/samgrep3.htm`],
    NBM1: workbook('NBM1.xls'),
    NBM2025: workbook('NBM2025.xls'),
    NBM2: workbook('NBM2.xls'),
    seminar: ['sources/Cogrips_Seminar_Source.pdf', `${INDECO}/samgrip2.doc`],
  },
  reports: {
    budget: [`${INDECO}/statsbudsjett27.htm`],
    rate: [`${INDECO}/rente1.htm`],
    greek: [`${SITE}/economy/reports/greek-budget-2027-cogrips.html`],
  },
  anarchia: {
    report: ['sources/NBM_Economic_Report.pdf'],
    seminarReport: ['sources/Cogrips_Seminar_Report.pdf'],
    plutarchy: [`${SITE}/economy/economic-plutarchy-en.html`, `${SITE}/economy/economic-plutarchy-no.html`],
    centre: [`${SITE}/progressive-centre/`, `${SITE}/progressive-centre/progressive-centre-nb.html`],
    pcpi: [`${SITE}/pcpi/`],
    epmap: [`${SITE}/epmap/`, 'https://www.anarchy.no/epmapx.html'],
    ssb: ['https://www.anarchy.no/ssbfeil.html'],
  },
  software: {
    guide: [project('docs/user-guide.md')],
    tester: [project('docs/tester-guide.md')],
    glossary: [project('docs/glossary.md')],
    spec: [project('docs/model-spec.md')],
    docs: [project('docs/software.md')],
    made: [project('docs/user-guide.md#how-this-was-made')],
    licence: [project('LICENSE')],
    notice: [project('NOTICE')],
    citation: [project('CITATION.cff')],
    code: [GITHUB],
  },
};

const groupsOf = (root) => withTag(root, 'section').filter((s) => s.attrs['aria-labelledby']?.startsWith('sources-'));
const entriesOf = (root) => Object.fromEntries(withTag(root, 'li').filter((li) => li.attrs['data-source'])
  .map((li) => [li.attrs['data-source'], li]));
const hrefsIn = (root) => withTag(root, 'a').map((a) => a.attrs.href);

describe('tab 8, Sources', () => {
  it('comes last, after Learn, and has its title', () => {
    assert.deepEqual(Object.keys(SCREENS).slice(-2), ['learn', 'sources']);
    assert.equal(pageTitle(contextFor(makeApp({ ui: { screen: 'sources' } }), languages.en)), 'Sources – Cogrips-NBM');
  });

  for (const language of ['en', 'no']) {
    it(`has the four groups, each with a heading (${language})`, () => {
      const words = languages[language];
      assert.deepEqual(groupsOf(tab(language)).map((group) => textOf(withTag(group, 'h3')[0])),
        ['model', 'reports', 'anarchia', 'software'].map((id) => words.t(`sources.${id}.heading`)));
    });
  }

  it('lists these entries and these links, and no others', () => {
    const found = Object.fromEntries(groupsOf(tab()).map((group) => [
      group.attrs['aria-labelledby'].replace('sources-', ''),
      Object.fromEntries(Object.entries(entriesOf(group)).map(([id, li]) => [id, hrefsIn(li)])),
    ]));
    assert.deepEqual(found, EXPECTED);
  });

  it('has no Greek PDF, and no Word file of its own', () => {
    for (const href of hrefsIn(tab())) assert.doesNotMatch(href, /_EL\b|^sources\/.*\.doc$/);
  });

  it('gives each entry a title, who it is by, a date and a language', () => {
    for (const [id, li] of Object.entries(entriesOf(tab()))) {
      assert.ok(textOf(withTag(li, 'h4')[0]), id);
      const by = textOf(elements(li).find((e) => hasClass(e, 'src-by')));
      assert.equal(by.split(' · ').length >= 3, true, `${id}: ${by}`);
    }
    assert.match(textOf(entriesOf(tab()).guide), new RegExp(`Version ${VERSION} · ${DATE}`));
  });

  for (const language of ['en', 'no']) {
    it(`says of each link what it does, and does it that way (${language})`, () => {
      const t = (key) => languages[language].t(key);
      for (const li of Object.values(entriesOf(tab(language)))) {
        const id = withTag(li, 'h4')[0].attrs.id;
        for (const a of withTag(li, 'a')) {
          const { href } = a.attrs;
          const does = href.endsWith('.pdf') ? 'pdf' : href.endsWith('.doc') ? 'doc' : href.endsWith('.xls') ? 'xls' : 'web';
          assert.ok(textOf(a).endsWith(`: ${t(`sources.does.${does}`)}`), `${href}: ${textOf(a)}`);
          assert.equal(a.attrs['aria-describedby'], id, href);
          if (href.startsWith('data/')) {
            assert.equal(a.attrs.download, '', href);
          } else {
            assert.equal(a.attrs.target, '_blank', href);
            assert.equal(a.attrs.rel, 'noopener noreferrer', href);
          }
        }
      }
    });
  }

  it('says which language a title is in where it is quoted in one', () => {
    for (const language of ['en', 'no']) {
      const entries = entriesOf(tab(language));
      const spoken = (id) => elements(withTag(entries[id], 'h4')[0]).find((e) => e.attrs.lang)?.attrs.lang;
      assert.equal(spoken('seminar'), 'nb', language);
      assert.equal(spoken('budget'), 'nb', language);
      assert.equal(spoken('rate'), 'en', language);
    }
  });

  it('dates the two corrected reports, and says the SSB page needs a connection', () => {
    for (const language of ['en', 'no']) {
      const t = (key) => languages[language].t(key);
      const entries = entriesOf(tab(language));
      for (const id of ['report', 'seminarReport']) assert.ok(textOf(entries[id]).includes(t('sources.date.corrected18')), id);
      assert.ok(textOf(entries.ssb).includes(t('sources.ssb.note')), language);
      assert.ok(textOf(withTag(entries.ssb, 'a')[0]).endsWith(t('sources.does.web')), language);
      assert.equal(elements(withTag(entries.ssb, 'h4')[0]).find((e) => e.attrs.lang)?.attrs.lang, 'nb', language);
    }
  });

  it('links both our PDF of the seminar note and INDECO’s Word original, and explains the page numbers', () => {
    const { seminar } = entriesOf(tab());
    assert.deepEqual(hrefsIn(seminar), ['sources/Cogrips_Seminar_Source.pdf', `${INDECO}/samgrip2.doc`]);
    assert.ok(textOf(seminar).includes('Page numbers in this app refer to this PDF, generated from the original Word document. '
      + 'Opened in Word or LibreOffice, the original may paginate slightly differently.'));
  });

  it('lists every page on αναρχία.ελ and anarchy.no that a claim cites', () => {
    const listed = hrefsIn(tab());
    for (const { source } of Object.values(CLAIMS).filter((c) => c.source.kind === 'anarchia')) {
      for (const href of Object.values(source.href)) assert.ok(listed.includes(href.split('#')[0]), href);
    }
  });

  it('links only documents of its own that are published and are there', () => {
    const own = Object.values(entriesOf(tab())).flatMap(hrefsIn).filter((href) => !href.startsWith('https:'));
    assert.deepEqual([...own].sort(), [...DOCUMENTS].sort());
    for (const path of own) assert.ok(existsSync(new URL(`../${path}`, import.meta.url)), path);
  });
});

// Every screen, and every step of the walkthrough, with the equations on: every
// place a page can be cited.
const everywhere = (language) => [
  ...Object.keys(SCREENS).map((screen) => ({ screen })),
  ...STEPS.map((_, step) => ({ screen: 'learn', walk: { step, text: '7.74576' } })),
].map((ui) => shown({ ...ui, display: { equations: true } }, languages[language], language));

/** The page a seminar or report reference opens at. */
const target = ({ kind, pages, page }) => (kind === 'seminar'
  ? `sources/Cogrips_Seminar_Source.pdf#page=${pages.split('–')[0]}`
  : `sources/NBM_Economic_Report.pdf#page=${page}`);

describe('references to pages', () => {
  for (const language of ['en', 'no']) {
    const roots = everywhere(language);
    const t = (key) => languages[language].t(key);

    it(`every claim that cites a page links to that page (${language})`, () => {
      const seen = new Set();
      for (const li of roots.flatMap((root) => withTag(root, 'li')).filter((e) => e.attrs['data-claim'])) {
        const { source } = CLAIMS[li.attrs['data-claim']];
        if (source.kind === 'anarchia') continue;
        const [a] = withTag(li, 'a');
        assert.equal(a?.attrs.href, target(source), li.attrs['data-claim']);
        seen.add(li.attrs['data-claim']);
      }
      const cited = Object.values(CLAIMS).filter((c) => c.source.kind !== 'anarchia').map((c) => c.id);
      assert.deepEqual([...seen].sort(), cited.sort());
    });

    it(`each such link says that it opens a PDF in a new tab (${language})`, () => {
      const links = roots.flatMap((root) => withTag(root, 'a')).filter((a) => a.attrs.href.includes('.pdf#'));
      assert.ok(links.length > 50);
      for (const a of links) {
        assert.match(a.attrs.href, /^sources\/(NBM_Economic_Report|Cogrips_Seminar_Source)\.pdf#page=[1-9]\d*$/);
        assert.equal(a.attrs.target, '_blank');
        assert.equal(a.attrs.rel, 'noopener noreferrer');
        const [hidden] = elements(a).filter((e) => hasClass(e, 'vh'));
        assert.equal(textOf(hidden).trim(), t('link.pdf'));
        const [mark] = elements(a).filter((e) => e.attrs['aria-hidden'] === 'true');
        assert.equal(textOf(mark), ` ${t('link.pdfMark')} ↗`);
      }
    });

    it(`no page is cited outside a link, and each link goes to the page it names (${language})`, () => {
      const cites = /\b(?:pp?|s)\. (\d+)/;
      let found = 0;
      for (const root of roots) {
        for (const { text, inside } of textNodes(root)) {
          const page = text.match(cites)?.[1];
          if (!page) continue;
          const a = inside.find((e) => e.tag === 'a');
          assert.ok(a, `not a link: ${text}`);
          assert.equal(a.attrs.href.split('#page=')[1], page, text);
          found += 1;
        }
      }
      assert.ok(found > 50);
    });
  }
});

describe('the printed Study', () => {
  const last = (study, language = 'en') => {
    const root = render(makeApp({ study, ui: { screen: 'study' } }, languages[language].locale), languages[language]);
    return textOf(withTag(root, 'article')[0].children.at(-1));
  };
  const line = `Cogrips-NBM ${VERSION}, ${DATE}. Sources: tab 8, or sources/README.md in the repository.`;

  it('ends with the version and where the sources are', () => {
    assert.equal(last(), line);
    assert.equal(last((s) => { s.study.fullSheet = true; }), line);
    assert.equal(last((s) => { s.comparison.columns = []; }), line);
    assert.match(last(undefined, 'no'), new RegExp(`^Cogrips-NBM ${VERSION}, ${DATE}\\. Kilder: fane 8`));
  });
});
