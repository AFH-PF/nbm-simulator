// Tab 8, Sources: where everything comes from, and where to read it. Nothing is
// calculated here. A title that is quoted as its work has it is the same in
// every language file, and says which language it is in.

import { DATE, VERSION } from '../../version.js';
import { PAGES } from '../claims.js';
import { NBM_REPORT, SEMINAR_NOTE, SEMINAR_REPORT, workbookPath } from '../documents.js';
import { h } from '../dom.js';
import { MADE, REPOSITORY, repositoryFile } from '../footer.js';
import { header, tx } from '../parts.js';

const INDECO = 'https://www.indeco.no/archive';
/** Where INDECO says how to use the NBM workbooks. The Comparison cites it too. */
export const SAMGREP3 = `${INDECO}/samgrep3.htm`;
const GREEK_BUDGET = 'https://www.αναρχια.ελ/economy/reports/greek-budget-2027-cogrips.html';
const SSB_PAGE = 'https://www.anarchy.no/ssbfeil.html';

// What a link does: opens a 'web' page or a 'pdf' beside the app, or downloads a
// Word 'doc' or an 'xls' workbook. `what` is the key of what is at the other end.
const link = (what, does, href) => ({ what, does, href });
const page = (href) => link('sources.link.page', 'web', href);
const ourPdf = (path) => link('sources.link.ours', 'pdf', path);

const workbook = (id, date, note) => {
  const file = `${id}.xls`;
  return {
    id, file, title: `paradigm.${id}`, by: 'ostmoe', date, lang: 'nb', note,
    links: [link('sources.link.ours', 'xls', workbookPath(file)), link('sources.link.indeco', 'xls', `${INDECO}/${file}`)],
  };
};

/** A page of αναρχία.ελ that the explanations cite, in each language it is linked in. */
const cited = (id, language, second = 'sources.link.nb') => ({
  id, title: `sources.${id}.title`, by: 'anarchia', date: 'none', lang: language,
  links: [link('sources.link.en', 'web', PAGES[id].en), PAGES[id].nb && link(second, 'web', PAGES[id].nb)].filter(Boolean),
});

/** A file of this project, on GitHub. */
const project = (id, href, { title = `sources.${id}.title`, lang = 'en' } = {}) => ({
  id, title, by: 'anarchia', date: 'version', lang, links: [link('sources.link.github', 'web', href)],
});

const groups = (language) => [
  { id: 'model', entries: [
    { id: 'samgrep', title: 'sources.samgrep.title', by: 'indeco', date: 'live', lang: 'nbMostly',
      links: [page(`${INDECO}/samgrep.htm`)] },
    { id: 'samgrep3', title: 'sources.samgrep3.title', titleLang: 'en', by: 'indeco', date: 'live', lang: 'both',
      note: 'sources.samgrep3.note', links: [page(SAMGREP3)] },
    workbook('NBM1', 'saved2021'),
    workbook('NBM2025', 'saved2026', 'sources.NBM2025.copy'),
    workbook('NBM2', 'saved2026'),
    { id: 'seminar', title: 'sources.seminar.title', titleLang: 'nb', by: 'seminar', date: 'seminar', lang: 'nb',
      note: 'sources.seminar.note',
      links: [ourPdf(SEMINAR_NOTE), link('sources.link.word', 'doc', `${INDECO}/samgrip2.doc`)] },
  ] },
  { id: 'reports', entries: [
    { id: 'budget', title: 'sources.budget.title', titleLang: 'nb', by: 'budget', date: 'december9', lang: 'nbSummary',
      links: [page(`${INDECO}/statsbudsjett27.htm`)] },
    { id: 'rate', title: 'sources.rate.title', titleLang: 'en', by: 'indecoOse', date: 'december11', lang: 'en',
      links: [page(`${INDECO}/rente1.htm`)] },
    { id: 'greek', title: 'sources.greek.title', titleLang: 'en', by: 'anarchia', date: 'december10', lang: 'en',
      links: [page(GREEK_BUDGET)] },
  ] },
  { id: 'anarchia', entries: [
    { id: 'report', title: 'sources.report.title', titleLang: 'en', by: 'edited', date: 'corrected18', lang: 'en',
      links: [ourPdf(NBM_REPORT)] },
    { id: 'seminarReport', title: 'sources.seminarReport.title', titleLang: 'en', by: 'edited', date: 'corrected18', lang: 'en',
      links: [ourPdf(SEMINAR_REPORT)] },
    cited('plutarchy', 'both'),
    cited('centre', 'both'),
    cited('pcpi', 'en'),
    // The page for Norwegian readers is in English too.
    cited('epmap', 'en', 'sources.link.anarchy'),
    { id: 'ssb', title: 'sources.ssb.title', titleLang: 'nb', by: 'iifor', date: 'ssb', lang: 'nb',
      note: 'sources.ssb.note', links: [page(SSB_PAGE)] },
  ] },
  { id: 'software', entries: [
    project('guide', repositoryFile('docs/user-guide.md'), { lang: 'enPartNb' }),
    project('tester', repositoryFile('docs/tester-guide.md')),
    project('glossary', repositoryFile('docs/glossary.md')),
    project('spec', repositoryFile('docs/model-spec.md')),
    project('docs', repositoryFile('docs/software.md')),
    project('made', repositoryFile(`docs/user-guide.md${MADE[language] ?? MADE.en}`), { title: 'footer.made', lang: 'enPartNb' }),
    { ...project('licence', repositoryFile('LICENSE')), by: 'fsf', date: 'licence' },
    project('notice', repositoryFile('NOTICE')),
    project('citation', repositoryFile('CITATION.cff')),
    project('code', REPOSITORY, { title: 'footer.source' }),
  ] },
];

function anchor(ctx, { what, does, href }, describedby) {
  // What is opened goes beside the app. One of our own workbooks is saved where
  // the person is. A file from another site gets a tab of its own, so that the
  // app stays even if the file is gone.
  const own = !href.startsWith('https:');
  const target = own && does === 'xls' ? { download: '' } : { target: '_blank', rel: 'noopener noreferrer' };
  return h('a', { href, ...target, 'aria-describedby': describedby },
    tx(ctx, what), ': ', tx(ctx, `sources.does.${does}`));
}

function entry(ctx, { id, file, title, titleLang, by, date, lang, note, links }) {
  const name = tx(ctx, title);
  return h('li', { 'data-source': id },
    h('h4', { id: `source-${id}` }, file && [file, ' – '], titleLang ? h('span', { lang: titleLang }, name) : name),
    h('p', { class: 'src-by' }, tx(ctx, `sources.by.${by}`), ' · ',
      date === 'version' ? tx(ctx, 'footer.version', { version: VERSION, date: DATE }) : tx(ctx, `sources.date.${date}`), ' · ',
      tx(ctx, `sources.lang.${lang}`)),
    note && h('p', { class: 'src-note' }, tx(ctx, note)),
    h('ul', {}, links.map((l) => h('li', {}, anchor(ctx, l, `source-${id}`)))));
}

export function sourcesScreen(ctx) {
  return [h('div', { class: 'work sources' },
    header(tx(ctx, 'screen.sources'), tx(ctx, 'sources.title')),
    h('p', { class: 'note' }, tx(ctx, 'sources.intro')),
    groups(ctx.i18n.lang).map(({ id, entries }) => h('section', { 'aria-labelledby': `sources-${id}` },
      h('h3', { id: `sources-${id}` }, tx(ctx, `sources.${id}.heading`)),
      h('ul', { class: 'src-list' }, entries.map((e) => entry(ctx, e))))))];
}
