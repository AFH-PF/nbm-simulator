// The documents that the app links to and that are published with it, by their
// paths on the site. They are not in app/: scripts/build-site.js copies them
// into _site/ beside it, from the same paths in the repository, and nothing else.

export const NBM_REPORT = 'sources/NBM_Economic_Report.pdf';
export const SEMINAR_REPORT = 'sources/Cogrips_Seminar_Report.pdf';
/** J. H. Østmoe's seminar note. His text, published with his permission, and not under the AGPL. */
export const SEMINAR_NOTE = 'sources/Cogrips_Seminar_Source.pdf';
export const workbookPath = (file) => `data/workbooks/${file}`;

export const DOCUMENTS = Object.freeze([
  NBM_REPORT, SEMINAR_REPORT, SEMINAR_NOTE,
  ...['NBM1.xls', 'NBM2.xls', 'NBM2025.xls'].map(workbookPath),
]);
