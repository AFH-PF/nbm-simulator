// What the explanation panel says, for one screen. No DOM here.
//
// A panel has a title and our own explanation (both fixed text), facts (text
// with holes that are filled from the current results) and claims (ids from
// claims.js). The values in the facts come from the data the screen has already
// calculated.

const panel = (...claims) => Object.freeze(claims);

/** The claims shown on each screen. */
export const PANEL_CLAIMS = Object.freeze({
  paradigm: panel('S01', 'S02', 'S03', 'R04', 'A06'),
  scenario: panel('S07', 'S08', 'S09', 'S10', 'S11', 'S14', 'R01', 'A03'),
  goal: panel('S06', 'S12', 'S13', 'S18', 'A05', 'A07'),
  sweep: panel('S04', 'S05', 'R02', 'R03', 'A02', 'A04'),
  compare: panel('S14', 'S16', 'R04', 'A01'),
  study: panel('S01', 'S14', 'S15', 'S17'),
});

// Facts. A value is { cell, value } (formatted as that cell), { field: cell }
// (the name of the cell), { item } (the name of a Paradigm or Scenario) or
// { count }.
const fact = (key, values = {}) => ({ key: `fact.${key}`, values });
const of = (results, cell) => ({ cell, value: results[cell] });

/** Percentage points below which two unemployment rates are called the same. */
const SAME_RATE = 0.005;

const builders = {
  paradigm({ run }) {
    if (!run.ok || run.results.C46 === null) return [fact('noResult')];
    const all = { ...run.inputs, ...run.results };
    const filled = (key, cells) => fact(key, Object.fromEntries(cells.map((cell) => [cell, of(all, cell)])));
    // Above full employment there is no unused labour to speak of.
    const headline = all.C45 < 0 ? fact('overCapacity') : filled('paradigm.headline', ['C46', 'C45']);
    return [headline, filled('paradigm.relation', ['C50', 'A28', 'A9', 'C44', 'A7'])];
  },

  scenario({ scenario, base, run }) {
    if (!scenario) return [fact('scenario.none')];
    if (!base.ok || !run?.ok || base.results.C46 === null || run.results.C46 === null) return [fact('noResult')];
    const before = of(base.results, 'C46');
    const after = of(run.results, 'C46');
    const change = after.value - before.value;
    const direction = Math.abs(change) < SAME_RATE ? 'same' : change > 0 ? 'up' : 'down';
    return [
      fact(`scenario.${direction}`, { before, after }),
      fact('scenario.totals', {
        jobsBefore: of(base.results, 'C44'), jobsAfter: of(run.results, 'C44'),
        productBefore: of(base.results, 'C50'), productAfter: of(run.results, 'C50'),
      }),
    ];
  },

  goal({ outcome, warned }) {
    if (outcome.error) return [fact('goal.none')];
    const { target, instrument } = outcome.solution;
    const facts = [fact('goal.answer', {
      field: { field: instrument.cell },
      target: { cell: 'C46', value: target.value },
      from: { cell: instrument.cell, value: instrument.from },
      to: { cell: instrument.cell, value: instrument.to },
    })];
    return warned ? [...facts, fact('hasWarning')] : facts;
  },

  sweep({ cell, measure, points }) {
    const usable = (points ?? []).filter((p) => p.error === null && p.results[measure] !== null);
    if (usable.length < 2) return [fact('sweep.none')];
    const [first, last] = [usable[0], usable.at(-1)];
    const facts = [fact('sweep.ends', {
      field: { field: cell },
      measure: { field: measure },
      x0: { cell, value: first.value },
      x1: { cell, value: last.value },
      y0: of(first.results, measure),
      y1: of(last.results, measure),
    })];
    return usable.some((p) => p.codes?.length > 0) ? [...facts, fact('hasWarning')] : facts;
  },

  compare({ columns }) {
    const usable = columns.filter((c) => c.run.ok && c.results.C46 !== null);
    if (usable.length === 0) return [fact('compare.none')];
    const sorted = [...usable].sort((a, b) => a.results.C46 - b.results.C46);
    const [low, high] = [sorted[0], sorted.at(-1)];
    const facts = [usable.length === 1
      ? fact('compare.one', { name: { item: low.item }, value: of(low.results, 'C46') })
      : fact('compare.range', {
        low: { item: low.item }, lowValue: of(low.results, 'C46'),
        high: { item: high.item }, highValue: of(high.results, 'C46'),
      })];
    return usable.some((c) => c.bad) ? [...facts, fact('hasWarning')] : facts;
  },

  study({ count }) {
    return [count > 0 ? fact('study.count', { count: { count } }) : fact('study.none')];
  },

  learn: () => [],
};

/**
 * @param {string} screen
 * @param {object} data what the screen has calculated; see each builder
 */
export function explanation(screen, data) {
  return {
    title: `xp.${screen}.title`,
    own: `xp.${screen}.own`,
    facts: builders[screen](data),
    claims: PANEL_CLAIMS[screen] ?? [],
  };
}
