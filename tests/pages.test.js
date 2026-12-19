// .github/workflows/pages.yml, which publishes the website: what starts it, what
// it checks before it publishes, what it may do, and that only _site/ goes out.

import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { cpSync, lstatSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, sep } from 'node:path';
import { execPath } from 'node:process';
import { after, before, describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { build } from '../scripts/build-site.js';
import { DOCUMENTS } from '../app/views/documents.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = (path) => readFileSync(join(root, path), 'utf8');
const pages = read('.github/workflows/pages.yml');
const ci = read('.github/workflows/ci.yml');

/** The lines under the line `head`, down to the next one that is not indented further. */
function under(text, head) {
  const lines = text.split('\n');
  const start = lines.findIndex((line) => line.trim() === head);
  assert.notEqual(start, -1, `there is a "${head}"`);
  const depth = lines[start].search(/\S/);
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((line) => line.trim() !== '' && line.search(/\S/) <= depth);
  return rest.slice(0, end === -1 ? rest.length : end);
}
/** The same without comments and empty lines. */
const code = (lines) => lines.filter((line) => !/^\s*(#|$)/.test(line));
const job = (text, name) => under(text, `${name}:`).join('\n');

/** The path of every entry under `folder` that is not a folder, from it, with `/`. */
const files = (folder, skip = []) => readdirSync(folder, { withFileTypes: true })
  .filter((entry) => !skip.includes(entry.name))
  .flatMap((entry) => (entry.isDirectory()
    ? files(join(folder, entry.name)).map((path) => `${entry.name}/${path}`)
    : [entry.name]))
  .sort();

const PATHS = code(under(pages, 'paths:')).map((line) => line.trim().replace(/^- /, ''));
const pattern = (glob) => new RegExp(`^${glob.split(/(\*\*|\*)/)
  .map((part) => (part === '**' ? '.*' : part === '*' ? '[^/]*' : part.replace(/[.+?^${}()|[\]\\]/g, '\\$&')))
  .join('')}$`);
const listed = (path) => PATHS.some((glob) => pattern(glob).test(path));

describe('the built website, from the whole repository', () => {
  let temporary;
  let site;
  before(async () => {
    temporary = mkdtempSync(join(tmpdir(), 'nbm-pages-'));
    site = join(temporary, '_site');
    await build(site);
  });
  after(() => rmSync(temporary, { recursive: true, force: true }));

  it('holds no file but those of app/ and the documents of documents.js', () => {
    const allowed = new Set([...files(join(root, 'app')), ...DOCUMENTS]);
    assert.deepEqual(files(site).filter((path) => !allowed.has(path)), []);
    assert.ok(files(site).includes('index.html'));
  });

  it('holds no rules, tests, notes, workflows, packages or Word file', () => {
    const banned = /(^|\/)(CLAUDE\.md|AGENTS\.md|\.claude|tests|docs|\.github|node_modules|samgrip2\.doc)(\/|$)/i;
    assert.deepEqual(files(site).filter((path) => banned.test(path)), []);
  });

  // The upload follows links, so a link could publish what it points to, and it
  // leaves out names that start with a dot.
  it('holds no links and no hidden files', () => {
    const entries = readdirSync(site, { recursive: true });
    assert.deepEqual(entries.filter((path) => lstatSync(join(site, path)).isSymbolicLink()), []);
    assert.deepEqual(entries.filter((path) => path.split(sep).some((part) => part.startsWith('.'))), []);
  });

  // A checkout that holds only what the filter lists must build the same website.
  // If build-site.js starts copying from somewhere else, the build here fails, or
  // comes out different, and the filter has to list the new folder.
  it('is built from nothing that the paths filter leaves out', () => {
    const checkout = join(temporary, 'checkout');
    const inFilter = files(root, ['.git', 'node_modules', '_site', '.cache']).filter(listed);
    // package.json is not published. Node reads it to know that the script is a module.
    for (const path of [...inFilter, 'package.json']) cpSync(join(root, path), join(checkout, path));
    execFileSync(execPath, ['scripts/build-site.js'], { cwd: checkout, stdio: 'pipe' });
    const other = join(checkout, '_site');
    assert.deepEqual(files(other), files(site));
    for (const path of files(site)) {
      assert.ok(readFileSync(join(other, path)).equals(readFileSync(join(site, path))), path);
    }
  });
});

describe('the publishing workflow', () => {
  it('starts from main, when the website changes, and by hand', () => {
    assert.deepEqual(code(under(pages, 'on:')).map((line) => line.trim()).slice(0, 3),
      ['push:', 'branches: [main]', 'paths:']);
    assert.match(pages, /^ {2}workflow_dispatch:$/m);
    assert.doesNotMatch(pages, /pull_request/);
  });

  it('lists only paths that are there, itself among them', () => {
    const present = files(root, ['.git', 'node_modules', '_site', '.cache']);
    for (const glob of PATHS) assert.ok(present.some((path) => pattern(glob).test(path)), glob);
    assert.ok(PATHS.includes('.github/workflows/pages.yml'));
  });

  it('runs every step of ci.yml, as it is there, before it builds and uploads', () => {
    const checks = code(under(job(ci, 'test-and-lint'), 'steps:'));
    const steps = code(under(job(pages, 'test'), 'steps:'));
    assert.ok(checks.length > 10);
    assert.deepEqual(steps.slice(0, checks.length), checks);
    assert.deepEqual(steps.slice(checks.length).map((line) => line.trim().replace(/@.*/, '')), [
      '- name: Build the website',
      'run: node scripts/build-site.js',
      '- uses: actions/upload-pages-artifact',
      'with:',
      'path: _site',
    ]);
  });

  it('publishes only what the test job uploaded, from main', () => {
    const deploy = job(pages, 'deploy');
    assert.match(deploy, /^\s*needs: test$/m);
    assert.match(deploy, /^\s*if: github\.ref == 'refs\/heads\/main'$/m);
    assert.doesNotMatch(deploy, /checkout|run:/);
  });

  it('gives each job the least it needs, and uses no secrets', () => {
    assert.match(pages, /^permissions: \{\}$/m);
    const permissions = (name) => code(under(job(pages, name), 'permissions:')).map((line) => line.trim());
    assert.deepEqual(permissions('test'), ['contents: read']);
    assert.deepEqual(permissions('deploy'), ['pages: write', 'id-token: write']);
    assert.match(job(pages, 'test'), /persist-credentials: false/);
    assert.doesNotMatch(pages, /secrets|GITHUB_TOKEN|github\.token/);
  });

  it('pins every action to a commit, and says which release it is', () => {
    const uses = [...pages.matchAll(/uses: (.+)$/gm)].map((match) => match[1]);
    assert.equal(uses.length, 4);
    for (const action of uses) assert.match(action, /^actions\/[\w-]+@[0-9a-f]{40} # v\d+\.\d+\.\d+$/);
  });
});
