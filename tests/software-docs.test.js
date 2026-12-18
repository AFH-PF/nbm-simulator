// docs/software.md against the code: its links, the files and names it points
// to, the interfaces it lists and the examples in it. A failure here usually
// means that the code has changed and the document has to follow.

import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { execPath } from 'node:process';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { MAX_POINTS } from '../app/engine/sweep.js';
import { LABELS, readParadigmCsv } from '../app/study/csv.js';
import {
  FILE_NAME, MAX_CSV_BYTES, MAX_STUDY_BYTES, STORAGE_KEY, createPersistence,
} from '../app/study/persistence.js';
import { createStore } from '../app/study/store.js';
import { MAX_PARADIGMS, MAX_SCENARIOS, VERSION, parseStudy } from '../app/study/study-file.js';

const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const notes = read('docs/software.md');

const withoutCode = (markdown) => markdown.replace(/^```[\s\S]*?^```$/gm, '');
const prose = withoutCode(notes);

/** What is under a heading of the notes, down to the next heading of the same or a higher level. */
function section(title) {
  // Headings are looked for outside code blocks, where a `#` can start a line.
  let fenced = false;
  const lines = notes.split('\n');
  const headings = lines.map((line) => {
    if (line.startsWith('```')) fenced = !fenced;
    return fenced ? null : line.match(/^(#+) (.*)$/);
  });
  const start = headings.findIndex((heading) => heading?.[2] === title);
  assert.notEqual(start, -1, `the notes have a section "${title}"`);
  const length = headings.slice(start + 1)
    .findIndex((heading) => heading && heading[1].length <= headings[start][1].length);
  return lines.slice(start + 1, length === -1 ? undefined : start + 1 + length).join('\n');
}

/** The contents of the first code block in `text` that is marked as `language`. */
function codeBlock(text, language) {
  const block = text.match(new RegExp(`^\`\`\`${language}\\n([\\s\\S]*?)^\`\`\`$`, 'm'));
  assert.ok(block, `there is a ${language} block`);
  return block[1];
}

const firstGroups = (text, pattern) => [...text.matchAll(pattern)].map((match) => match[1]);
const sorted = (values) => [...values].sort();
const count = (n) => n.toLocaleString('en-US');

describe('software notes: links', () => {
  const slug = (heading) => heading.toLowerCase().replace(/[^\p{L}\p{N} -]/gu, '').replace(/ /g, '-');
  const anchorsIn = (markdown) => firstGroups(withoutCode(markdown), /^#+ (.*)$/gm).map(slug);
  const links = firstGroups(prose, /\]\(([^)\s]+)\)/g);

  it('every link to a section of the notes has a section to go to', () => {
    const internal = links.filter((link) => link.startsWith('#'));
    assert.ok(internal.length > 15);
    assert.deepEqual(internal.filter((link) => !anchorsIn(notes).includes(link.slice(1))), []);
  });

  it('every link to a file has a file to go to, and the section it names is in it', () => {
    const files = links.filter((link) => !/^(#|https?:)/.test(link));
    assert.ok(files.length > 10);
    const broken = files.filter((link) => {
      const [path, anchor] = link.split('#');
      const file = new URL(path, new URL('docs/', root));
      if (!existsSync(file)) return true;
      return anchor !== undefined && !anchorsIn(readFileSync(file, 'utf8')).includes(anchor);
    });
    assert.deepEqual(broken, []);
  });
});

describe('software notes: files and names', () => {
  it('every file and folder of the project that they name is there', () => {
    // Named as things that someone will add.
    const notYet = ['app/plugins/', 'app/i18n/sv.json', '.github/workflows/pages.yml'];
    const paths = firstGroups(prose, /`((?:app|tests|docs|\.github)\/[\w./-]*)`/g);
    assert.ok(paths.length > 40);
    assert.deepEqual(paths.filter((path) => !notYet.includes(path) && !existsSync(new URL(path, root))), []);
  });

  it('every name that they place in a file is in that file', () => {
    const inApp = readdirSync(new URL('app/', root), { recursive: true }).map((path) => path.replaceAll('\\', '/'));
    const references = [...prose.matchAll(/((?:`\w+`(?: or | and ))*`\w+`) (?:in|from) `([\w./-]+\.js)`/g)];
    assert.ok(references.length > 15);
    for (const [, names, file] of references) {
      let path = file;
      if (!file.includes('/')) {
        const found = inApp.filter((candidate) => candidate.split('/').at(-1) === file);
        assert.equal(found.length, 1, `${file} is one file`);
        path = `app/${found[0]}`;
      }
      const source = read(path);
      for (const name of firstGroups(names, /`(\w+)`/g)) {
        assert.match(source, new RegExp(`\\b${name}\\b`), `${name} in ${path}`);
      }
    }
  });

  it('lists every test file', () => {
    const listed = firstGroups(section('Test and lint it'), /^\| `([\w.-]+\.test\.js)` \|/gm);
    const present = readdirSync(new URL('tests/', root)).filter((file) => file.endsWith('.test.js'));
    assert.deepEqual(sorted(listed), sorted(present));
  });

  it('gives each module the imports that app-rules.test.js allows it', () => {
    const table = Object.fromEntries(
      [...section('How the code is organised').matchAll(/^\| `app\/(\w+)\/` \|[^|]+\|([^|]+)\|$/gm)]
        .map(([, folder, cell]) => [folder, sorted(firstGroups(cell, /`(\w+)`/g))]),
    );
    const map = read('tests/app-rules.test.js').match(/const allowed = \{([\s\S]*?)\};/)[1];
    const enforced = [...map.matchAll(/(\w+): \[([^\]]+)\]/g)];
    assert.ok(enforced.length >= 4);
    for (const [, folder, list] of enforced) {
      assert.deepEqual(table[folder], sorted(firstGroups(list, /'(\w+)'/g)), folder);
    }
  });
});

describe('software notes: the interfaces they list', () => {
  const modules = [
    'app/engine/nbm.js', 'app/engine/validate.js', 'app/engine/goal-seek.js', 'app/engine/sweep.js',
    'app/study/evaluate.js',
  ];
  for (const path of modules) {
    it(`${path}: every export, and nothing that is not exported`, async () => {
      const listed = firstGroups(section(`\`${path}\``), /^\| `(\w+)/gm);
      assert.deepEqual(sorted(listed), sorted(Object.keys(await import(new URL(path, root)))));
    });
  }

  /** The codes listed in the row of the table for `name`. */
  const codesFor = (path, name) => {
    const row = section(`\`${path}\``).split('\n').find((line) => line.startsWith(`| \`${name}\` |`));
    assert.ok(row, name);
    return sorted(firstGroups(row, /`([a-z]+(?:-[a-z]+)+)`/g));
  };
  const thrown = (pattern, ...paths) => sorted(new Set(paths.flatMap((path) => firstGroups(read(path), pattern))));

  it('lists the codes of a ModelInputError', () => {
    assert.deepEqual(codesFor('app/engine/nbm.js', 'ModelInputError'),
      thrown(/new ModelInputError\('([a-z-]+)'/g, 'app/engine/nbm.js', 'app/engine/validate.js'));
  });

  it('lists the codes of a GoalSeekError', () => {
    assert.deepEqual(codesFor('app/engine/goal-seek.js', 'GoalSeekError'),
      thrown(/(?:fail\(|code = |, )'([a-z]+(?:-[a-z]+)+)'\)/g, 'app/engine/goal-seek.js'));
  });

  it('lists the codes of a SweepError', () => {
    assert.deepEqual(codesFor('app/engine/sweep.js', 'SweepError'),
      thrown(/fail\('([a-z-]+)'\)/g, 'app/engine/sweep.js'));
  });

  it('every method of the store', () => {
    const listed = firstGroups(section('Study state'), /^\| `(\w+)\(/gm);
    assert.deepEqual(sorted(listed), sorted(Object.keys(createStore())));
  });

  it('every method of persistence', () => {
    const listed = firstGroups(section('Saving, opening and importing'), /^\| `(\w+)\(/gm);
    const persistence = createPersistence(createStore(), { storage: null, events: null });
    const methods = Object.keys(persistence).filter((key) => typeof persistence[key] === 'function');
    assert.deepEqual(sorted(listed), sorted(methods));
  });
});

describe('software notes: examples', () => {
  it('the engine example prints what it says it prints', () => {
    const code = codeBlock(section('The engine'), 'js');
    const promised = firstGroups(code, /\/\/ prints (.+)$/gm);
    assert.equal(promised.length, 3);
    const printed = execFileSync(execPath, ['--input-type=module', '--eval', code],
      { cwd: fileURLToPath(root), encoding: 'utf8' });
    assert.deepEqual(printed.trimEnd().split('\n'), promised);
  });

  it('the example Study file opens, exactly as written', () => {
    const json = codeBlock(section('The Study file'), 'json');
    assert.deepEqual(parseStudy(json), JSON.parse(json));
  });

  it('the example CSV file can be imported', () => {
    assert.equal(readParadigmCsv(read('docs/examples/paradigm-nbm1.csv')).baseYear, 1985);
  });

  it('every action in the workflow is pinned to a commit', () => {
    const uses = firstGroups(codeBlock(section('3. Turn it on'), 'yaml'), /uses: (.+)$/gm);
    assert.ok(uses.length >= 4);
    for (const action of uses) assert.match(action, /^[\w./-]+@[0-9a-f]{40} # v\d+\.\d+\.\d+$/);
  });

  it('the workflow publishes the built website and nothing else', () => {
    const yaml = codeBlock(section('3. Turn it on'), 'yaml');
    assert.deepEqual(firstGroups(yaml, /^\s*path: (.+)$/gm), ['_site']);
    assert.ok(yaml.indexOf('run: node scripts/build-site.js') < yaml.indexOf('path: _site'));
    assert.ok(yaml.indexOf('run: node scripts/build-site.js') > 0);
  });
});

describe('software notes: what they say about files and limits', () => {
  it('the CSV table is the labels that the importer looks for, on their rows', () => {
    const rows = [...section('The CSV layout').matchAll(/^\| (A\d+) \| (\d+) \| `([^`]+)` \|$/gm)];
    assert.deepEqual(Object.fromEntries(rows.map(([, cell, , label]) => [cell, label])), { ...LABELS });
    for (const [, cell, row] of rows) assert.equal(`A${row}`, cell);
  });

  it('a Study file', () => {
    const text = section('The Study file');
    assert.ok(text.includes(`\`version\` is \`${VERSION}\``));
    assert.ok(text.includes(`1 to ${count(MAX_PARADIGMS)} Paradigms and at most ${count(MAX_SCENARIOS)} Scenarios`));
    assert.ok(text.includes(`at most ${MAX_STUDY_BYTES / 1024 / 1024} MB`));
    assert.ok(text.includes(`\`${STORAGE_KEY}\``));
    assert.ok(section('Saving, opening and importing').includes(`\`${FILE_NAME}\``));
  });

  it('a CSV file', () => {
    assert.ok(section('The CSV layout').includes(`at most ${MAX_CSV_BYTES / 1024 / 1024} MB`));
  });

  it('a sweep', () => {
    assert.ok(section('`app/engine/sweep.js`').includes(`can have: ${count(MAX_POINTS)}.`));
  });
});
