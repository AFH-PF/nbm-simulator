// Every political-economic claim the app makes, and where it comes from. The
// text of claim X is `claim.X` in the language files. docs/role-content-review.md
// lists them all for the maintainer, and a test keeps the two in step.
//
// `approved` is set to true only on the maintainer's instruction, after they
// have ticked the claim in the review document. Until then the app marks the
// claim as a draft.
//
// source:
//   { kind: 'seminar', pages }        Østmoe's seminar note, pages of the PDF edition
//   { kind: 'report', page }          the NBM report edited by αναρχία.ελ; no seminar page
//   { kind: 'anarchia', page, href }  a page on αναρχία.ελ; no seminar page. `href` is
//                                     by language, with `en` as the fallback.

const seminar = (pages) => ({ kind: 'seminar', pages });
const report = (page) => ({ kind: 'report', page });
const site = 'https://www.αναρχια.ελ';
const anarchia = (page, href) => ({ kind: 'anarchia', page, href });
/** The pages on αναρχία.ελ and anarchy.no that are cited, by language. Tab 8 lists them too. */
export const PAGES = Object.freeze({
  plutarchy: { en: `${site}/economy/economic-plutarchy-en.html`, nb: `${site}/economy/economic-plutarchy-no.html` },
  centre: { en: `${site}/progressive-centre/`, nb: `${site}/progressive-centre/progressive-centre-nb.html` },
  pcpi: { en: `${site}/pcpi/` },
  epmap: { en: `${site}/epmap/`, nb: 'https://www.anarchy.no/epmapx.html' },
});

/** A claim from one of those pages, at a place in it if it has one. */
const cited = (page, anchor) => anarchia(page, Object.fromEntries(
  Object.entries(PAGES[page]).map(([id, url]) => [id, anchor ? `${url}#${anchor}` : url])));
const plutarchy = (chapter) => cited('plutarchy', chapter);
const centre = cited('centre', 'market-economies');

const sources = {
  S01: seminar('94'),
  S02: seminar('95'),
  S03: seminar('103'),
  S04: seminar('102'),
  S05: seminar('103'),
  S06: seminar('103'),
  S07: seminar('101'),
  S08: seminar('104'),
  S09: seminar('104'),
  S10: seminar('96'),
  S11: seminar('103'),
  S12: seminar('104'),
  S13: seminar('105'),
  S14: seminar('104–105'),
  S15: seminar('105'),
  S16: seminar('105'),
  S17: seminar('105'),
  S18: seminar('94'),
  R01: report('13'),
  R02: report('3'),
  R03: report('3'),
  R04: report('13'),
  A01: plutarchy('chapter-1'),
  A02: plutarchy('chapter-3'),
  A03: plutarchy('chapter-6'),
  A04: centre,
  A05: centre,
  A06: cited('pcpi', 'pcpi-in-brief'),
  A07: cited('epmap'),
};

// Ticked by the maintainer in the review document. A new claim, or one whose
// text changes, stays out of this list until it has been approved.
const approvedIds = new Set([
  'S01', 'S02', 'S03', 'S04', 'S05', 'S06', 'S07', 'S08', 'S09',
  'S10', 'S11', 'S12', 'S13', 'S14', 'S15', 'S16', 'S17', 'S18',
  'R01', 'R02', 'R03', 'R04',
  'A01', 'A02', 'A03', 'A04', 'A05', 'A06', 'A07',
]);

export const CLAIMS = Object.freeze(Object.fromEntries(
  Object.entries(sources).map(([id, source]) => [id, Object.freeze({ id, source, approved: approvedIds.has(id) })]),
));
