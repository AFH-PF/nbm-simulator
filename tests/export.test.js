/* global File */
// Export Paradigm as CSV: the NBM layout, and the way back through the import.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { INPUT_CELLS, RESULT_CELLS, runModel } from '../app/engine/nbm.js';
import { createTranslator } from '../app/i18n/i18n.js';
import { BUILTIN_PARADIGMS } from '../app/study/builtin.js';
import { csvFileName, paradigmCsv } from '../app/study/csv-export.js';
import { readParadigmCsv } from '../app/study/csv.js';
import { plainNumber } from '../app/study/number.js';
import { createPersistence } from '../app/study/persistence.js';
import { createStore } from '../app/study/store.js';
import { LABELS, UNITS } from '../app/views/equations-data.js';
import { elements, installDom, makeApp, render } from './helpers/page.js';

installDom();

const workbook = { labels: LABELS, units: UNITS };

function app() {
  const store = createStore();
  const files = [];
  const persistence = createPersistence(store, {
    storage: null, events: null, download: (text, name, type) => files.push({ text, name, type }),
  });
  return { store, persistence, files };
}

/** A new Paradigm with numbers that are hard to write: a tiny one, a huge one and negative ones. */
function newParadigm(store) {
  const id = store.addDraft('Mine');
  const inputs = { ...BUILTIN_PARADIGMS[0].inputs, A10: -2.5e-7, A22: 2.5e21, A19: -19026000000.5, A28: 0.1 + 0.2 };
  for (const cell of INPUT_CELLS) store.setDraftInput(id, cell, inputs[cell]);
  store.setDraftField(id, 'baseYear', 2030);
  store.setDraftField(id, 'currency', 'SEK');
  store.saveDraft(id);
  return id;
}

describe('a number in a file', () => {
  it('is written without an exponent, and reads back the same', () => {
    for (const x of [0, 1, -1, 0.06, 1e-7, -2.5e-7, 1e21, 2.5e21, 75792400000.00009, 0.1 + 0.2, Number.MAX_VALUE, Number.MIN_VALUE]) {
      const text = plainNumber(x);
      assert.match(text, /^-?\d+(\.\d+)?$/);
      assert.equal(Number(text), x);
    }
  });
});

describe('export and import of a Paradigm', () => {
  for (const which of ['NBM1', 'NBM2025', 'NBM2', 'a new one']) {
    it(`gives every input back identical: ${which}`, async () => {
      const { store, persistence, files } = app();
      const id = which === 'a new one' ? newParadigm(store) : which;
      const original = store.get().paradigms.find((p) => p.id === id);
      await persistence.exportParadigm(id, { name: 'Out', workbook });
      const [file] = files;
      assert.equal(file.name, 'Out.csv');
      assert.equal(file.type, 'text/csv');
      const back = await persistence.importParadigm(new File([file.text], file.name),
        () => assert.fail('the file says its currency'));
      const imported = store.get().paradigms.find((p) => p.id === back);
      for (const cell of INPUT_CELLS) assert.ok(Object.is(imported.inputs[cell], original.inputs[cell]), cell);
      for (const field of ['baseYear', 'year', 'currency']) assert.equal(imported[field], original[field], field);
    });
  }

  it('has each input and result in its cell, with the labels and units of the workbooks', () => {
    const [paradigm] = BUILTIN_PARADIGMS;
    const results = runModel(paradigm.inputs);
    const text = paradigmCsv({ ...paradigm, results }, workbook);
    assert.ok(text.startsWith('\uFEFF'));
    const rows = text.slice(1).split('\r\n').map((line) => [...line.matchAll(/(?:^|,)("(?:[^"]|"")*"|[^,]*)/g)]
      .map((m) => m[1].replace(/^"(.*)"$/, '$1').replaceAll('""', '"')));
    const at = (cell) => rows[Number(cell.slice(1)) - 1]['ABCDE'.indexOf(cell[0])];
    for (const cell of INPUT_CELLS) assert.equal(Number(at(cell)), paradigm.inputs[cell], cell);
    for (const cell of RESULT_CELLS) {
      assert.equal(Number(at(cell)), results[cell], cell);
      assert.equal(at(LABELS[cell].at), LABELS[cell].label, cell);
    }
    assert.deepEqual(rows[4].slice(0, 4), ['1990', '<-- PERIODE (Basisår 1985)', '1985', 'NOK']);
    assert.equal(at('D46'), '% av arbeidsstyrken');
    assert.equal(at('C72'), 'Kr i alt');
    assert.equal(at('E76'), 'Årsverk');
  });

  it('leaves a result that is not defined empty', () => {
    const inputs = { ...BUILTIN_PARADIGMS[0].inputs, A28: 1 };
    const rows = paradigmCsv({ inputs, results: runModel(inputs), baseYear: 2000, currency: 'NOK' }, workbook).split('\r\n');
    assert.equal(rows[37].split(',')[2], '');
    assert.equal(rows[4].split(',')[0], ''); // no year, no A5
    assert.deepEqual(readParadigmCsv(rows.join('\r\n')).inputs, inputs);
  });

  it('has nothing in it that a spreadsheet would take for a formula', () => {
    for (const paradigm of BUILTIN_PARADIGMS) {
      const text = paradigmCsv({ ...paradigm, results: runModel(paradigm.inputs) }, workbook).slice(1);
      for (const field of text.split(/\r\n|,/).map((f) => f.replace(/^"/, ''))) {
        assert.doesNotMatch(field, /^[=+@\t]/);
        if (field.startsWith('-')) assert.match(field, /^-\d+(\.\d+)?$/);
      }
    }
  });

  it('nothing a person typed goes into the file', async () => {
    const { store, persistence, files } = app();
    const id = newParadigm(store);
    const state = store.get();
    state.paradigms.at(-1).name = '=HYPERLINK("x")';
    store.replace(state);
    await persistence.exportParadigm(id, { name: '=HYPERLINK("x")', workbook });
    assert.doesNotMatch(files[0].text, /HYPERLINK/);
  });

  it('names the file after the Paradigm, without what a file name cannot have', () => {
    assert.equal(csvFileName('Norway 1990, 1985 prices', 'NBM1'), 'Norway 1990, 1985 prices.csv');
    assert.equal(csvFileName('../../a\\b:c*d?"e<f>g|h\u0000', 'P1'), 'a b c d e f g h.csv');
    assert.equal(csvFileName('...', 'P1'), 'P1.csv');
    assert.equal(csvFileName('x'.repeat(300), 'P1'), `${'x'.repeat(100)}.csv`);
  });

  it('is not offered for a draft, or for what is not there', async () => {
    const { store, persistence, files } = app();
    const id = store.addDraft('Mine', 'NBM1');
    for (const missing of [id, 'nothing']) {
      await assert.rejects(persistence.exportParadigm(missing, { name: 'x', workbook }), /unknown-paradigm/);
    }
    assert.equal(files.length, 0);
  });

  it('has its button on the Paradigm screen, for a built-in Paradigm too', () => {
    const en = JSON.parse(readFileSync(new URL('../app/i18n/en.json', import.meta.url), 'utf8'));
    for (const paradigmId of ['NBM1', 'NBM2025', 'NBM2']) {
      const root = render(makeApp({ ui: { paradigmId } }), createTranslator(en, en));
      assert.ok(elements(root).some((e) => e.attrs['data-action'] === 'paradigm-export'), paradigmId);
    }
  });
});
