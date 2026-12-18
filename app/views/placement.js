// Where each explanation stands, screen by screen: the plan of
// docs/explanation-mapping.md as data. tests/placement.test.js fails if the two differ.
//
// A place is 'intro', the cell of a field, or the key of a heading. What stands
// there is the panel's title and own text (xp.*), facts (fact.*) and claims
// (their ids in claims.js). The labels over them, xp.kind.* and xp.sources, go
// wherever their texts go.

const items = (list) => Object.freeze(list.split(' '));
const screen = (places) => Object.freeze(Object.fromEntries(
  Object.entries(places).map(([place, list]) => [place, items(list)])));

export const PLACEMENT = Object.freeze({
  paradigm: screen({
    intro: 'xp.paradigm.title xp.paradigm.own fact.paradigm.headline fact.overCapacity fact.noResult S01',
    C44: 'fact.paradigm.relation S03',
    'checks.fullEmployment': 'S02',
    C53: 'A06',
    'group.income': 'R04',
  }),
  scenario: screen({
    intro: 'xp.scenario.title xp.scenario.own fact.scenario.up fact.scenario.down fact.scenario.same '
      + 'fact.scenario.totals fact.scenario.none fact.noResult S14 R01 A03',
    A27: 'S07 S08 S09',
    A28: 'S11',
    C50: 'S10',
  }),
  goal: screen({
    intro: 'xp.goal.title xp.goal.own fact.goal.answer fact.goal.none fact.hasWarning S13 A05 A07',
    C46: 'S06',
    'goal.by': 'S12 S18',
  }),
  sweep: screen({
    intro: 'xp.sweep.title xp.sweep.own fact.sweep.ends fact.sweep.none fact.hasWarning A02 A04',
    A28: 'S04 S05 R03',
    C44: 'R02',
  }),
  compare: screen({
    intro: 'xp.compare.title xp.compare.own fact.compare.range fact.compare.one fact.compare.none fact.hasWarning S14 A01',
    C46: 'S16',
    C61: 'R04',
  }),
  study: screen({
    intro: 'xp.study.title xp.study.own fact.study.count fact.study.none S01 S14 S15 S17',
  }),
  learn: screen({
    intro: 'xp.learn.title xp.learn.own',
  }),
});

/** Whether an item is the id of a claim, and not the key of a text. */
export const isClaim = (item) => /^[SRA]\d\d$/.test(item);
