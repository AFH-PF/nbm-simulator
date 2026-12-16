// docs/glossary.md against the language files and the model spec. Nothing here
// reads samgrip2.doc or the seminar PDF: they are private and not in the repository.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const glossary = read('../docs/glossary.md');
const spec = read('../docs/model-spec.md');
const en = JSON.parse(read('../app/i18n/en.json'));
const no = JSON.parse(read('../app/i18n/no.json'));

/** The rows of the first table after a heading, each as the text of its cells. */
function table(heading) {
  const after = glossary.split(`\n${heading}\n`)[1];
  assert.ok(after, `glossary has the heading "${heading}"`);
  const lines = after.split(/\n##+ /)[0].split('\n').filter((line) => line.startsWith('|'));
  assert.ok(lines.length > 2, `"${heading}" has a table with rows`);
  return lines.slice(2).map((line) => line.split('|').slice(1, -1).map((cell) => cell.trim()));
}
const code = (cell) => cell.match(/^`([^`]+)`$/)?.[1];
const codes = (cell) => [...cell.matchAll(/`([^`]+)`/g)].map((match) => match[1]);
const has = (text, term) => text.toLowerCase().includes(term.toLowerCase());

const fields = table('## Fields of the model').map(([key, norwegian, english, cell]) => (
  { key: code(key), norwegian: code(norwegian), english: english.replace(/ ⚑$/, ''), cell }));
const units = table('## Headings and units').map(([key, norwegian, english, cell, reads]) => (
  { key: code(key), norwegian: code(norwegian), english, cell, reads: code(reads) }));
const seminar = table('## Terms from the seminar note').map(([term, english, source, used]) => (
  { term: code(term), english, page: Number(source.match(/^`samgrip2\.doc`, p\. (\d+)$/)?.[1]), used: codes(used) }));
const unsourced = [
  ...table('### Model terms in another form than the source').map(([term, , , example]) => ({ term: codes(term)[0], example: code(example) })),
  ...table('### Words with no source').map(([term, , , , example]) => ({ term: codes(term)[0], example: code(example) })),
];

const fromNote = (entry) => entry.source?.startsWith('samgrip2.doc');
const sourced = Object.keys(no).filter((key) => key !== '_meta' && no[key].source);

describe('glossary: terms from the workbooks', () => {
  const rows = [...fields, ...units];

  it('lists every term the language file takes from a workbook, and nothing else', () => {
    assert.deepEqual(rows.map((row) => row.key).sort(), sourced.filter((key) => !fromNote(no[key])).sort());
  });

  it('gives the Norwegian and the English that the app shows', () => {
    for (const row of rows) {
      assert.equal(row.norwegian, no[row.key].text, row.key);
      assert.equal(row.english, en[row.key], row.key);
    }
  });

  it('marks the English names that are not approved, and only those', () => {
    const marked = table('## Fields of the model')
      .filter((cells) => cells[2].endsWith('⚑')).map((cells) => code(cells[0]));
    assert.deepEqual(marked.sort(), en._meta.unapprovedNames.map((cell) => `field.${cell}`).sort());
  });

  it('names the cell that the model spec quotes for each field', () => {
    for (const { key, norwegian, cell } of fields) {
      const quoted = [...spec.matchAll(/`([^`]+)` \(([A-E]\d+)\)/g)]
        .filter((match) => match[2] === cell).map((match) => match[1]);
      assert.ok(quoted.some((label) => label.includes(norwegian)), `${key}: ${norwegian} in ${cell}`);
    }
  });

  it('quotes the units and headings as the model spec has them', () => {
    for (const { key, norwegian, reads } of units) {
      assert.ok(spec.includes(`\`${reads}\``), `${key}: ${reads}`);
      assert.ok(reads.includes(norwegian), `${key}: ${norwegian}`);
    }
  });
});

describe('glossary: terms from samgrip2.doc', () => {
  it('lists every term the language file takes from the note, with the same page', () => {
    const keys = sourced.filter((key) => fromNote(no[key]));
    assert.ok(keys.length > 0);
    for (const key of keys) {
      const row = seminar.find((candidate) => candidate.term === no[key].text);
      assert.ok(row, `${key}: ${no[key].text} is in the seminar table`);
      assert.equal(no[key].source, `samgrip2.doc, p. ${row.page}`, key);
      assert.ok(row.used.includes(key), `${key} is listed under Used in`);
    }
  });

  it('gives every term once, with a page of the 533-page edition', () => {
    for (const row of seminar) {
      assert.ok(row.term, JSON.stringify(row));
      assert.ok(Number.isInteger(row.page) && row.page >= 1 && row.page <= 533, row.term);
    }
    assert.equal(new Set(seminar.map((row) => row.term)).size, seminar.length);
  });

  for (const { term, used } of seminar) {
    it(`${term} is in every text listed for it`, () => {
      assert.ok(used.length > 0);
      for (const key of used) {
        assert.ok(Object.hasOwn(no, key), key);
        assert.ok(has(no[key].text, term), `${key}: ${no[key].text}`);
      }
    });
  }
});

describe('glossary: unsourced terms', () => {
  for (const { term, example } of unsourced) {
    it(`${term} is in a draft, and the draft is not marked as sourced`, () => {
      assert.ok(Object.hasOwn(no, example), example);
      assert.ok(!no[example].source, example);
      assert.ok(has(no[example].text, term), `${example}: ${no[example].text}`);
    });
  }
});
