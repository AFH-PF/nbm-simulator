// The three built-in Paradigms: the inputs of the workbooks in data/workbooks/,
// as stored doubles. tests/study.test.js checks them against tests/fixtures/.
// The workbooks are in Norwegian kroner.

// Inputs a built-in Paradigm had in an earlier version of the app, as the cells
// that differed. A Study saved then still opens, and gets the inputs of today.
export const EARLIER_INPUTS = {
  NBM2025: [{ A28: 0.2977 }], // before INDECO's current NBM2025.xls
};

export const BUILTIN_PARADIGMS = [
  {
    id: 'NBM1', nameKey: 'paradigm.NBM1', workbook: 'NBM1.xls', year: 1990, baseYear: 1985, currency: 'NOK',
    inputs: {
      A6: 4249817,
      A7: 2142000,
      A8: 235450,
      A9: 191519,
      A10: -25432000000,
      A11: 168272000000,
      A12: 139291000000,
      A14: 75792400000.00009,
      A17: 21506000000,
      A18: 107108000000,
      A19: 16004000000,
      A20: 99802000000,
      A22: 2570000000000,
      A23: 291401000000,
      A25: 28475000000,
      A27: 0.06,
      A28: 0.0874576,
      A29: 0.7,
      A30: 0.4,
    },
  },
  {
    id: 'NBM2025', nameKey: 'paradigm.NBM2025', workbook: 'NBM2025.xls', year: 2025, baseYear: 2025, currency: 'NOK',
    inputs: {
      A6: 5627400,
      A7: 2760000,
      A8: 1696911,
      A9: 896847,
      A10: 154000000000,
      A11: 1918753000000,
      A12: 1254975000000,
      A14: 445500500000,
      A17: 305000000000,
      A18: 979386000000,
      A19: -19026000000,
      A20: 1039296000000,
      A22: 18112092000000,
      A23: 2511847000000,
      A25: 11032800000,
      A27: 0.0429,
      A28: 0.2977343506,
      A29: 0.7,
      A30: 0.4,
    },
  },
  {
    id: 'NBM2', nameKey: 'paradigm.NBM2', workbook: 'NBM2.xls', year: 2026, baseYear: 2025, currency: 'NOK',
    inputs: {
      A6: 5650000,
      A7: 2802000,
      A8: 1713880,
      A9: 936308,
      A10: 175000000000,
      A11: 1985000000000,
      A12: 1315000000000,
      A14: 427401600000,
      A17: 315000000000,
      A18: 1015000000000,
      A19: 45820000000,
      A20: 1085000000000,
      A22: 18796618000000,
      A23: 2599762000000,
      A25: 3336200000,
      A27: 0.0423,
      A28: 0.2977,
      A29: 0.7,
      A30: 0.4,
    },
  },
];
