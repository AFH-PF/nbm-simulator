// The seminar speaks of the price level and the price index for GDP, and the
// model has no deflator. The word stands in one place in each language, where
// the textbook measure is named as the contrast, and nowhere else.

import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const THIS_FILE = 'tests/price-level-wording.test.js';
const WORD = /deflat/i;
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
      const text = allowed ? read(path).replace(allowed, '') : read(path);
      return text.split('\n').flatMap((line, i) => (WORD.test(line) ? [`${path}:${i + 1}`] : []));
    });
    assert.deepEqual(found, []);
  });
});
