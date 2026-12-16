import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { createTranslator, usableText } from '../app/i18n/i18n.js';
import { GROUPS } from '../app/views/fields.js';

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

  it('every Norwegian term marked as sourced is in the model spec, word for word', () => {
    const spec = read('../docs/model-spec.md');
    for (const key of keys(no).filter((k) => no[k].source)) {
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

describe('translator', () => {
  const tr = createTranslator(en, no);
  it('shows sourced Norwegian', () => {
    assert.equal(tr.t('field.A7'), 'ARBEIDSSTYRKEN');
    assert.equal(tr.isFallback('field.A7'), false);
  });
  it('shows English for a draft that is not approved', () => {
    assert.equal(tr.t('screen.goal'), 'Goal seek');
    assert.equal(tr.isFallback('screen.goal'), true);
  });
  it('shows a draft once it is approved', () => {
    assert.equal(usableText({ text: 'x', source: null, approved: true }), 'x');
    assert.equal(usableText({ text: 'x', source: null, approved: 'yes' }), null);
  });
  it('fills placeholders and leaves unknown ones', () => {
    assert.equal(tr.t('paradigm.header', { id: 'NBM1' }), 'Paradigm · NBM1');
    assert.equal(tr.t('paradigm.header'), 'Paradigm · {id}');
  });
  it('fails on a key that does not exist', () => {
    assert.throws(() => tr.t('no.such.key'), /missing-text-key/);
    assert.throws(() => tr.t('toString'), /missing-text-key/);
  });
});
