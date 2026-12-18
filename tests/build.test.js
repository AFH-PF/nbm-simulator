// The folder that is served as the website: app/ and the documents it links to,
// and nothing else of the repository.

import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execPath } from 'node:process';
import { after, before, describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { build } from '../scripts/build-site.js';
import { DOCUMENTS } from '../app/views/documents.js';

const root = fileURLToPath(new URL('..', import.meta.url));

// Spelled out, so that adding a file to the website is something a test is told.
const PUBLISHED = [
  'sources/NBM_Economic_Report.pdf',
  'sources/Cogrips_Seminar_Report.pdf',
  'sources/Cogrips_Seminar_Source.pdf',
  'data/workbooks/NBM1.xls',
  'data/workbooks/NBM2.xls',
  'data/workbooks/NBM2025.xls',
];

/** Every entry under `folder` that is not a folder, as paths from it. */
const files = (folder) => readdirSync(folder, { recursive: true, withFileTypes: true })
  .filter((entry) => !entry.isDirectory())
  .map((entry) => join(entry.parentPath, entry.name).slice(folder.length + 1))
  .sort();

describe('the built website', () => {
  let copy;
  let site;
  // The command of the guides, run in a copy of what it reads, so that the
  // _site/ of whoever runs the tests is left alone.
  before(() => {
    copy = mkdtempSync(join(tmpdir(), 'nbm-build-'));
    for (const path of ['app', 'scripts', 'package.json', ...PUBLISHED]) cpSync(join(root, path), join(copy, path), { recursive: true });
    execFileSync(execPath, ['scripts/build-site.js'], { cwd: copy });
    site = join(copy, '_site');
  });
  after(() => rmSync(copy, { recursive: true, force: true }));

  it('holds exactly app/ and the published documents', () => {
    assert.deepEqual(files(site), [...files(join(root, 'app')), ...PUBLISHED].sort());
  });
  it('holds nothing else of the repository: no plans, rules, Greek PDFs or Word file', () => {
    assert.deepEqual(files(site).filter((path) => /_EL\b|\.docx?$|\.md$|step\d|CLAUDE/i.test(path)), []);
  });
  it('holds the documents byte for byte', () => {
    for (const path of PUBLISHED) assert.ok(readFileSync(join(site, path)).equals(readFileSync(join(root, path))), path);
  });
  it('publishes the documents the app links to, and no others', () => {
    assert.deepEqual([...DOCUMENTS].sort(), [...PUBLISHED].sort());
  });
  it('is emptied before it is built again', async () => {
    writeFileSync(join(site, 'left-behind.txt'), 'old');
    await build(site);
    assert.equal(existsSync(join(site, 'left-behind.txt')), false);
  });
  it('never empties a folder that is not called _site', async () => {
    const other = join(copy, 'mine');
    mkdirSync(other);
    writeFileSync(join(other, 'keep.txt'), 'keep');
    for (const out of [other, join(copy, '_site', '..'), copy]) await assert.rejects(build(out), /not a folder called _site/);
    assert.equal(readFileSync(join(other, 'keep.txt'), 'utf8'), 'keep');
  });
});

describe('what git keeps out', () => {
  const ignored = readFileSync(join(root, '.gitignore'), 'utf8').split('\n');

  it('still the Word original of the seminar note', () => {
    assert.ok(ignored.includes('/sources/samgrip2.doc'));
  });
  it('the built folder', () => {
    assert.ok(ignored.includes('/_site/'));
  });
  it('and no longer the PDF, which is published', () => {
    assert.equal(ignored.some((line) => !line.startsWith('#') && line.includes('Cogrips_Seminar_Source')), false);
    assert.ok(existsSync(join(root, 'sources/Cogrips_Seminar_Source.pdf')));
  });
});
