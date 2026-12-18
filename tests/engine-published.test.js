// The engine against the cases published in sources/NBM_Economic_Report.pdf.
//
// Expected values are typed in as printed. A computed value passes only if,
// rounded to the number of decimals printed, it is the printed number. As in
// the report, changes are calculated before rounding.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, test } from 'node:test';

import { INPUT_CELLS, runModel } from '../app/engine/nbm.js';
import { BUILTIN_PARADIGMS } from '../app/study/builtin.js';

const inputsOf = (name) =>
  JSON.parse(readFileSync(new URL(`fixtures/${name}.json`, import.meta.url), 'utf8')).inputs;

function run(base, changes = {}) {
  const inputs = { ...base, ...changes };
  return { ...inputs, ...runModel(inputs) }; // inputs and results, by cell
}

const bn = (kroner) => kroner / 1e9;
const pct = (to, from) => 100 * (to / from - 1);
const realGdpPerResident = (r) => (r.C50 + r.A20) / r.C53 / r.A6; // definition: p. 11
const realConsumptionPerResident = (r) => r.C67 / r.C53; // definition: p. 5, note 2

/** rows: [what, computed, as printed]. Reports every row that differs, at once. */
function assertPrinted(rows) {
  const wrong = [];
  for (const [what, computed, printed] of rows) {
    const plain = printed.replaceAll(',', '').replace('−', '-').replace(/^\+/, '');
    const decimals = plain.includes('.') ? plain.length - plain.indexOf('.') - 1 : 0;
    const shown = computed.toFixed(decimals);
    if (shown !== plain) wrong.push(`${what}: report ${printed}, engine ${computed}`);
  }
  assert.deepEqual(wrong, []);
}

const nbm1 = inputsOf('NBM1');
const nbm2 = inputsOf('NBM2');
const nbm2025 = inputsOf('NBM2025');

const base1990 = run(nbm1);
const rateOnly = run(nbm1, { A27: 0.0688 });
const exact1990 = run(nbm1, { A27: 0.0688, A18: 155_300_891_949 });
const published1990 = run(nbm1, { A27: 0.0688, A18: 155_338_000_000 });

describe('report p. 1: the abstract', () => {
  test('one point off the margin, 2025 to 2026, and the 2027 scenario', () => {
    const [a, b] = [run(nbm2025), run(nbm2)];
    const proposal = run(nbm2, { A27: 0.0444577614, A18: 1_130_990_339_000 });
    assertPrinted([
      ['employment, one point off the margin', run(nbm1, { A28: 0.0774576 }).C44 - base1990.C44, '29,643'],
      ['inputs that change together', INPUT_CELLS.filter((cell) => nbm2[cell] !== nbm2025[cell]).length, '17'],
      ['real net product growth, %', pct(b.C51, a.C51), '2.67'],
      ['unemployment 2025, %', a.C46, '4.51'],
      ['unemployment 2026, %', b.C46, '4.39'],
      ['additional investment, NOK bn', bn(proposal.A18 - nbm2.A18), '115.99'],
      ['additional work-years', proposal.C44 - b.C44, '80,970'],
    ]);
  });
});

describe('report p. 5: investment and the cost of capital (NBM1)', () => {
  const column = (r, p) => assertPrinted([
    ['gross fixed investment', bn(r.A17 + r.A18), p[0]],
    ['C51 real net product', bn(r.C51), p[1]],
    ['C44 employment', r.C44, p[2]],
    ['C46 unemployment %', r.C46, p[3]],
    ['C53 price level', r.C53, p[4]],
    ['C56 net financial investment abroad', bn(r.C56), p[5]],
    ['C61 real net product per resident', r.C61, p[6]],
    ['real private consumption per resident', realConsumptionPerResident(r), p[7]],
    ['C67 nominal private consumption per resident', r.C67, p[8]],
    ['C36 capital stock next period', bn(r.C36), p[9]],
  ]);

  test('column 1: 1990 baseline', () => column(base1990, [
    '128.614', '447.336', '1,899,918', '11.302', '1.26912',
    '20.578', '105,260', '62,595', '79,440', '2,614.816',
  ]));

  test('column 2: 6.88% rate only', () => column(rateOnly, [
    '128.614', '419.532', '1,781,831', '16.815', '1.35323',
    '20.578', '98,718', '58,704', '79,440', '2,614.816',
  ]));

  test('column 3: 6.88% rate and exact 1.50% target', () => column(exact1990, [
    '176.807', '496.769', '2,109,870', '1.500', '1.28142',
    '−6.961', '116,892', '70,843', '90,780', '2,663.009',
  ]));

  test('figures in the running text', () => {
    // Autonomous investment that restores baseline employment at the higher rate.
    const offset = (base1990.C44 - rateOnly.C44) * nbm1.A9 / (1 - nbm1.A28) / base1990.C37;
    const restored = run(nbm1, { A27: 0.0688, A18: nbm1.A18 + offset });
    const total = exact1990.A18 - nbm1.A18;
    assertPrinted([
      ['restored employment', restored.C44, '1,899,918'],
      ['added capital charge', bn((0.0688 - nbm1.A27) * nbm1.A22), '22.616'],
      ['investment to preserve employment', bn(offset), '17.348'],
      ['further investment to the target', bn(total - offset), '30.844'],
      ['investment package', bn(total), '48.193'],
      ['package, % of initial investment', 100 * total / (nbm1.A17 + nbm1.A18), '37.47'],
      ['price level, % above baseline', pct(exact1990.C53, base1990.C53), '0.97'],
      ['real net product per resident, % rise', pct(exact1990.C61, base1990.C61), '11.05'],
      ['capital growth, combined case %', pct(exact1990.C36, nbm1.A22), '3.62'],
      ['capital growth, initially %', pct(base1990.C36, nbm1.A22), '1.74'],
      ['imports, rise at exact target', bn(exact1990.C54 - base1990.C54), '27.539'],
      // Unrounded it is 118,087.5005.
      ['employment lost to the rate alone', base1990.C44 - rateOnly.C44, '118,088'],
      ['employment gained from investment', exact1990.C44 - rateOnly.C44, '328,039'],
      ['48.23 bn added: unemployment %', published1990.C46, '1.4882'],
      ['48.23 bn added: employment', published1990.C44, '2,110,123'],
      ['48.23 bn added: external deficit', -bn(published1990.C56), '6.982'],
    ]);
  });
});

describe('report p. 6: the published 1990 investment scenario (NBM1)', () => {
  test('baseline column', () => assertPrinted([
    ['gross fixed investment', bn(nbm1.A17 + nbm1.A18), '128.61'],
    ['employment', base1990.C44, '1,899,918'],
    ['unemployment %', base1990.C46, '11.30'],
    ['real GDP per resident', realGdpPerResident(base1990), '123,764'],
    ['real net product per resident', base1990.C61, '105,260'],
    ['real private consumption per resident', realConsumptionPerResident(base1990), '62,595'],
    ['nominal private consumption per resident', base1990.C67, '79,440'],
    ['capital growth %', pct(base1990.C36, nbm1.A22), '+1.74'],
    ['net financial investment abroad', bn(base1990.C56), '+20.58'],
  ]));

  // INDECO's column combines two runs: the published NOK 48.23 bn for investment
  // and the external balance, the exact 1.50% target for the rest (p. 7).
  test('scenario column: figures from the NOK 48.23 bn run', () => assertPrinted([
    ['gross fixed investment', bn(published1990.A17 + published1990.A18), '176.84'],
    ['net financial investment abroad', bn(published1990.C56), '−6.98'],
    ['change in net financial investment', bn(published1990.C56 - base1990.C56), '−27.56'],
    ['rise in imports', bn(published1990.C54 - base1990.C54), '27.56'],
    ['increase in investment, %', 100 * 48.23e9 / (nbm1.A17 + nbm1.A18), '+37.5'],
  ]));

  test('scenario column: figures from the exact 1.50% run', () => assertPrinted([
    ['employment', exact1990.C44, '2,109,870'],
    ['unemployment %', exact1990.C46, '1.50'],
    ['real net product per resident', exact1990.C61, '116,892'],
    ['real private consumption per resident', realConsumptionPerResident(exact1990), '70,843'],
    ['nominal private consumption per resident', exact1990.C67, '90,780'],
    ['capital growth %', pct(exact1990.C36, nbm1.A22), '+3.62'],
    ['price level, baseline', base1990.C53, '1.269'],
    ['price level, scenario', exact1990.C53, '1.281'],
    ['price level, % rise', pct(exact1990.C53, base1990.C53), '0.97'],
  ]));

  test('change column', () => {
    const change = (f) => f(exact1990) - f(base1990);
    const growth = (f) => pct(f(exact1990), f(base1990));
    assertPrinted([
      ['employment', change((r) => r.C44), '+209,952'],
      ['unemployment, pp', change((r) => r.C46), '−9.80'],
      ['real net product per resident', change((r) => r.C61), '+11,632'],
      ['real net product per resident, %', growth((r) => r.C61), '+11.05'],
      ['real private consumption per resident', change(realConsumptionPerResident), '+8,249'],
      ['real private consumption per resident, %', growth(realConsumptionPerResident), '+13.18'],
      ['nominal private consumption per resident', change((r) => r.C67), '+11,340'],
      ['nominal private consumption per resident, %', growth((r) => r.C67), '+14.27'],
      ['capital growth, pp', change((r) => pct(r.C36, r.A22)), '+1.88'],
    ]);
  });

  test('of the NOK 48.193 bn, 17.348 offsets the capital charge and 30.844 adds employment', () => {
    const offset = (base1990.C44 - rateOnly.C44) * nbm1.A9 / (1 - nbm1.A28) / base1990.C37;
    const total = exact1990.A18 - nbm1.A18;
    assertPrinted([
      ['the investment INDECO\u2019s results match', bn(total), '48.193'],
      ['offsets the higher capital charge', bn(offset), '17.348'],
      ['supports the additional employment', bn(total - offset), '30.844'],
    ]);
  });

  // The table is INDECO's published one, and the report's footnote says so.
  test('footnote: INDECO prints real GDP per resident as 135,217; recalculated it is 135,218', () => {
    // Neither run gives the printed figure (the 48.23 bn run gives 135,233).
    // The printed change, +11,453, is off by the same krone. +9.25% holds.
    assertPrinted([
      ['real GDP per resident, exact run', realGdpPerResident(exact1990), '135,218'],
      ['real GDP per resident, 48.23 bn run', realGdpPerResident(published1990), '135,233'],
      ['change', realGdpPerResident(exact1990) - realGdpPerResident(base1990), '+11,454'],
      ['change, %', pct(realGdpPerResident(exact1990), realGdpPerResident(base1990)), '+9.25'],
    ]);
  });
});

describe('report p. 7: two ways to reproduce the example (NBM1)', () => {
  test('NOK 48.23 bn added', () => assertPrinted([
    ['additional investment', bn(published1990.A18 - nbm1.A18), '48.230'],
    ['employment', published1990.C44, '2,110,123'],
    ['unemployment %', published1990.C46, '1.4882'],
    ['unemployment %, two decimals', published1990.C46, '1.49'],
    ['net financial investment abroad', bn(published1990.C56), '−6.982'],
    ['investment beyond the target, NOK million', (published1990.A18 - exact1990.A18) / 1e6, '37.1'],
    ['work-years beyond the target', published1990.C44 - 2_109_870, '253'],
  ]));

  test('1.50% target', () => assertPrinted([
    ['additional investment', bn(exact1990.A18 - nbm1.A18), '48.193'],
    ['employment', exact1990.C44, '2,109,870'],
    ['unemployment %', exact1990.C46, '1.5000'],
    ['net financial investment abroad', bn(exact1990.C56), '−6.961'],
  ]));

  test('NOK 48,192,891,949 is the required investment to the nearest krone', () => {
    const employment = (extra) => run(nbm1, { A27: 0.0688, A18: nbm1.A18 + extra }).C44;
    assert.ok(employment(48_192_891_948.5) < 2_109_870);
    assert.ok(employment(48_192_891_949.5) > 2_109_870);
  });

  test('work-years on three scales, and unused labour', () => assertPrinted([
    ['baseline, whole', base1990.C44, '1,899,918'],
    ['baseline, thousands', Math.round(base1990.C44) / 1e3, '1,899.918'],
    ['baseline, millions', Math.round(base1990.C44) / 1e6, '1.899918'],
    ['baseline, chart', base1990.C44 / 1e6, '1.900'],
    ['target, whole', exact1990.C44, '2,109,870'],
    ['target, thousands', exact1990.C44 / 1e3, '2,109.870'],
    ['target, millions', exact1990.C44 / 1e6, '2.109870'],
    ['target, chart', exact1990.C44 / 1e6, '2.110'],
    ['increase', exact1990.C44 - base1990.C44, '209,952'],
    ['unused labour, baseline', base1990.C45, '242,082'],
    ['unused labour, target', exact1990.C45, '32,130'],
    ['fall in unemployment, pp', base1990.C46 - exact1990.C46, '9.80'],
  ]));
});

test("the app's NBM2025 uses INDECO's margin, 0.2977343506, which the report prints", () => {
  assert.equal(BUILTIN_PARADIGMS.find((p) => p.id === 'NBM2025').inputs.A28, 0.2977343506);
  assert.equal(nbm2025.A28, 0.2977343506);
});

describe('report p. 8: Norway in 2025 and preliminary 2026', () => {
  const a = run(nbm2025);
  const b = run(nbm2);

  test('2025 column (NBM2025)', () => assertPrinted([
    ['A7', a.A7, '2,760,000'],
    ['C44', a.C44, '2,635,399'],
    ['C45', a.C45, '124,601'],
    ['C46', a.C46, '4.515'],
    ['C50', bn(a.C50), '4,472.038'],
    ['C51', bn(a.C51), '4,472.038'],
    ['C53', a.C53, '1.000000'],
    ['C61', a.C61, '794,690'],
    ['C48', bn(a.C48), '211.436'],
    ['C57', bn(a.C57), '111.387'],
    ['C55', bn(a.C55), '650.399'],
    ['C56', bn(a.C56), '804.399'],
  ]));

  test('preliminary 2026 column (NBM2)', () => assertPrinted([
    ['A7', b.A7, '2,802,000'],
    ['C44', b.C44, '2,679,000'],
    ['C45', b.C45, '123,000'],
    ['C46', b.C46, '4.390'],
    ['C50', bn(b.C50), '4,703.782'],
    ['C51', bn(b.C51), '4,591.485'],
    ['C53', b.C53, '1.024458'],
    ['C61', b.C61, '812,652'],
    ['C48', bn(b.C48), '210.807'],
    ['C57', bn(b.C57), '114.789'],
    ['C55', bn(b.C55), '644.913'],
    ['C56', bn(b.C56), '819.913'],
  ]));

  test('change column', () => assertPrinted([
    ['A7', b.A7 - a.A7, '+42,000'],
    ['C44', b.C44 - a.C44, '+43,601'],
    ['C45', b.C45 - a.C45, '−1,601'],
    ['C46, pp', b.C46 - a.C46, '−0.125'],
    ['C50, %', pct(b.C50, a.C50), '+5.18'],
    ['C51, %', pct(b.C51, a.C51), '+2.67'],
    ['C53, %', pct(b.C53, a.C53), '+2.45'],
    ['C61, %', pct(b.C61, a.C61), '+2.26'],
    ['C48', bn(b.C48 - a.C48), '−0.629'],
    ['C57', bn(b.C57 - a.C57), '+3.401'],
    ['C55', bn(b.C55 - a.C55), '−5.486'],
    ['C56', bn(b.C56 - a.C56), '+15.514'],
  ]));

  test('full-employment demand = unused work-years × labour cost / (multiplier × (1 − margin))', () => {
    for (const r of [a, b]) {
      const described = r.C45 * r.A9 / (r.C37 * (1 - r.A28));
      assert.ok(Math.abs(described / r.C57 - 1) < 1e-9);
    }
  });
});

describe('report p. 9: inputs and the one-change test', () => {
  // [cell, scale of the printed unit, 2025 as printed, preliminary 2026 as printed]
  const table = [
    ['A6', 1, '5,627,400', '5,650,000'],
    ['A7', 1, '2,760,000', '2,802,000'],
    ['A8', 1, '1,696,911', '1,713,880'],
    ['A9', 1, '896,847', '936,308'],
    ['A10', 1e9, '154.000', '175.000'],
    ['A11', 1e9, '1,918.753', '1,985.000'],
    ['A12', 1e9, '1,254.975', '1,315.000'],
    ['A14', 1e9, '445.5005', '427.4016'],
    ['A17', 1e9, '305.000', '315.000'],
    ['A18', 1e9, '979.386', '1,015.000'],
    ['A19', 1e9, '−19.026', '45.820'],
    ['A20', 1e9, '1,039.296', '1,085.000'],
    ['A22', 1e9, '18,112.092', '18,796.618'],
    ['A23', 1e9, '2,511.847', '2,599.762'],
    ['A25', 1e9, '11.0328', '3.3362'],
    ['A27', 0.01, '4.29', '4.23'],
    ['A28', 0.01, '29.77343506', '29.77'],
    ['A29', 1, '0.70', '0.70'],
    ['A30', 1, '0.40', '0.40'],
  ];

  test('the 19 printed inputs are the inputs of the two workbooks', () => {
    assert.deepEqual(table.map(([cell]) => cell), [...INPUT_CELLS]);
    assertPrinted(table.flatMap(([cell, scale, printed2025, printed2026]) => [
      [`${cell}, 2025`, nbm2025[cell] / scale, printed2025],
      [`${cell}, 2026`, nbm2[cell] / scale, printed2026],
    ]));
  });

  test('17 inputs differ; only c and b are held fixed', () => {
    assert.deepEqual(INPUT_CELLS.filter((cell) => nbm2[cell] === nbm2025[cell]), ['A29', 'A30']);
    assert.equal(INPUT_CELLS.filter((cell) => nbm2[cell] !== nbm2025[cell]).length, 17);
  });

  test('NBM2025 with only the rate changed to 4.23%', () => {
    const before = run(nbm2025);
    const after = run(nbm2025, { A27: 0.0423 });
    assertPrinted([
      ['C44 before', before.C44, '2,635,399'],
      ['C44 after', after.C44, '2,647,516'],
      ['gain', after.C44 - before.C44, '12,117'],
      ['C44 in NBM2', run(nbm2).C44, '2,679,000'],
    ]);
  });
});

describe('report p. 11: reproducing the 2027 targets (NBM2)', () => {
  const base = run(nbm2);
  const at = (A27, A18) => run(nbm2, { A27, A18 });
  const reconstructed = at(0.0444577614, 1_130_990_339_000);

  const column = (r, p) => assertPrinted([
    ['A27, %', 100 * r.A27, p[0]],
    ['A18', bn(r.A18), p[1]],
    ['additional investment', bn(r.A18 - nbm2.A18), p[2]],
    ['C44 employment', r.C44, p[3]],
    ['C45 unemployment', r.C45, p[4]],
    ['C46 unemployment %', r.C46, p[5]],
    ['C53 price level', r.C53, p[6]],
    ['C56 net financial investment abroad', bn(r.C56), p[7]],
  ]);

  test('column 1: reconstructed published case', () => column(reconstructed, [
    '4.44577614', '1,130.990339', '115.990339', '2,759,970', '42,030', '1.5000', '1.029433', '753.63',
  ]));

  test('column 2: displayed inputs entered exactly', () => column(at(0.0445, 1_130_990_000_000), [
    '4.45000000', '1,130.990000', '115.990000', '2,759,122', '42,878', '1.5303', '1.029749', '753.63',
  ]));

  test('column 3: exact 1.50% at a 4.45% rate', () => column(at(0.0445, 1_131_781_682_000), [
    '4.45000000', '1,131.781682', '116.781682', '2,759,970', '42,030', '1.5000', '1.029672', '753.18',
  ]));

  test('figures in the running text', () => {
    const rateOnly2027 = run(nbm2, { A27: 0.0444577614 });
    const offset = (base.C44 - rateOnly2027.C44) * nbm2.A9 / (1 - nbm2.A28) / base.C37;
    const total = reconstructed.A18 - nbm2.A18;
    assertPrinted([
      ['starting price level', base.C53, '1.0244577614'],
      ['price growth on a base of 1, %', 100 * (base.C53 - 1), '2.44577614'],
      ['price growth 2025 to 2026, %', pct(base.C53, run(nbm2025).C53), '2.4458'],
      ['employment, rate only', rateOnly2027.C44, '2,635,682'],
      ['investment that offsets the higher charge', bn(offset), '40.43'],
      ['further investment', bn(total - offset), '75.56'],
      ['gain over baseline', reconstructed.C44 - base.C44, '80,970'],
      ['further investment at 4.45%', bn(at(0.0445, 1_131_781_682_000).A18 - at(0.0445, 1_130_990_000_000).A18), '0.79'],
    ]);
  });
});

describe('report p. 15: scenario checks (NBM1)', () => {
  const column = (r, p) => assertPrinted([
    ['C44 employment', r.C44, p[0]],
    ['C46 unemployment %', r.C46, p[1]],
    ['C50 nominal net product', bn(r.C50), p[2]],
    ['C51 real net product', bn(r.C51), p[3]],
    ['C53 price level', r.C53, p[4]],
    ['C54 imports', bn(r.C54), p[5]],
    ['C63 labour share %', r.C63, p[6]],
  ]);

  test('baseline', () => column(base1990, [
    '1,899,918', '11.302', '567.722', '447.336', '1.26912', '245.391', '64.093',
  ]));

  test('lower margin', () => column(run(nbm1, { A28: 0.0774576 }), [
    '1,929,561', '9.918', '567.722', '454.315', '1.24962', '245.391', '65.093',
  ]));

  test('public spending + NOK 1 bn', () => column(run(nbm1, { A12: nbm1.A12 + 1e9 }), [
    '1,906,725', '10.984', '569.151', '448.938', '1.26777', '245.962', '64.161',
  ]));

  test('public spending and tax + NOK 1 bn', () =>
    column(run(nbm1, { A12: nbm1.A12 + 1e9, A11: nbm1.A11 + 1e9 }), [
      '1,901,960', '11.206', '568.151', '447.816', '1.26871', '245.562', '64.114',
    ]));

  test('the printed method for a target level of employment gives the p. 7 investment', () => {
    const required = (2_109_870 * nbm1.A9 + 0.0688 * nbm1.A22) / (1 - nbm1.A28);
    const impulse = (required - base1990.C50) / base1990.C37;
    assert.equal(Math.round(impulse), 48_192_891_949);
  });
});
