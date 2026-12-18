// Where each explanation stands: docs/explanation-mapping.md, which PF approved,
// against app/views/placement.js and against what the screens show. Also that no
// text was lost when the explanation column went, and that no claim changed.

import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { createTranslator } from '../app/i18n/i18n.js';
import { CLAIMS } from '../app/views/claims.js';
import { PANEL_CLAIMS } from '../app/views/explain.js';
import { PLACEMENT, isClaim } from '../app/views/placement.js';
import { elements, hasClass, installDom, makeApp, render, textOf } from './helpers/page.js';

installDom();

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const doc = read('../docs/explanation-mapping.md');
const [en, no] = ['en', 'no'].map((name) => JSON.parse(read(`../app/i18n/${name}.json`)));
const english = createTranslator(en, en);

const NAMES = {
  paradigm: 'Paradigm', scenario: 'Scenario', goal: 'Goal seek', sweep: 'Sweep',
  compare: 'Comparison', study: 'Study', learn: 'Learn',
};
const HEADINGS = ['checks.fullEmployment', 'group.income', 'goal.by'];
const textKey = (item) => (isClaim(item) ? `claim.${item}` : item);

/** What is under `## title` or `### title`, down to the next heading of that level or higher. */
function section(text, marks, title) {
  const start = text.indexOf(`\n${marks} ${title}\n`);
  if (start === -1) return null;
  const rest = text.slice(start + marks.length + title.length + 3);
  const end = rest.search(new RegExp(`\n#{1,${marks.length}} `));
  return end === -1 ? rest : rest.slice(0, end);
}

const rowsOf = (part) => [...(part ?? '').matchAll(/^\| `([^`]+)` \| (.*?) \| (.*?) \| (.*?) \| (Yes|No.*?) \|$/gm)]
  .map(([, item, text, place]) => ({ item, text, place }));

/** 'intro', the cell or the key of the heading that a "Proposed place" of the document names. */
function placeOf(said, name) {
  if (said === `Intro of ${name}`) return 'intro';
  const cell = said.match(/^ⓘ beside field (C\d+|A\d+) \(/)?.[1];
  if (cell) return cell;
  const heading = said.match(/^ⓘ beside heading “(.+)”$/)?.[1];
  const key = HEADINGS.find((candidate) => en[candidate] === heading);
  assert.ok(key, `a place the app knows: ${said}`);
  return key;
}

const screens = Object.fromEntries(Object.entries(NAMES).map(([screen, name]) => {
  const part = section(doc, '##', name);
  const [intro, info, labels] = ['Intro', 'ⓘ', 'Labels'].map((group) => section(part, '###', `${name}: ${group}`));
  return [screen, { name, rows: [...rowsOf(intro), ...rowsOf(info)], labels: rowsOf(labels), groups: [intro, info, labels] }];
}));

/** The labels that go with some items: who says each of them. */
function labelsFor(items) {
  const claims = items.filter(isClaim);
  return [
    ...(items.some((item) => item.startsWith('fact.')) ? ['xp.kind.model'] : []),
    ...(items.some((item) => /^xp\.\w+\.own$/.test(item)) ? ['xp.kind.ours'] : []),
    ...new Set(claims.map((id) => `xp.kind.${CLAIMS[id].source.kind}`)),
    ...(claims.length > 0 ? ['xp.sources', 'xp.sourcesNote'] : []),
  ];
}

describe('the plan and the app say the same about every screen', () => {
  it('has the same screens', () => assert.deepEqual(Object.keys(PLACEMENT), Object.keys(NAMES)));

  for (const [screen, { name, rows, labels, groups }] of Object.entries(screens)) {
    it(`${screen}: the same items at the same places, in the same order`, () => {
      const planned = {};
      for (const { item, place } of rows) (planned[placeOf(place, name)] ??= []).push(item);
      assert.deepEqual(planned, PLACEMENT[screen]);
    });
    it(`${screen}: every text is word for word as in the plan`, () => {
      for (const { item, text } of [...rows, ...labels]) assert.equal(en[textKey(item)], text, item);
    });
    it(`${screen}: every group of rows is approved`, () => {
      for (const group of groups.filter((g) => rowsOf(g).length > 0)) assert.match(group, /^- \[x\] Approved$/m);
    });
    // Learn's part of the plan has its two texts only: their label follows them.
    if (screen !== 'learn') {
      it(`${screen}: the plan's labels are those of its texts`, () => {
        assert.deepEqual(labels.map((row) => row.item).sort(), labelsFor(rows.map((row) => row.item)).sort());
      });
    }
  }
});

// What the explanation column showed when it went, screen by screen.
const CLAIMS_THEN = {
  paradigm: 'S01 S02 S03 R04 A06',
  scenario: 'S07 S08 S09 S10 S11 S14 R01 A03',
  goal: 'S06 S12 S13 S18 A05 A07',
  sweep: 'S04 S05 R02 R03 A02 A04',
  compare: 'S14 S16 R04 A01',
  study: 'S01 S14 S15 S17',
};
const FACTS_THEN = {
  paradigm: 'noResult overCapacity paradigm.headline paradigm.relation',
  scenario: 'scenario.none noResult scenario.up scenario.down scenario.same scenario.totals',
  goal: 'goal.none goal.answer hasWarning',
  sweep: 'sweep.none sweep.ends hasWarning',
  compare: 'compare.none compare.one compare.range hasWarning',
  study: 'study.count study.none',
};

describe('no text was lost', () => {
  const placed = (screen) => Object.values(PLACEMENT[screen]).flat();

  it('every claim of every screen still has a place there', () => {
    for (const [screen, ids] of Object.entries(CLAIMS_THEN)) {
      assert.deepEqual(placed(screen).filter(isClaim).sort(), ids.split(' ').sort(), screen);
      assert.deepEqual([...PANEL_CLAIMS[screen]].sort(), ids.split(' ').sort(), screen);
    }
    assert.deepEqual(Object.keys(PANEL_CLAIMS), Object.keys(CLAIMS_THEN));
  });

  it('every title, own text and fact of every screen still has a place there', () => {
    for (const screen of Object.keys(NAMES)) {
      const keys = [`xp.${screen}.title`, `xp.${screen}.own`,
        ...(FACTS_THEN[screen]?.split(' ').map((fact) => `fact.${fact}`) ?? [])];
      assert.deepEqual(placed(screen).filter((item) => !isClaim(item)).sort(), keys.sort(), screen);
    }
  });

  it('every xp.* and fact.* text is one that is placed, or a label over them', () => {
    const items = new Set(Object.keys(NAMES).flatMap(placed));
    const labels = ['xp.kind.model', 'xp.kind.ours', 'xp.kind.seminar', 'xp.kind.report', 'xp.kind.anarchia',
      'xp.sources', 'xp.sourcesNote', 'xp.claimDraft'];
    const keys = Object.keys(en).filter((key) => /^(xp|fact)\./.test(key));
    assert.deepEqual(keys.filter((key) => !items.has(key) && !labels.includes(key)), []);
    for (const label of labels) assert.ok(keys.includes(label), label);
  });

  // Only with PF's approval of the new wording: then update this value.
  it('no claim has other words than it was approved with, in either language', () => {
    const ids = Object.keys(CLAIMS).sort();
    assert.equal(ids.length, 29);
    assert.ok(ids.every((id) => CLAIMS[id].approved));
    const said = JSON.stringify(ids.map((id) => [`claim.${id}`, en[`claim.${id}`], no[`claim.${id}`].text]));
    assert.equal(createHash('sha256').update(said).digest('hex'),
      '88adf56782bd3231b75fa08d80b27ac228720cec73c3e6122fa16ef66ab043b9');
  });
});

// States that between them bring out every fact and every place.
const paradigmWith = (inputs) => (study) => study.paradigms.push({
  id: 'P1', name: 'Mine', baseYear: 2025, currency: 'NOK', inputs: { ...study.paradigms[0].inputs, ...inputs },
});
const columns = (...ids) => (study) => { study.comparison.columns = ids; };
const scenarioWith = (changes) => (study) => {
  study.scenarios.push({ id: 's9', paradigmId: 'NBM1', name: 'S9', changes });
};
const STATES = {
  paradigm: [{}, { study: paradigmWith({ A18: 400e9 }), ui: { paradigmId: 'P1' } },
    { study: paradigmWith({ A29: 1.3, A30: 0.3 }), ui: { paradigmId: 'P1' } }],
  scenario: [{}, { ui: { paradigmId: 'NBM2025', scenarioId: null } },
    { study: scenarioWith({ A27: 0.04 }), ui: { scenarioId: 's9' } },
    { study: scenarioWith({}), ui: { scenarioId: 's9' } },
    { study: scenarioWith({ A29: 1.4 }), ui: { scenarioId: 's9' } }],
  goal: [{}, { ui: { targetText: 'abc' } }, { ui: { targetText: '60' } }],
  sweep: [{}, { ui: { sweep: { mode: 'list', texts: { list: 'abc' } } } },
    { ui: { paradigmId: 'NBM2025', scenarioId: null, sweep: { cell: 'A27', mode: 'list', texts: { list: '3.5; 5' } } } }],
  compare: [{ study: columns('NBM1', 's1') }, { study: columns() }, { study: columns('NBM1') },
    { study: columns('NBM1', 's3') }],
  study: [{}, { study: columns() }],
  learn: [{}],
};

/** Whether `said` is the text of `key`, with its holes filled with anything. */
const reads = (said, key) => new RegExp(`^${en[key].split(/\{\w+\}/)
  .map((piece) => piece.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('[\\s\\S]*')}$`).test(said);

/** What each place of a screen shows in one state: place -> the element that holds it. */
function places(screen, state) {
  const root = render(makeApp({ study: state.study, ui: { ...state.ui, screen } }), english);
  const all = elements(root);
  const found = all.filter((e) => hasClass(e, 'info-text')).map((e) => [e.attrs.id.replace(/^info-|-text$/g, ''), e]);
  const intro = all.find((e) => hasClass(e, 'intro'));
  return [['intro', intro], ...found];
}

describe('each text is shown at its place, and nowhere else', () => {
  for (const [screen, states] of Object.entries(STATES)) {
    it(screen, () => {
      const shown = new Set();
      for (const state of states) {
        for (const [place, element] of places(screen, state)) {
          const items = PLACEMENT[screen][place];
          assert.ok(items, `${place} is a place of the plan`);
          for (const e of elements(element)) {
            if ('data-claim' in e.attrs) {
              assert.ok(items.includes(e.attrs['data-claim']), `${e.attrs['data-claim']} at ${place}`);
              shown.add(`${place} ${e.attrs['data-claim']}`);
            } else if (hasClass(e, 'intro-toggle')) {
              assert.ok(textOf(e).endsWith(en[`xp.${screen}.title`]));
              shown.add(`${place} xp.${screen}.title`);
            }
          }
          // The paragraphs under our own label and under the model's.
          for (const part of elements(element).filter((e) => hasClass(e, 'ours') || hasClass(e, 'model'))) {
            for (const paragraph of part.children.filter((e) => e.tag === 'p')) {
              const item = items.find((key) => !isClaim(key) && reads(textOf(paragraph), key));
              assert.ok(item, `at ${place}: ${textOf(paragraph)}`);
              shown.add(`${place} ${item}`);
            }
          }
        }
      }
      const planned = Object.entries(PLACEMENT[screen]).flatMap(([place, items]) => items.map((item) => `${place} ${item}`));
      assert.deepEqual([...shown].sort(), planned.sort());
    });
  }
});
