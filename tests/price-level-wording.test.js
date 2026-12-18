// The seminar speaks of the price level and the price index for GDP, and the
// model has no deflator. The word stands where the textbook measure is named as
// the contrast, and nowhere else: once in each language file, and in the reports
// of αναρχία.ελ. The seminar note is Østmoe's text and is not checked. The ZIP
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
const ALLOWED = {
  'app/i18n/en.json': 'textbook GDP deflator',
  'app/i18n/no.json': 'Lærebokens BNP-deflator',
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

  for (const [path, phrase] of Object.entries(ALLOWED)) {
    it(`names the textbook measure once in ${path}`, () => {
      assert.equal(read(path).split(phrase).length - 1, 1);
    });
  }

  it('has the word nowhere else in any tracked text file', () => {
    const found = texts.flatMap((path) => {
      const allowed = ALLOWED[path];
      const text = (allowed ? read(path).replace(allowed, '') : read(path)).replace(COMPRESSION, '');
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
