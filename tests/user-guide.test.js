// docs/user-guide.md against the app: the words it says are on the screen, the
// messages it quotes and the numbers in its worked tasks. A failure here usually
// means that the app has changed and the guide has to follow.

import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { goalSeek } from '../app/engine/goal-seek.js';
import { INPUT_CELLS } from '../app/engine/nbm.js';
import { createTranslator } from '../app/i18n/i18n.js';
import { BUILTIN_PARADIGMS } from '../app/study/builtin.js';
import { evaluate } from '../app/study/evaluate.js';
import { createStore, defaultStudy } from '../app/study/store.js';
import { footerLinks } from '../app/views/footer.js';
import { KIND } from '../app/views/fields.js';
import { parseTyped } from '../app/views/format.js';
import { warningsFor, warningsForSolution } from '../app/views/warnings.js';
import { elements, hasClass, installDom, makeApp, render, textNodes, textOf } from './helpers/page.js';

installDom();

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const guide = read('../docs/user-guide.md');
const en = JSON.parse(read('../app/i18n/en.json'));
const no = JSON.parse(read('../app/i18n/no.json'));
const english = createTranslator(en, en);

/** What is under a heading of the guide, down to the next heading of the same or a higher level. */
function section(title) {
  const lines = guide.split('\n');
  const start = lines.findIndex((line) => /^#+ /.test(line) && line.replace(/^#+ /, '') === title);
  assert.notEqual(start, -1, `the guide has a section "${title}"`);
  const level = lines[start].match(/^#+/)[0].length;
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((line) => (line.match(/^(#+) /)?.[1].length ?? Infinity) <= level);
  return rest.slice(0, end === -1 ? rest.length : end).join('\n');
}

/** The rows of the tables in `text`, each as the text of its cells. */
function tableRows(text) {
  return text.split('\n').map((line) => line.trim()).filter((line) => line.startsWith('|'))
    .map((line) => line.split('|').slice(1, -1).map((cell) => cell.trim()));
}

/** The rows that start with the name of something on the screen, in bold. */
function namedRows(text) {
  return tableRows(text).flatMap(([first, ...cells]) => {
    const name = first.match(/^\*\*([^*]+)\*\*$/)?.[1];
    return name ? [{ name, cells }] : [];
  });
}

describe('user guide: links', () => {
  const slug = (heading) => heading.toLowerCase().replace(/[^\p{L}\p{N} -]/gu, '').replace(/ /g, '-');
  const anchors = guide.split('\n').filter((line) => /^#+ /.test(line)).map((line) => slug(line.replace(/^#+ /, '')));
  const links = [...guide.matchAll(/\]\(([^)\s]+)\)/g)].map((match) => match[1]);

  it('every link to a section has a section to go to', () => {
    const internal = links.filter((link) => link.startsWith('#'));
    assert.ok(internal.length > 20);
    assert.deepEqual(internal.filter((link) => !anchors.includes(link.slice(1))), []);
  });

  it('no two sections have the same anchor', () => {
    assert.deepEqual(anchors.filter((anchor, i) => anchors.indexOf(anchor) !== i), []);
  });

  it('every link to a file has a file to go to', () => {
    const files = links.filter((link) => !/^(#|https?:)/.test(link));
    assert.ok(files.length > 0);
    const docs = new URL('../docs/', import.meta.url);
    assert.deepEqual(files.filter((link) => !existsSync(new URL(link.split('#')[0], docs))), []);
  });

  it('the links into the guide from the software notes have a section to go to', () => {
    const into = [...read('../docs/software.md').matchAll(/user-guide\.md#([^)\s]+)/g)].map((match) => match[1]);
    assert.ok(into.length > 0);
    assert.deepEqual(into.filter((anchor) => !anchors.includes(anchor)), []);
  });
});

describe('user guide: words in bold are words on the screen', () => {
  const exceptions = [
    'bold', // the sentence that says what bold means
    'File', 'Save As', 'Text CSV (.csv)', 'Edit filter settings', 'Save cell content as shown', // LibreOffice
    'Save as PDF', 'Save to PDF', // the browser's print dialog
    'More public investment', '2027 proposal', // Scenarios the reader has named in a worked task
    'What the sources say', // on the screen with a number after it
  ];
  // Texts that the app completes with a name or a number.
  const templates = ['compare.difference', 'compare.inputs', 'working.line', 'working.scenario', 'goal.kicker', 'notice.review', 'scenario.changed', 'walk.progress'];
  const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const patterns = templates.map((key) => new RegExp(`^${en[key].split(/\{\w+\}/).map(escape).join('.+')}$`));
  const texts = new Set(Object.entries(en).filter(([key]) => key !== '_meta').map(([, text]) => text));
  const labels = [en._meta.label, no._meta.label];
  // In a list to choose from, an input has its cell address after its name.
  const options = INPUT_CELLS.map((cell) => `${en[`field.${cell}`]} (${cell})`);
  const onScreen = (words) => texts.has(words) || labels.includes(words) || options.includes(words)
    || patterns.some((pattern) => pattern.test(words));
  const boldIn = (text) => [...new Set([...text.matchAll(/\*\*([^*]+)\*\*/g)].map((match) => match[1]))];
  const norwegianPart = section(no['guide.ex.title'].text);
  const norwegianOpen = section(no['guide.open.title'].text);
  // How this was made has bold lead-ins, which are not on the screen. Its own
  // tests compare it with the language files, word for word.
  const made = [en['guide.made.title'], no['guide.made.title'].text].map(section);
  const bold = boldIn([norwegianPart, norwegianOpen, ...made].reduce((rest, part) => rest.replace(part, ''), guide));
  const norwegianTexts = new Set(Object.entries(no).filter(([key]) => key !== '_meta').map(([, entry]) => entry.text));

  it('every one of them is a text of the app, or a known exception', () => {
    assert.ok(bold.length > 80);
    assert.deepEqual(bold.filter((words) => !onScreen(words) && !exceptions.includes(words)), []);
  });

  it('and in the Norwegian exercises, every one of them is a Norwegian text of the app', () => {
    const words = boldIn(norwegianPart);
    assert.ok(words.length > 25);
    assert.deepEqual(words.filter((text) => !norwegianTexts.has(text)), []);
  });

  it('a button that the app does not have would not pass', () => {
    for (const words of ['Rename Study', 'Export to Excel', 'Undo']) assert.equal(onScreen(words), false, words);
  });

  it('every exception is still used', () => {
    assert.deepEqual(exceptions.filter((words) => !bold.includes(words)), []);
  });
});

describe('user guide: the reference tables', () => {
  it('lists the Paradigms that come with the app, with their workbooks and price years', () => {
    assert.deepEqual(namedRows(section('Four words')), BUILTIN_PARADIGMS.map((paradigm) => ({
      name: en[`paradigm.${paradigm.id}`], cells: [`\`${paradigm.workbook}\``, String(paradigm.baseYear)],
    })).sort((a, b) => a.name.localeCompare(b.name)));
  });

  it('lists all 19 inputs, in the order of the workbook, by the name on the screen', () => {
    assert.deepEqual(namedRows(section('The 19 inputs')).map(({ name, cells }) => [name, cells[0]]),
      INPUT_CELLS.map((cell) => [en[`field.${cell}`], cell]));
  });

  it('gives each main result the name it has on the screen', () => {
    const rows = namedRows(section('The main results'));
    assert.equal(rows.length, 9);
    for (const { name, cells } of rows) assert.equal(name, en[`field.${cells[0]}`], cells[0]);
  });

  it('gives the multiplier of the numbers that come with the app', () => {
    for (const { inputs } of BUILTIN_PARADIGMS) {
      assert.equal(evaluate(inputs).results.C37.toFixed(2), '1.43');
    }
    assert.match(section('What the model does'), /adds about 1\.43 kroner to the net product/);
  });
});

describe('user guide: warnings and messages', () => {
  it('explains every warning the app can give', () => {
    const titles = Object.keys(en).filter((key) => /^warning\..+\.title$/.test(key)).map((key) => en[key]);
    assert.deepEqual(namedRows(section('Warnings')).map((row) => row.name).sort(), titles.sort());
  });

  const store = createStore(defaultStudy());
  const after = (changes) => {
    const run = evaluate({ ...store.inputsOf('NBM1'), ...changes });
    return warningsFor(run.inputs, run.results);
  };
  const seek = (percent, instrument) => warningsForSolution(goalSeek(store.inputsOf('s1'), {
    target: 'C46', value: parseTyped(percent, 'percent', english.locale), instrument,
  }));

  it('“To see it” gives unemployment below zero', () => {
    assert.equal(en['scenario.investment50'], 'Investment +50 bn');
    const run = evaluate(store.inputsOf('s3'));
    assert.ok(warningsFor(run.inputs, run.results).includes('unemployment-below-zero'));
  });
  it('“To see it” gives c − b above 1', () => {
    assert.ok(after({ A29: 1.5 }).includes('propensities-above-one'));
  });
  it('“To see it” gives a negative wage', () => {
    assert.ok(after({ A9: -1 }).includes('negative-wage'));
  });
  it('“To see it” gives negative investment', () => {
    assert.ok(seek('60', 'A18').includes('negative-investment'));
  });
  it('“To see it” gives negative imports', () => {
    assert.ok(seek('1.5', 'A25').includes('negative-imports'));
  });
  it('and a Scenario with negative investment or imports typed into it gets neither', () => {
    assert.match(section('Warnings'), /checked on goal seek's answers only/);
    for (const changes of [{ A18: -5e9 }, { A25: -5e9 }]) {
      assert.deepEqual(after(changes).filter((code) => /negative-(investment|imports)/.test(code)), []);
    }
  });

  // What the guide writes where the app fills something in.
  const filled = { row: '*N*', cell: 'A*N*', name: '*name*', max: '50' };
  const messages = Object.keys(en).filter((key) => /^(file\.error|goalError|study\.browser|error)\./.test(key)
    || /^(input\.invalid|sweep\.(invalidList|invalidCount|tooMany|nearZero)|paradigm\.(deletedNotSaved|deleteGone)|scenario\.full|app\.loadError)$/.test(key));
  for (const key of messages) {
    it(`quotes ${key} as the app says it`, () => {
      const text = en[key].replace(/\{(\w+)\}/g, (_, name) => filled[name]);
      assert.ok(section('Other messages').includes(`\n| ${text} |`), text);
    });
  }
});

describe('user guide: the worked tasks give the numbers it says', () => {
  /** The number that typing `text`, as the task says to, puts into `cell`. */
  function typed(task, text, cell) {
    assert.ok(task.includes(`\`${text}\``), `the task says to type ${text}`);
    return parseTyped(text, KIND[cell], english.locale);
  }

  /** A screen with the Scenario of a task made and selected. */
  function screen({ display, paradigm, changes, columns, ui }) {
    const app = makeApp({
      study: (study) => {
        study.scenarios.push({ id: 's9', paradigmId: paradigm, name: 'S9', changes });
        if (columns) study.comparison.columns = columns;
      },
      ui: { display, paradigmId: paradigm, scenarioId: 's9', ...ui },
    });
    return render(app, english);
  }

  /** The values in the row of a result, in a table on the screen. */
  function onScreen(root, cell) {
    const row = elements(root).find((e) => e.tag === 'tr' && e.children.some((child) => child.tag === 'th'
      && textNodes(child)[0]?.text === en[`field.${cell}`]));
    assert.ok(row, `a row for ${cell}`);
    return row.children.filter((child) => child.tag === 'td').map(textOf);
  }

  const cellOf = (name) => Object.keys(en).find((key) => /^field\.C/.test(key) && en[key] === name).slice(6);

  /** Every row of the task's table of results says what the Scenario screen says. */
  function sameResults(task, root, rows) {
    const said = namedRows(task);
    assert.equal(said.length, rows);
    for (const { name, cells } of said) {
      const shown = onScreen(root, cellOf(name));
      assert.equal(shown.length, 3, name);
      shown.forEach((value, i) => assert.ok(cells[i].startsWith(value), `${name}: the guide says ${cells[i]}, the app ${value}`));
    }
  }

  /** The inputs listed as changed in the last column of a Comparison. */
  function changedInputs(root) {
    const row = elements(root).find((e) => e.tag === 'tr' && textOf(e).startsWith(en['compare.inputs'].replace(' {name}', '')));
    return elements(row.children.at(-1)).filter((e) => hasClass(e, 'chg')).map(textOf);
  }

  it('both kinds of digits read unemployment in Norway 1990 as in the table', () => {
    const rows = namedRows(section('Find your way around'));
    assert.deepEqual(rows.map((row) => row.name), [en['display.exact'], en['display.rounded']]);
    rows.forEach(({ name, cells: [reads] }, i) => {
      const root = render(makeApp({ ui: { display: { digits: ['exact', 'rounded'][i] } } }), english);
      const strip = elements(root).find((e) => hasClass(e, 'strip'));
      assert.equal(textOf(elements(strip).find((e) => e.tag === 'b')), reads, name);
    });
  });

  it('what would more public investment do?', () => {
    const task = section('What would more public investment do?');
    const root = screen({ display: { digits: 'rounded' }, paradigm: 'NBM2025',
      changes: { A17: typed(task, '355', 'A17') }, ui: { screen: 'scenario' } });
    sameResults(task, root, 4);
  });

  it('does stronger competition give more jobs?', () => {
    const task = section('Does stronger competition give more jobs?');
    const root = screen({ paradigm: 'NBM1',
      changes: { A28: typed(task, '7.74576', 'A28') }, ui: { screen: 'scenario' } });
    sameResults(task, root, 3);
  });

  it('the return on capital: the two Paradigms', () => {
    const task = section('How much does the return on capital matter?');
    const root = screen({ display: { equations: true }, paradigm: 'NBM2025', changes: {},
      columns: ['NBM2025', 'NBM2'], ui: { screen: 'compare', mode: 'difference' } });
    assert.deepEqual(onScreen(root, 'C44'), ['—', '+43,600.763']);
    assert.match(task, /Employment is 43,600\.763 work-years higher/);
    assert.equal(changedInputs(root).length, 17);
    assert.match(task, /lists 17 inputs/);
  });

  it('the return on capital: the Scenario', () => {
    const task = section('How much does the return on capital matter?');
    const root = screen({ display: { equations: true }, paradigm: 'NBM2025',
      changes: { A27: typed(task, '4.23', 'A27') }, ui: { screen: 'scenario' } });
    sameResults(task, root, 2);
  });

  it('the return on capital: the sweep', () => {
    const task = section('How much does the return on capital matter?');
    const list = '3.5; 4; 4.23; 4.29; 4.5; 5';
    assert.ok(task.includes(`\`${list}\``));
    const root = screen({ display: { equations: true }, paradigm: 'NBM2025', changes: { A27: typed(task, '4.23', 'A27') },
      ui: { screen: 'sweep', sweep: { cell: 'A27', mode: 'list', texts: { list } } } });
    const table = elements(root).find((e) => hasClass(e, 'pivot'));
    const rows = elements(table).filter((e) => e.tag === 'tr' && !hasClass(e, 'info-row')).slice(1);
    const said = tableRows(task).filter(([first]) => /^[\d.]+ %$/.test(first));
    assert.equal(rows.length, 6);
    assert.equal(said.length, 6);
    rows.forEach((row, i) => {
      const [value, rate, employment] = said[i];
      const head = textOf(row.children.find((child) => child.tag === 'th'));
      assert.ok(head.startsWith(value.replace(' %', '')), head);
      assert.equal(head.includes(en['warning.implausible']), i === 0, head);
      const [C46, C44] = row.children.filter((child) => child.tag === 'td').map(textOf);
      assert.equal(rate, `${C46} %`);
      assert.equal(employment, `${C44} work-years`);
    });
  });

  it('the NBM report: the Paradigm, and the Scenario with the new rate', () => {
    const task = section('Can you reproduce a result from the NBM report?');
    const root = screen({ paradigm: 'NBM2',
      changes: { A27: typed(task, '4.44577614', 'A27') }, ui: { screen: 'scenario' } });
    const [before, after] = onScreen(root, 'C46');
    assert.ok(task.includes(`(C46) is ${before} %`), before);
    assert.ok(task.includes(`Unemployment rises to ${after} %`), after);
  });

  it('the NBM report: goal seek', () => {
    const task = section('Can you reproduce a result from the NBM report?');
    const root = screen({ paradigm: 'NBM2',
      changes: { A27: typed(task, '4.44577614', 'A27') }, ui: { screen: 'goal' } });
    const answer = textOf(elements(root).find((e) => hasClass(e, 'answer')));
    for (const number of ['1,130.990339', '115.990339']) {
      assert.ok(answer.includes(number), `the app shows ${number}`);
      assert.ok(task.includes(number), `the guide says ${number}`);
    }
  });

  it('the NBM report: the results to compare', () => {
    const task = section('Can you reproduce a result from the NBM report?');
    const root = screen({ paradigm: 'NBM2',
      changes: { A27: typed(task, '4.44577614', 'A27'), A18: typed(task, '1130.990339', 'A18') },
      ui: { screen: 'scenario' } });
    const said = namedRows(task);
    assert.equal(said.length, 5);
    for (const { name, cells: [cell, inApp] } of said) {
      assert.equal(cell, cellOf(name));
      const [, scenario] = onScreen(root, cell);
      assert.ok(inApp.startsWith(scenario), `${name}: the guide says ${inApp}, the app ${scenario}`);
    }
  });

  it('the NBM report: only two inputs differ from the Paradigm', () => {
    const task = section('Can you reproduce a result from the NBM report?');
    const root = screen({ paradigm: 'NBM2',
      changes: { A27: typed(task, '4.44577614', 'A27'), A18: typed(task, '1130.990339', 'A18') },
      columns: ['NBM2', 's9'], ui: { screen: 'compare' } });
    const changed = changedInputs(root);
    assert.equal(changed.length, 2);
    assert.match(changed[0], /A18/);
    assert.match(changed[1], /A27/);
  });
});

describe('user guide: open the app', () => {
  const ADDRESS = 'https://afh-pf.github.io/nbm-simulator/';
  const keys = Object.keys(en).filter((key) => key.startsWith('guide.open.') && key !== 'guide.open.title');
  const text = (lang, key) => (lang === 'en' ? en[key] : no[key].text);

  for (const lang of ['en', 'no']) {
    const part = section(text(lang, 'guide.open.title'));
    it(`has every text of the section as the language file has it (${lang})`, () => {
      const whole = lang === 'en' ? `${part}\n${section('Other messages')}` : part;
      assert.ok(keys.length > 10);
      assert.deepEqual(keys.filter((key) => !whole.includes(text(lang, key))), []);
    });

    it(`gives the web address before the way to run it yourself (${lang})`, () => {
      const web = part.indexOf(`<${ADDRESS}>`);
      assert.ok(web >= 0 && web < part.indexOf('node scripts/build-site.js'));
    });
  }

  it('gives the address that CITATION.cff and the software notes give', () => {
    assert.ok(read('../CITATION.cff').split('\n').includes(`url: "${ADDRESS}"`));
    assert.ok(read('../docs/software.md').includes(`<${ADDRESS}>`));
  });

  it('marks the Norwegian as awaiting review for as long as any of it is not approved', () => {
    const waiting = ['guide.open.title', ...keys].some((key) => no[key].approved !== true);
    const { base, own } = createTranslator(en, no).reviewNote;
    assert.equal(section(no['guide.open.title'].text).includes(`${base} · ${own}`), waiting);
  });
});

describe('user guide: how this was made', () => {
  const keys = ['built', 'ai', 'pf', 'checked', 'unchecked', 'responsibility'].map((name) => `guide.made.${name}`);
  // The guide quotes the name of the footer's link and makes it that link.
  const [, report] = footerLinks('en').find(([key]) => key === 'footer.report');
  const bullet = (text, name) => `- ${text.replace(name, `[${name}](${report})`)}`;

  it('says it in English as the language file has it', () => {
    assert.equal(section(en['guide.made.title']).trim(),
      keys.map((key) => bullet(en[key], en['footer.report'])).join('\n'));
  });

  it('says it in Norwegian as the language file has it', () => {
    const bullets = section(no['guide.made.title'].text).split('\n').filter((line) => line.startsWith('- '));
    assert.deepEqual(bullets, keys.map((key) => bullet(no[key].text, no['footer.report'].text)));
  });

  it('links “Report a problem” to where the foot links it, in both languages', () => {
    for (const [title, name] of [
      [en['guide.made.title'], en['footer.report']],
      [no['guide.made.title'].text, no['footer.report'].text],
    ]) {
      assert.ok(section(title).includes(`[${name}](${report})`), title);
    }
  });

  it('marks the Norwegian as awaiting review for as long as any of it is not approved', () => {
    const waiting = ['guide.made.title', ...keys].some((key) => no[key].approved !== true);
    const { base, own } = createTranslator(en, no).reviewNote;
    assert.equal(section(no['guide.made.title'].text).includes(`${base} · ${own}`), waiting);
  });
});
