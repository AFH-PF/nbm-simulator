import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { createTranslator, readEntry } from '../app/i18n/i18n.js';
import { GROUPS } from '../app/views/fields.js';
import { reviewTable } from './helpers/review-table.js';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const index = JSON.parse(read('../app/i18n/languages.json'));
const files = Object.fromEntries(index.files.map((id) => [id, JSON.parse(read(`../app/i18n/${id}.json`))]));
const { en, no } = files;
const keys = (dict) => Object.keys(dict).filter((k) => k !== '_meta').sort();

describe('language files', () => {
  it('have the same keys', () => {
    for (const id of index.files) assert.deepEqual(keys(files[id]), keys(en), id);
  });

  it('English has a string for every key', () => {
    for (const key of keys(en)) assert.equal(typeof en[key], 'string', key);
  });

  it('every field shown has a name', () => {
    for (const cell of GROUPS.flatMap((g) => g.cells)) assert.ok(Object.hasOwn(en, `field.${cell}`), cell);
  });

  it('every Norwegian entry is either sourced or flagged as unsourced', () => {
    for (const key of keys(no)) {
      const entry = no[key];
      if (entry.source) assert.equal(typeof entry.text, 'string', key);
      else assert.equal(typeof entry.approved, 'boolean', key);
    }
  });

  const workbookSource = /^NBM workbook (label for|label in|unit in) [A-E]\d+, as recorded in docs\/model-spec\.md$/;
  const seminarSource = /^samgrip2\.doc, p\. \d+$/;
  const sourced = keys(no).filter((k) => no[k].source);

  it('every sourced Norwegian term names a workbook cell or a page of samgrip2.doc', () => {
    for (const key of sourced) {
      assert.ok(workbookSource.test(no[key].source) || seminarSource.test(no[key].source), `${key}: ${no[key].source}`);
    }
  });

  // Terms from samgrip2.doc are checked against the glossary, in glossary.test.js.
  it('every Norwegian term marked as sourced is in the model spec, word for word', () => {
    const spec = read('../docs/model-spec.md');
    for (const key of sourced.filter((k) => !seminarSource.test(no[k].source))) {
      assert.ok(spec.includes(no[key].text), `${key}: ${no[key].text}`);
    }
  });

  it('placeholders match between a text and its translation', () => {
    const holes = (text) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
    for (const key of keys(no).filter((k) => typeof no[k].text === 'string')) {
      assert.deepEqual(holes(no[key].text), holes(en[key]), key);
    }
  });
});

describe('the review table for the maintainer', () => {
  it('is up to date (if not: node tests/helpers/review-table.js)', () => {
    assert.equal(read('../docs/norwegian-review.md'), reviewTable(en, no));
  });

  it('has one row for each draft that is not approved, and none for anything else', () => {
    const rows = [...reviewTable(en, no).matchAll(/^\| `([^`]+)` \|/gm)].map((m) => m[1]).sort();
    assert.deepEqual(rows, keys(no).filter((k) => !no[k].source && no[k].approved !== true));
  });

  it('drops a text once it is approved', () => {
    const one = { ...no, 'screen.goal': { ...no['screen.goal'], approved: true } };
    assert.doesNotMatch(reviewTable(en, one), /`screen\.goal`/);
  });

  it('keeps a text with a pipe in it inside its cell', () => {
    const one = { ...no, 'screen.goal': { text: 'a | b', source: null, approved: false } };
    assert.ok(reviewTable(en, one).includes('| `screen.goal` | Goal seek | a \\| b |'));
  });
});

describe('translator', () => {
  const tr = createTranslator(en, no);
  it('shows sourced Norwegian, unmarked', () => {
    assert.equal(tr.t('field.A7'), 'ARBEIDSSTYRKEN');
    assert.equal(tr.status('field.A7'), 'final');
  });
  it('shows a draft that is not approved, marked as awaiting review', () => {
    assert.equal(tr.t('screen.goal'), 'Målsøking');
    assert.equal(tr.status('screen.goal'), 'draft');
  });
  it('stops marking a draft only when approved is exactly true', () => {
    assert.equal(readEntry({ text: 'x', source: null, approved: true }).draft, false);
    assert.equal(readEntry({ text: 'x', source: null, approved: 'yes' }).draft, true);
  });
  it('shows English, marked, where there is no translation', () => {
    // Every key has a Norwegian draft today, so take one away to see the fallback.
    const partial = createTranslator(en, { ...no, 'screen.goal': { text: null } });
    assert.equal(partial.t('screen.goal'), en['screen.goal']);
    assert.equal(partial.status('screen.goal'), 'untranslated');
  });
  it('does not mark a draft that is letter for letter the English', () => {
    assert.equal(no['screen.scenario'].text, en['screen.scenario']);
    assert.equal(tr.status('screen.scenario'), 'final');
  });
  it('names the language in the review note, in English and in itself', () => {
    assert.deepEqual(tr.reviewNote, { base: 'Norwegian awaiting review', own: 'Norsk venter på gjennomgang', draft: true });
  });
  it('gives the review note in English only, if the language has no words for it', () => {
    const silent = createTranslator(en, { ...no, 'notice.review': { text: null } });
    assert.deepEqual(silent.reviewNote, { base: 'Norwegian awaiting review', own: null, draft: false });
  });
  it('awaits review until every text is sourced or approved', () => {
    assert.equal(tr.awaitingReview, true);
    const approved = Object.fromEntries(Object.entries(no).map(([key, entry]) => (
      [key, key === '_meta' || entry.source ? entry : { ...entry, approved: true }])));
    assert.equal(createTranslator(en, approved).awaitingReview, false);
    assert.equal(createTranslator(en, { ...approved, 'screen.goal': { text: null } }).awaitingReview, true);
    const missing = { ...approved };
    delete missing['screen.goal'];
    assert.equal(createTranslator(en, missing).awaitingReview, true);
    assert.equal(createTranslator(en, en).awaitingReview, false);
  });
  it('splits a text around its placeholders and leaves what is put in them as it is', () => {
    const element = { an: 'element' };
    assert.deepEqual(tr.parts('paradigm.header', { id: element }), ['Paradigme · ', element, '']);
  });
  it('marks nothing in the base language', () => {
    assert.equal(createTranslator(en, en).status('screen.goal'), 'final');
  });
  it('fills placeholders and leaves unknown ones', () => {
    assert.equal(tr.t('paradigm.header', { id: 'NBM1' }), 'Paradigme · NBM1');
    assert.equal(tr.t('paradigm.header'), 'Paradigme · {id}');
  });
  it('fails on a key that does not exist', () => {
    assert.throws(() => tr.t('no.such.key'), /missing-text-key/);
    assert.throws(() => tr.t('toString'), /missing-text-key/);
  });
});
