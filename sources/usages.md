# NBM usages: how researchers use the model (for the vision and the building phase)

Collected 2026-12-16 from NBM_Economic_Report.pdf (notes/) and four research reports Perry named. Each usage is a job the simulator must support. Page numbers refer to NBM_Economic_Report.pdf.

## Usages in NBM_Economic_Report.pdf
| # | Usage | Workbook | What the researcher does | Source |
|---|---|---|---|---|
| U1 | Read a baseline national budget | NBM1 | Show the accounts and check three balances: expenditure, capacity, demand needed for full employment (C57) | pp. 3-4 |
| U2 | One-input experiment | NBM1 | Change one input (margin A28 -1 pp, public consumption +1 bn, rate A27), hold the rest fixed, compare with baseline | pp. 3, 5, 15 |
| U3 | Paired-input experiment | NBM1 | Public consumption +1 bn and T +1 bn together (financing changes the answer) | pp. 2, 15 |
| U4 | Goal seek (target to instrument) | NBM1, NBM2 | Find the investment needed for exactly 1.50% unemployment at a given rate; also split the instrument into "offset" and "extra employment" parts | pp. 5-7, 10-11, 15 |
| U5 | Forward vs inverse run | NBM1 | Enter a published amount and read unemployment, or enter a target and solve for the amount; show both side by side | p. 7 |
| U6 | Paradigm vs paradigm | NBM2025 vs NBM2 | Compare outputs (p. 8) and the 16 of 19 inputs that differ (p. 9) | pp. 8-9 |
| U7 | Isolate one change across paradigms | NBM2025 | Change only A27 to the 2026 value, to separate its effect from the 16 joint changes | p. 9 |
| U8 | Replicate a published scenario | NBM1, NBM2 | Reproduce INDECO's published table and show differences due to rounding of inputs | pp. 6-7, 10-11 |
| U9 | Derived targets | NBM2 | Real rate = nominal return minus net-product price growth; compute the nominal rate for a 2.00% real rate | p. 11 |
| U10 | Recession exercise | NBM2 | Copy baseline, cut exports, record downturn, then raise public investment in a copy of the downturn | p. 12 |
| U11 | Units and scales | all | Work-years on three scales, real vs nominal, price base 1985 vs 2025, cell references next to each value | pp. 7-8, 16 |
| U12 | Policy reading | all | Interpret each result with the paradigm's political-economic argument (margins, interest rate two ways, who chooses targets) | p. 13 |

Note: the 2009 IMAS recession cases (p. 12) use a separate model and are out of NBM scope.

## Usages in the four research reports
| Report | Baseline | Usages beyond the workbook |
|---|---|---|
| indeco.no/archive/statsbudsjett27.htm (NACO, Norway 2027 budget) | NBM2 (2026, base 2025), compared with NBM2025 and NBM1 | U4 goal seek (+115.99 bn to 1.50%); sensitivity sweep of margin m (0.25 / 0.2977 / 0.35); four household examples (budget agreement vs Cogrips); 57-line NBM appendix for 1990, 2025, 2026; political map |
| αναρχια.ελ/economy/reports/greek-budget-2027-cogrips.html | New calibration: Greece 2025 (Eurostat, ECB) | New paradigm for another country; three named scenarios (A Cogrips, B inside euro, C less market power) in one table; financing variants (not tax-financed vs net taxes; multiplier 1); bar charts of investment and price level |
| αναρχια.ελ/economy/reports/us-fed-hike-cogrips.html | New calibration: US 2024, price level normalised to 1, b = 0.167 | New paradigm for another country; rate grid (3.875 / 4.125 / 4.6 / 5.0 / 6.0%); cost pass-through share (25-100%); break-even margin; scale-coefficient cuts; endogenous scale rule s = s0 - beta(u - 4.0) swept over beta; tables 2-6 and figures 6-11 |
| indeco.no/archive/rente1.htm | NBM (page cites NBM1, NBM2, NBM2025; no cell addresses) | Same Fed-hike study as the US report (rates, pass-through, demand shifts, scale coefficient, beta rule), with historical hiking-cycle table |

## What this means for the simulator
- New paradigm: researchers calibrate the model to other countries and years (US 2024, Greece 2025), not only the three Norwegian workbooks.
- Goal seek is a core feature, not an extra.
- Sensitivity sweeps (one input over a list or range) and multi-scenario tables and charts.
- Extensions beyond the 48 workbook formulas (pass-through, scale and market-power split, beta rule) appear in the US report. Whether v1 includes them is a Step 2 decision.
- Household examples and political map are report content outside the NBM equations.
- None of the reports describes simulator steps; the steps above are reconstructed from the text.
