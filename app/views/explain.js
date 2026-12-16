// What the explanation panel says, for one screen and one role. No DOM here.
//
// A panel has a title and our own explanation (both fixed text), facts (text
// with holes that are filled from the current results) and claims (ids from
// claims.js). The role picks the wording. The values in the facts come from the
// data the screen has already calculated and do not depend on the role.

const panel = (...claims) => Object.freeze(claims);

/** The claims shown on each screen, by role. */
export const PANEL_CLAIMS = Object.freeze({
  paradigm: { insider: panel('S03'), academic: panel('S01', 'S02', 'S03'), student: panel('S02'), public: panel('R04', 'A06') },
  scenario: { insider: panel('R01'), academic: panel('S07', 'S08', 'S10', 'R01'), student: panel('S07', 'S11'), public: panel('S09', 'S14', 'A03') },
  goal: { insider: panel('S12'), academic: panel('S12', 'S06', 'S13', 'A07'), student: panel('S06'), public: panel('S13', 'S18', 'A05', 'A07') },
  sweep: { insider: panel('S05'), academic: panel('S04', 'S05', 'R02', 'A02'), student: panel('S05'), public: panel('A04', 'R03') },
  compare: { insider: panel('S14'), academic: panel('S14', 'S16'), student: panel('S14'), public: panel('S16', 'R04', 'A01') },
  study: { insider: panel('S15'), academic: panel('S15', 'S01'), student: panel('S14'), public: panel('S17') },
});

// Facts. A value is { cell, value } (formatted as that cell), { field: cell }
// (the name of the cell), { item } (the name of a Paradigm or Scenario) or
// { count }.
const fact = (key, values = {}) => ({ key: `fact.${key}`, values });
const of = (results, cell) => ({ cell, value: results[cell] });

/** Percentage points below which two unemployment rates are called the same. */
const SAME_RATE = 0.005;

const builders = {
  paradigm(role, { run }) {
    if (!run.ok || run.results.C46 === null) return [fact('noResult')];
    const all = { ...run.inputs, ...run.results };
    if ((role === 'student' || role === 'public') && all.C45 < 0) return [fact('overCapacity')];
    const cells = {
      insider: ['C44', 'C46', 'C37'],
      academic: ['C50', 'A28', 'A9', 'C44', 'A7'],
      student: ['C44', 'A7', 'C46'],
      public: ['C46', 'C45'],
    }[role];
    return [fact(`paradigm.${role}`, Object.fromEntries(cells.map((cell) => [cell, of(all, cell)])))];
  },

  scenario(role, { scenario, base, run }) {
    if (!scenario) return [fact('scenario.none')];
    if (!base.ok || !run?.ok || base.results.C46 === null || run.results.C46 === null) return [fact('noResult')];
    const before = of(base.results, 'C46');
    const after = of(run.results, 'C46');
    if (role === 'insider') {
      return [fact('scenario.insider', { count: { count: Object.keys(scenario.changes).length }, before, after })];
    }
    if (role === 'academic') {
      return [fact('scenario.academic', {
        jobsBefore: of(base.results, 'C44'), jobsAfter: of(run.results, 'C44'),
        productBefore: of(base.results, 'C50'), productAfter: of(run.results, 'C50'),
      })];
    }
    const change = after.value - before.value;
    const direction = Math.abs(change) < SAME_RATE ? 'same' : change > 0 ? 'up' : 'down';
    return [fact(`scenario.${direction}`, { before, after })];
  },

  goal(role, { outcome, warned }) {
    if (outcome.error) return [fact('goal.none')];
    const { target, instrument } = outcome.solution;
    const facts = [fact(role === 'insider' ? 'goal.insider' : 'goal.other', {
      field: { field: instrument.cell },
      target: { cell: 'C46', value: target.value },
      from: { cell: instrument.cell, value: instrument.from },
      to: { cell: instrument.cell, value: instrument.to },
    })];
    return warned ? [...facts, fact('hasWarning')] : facts;
  },

  sweep(role, { cell, measure, points }) {
    const usable = (points ?? []).filter((p) => p.error === null && p.results[measure] !== null);
    if (usable.length < 2) return [fact('sweep.none')];
    const [first, last] = [usable[0], usable.at(-1)];
    const facts = [fact(role === 'insider' ? 'sweep.insider' : 'sweep.other', {
      count: { count: usable.length },
      field: { field: cell },
      measure: { field: measure },
      x0: { cell, value: first.value },
      x1: { cell, value: last.value },
      y0: of(first.results, measure),
      y1: of(last.results, measure),
    })];
    return usable.some((p) => p.codes?.length > 0) ? [...facts, fact('hasWarning')] : facts;
  },

  compare(role, { columns }) {
    const usable = columns.filter((c) => c.run.ok && c.results.C46 !== null);
    if (usable.length === 0) return [fact('compare.none')];
    const sorted = [...usable].sort((a, b) => a.results.C46 - b.results.C46);
    const [low, high] = [sorted[0], sorted.at(-1)];
    let facts;
    if (usable.length === 1) {
      facts = [fact('compare.one', { name: { item: low.item }, value: of(low.results, 'C46') })];
    } else if (role === 'insider') {
      facts = [fact('compare.insider', { count: { count: usable.length }, name: { item: low.item }, value: of(low.results, 'C46') })];
    } else {
      facts = [fact('compare.range', {
        low: { item: low.item }, lowValue: of(low.results, 'C46'),
        high: { item: high.item }, highValue: of(high.results, 'C46'),
      })];
    }
    return usable.some((c) => c.bad) ? [...facts, fact('hasWarning')] : facts;
  },

  study(role, { count }) {
    return [count > 0 ? fact('study.count', { count: { count } }) : fact('study.none')];
  },

  walkthrough: () => [],
};

/**
 * @param {string} screen
 * @param {string} role
 * @param {object} data what the screen has calculated; see each builder
 */
export function explanation(screen, role, data) {
  return {
    title: `xp.${screen}.${role}.title`,
    own: `xp.${screen}.${role}.own`,
    facts: builders[screen](role, data),
    claims: PANEL_CLAIMS[screen]?.[role] ?? [],
  };
}
