// Which cells the screens show, in which order, and what kind of number each
// one is. Labels and units are in app/i18n/.

import { INPUT_CELLS } from '../engine/nbm.js';

const kinds = {
  money: 'A10 A11 A12 A13 A14 A15 A16 A17 A18 A19 A20 A21 A22 A23 A24 A25 A26 C36 C49 C50 C52 C54 C55 C56 C57 C58 C62 C64 C65 C66',
  baseMoney: 'C47 C48 C51',
  persons: 'A6 C42',
  workYears: 'A7 C44 C45',
  baseNokPerWorkYear: 'A8',
  nokPerWorkYear: 'A9 C35',
  nokPerResident: 'C60 C67',
  baseNokPerResident: 'C61',
  fractionAsPercent: 'A27 A28',
  percent: 'C43 C46 C63',
  ratio: 'A29 A30 A31 C37 C38 C53',
  effect: 'C39',
  perMillion: 'C40',
};

export const KIND = Object.freeze(Object.fromEntries(
  Object.entries(kinds).flatMap(([kind, cells]) => cells.split(' ').map((c) => [c, kind])),
));

const MONEY = new Set(['money', 'baseMoney', 'baseNokPerWorkYear', 'nokPerWorkYear', 'nokPerResident', 'baseNokPerResident']);

/** Whether a cell is an amount of money, and so is in the currency of its Paradigm. */
export const isMoney = (cell) => MONEY.has(KIND[cell]);

/** The price level of the net product: an index, 1 in the Paradigm's base year, so it compares only with indexes from the same year. */
export const PRICE_INDEX = 'C53';

export const GROUPS = [
  { key: 'inputs', open: true, cells: [...INPUT_CELLS] },
  { key: 'consumption', open: true, cells: 'A13 A15 A16 A21 A24 A26 A31'.split(' ') },
  { key: 'employment', open: true, cells: 'C44 C45 C46 C42 C43 C39 C40 C35'.split(' ') },
  { key: 'capacity', open: false, cells: 'C47 C48 C49 C52 C57'.split(' ') },
  { key: 'budget', open: false, cells: 'C50 C51 C53 C54 C55 C56 C58 C36 C37 C38'.split(' ') },
  { key: 'income', open: false, cells: 'C60 C61 C62 C63 C64 C65 C66 C67'.split(' ') },
];

export const RESULT_ROWS = 'C46 C44 C45 C50 C51 C53 C54 C56'.split(' ');
export const GOAL_ROWS = 'C46 C44 C50 C53 C54 C56'.split(' ');
export const COMPARISON_ROWS = [...RESULT_ROWS, 'C61'];
export const REPORT_ROWS = 'C46 C44 C53'.split(' ');
export const CHART_CELLS = ['C46', 'C56'];
