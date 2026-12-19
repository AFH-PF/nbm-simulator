// The seminar speaks of the price level and the price index for GDP, and the
// model has no deflator. The word stands where the textbook measure is named as
// the contrast: once in each language file, and in the reports of αναρχία.ελ. It
// also stands in one sentence of How this was made, which says that PF dropped
// the word: in its key in each language file and in the guide. The seminar note is Østmoe's text and is not checked. The ZIP
// compression method has a like name, which code has to write as it is.

import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const THIS_FILE = 'tests/price-level-wording.test.js';
const WORD = /deflat/i;
// The browser's and Node's names for that compression, and nothing wider.
const COMPRESSION = /'deflate-raw'|\bdeflateRawSync\b/g;
// The one sentence of How this was made, whole, as PF approved it.
const DROPPED = 'For example, PF dropped the word “deflator” in favour of Østmoe’s own “price level”, after consulting J. H. Østmoe, and chose INDECO’s current NBM2025 workbook over an older copy.';
const DROPPED_NO = 'For eksempel droppet PF ordet «deflator» til fordel for Østmoes eget «prisnivå», etter å ha rådført seg med J. H. Østmoe, og valgte INDECOs gjeldende NBM2025-regneark framfor en eldre kopi.';
// Each file, and the phrases it may hold, once each.
const ALLOWED = {
  'app/i18n/en.json': ['textbook GDP deflator', DROPPED],
  'app/i18n/no.json': ['Lærebokens BNP-deflator', DROPPED_NO],
  'docs/user-guide.md': [DROPPED, DROPPED_NO],
};

const tracked = execFileSync('git', ['ls-files', '-z'], { cwd: fileURLToPath(root), encoding: 'utf8' })
  .split('\0')
  // A file deleted but not yet committed is still listed.
  .filter((path) => path !== '' && existsSync(new URL(path, root)));
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const texts = tracked.filter((path) => path !== THIS_FILE && !/\.(pdf|xls)$/i.test(path));

describe('the wording of the price level', () => {
  it('looks through the repository', () => {
    for (const path of ['CLAUDE.md', 'docs/model-spec.md', 'design/a/index.html', ...Object.keys(ALLOWED)]) {
      assert.ok(texts.includes(path), path);
    }
    assert.ok(texts.length > 100);
  });

  for (const [path, phrases] of Object.entries(ALLOWED)) {
    it(`has each allowed phrase once in ${path}`, () => {
      for (const phrase of phrases) assert.equal(read(path).split(phrase).length - 1, 1, phrase);
    });
  }

  it('allows the sentence about the dropped word in its own key only', () => {
    for (const [path, sentence, text] of [
      ['app/i18n/en.json', DROPPED, (entry) => entry],
      ['app/i18n/no.json', DROPPED_NO, (entry) => entry.text],
    ]) {
      assert.ok(text(JSON.parse(read(path))['guide.made.pf']).includes(sentence), path);
    }
  });

  it('has the word nowhere else in any tracked text file', () => {
    const found = texts.flatMap((path) => {
      const text = (ALLOWED[path] ?? []).reduce((left, phrase) => left.replace(phrase, ''), read(path))
        .replace(COMPRESSION, '');
      return text.split('\n').flatMap((line, i) => (WORD.test(line) ? [`${path}:${i + 1}`] : []));
    });
    assert.deepEqual(found, []);
  });
});

const SEMINAR_SOURCE = 'sources/Cogrips_Seminar_Source.pdf';
const CONTRAST_IN_REPORTS = [/textbook GDP deflator/gi, /αποπληθωριστής του ΑΕΠ των εγχειριδίων/gi];
const reports = tracked.filter((path) => /^sources\/.*\.pdf$/.test(path) && path !== SEMINAR_SOURCE);
const noPdftotext = spawnSync('pdftotext', ['-v']).error?.code === 'ENOENT'
  && 'pdftotext is missing, so the PDFs in sources/ were NOT checked. It is in the package poppler-utils.';

describe('the wording in the published reports', { skip: noPdftotext }, () => {
  it('reads the four reports', () => {
    assert.deepEqual(reports.map((path) => path.slice('sources/'.length)).sort(), [
      'Cogrips_Seminar_Report.pdf', 'Cogrips_Seminar_Report_EL.pdf',
      'NBM_Economic_Report.pdf', 'NBM_Economic_Report_EL.pdf',
    ]);
  });

  for (const path of reports) {
    it(`has the word in ${path} only for the textbook measure`, () => {
      // One line, composed letters: a phrase may be broken across lines.
      const text = execFileSync('pdftotext', ['-enc', 'UTF-8', fileURLToPath(new URL(path, root)), '-'],
        { encoding: 'utf8' }).normalize('NFC').replace(/\s+/g, ' ');
      assert.ok(text.length > 5000, 'no text was read');
      const rest = CONTRAST_IN_REPORTS.reduce((left, phrase) => left.replace(phrase, ''), text);
      assert.deepEqual(rest.match(/.{0,40}(?:deflat|αποπληθ).{0,40}/gi) ?? [], []);
    });
  }
});
