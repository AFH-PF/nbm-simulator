/* global File, performance, TextEncoder */
// Importing a Paradigm from a .xls, .xlsx or .ods file: the three INDECO
// workbooks and copies of them, the check of the results stored in a file, and
// files that are damaged or made to do harm. Each of those is refused with its
// own code, and quickly.

import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { INPUT_CELLS, RESULT_CELLS } from '../app/engine/nbm.js';
import { createTranslator } from '../app/i18n/i18n.js';
import { BUILTIN_PARADIGMS } from '../app/study/builtin.js';
import { paradigmCsv } from '../app/study/csv-export.js';
import { readParadigmCsv } from '../app/study/csv.js';
import { evaluate } from '../app/study/evaluate.js';
import { FILE_ERROR_CODES } from '../app/study/file-error.js';
import { LABELS, compareResults } from '../app/study/nbm-sheet.js';
import { MAX_SPREADSHEET_BYTES, createPersistence, nameFromFile } from '../app/study/persistence.js';
import { readCells, readParadigmSpreadsheet } from '../app/study/spreadsheet.js';
import { createStore, defaultStudy } from '../app/study/store.js';
import { LABELS as SHEET_LABELS, UNITS } from '../app/views/equations-data.js';
import { importCheck } from '../app/views/import-paradigm.js';
import { installDom, textOf } from './helpers/page.js';
import {
  BOF, EOF, biffStream, cellRecords, compoundFile, f64, nbmCells, odsContent, odsFile, record,
  u16, u32, xlsFile, xlsxFile, xlsxParts, zipFile, zipParts,
} from './helpers/spreadsheet-files.js';

const bytes = (path) => new Uint8Array(readFileSync(new URL(path, import.meta.url)));
const builtin = (id) => BUILTIN_PARADIGMS.find((p) => p.id === id);
const IDS = ['NBM1', 'NBM2', 'NBM2025'];
const FORMATS = [['.xls', xlsFile], ['.xlsx', xlsxFile], ['.ods', odsFile]];

/** NBM1's cells, changed: `null` takes a cell away. */
function cellsWith(changes) {
  const cells = nbmCells('NBM1');
  for (const [cell, value] of Object.entries(changes)) {
    if (value === null) cells.delete(cell);
    else cells.set(cell, value);
  }
  return cells;
}

/** The reading fails with `code`, and does not take long about it. */
async function refused(file, code, params) {
  const started = performance.now();
  await assert.rejects(readParadigmSpreadsheet(file), { name: 'FileError', code, ...(params && { params }) });
  assert.ok(performance.now() - started < 2000, 'took too long');
}

function sameInputs(inputs, id, except = {}) {
  for (const cell of INPUT_CELLS) {
    assert.strictEqual(inputs[cell], except[cell] ?? builtin(id).inputs[cell], `${id} ${cell}`);
  }
}

describe('the INDECO workbooks as .xls', () => {
  for (const id of IDS) {
    it(`${id}.xls gives exactly the built-in Paradigm, and its stored results agree`, async () => {
      const found = await readParadigmSpreadsheet(bytes(`../data/workbooks/${id}.xls`));
      sameInputs(found.inputs, id);
      assert.equal(found.baseYear, builtin(id).baseYear);
      assert.equal(found.year, builtin(id).year);
      assert.equal(found.currency, null); // D5 is empty, so the person is asked
      assert.deepEqual(found.check, { status: 'agree', differences: [] });
    });
  }
});

// Made with LibreOffice by tests/fixtures/spreadsheets/make_copies.py.
describe('copies saved by LibreOffice', () => {
  // LibreOffice writes 15 significant digits to .xlsx and .ods. One input of the
  // three workbooks has more: A14 of NBM1, which differs in its last digit.
  const rounded = { NBM1: { A14: Number(builtin('NBM1').inputs.A14.toPrecision(15)) } };

  it('differ from the workbook in the last digit of one input only', () => {
    assert.notStrictEqual(rounded.NBM1.A14, builtin('NBM1').inputs.A14);
    assert.ok(Math.abs(rounded.NBM1.A14 - builtin('NBM1').inputs.A14) < 1e-15 * rounded.NBM1.A14 * 2);
  });

  for (const id of IDS) {
    for (const extension of ['xlsx', 'ods']) {
      it(`${id}.${extension} imports as the workbook does`, async () => {
        const found = await readParadigmSpreadsheet(bytes(`./fixtures/spreadsheets/${id}.${extension}`));
        sameInputs(found.inputs, id, rounded[id]);
        assert.equal(found.baseYear, builtin(id).baseYear);
        assert.equal(found.year, builtin(id).year);
        assert.deepEqual(found.check, { status: 'agree', differences: [] });
      });
    }
  }

  // C44, employment, is one per cent higher in these, and what follows from it.
  const CHANGED = ['C35', 'C39', 'C40', 'C42', 'C43', 'C44', 'C45', 'C46', 'C48', 'C49',
    'C51', 'C52', 'C53', 'C61', 'C62', 'C63', 'A71', 'D71', 'A75', 'E75'];
  for (const extension of ['xls', 'xlsx', 'ods']) {
    it(`a .${extension} with the formula of C44 changed imports, and names what differs`, async () => {
      const found = await readParadigmSpreadsheet(bytes(`./fixtures/spreadsheets/NBM1-changed-C44.${extension}`));
      sameInputs(found.inputs, 'NBM1', extension === 'xls' ? {} : rounded.NBM1);
      assert.equal(found.check.status, 'differ');
      assert.deepEqual(found.check.differences.map((d) => d.cell), CHANGED);
      const c44 = found.check.differences.find((d) => d.cell === 'C44');
      const own = evaluate(builtin('NBM1').inputs).results.C44;
      assert.ok(Math.abs(c44.computed - own) < 1e-6);
      assert.ok(Math.abs(c44.file - own * 1.01) < 1e-6);
    });
  }
});

describe('spreadsheets with every digit, as Excel writes them', () => {
  for (const [extension, make] of FORMATS) {
    for (const id of IDS) {
      it(`${id} as ${extension} gives the inputs bit for bit`, async () => {
        const found = await readParadigmSpreadsheet(make(nbmCells(id)));
        sameInputs(found.inputs, id);
        assert.equal(found.check.status, 'agree');
      });
    }
  }

  it('.xlsx texts may be inline or formula results', async () => {
    for (const strings of ['inline', 'formula']) {
      const found = await readParadigmSpreadsheet(xlsxFile(nbmCells('NBM1'), { strings }));
      sameInputs(found.inputs, 'NBM1');
    }
  });

  it('.xls shared strings may run over into further records, narrow or wide', async () => {
    for (const sst of [{ limit: 40 }, { limit: 41, wide: true }, { limit: 16 }]) {
      const found = await readParadigmSpreadsheet(xlsFile(nbmCells('NBM2'), { sst }));
      sameInputs(found.inputs, 'NBM2');
    }
  });

  it('.xls with a stream small enough for the mini stream', async () => {
    const found = await readParadigmSpreadsheet(xlsFile(nbmCells('NBM2'), { mini: true }));
    sameInputs(found.inputs, 'NBM2');
  });

  it('.xls records of each kind that holds a cell', async () => {
    const rk = (value) => ((value << 2) | 2) >>> 0; // a whole number in four bytes
    const hundredth = (value) => ((value << 2) | 3) >>> 0; // the same, divided by 100
    const asDouble = (value) => Buffer.from(f64(value)).readUInt32LE(4); // the top of a double
    const text = (value) => Buffer.concat([u16(value.length), Buffer.from([0]), Buffer.from(value, 'latin1')]);
    const quoted = (value) => Buffer.concat([u16(value.length + 3), Buffer.from([0x17, value.length, 0]), Buffer.from(value)]);
    const formula = (row, column, result, parsed = u16(0)) => record(0x0006, u16(row, column, 0), result, u16(0), u32(0), parsed);
    const records = [
      record(0x0203, u16(0, 0, 0), f64(-1.5)), // A1, NUMBER
      record(0x027e, u16(1, 0, 0), u32(rk(1990))), // A2, RK
      record(0x027e, u16(2, 0, 0), u32(hundredth(-250))), // A3
      record(0x027e, u16(3, 0, 0), u32(asDouble(0.5))), // A4
      record(0x00bd, u16(4, 0), u16(0), u32(rk(7)), u16(0), u32(rk(8)), u16(1)), // A5 and B5, MULRK
      record(0x0204, u16(5, 0, 0), text('a label')), // A6, LABEL
      formula(6, 0, f64(2.25)), // A7, a formula with a number
      formula(7, 0, Buffer.from([0, 0, 0, 0, 0, 0, 0xff, 0xff])), // A8, a formula with a text
      record(0x04bc, u16(0)), // a shared formula may come in between
      record(0x0207, text('a result')),
      formula(8, 0, Buffer.from([2, 0, 7, 0, 0, 0, 0xff, 0xff])), // A9, an error
      formula(9, 0, Buffer.from([3, 0, 0, 0, 0, 0, 0xff, 0xff])), // A10, empty
      formula(10, 0, f64(0), quoted('quoted')), // A11, the text is in the formula only
      BOF(0x0020), record(0x0203, u16(0, 0, 0), f64(99)), EOF, // a chart inside the sheet
      record(0x0203, u16(76, 0, 0), f64(1)), record(0x0203, u16(0, 5, 0), f64(1)), // outside the layout
    ];
    const cells = await readCells(compoundFile(biffStream({ records })));
    assert.deepEqual(Object.fromEntries(cells), {
      A1: -1.5, A2: 1990, A3: -2.5, A4: 0.5, A5: 7, B5: 8, A6: 'a label', A7: 2.25, A8: 'a result', A9: '#', A11: 'quoted',
    });
  });

  it('.ods repeated rows and cells are not spread out further than the layout goes', async () => {
    const xml = odsContent(new Map(), {
      before: '<table:table-row table:number-rows-repeated="999999999">'
        + '<table:table-cell table:number-columns-repeated="999999999" office:value-type="float" office:value="1"/></table:table-row>',
    });
    const started = performance.now();
    const cells = await readCells(zipFile([{ name: 'content.xml', data: xml }]));
    assert.equal(cells.size, 76 * 5);
    assert.ok(performance.now() - started < 1000);
  });

  it('.ods words of a comment are not the cell’s', async () => {
    const xml = '<office:document-content><table:table table:name="NBM"><table:table-row><table:table-cell>'
      + '<office:annotation><text:p>a comment</text:p></office:annotation><text:p>the<text:s text:c="2"/>'
      + '<text:span>text</text:span> &amp; &#216;<![CDATA[<more>]]></text:p></table:table-cell></table:table-row>'
      + '</table:table></office:document-content>';
    const cells = await readCells(zipFile([{ name: 'content.xml', data: xml }]));
    assert.equal(cells.get('A1'), 'the  text & Ø<more>');
  });
});

describe('row 5 and the values, as in a CSV file', () => {
  for (const [extension, make] of FORMATS) {
    it(`${extension}: the currency in D5, one that is not known, and none`, async () => {
      assert.equal((await readParadigmSpreadsheet(make(cellsWith({ D5: 'sek' })))).currency, 'SEK');
      const unknown = await readParadigmSpreadsheet(make(cellsWith({ D5: 'kroner' })));
      assert.deepEqual([unknown.currency, unknown.unknownCurrency], [null, true]);
      assert.equal((await readParadigmSpreadsheet(make(cellsWith({})))).currency, null);
    });

    it(`${extension}: the price base year from C5, else from the label, and no year`, async () => {
      assert.equal((await readParadigmSpreadsheet(make(cellsWith({ C5: 2001 })))).baseYear, 2001);
      const fromLabel = await readParadigmSpreadsheet(make(cellsWith({ C5: null, A5: null })));
      assert.equal(fromLabel.baseYear, 1985);
      assert.ok(!Object.hasOwn(fromLabel, 'year'));
    });

    it(`${extension}: what is missing or wrong is refused, and said`, async () => {
      await refused(make(cellsWith({ A28: null })), 'sheet-missing-value', { cell: 'A28' });
      await refused(make(cellsWith({ A28: '0.08' })), 'sheet-not-a-number', { cell: 'A28' });
      await refused(make(cellsWith({ C5: null, B5: 'PERIODE' })), 'sheet-base-year');
      await refused(make(cellsWith({ A29: 1.4, A30: 0.4 })), 'sheet-near-zero');
      await refused(make(cellsWith({ B23: 'SOMETHING ELSE' })), 'sheet-wrong-row', { row: 23, cell: 'A23' });
      await refused(make(cellsWith({ B6: null })), 'sheet-wrong-row', { row: 6, cell: 'A6' });
      await refused(make(new Map([['A1', 'name'], ['B1', 'age']])), 'sheet-not-nbm');
      await refused(make(nbmCells('NBM1'), { sheet: 'Ark1' }), 'sheet-no-nbm');
    });
  }

  it('the name of the sheet may be in any case', async () => {
    for (const [, make] of FORMATS) await readParadigmSpreadsheet(make(nbmCells('NBM1'), { sheet: 'Nbm' }));
  });
});

describe('the check of the stored results', () => {
  const inputsOnly = () => {
    const cells = nbmCells('NBM1');
    for (const cell of RESULT_CELLS) cells.delete(cell);
    return cells;
  };

  for (const [extension, make] of FORMATS) {
    it(`${extension} without results: could not be checked`, async () => {
      assert.deepEqual((await readParadigmSpreadsheet(make(inputsOnly()))).check, { status: 'none', differences: [] });
    });

    it(`${extension} names a result that is missing, and one that is not a number`, async () => {
      const own = evaluate(builtin('NBM1').inputs).results;
      const { check } = await readParadigmSpreadsheet(make(cellsWith({ C44: null, C46: 'n/a' })));
      assert.equal(check.status, 'differ');
      assert.deepEqual(check.differences, [
        { cell: 'C44', file: null, computed: own.C44 }, { cell: 'C46', file: Number.NaN, computed: own.C46 },
      ]);
    });
  }

  it('agrees up to a relative difference of 1e-9, and no further', () => {
    const own = evaluate(builtin('NBM1').inputs).results;
    const off = (factor) => compareResults(own, (cell) => (cell === 'C50' ? own.C50 * factor : own[cell]));
    assert.equal(off(1 + 0.9e-9).status, 'agree');
    assert.equal(off(1 - 0.9e-9).status, 'agree');
    assert.deepEqual(off(1 + 1.1e-9).differences.map((d) => d.cell), ['C50']);
    assert.equal(off(-1).status, 'differ');
    assert.equal(off(Infinity).status, 'differ');
    assert.equal(off(Number.NaN).status, 'differ');
  });

  it('a result that is not defined may be stored as nothing or as an error, not as a number', () => {
    const own = evaluate({ ...builtin('NBM1').inputs, A9: 0 }).results;
    assert.equal(own.C44, null);
    assert.equal(compareResults(own, (cell) => own[cell]).status, 'agree');
    assert.equal(compareResults(own, (cell) => own[cell] ?? Number.NaN).status, 'agree');
    assert.equal(compareResults(own, (cell) => own[cell] ?? 0).status, 'differ');
  });
});

describe('Export as CSV, then import', () => {
  const workbook = { labels: SHEET_LABELS, units: UNITS };
  const paradigms = [
    ...BUILTIN_PARADIGMS,
    { ...BUILTIN_PARADIGMS[0], id: 'results that are not defined', inputs: { ...BUILTIN_PARADIGMS[0].inputs, A9: 0 } },
  ];
  for (const paradigm of paradigms) {
    it(`${paradigm.id}: the same inputs, and the stored results agree`, () => {
      const csv = paradigmCsv({ ...paradigm, currency: 'NOK', results: evaluate(paradigm.inputs).results }, workbook);
      const found = readParadigmCsv(csv);
      assert.deepStrictEqual(found.inputs, { ...paradigm.inputs });
      assert.deepEqual(found.check, { status: 'agree', differences: [] });
    });
  }

  it('decimal commas in the results only are read as such', () => {
    const inputs = { ...builtin('NBM1').inputs, A14: 75792400000, A27: 1, A28: 0, A29: 1, A30: 1 };
    const csv = paradigmCsv({ ...builtin('NBM1'), inputs, currency: 'NOK', results: evaluate(inputs).results }, workbook);
    const field = (text) => {
      if (/^-?\d+\.\d+$/.test(text)) return text.replace('.', ',');
      return text.includes(';') && !text.startsWith('"') ? `"${text}"` : text;
    };
    const semicolons = csv.replace('\uFEFF', '').split('\r\n')
      .map((line) => [...line.matchAll(/(?<=^|,)("(?:[^"]|"")*"|[^,]*)(?=,|$)/g)].map(([text]) => field(text)).join(';'))
      .join('\r\n');
    assert.match(semicolons, /;\d+,\d+;/);
    assert.deepEqual(readParadigmCsv(semicolons).check, { status: 'agree', differences: [] });
  });

  it('a result changed in the CSV file is named', () => {
    const paradigm = builtin('NBM1');
    const csv = paradigmCsv({ ...paradigm, currency: 'NOK', results: evaluate(paradigm.inputs).results }, workbook);
    const rows = csv.split('\r\n');
    rows[43] = rows[43].replace(/,(\d[\d.]*),/, ',123,'); // C44
    assert.deepEqual(readParadigmCsv(rows.join('\r\n')).check.differences.map((d) => d.cell), ['C44']);
  });
});

describe('damaged files', () => {
  for (const [extension, make] of FORMATS) {
    it(`${extension} cut short, wherever it is cut`, async () => {
      for (const whole of [make(nbmCells('NBM1')), ...(extension === '.xls' ? [bytes('../data/workbooks/NBM1.xls')] : [])]) {
        for (let length = 0; length < whole.length; length += Math.ceil(whole.length / 60)) {
          const started = performance.now();
          // A .xls can lose its padding and still be whole. Nothing else may happen.
          try {
            const found = await readParadigmSpreadsheet(whole.subarray(0, length));
            sameInputs(found.inputs, 'NBM1');
          } catch (error) {
            assert.match(error.code, /^sheet-/, `${extension} cut at ${length}: ${error.message}`);
          }
          assert.ok(performance.now() - started < 1000);
        }
      }
    });

    it(`${extension} with bytes changed at random: an answer or a refusal, never a hang`, async () => {
      const whole = make(nbmCells('NBM1'));
      let seed = 20261218;
      const random = (below) => {
        seed = (seed * 48271) % 2147483647;
        return seed % below;
      };
      const started = performance.now();
      for (let i = 0; i < 400; i += 1) {
        const copy = whole.slice();
        for (let n = 1 + random(4); n > 0; n -= 1) copy[random(copy.length)] = random(256);
        try {
          await readParadigmSpreadsheet(copy);
        } catch (error) {
          assert.equal(error.name, 'FileError');
        }
      }
      assert.ok(performance.now() - started < 20_000);
    });
  }

  it('some other file under the name of a spreadsheet', async () => {
    await refused(new Uint8Array(0), 'sheet-damaged');
    await refused(new TextEncoder().encode('1,<-- POPULASJONEN'), 'sheet-damaged');
    await refused(zipFile([{ name: 'word/document.xml', data: '<a/>' }]), 'sheet-damaged');
  });
});

describe('hostile .xlsx and .ods files', () => {
  const content = () => odsContent(nbmCells('NBM1'));
  const ods = (entry, options) => zipFile([{ name: 'content.xml', data: content(), ...entry }], options);
  const MB = 1024 * 1024;

  it('a zip bomb is stopped by the ratio', async () => {
    const bomb = ods({ data: Buffer.alloc(6 * MB, ' ') });
    assert.ok(bomb.length < MAX_SPREADSHEET_BYTES);
    await refused(bomb, 'sheet-ratio');
  });

  it('a zip bomb that says it is small is stopped as soon as it passes that', async () => {
    await refused(ods({ data: Buffer.alloc(6 * MB, ' '), size: 1000 }), 'sheet-bad-length');
  });

  // Text that compresses some thirty times, so the ratio does not stop it.
  const filler = (size) => {
    let seed = 7;
    const words = Array.from({ length: size / 64 }, () => {
      seed = (seed * 48271) % 2147483647;
      return String(seed).padEnd(64, ' ');
    });
    return Buffer.from(words.join(''));
  };

  it('one entry may not unpack to more than 8 MB', async () => {
    await refused(ods({ data: filler(9 * MB) }), 'sheet-unpacked-too-large');
  });

  it('nor all of them together to more than 16 MB', async () => {
    const parts = xlsxParts(nbmCells('NBM1'));
    const pad = (xml) => Buffer.concat([Buffer.from(xml), filler(6 * MB)]);
    for (const name of ['xl/workbook.xml', 'xl/_rels/workbook.xml.rels', 'xl/worksheets/sheet1.xml']) {
      parts[name] = name.endsWith('sheet1.xml') ? pad(parts[name]) : Buffer.concat([Buffer.from(parts[name]), filler(6 * MB)]);
    }
    await refused(zipParts(parts), 'sheet-unpacked-too-large');
  });

  it('lengths and positions that cannot be right', async () => {
    await refused(ods({ size: 100 }), 'sheet-bad-length'); // it unpacks to more
    await refused(ods({ size: 100_000 }), 'sheet-bad-length'); // and to less
    await refused(ods({ packed: 0x7fffffff, method: 0, size: 10 }), 'sheet-bad-length');
    await refused(ods({ packed: 50_000 }), 'sheet-bad-length');
    await refused(ods({}, { count: 60_000 }), 'sheet-bad-length');
    const directory = ods({});
    new DataView(directory.buffer).setUint32(directory.length - 6, 0x7fffffff, true); // where the directory is
    await refused(directory, 'sheet-bad-length');
    const name = ods({});
    const view = new DataView(name.buffer);
    view.setUint16(view.getUint32(name.length - 6, true) + 28, 0xffff, true); // the length of a name in it
    await refused(name, 'sheet-bad-length');
    const many = '<table:table-row table:number-rows-repeated="-1"/>';
    await refused(zipFile([{ name: 'content.xml', data: odsContent(new Map(), { before: many }) }]), 'sheet-bad-length');
  });

  it('a wrong checksum, an entry twice, an unknown method', async () => {
    await refused(ods({ crc: 1 }), 'sheet-damaged');
    await refused(zipFile([{ name: 'content.xml', data: content() }, { name: 'content.xml', data: content() }]), 'sheet-damaged');
    await refused(ods({ method: 12 }), 'sheet-damaged');
  });

  it('protected with a password', async () => {
    await refused(ods({ flags: 1 }), 'sheet-encrypted');
  });

  it('XML with entities of its own, or not well formed', async () => {
    const lol = '<?xml version="1.0"?><!DOCTYPE a [<!ENTITY lol "lol">]><a>&lol;</a>';
    for (const data of [lol, '<a>&nbsp;</a>', '<a>AT&T</a>', '<a><b></a></b>', '<a b=c/>', '<a <b/>', '<a>', 'text',
      '<a>'.repeat(200), `<a b="${'x'.repeat(100_000)}"/>`, '<!-- never ends', Buffer.from([0x3c, 0x61, 0xff, 0x2f, 0x3e])]) {
      await refused(zipFile([{ name: 'content.xml', data }]), 'sheet-damaged');
    }
  });

  it('a long tag of spaces is read in one pass', async () => {
    const data = `<a${' x="1"'.repeat(4000)}${' '.repeat(5000)}?/>`.repeat(20);
    await refused(zipFile([{ name: 'content.xml', data: `<r>${data}</r>` }]), 'sheet-damaged');
  });

  it('a .xlsx that leads elsewhere', async () => {
    const parts = xlsxParts(nbmCells('NBM1'));
    const rels = (attributes) => `<Relationships><Relationship Id="rId1" ${attributes}/></Relationships>`;
    for (const attributes of ['TargetMode="External" Target="https://example.org/sheet.xml"', 'Target="../../etc/passwd"']) {
      await refused(zipParts({ ...parts, 'xl/_rels/workbook.xml.rels': rels(attributes) }), 'sheet-damaged');
    }
    await refused(zipParts({ ...parts, 'xl/sharedStrings.xml': '<sst/>' }), 'sheet-damaged');
  });
});

describe('hostile .xls files', () => {
  const stream = () => biffStream({ cells: nbmCells('NBM1') });
  const spoilt = (change, options) => compoundFile(stream(), { change, ...options });
  const sheet = (...records) => compoundFile(biffStream({ records }));

  it('a sector chain that comes back on itself', async () => {
    await refused(spoilt(({ fat, first }) => fat(first + 3, first)), 'sheet-chain');
    await refused(spoilt(({ fat, fatSectors }) => fat(fatSectors, fatSectors)), 'sheet-chain'); // the directory's
  });

  it('a sector outside the file', async () => {
    await refused(spoilt(({ fat, first }) => fat(first + 3, 100_000)), 'sheet-chain');
    await refused(spoilt(({ fat, first }) => fat(first + 3, 0xffffffff)), 'sheet-chain');
    await refused(spoilt(({ entry }) => entry(1).writeUInt32LE(100_000, 116)), 'sheet-chain');
  });

  it('a directory whose tree comes back on itself, or leaves it', async () => {
    const other = (change) => spoilt(({ entry }) => {
      entry(1).write('X', 0, 'utf16le'); // no longer the stream that is wanted
      change(entry);
    });
    await refused(other((entry) => entry(1).writeUInt32LE(1, 68)), 'sheet-chain');
    await refused(other((entry) => entry(1).writeUInt32LE(5000, 72)), 'sheet-chain');
  });

  it('lengths that the file cannot hold', async () => {
    await refused(spoilt(({ entry }) => entry(1).writeUInt32LE(0x7fffffff, 120)), 'sheet-bad-length'); // the stream's
    await refused(spoilt(({ entry }) => entry(1).writeUInt32LE(40_000, 120)), 'sheet-bad-length');
    await refused(spoilt(({ entry }) => entry(1).writeUInt16LE(1000, 64)), 'sheet-bad-length'); // a name's
    await refused(spoilt(({ bytes: file }) => file.writeUInt32LE(0x7fffffff, 44)), 'sheet-bad-length'); // sector tables
    await refused(compoundFile(stream(), { mini: true, change: ({ entry }) => entry(0).writeUInt32LE(0x7fffffff, 120) }),
      'sheet-bad-length');
  });

  it('a record that says it is longer than what follows', async () => {
    const long = stream();
    long.writeUInt16LE(0xffff, 2);
    await refused(compoundFile(long), 'sheet-bad-length');
    await refused(sheet(record(0x0203, u16(0, 0, 0))), 'sheet-bad-length'); // and one too short
    await refused(sheet(record(0x00bd, u16(0, 0, 0, 0, 0))), 'sheet-bad-length');
  });

  it('shared strings that are not all there', async () => {
    const pointer = record(0x00fd, u16(0, 0, 0), u32(0x7fffffff));
    await refused(sheet(pointer), 'sheet-bad-length');
    const strings = [];
    const records = cellRecords(nbmCells('NBM1'), strings);
    const whole = biffStream({ records }); // its table of strings is empty
    await refused(compoundFile(whole), 'sheet-bad-length');
    const longest = record(0x0204, u16(0, 0, 0), u16(0xffff), Buffer.from([0, 65]));
    await refused(sheet(longest), 'sheet-bad-length');
  });

  it('a sheet that is not where the list says, or does not end', async () => {
    await refused(compoundFile(biffStream({ cells: nbmCells(), offset: 1_000_000 })), 'sheet-bad-length');
    await refused(compoundFile(biffStream({ cells: nbmCells(), offset: 3 })), 'sheet-damaged');
    const whole = stream();
    await refused(compoundFile(whole.subarray(0, whole.length - 4), { mini: true }), 'sheet-damaged');
  });

  it('protected with a password', async () => {
    await refused(compoundFile(biffStream({ cells: nbmCells(), globals: [record(0x002f, u16(0, 0, 0))] })), 'sheet-encrypted');
    await refused(compoundFile(stream(), { name: 'EncryptedPackage' }), 'sheet-encrypted');
  });

  it('a format older than Excel 97', async () => {
    await refused(compoundFile(biffStream({ cells: nbmCells(), version: 0x0500 })), 'sheet-old-format');
    await refused(compoundFile(stream(), { name: 'Book' }), 'sheet-old-format');
  });

  it('no workbook in it at all', async () => {
    await refused(compoundFile(stream(), { name: 'WordDocument' }), 'sheet-damaged');
  });
});

describe('importing a spreadsheet as a Paradigm', () => {
  const setup = () => {
    const store = createStore(defaultStudy());
    return { store, persistence: createPersistence(store, { storage: null, events: null }) };
  };
  const spreadsheet = (path, name) => new File([bytes(path)], name);
  const nok = () => Promise.resolve('NOK');

  it('asks for the currency, names it after the file, and reports the check', async () => {
    const { store, persistence } = setup();
    const reports = [];
    const questions = [];
    const ask = (question) => { questions.push(question); return nok(); };
    const id = await persistence.importParadigm(spreadsheet('../data/workbooks/NBM2.xls', 'NBM2.XLS'), ask,
      (report) => reports.push(report));
    const paradigm = store.get().paradigms.at(-1);
    assert.deepEqual([paradigm.id, paradigm.name, paradigm.currency], [id, 'NBM2', 'NOK']);
    assert.deepStrictEqual(paradigm.inputs, { ...builtin('NBM2').inputs });
    assert.ok(!Object.hasOwn(paradigm, 'check'));
    assert.equal(questions.length, 1);
    assert.deepEqual(reports, [{ id, inputs: paradigm.inputs, status: 'agree', differences: [] }]);
  });

  it('imports nothing where no currency is chosen', async () => {
    const { store, persistence } = setup();
    const id = await persistence.importParadigm(spreadsheet('./fixtures/spreadsheets/NBM1.ods', 'a.ods'),
      () => Promise.resolve(null), () => assert.fail('reported'));
    assert.equal(id, null);
    assert.deepEqual(store.get(), defaultStudy());
  });

  it('checks the ending of the name and the size, before the file is read', async () => {
    const { persistence } = setup();
    const unread = () => assert.fail('was read');
    await assert.rejects(persistence.importParadigm({ name: 'a.pdf', size: 1, arrayBuffer: unread }, nok),
      { code: 'paradigm-file-type' });
    for (const [extension] of FORMATS) {
      const big = { name: `big${extension}`, size: MAX_SPREADSHEET_BYTES + 1, arrayBuffer: unread };
      await assert.rejects(persistence.importParadigm(big, nok), { code: 'sheet-too-large' });
    }
    await assert.rejects(persistence.importParadigm({ name: 'a.xls', size: 1, arrayBuffer: () => Promise.reject(new Error('io')) }, nok),
      { code: 'file-unreadable' });
  });

  it('the name of a Paradigm has no file ending', () => {
    assert.deepEqual(['a.csv', 'b.XLS', 'c.xlsx', 'd.ods', 'e.ods.txt'].map(nameFromFile), ['a', 'b', 'c', 'd', 'e.ods.txt']);
  });

  it('every code for a spreadsheet has its own message', () => {
    const en = JSON.parse(readFileSync(new URL('../app/i18n/en.json', import.meta.url)));
    const messages = FILE_ERROR_CODES.filter((code) => code.startsWith('sheet-')).map((code) => en[`file.error.${code}`]);
    assert.ok(messages.length > 10);
    assert.equal(new Set(messages).size, messages.length);
  });

  it('the labels looked for are those of the workbooks', async () => {
    for (const id of IDS) {
      const cells = await readCells(bytes(`../data/workbooks/${id}.xls`));
      for (const [cell, label] of Object.entries(LABELS)) assert.ok(cells.get(`B${cell.slice(1)}`).includes(label), cell);
    }
  });
});

describe('what is said after an import', () => {
  installDom();
  const read = (name) => JSON.parse(readFileSync(new URL(`../app/i18n/${name}.json`, import.meta.url), 'utf8'));
  const [en, no] = [read('en'), read('no')];
  const { inputs } = builtin('NBM1');
  const paradigm = { id: 'P1', inputs };
  const shown = (check, language = 'en') => {
    const i18n = createTranslator(en, language === 'en' ? en : no);
    const ctx = { i18n, ui: { checks: new Map([['P1', { inputs, ...check }]]) }, display: {} };
    return textOf(importCheck(ctx, paradigm));
  };

  it('that the stored results are those of the formulas', () => {
    assert.equal(shown({ status: 'agree', differences: [] }), 'The results stored in the file are those of the NBM formulas.');
  });

  it('that it could not be checked', () => {
    assert.match(shown({ status: 'none', differences: [] }), /could not be checked/);
  });

  it('every differing cell with both values, and that the formulas may not be Østmoe’s', async () => {
    const found = await readParadigmSpreadsheet(bytes('./fixtures/spreadsheets/NBM1-changed-C44.xls'));
    const text = shown(found.check);
    assert.match(text, /may not be Østmoe’s/);
    for (const { cell } of found.check.differences) assert.ok(text.includes(cell), cell);
    for (const value of ['1,918,917.185119639', '1,899,918.0050689494', 'Employment']) assert.ok(text.includes(value), value);
    assert.match(shown(found.check, 'no'), /1\s918\s917,185119639/);
  });

  it('nothing of a Paradigm that was not imported, or of another that has its id', () => {
    const ctx = { ui: { checks: new Map([['P1', { inputs: { ...inputs, A6: 1 }, status: 'agree', differences: [] }]]) } };
    assert.equal(importCheck(ctx, paradigm), false);
    assert.equal(importCheck(ctx, { id: 'P2', inputs }), false);
  });
});
