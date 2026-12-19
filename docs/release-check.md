# Release check for version 1

The seven criteria from the [vision](../sources/step2-vision.md), section "How we will know version 1 works", checked on 17 December 2026.

| | Criterion | Result |
|---|---|---|
| 1 | All 45 results in each of the three workbooks match the `.xls` values | **Pass** |
| 2 | The app reproduces the NBM report's published cases at the precision shown | **Pass** with the report as corrected on 18 December 2026. The one figure that differs, on p. 6, is in INDECO's published table, and the report's footnote explains it. |
| 3 | Goal seek finds NOK 115.99 bn (2027) and NOK 48.193 bn (1990) | **Pass** |
| 4 | Each task can be completed | **Open.** Needs a person: PF, with the [tester guide](tester-guide.md). |
| 5 | A Study saved, closed, reopened and printed to PDF shows the same numbers | **Pass** in Chrome |
| 6 | Switching to Norwegian changes every label and no number | **Pass** |
| 7 | The repository passes OpenSSF Scorecard, and the screens meet WCAG 2.2 AA | **Fail.** Six Scorecard findings on `main`, one of them fixed here. WCAG: axe finds no A or AA violations, but there has been no full audit. |

## How it was checked
- On 18 December 2026 four display settings replaced the choice of who the app was for (see the amendment in the [vision](../sources/step2-vision.md)). The evidence below was gathered before that and has not been gathered again, so it does not cover the switches. Criterion 4 was reworded with the change.
- Later on 18 December 2026 INDECO's current `NBM2025.xls` replaced our earlier copy: the profit margin (A28) is 0.2977343506, where it was 0.2977. For the new file, the engine tests reproduce all 45 stored results, and LibreOffice 26.8.3, recalculating a copy with the stored results removed, agrees with them to within 3.4e-15 (relative). The Chrome checks below were not repeated with it.
- Later again that day αναρχία.ελ's corrected edition of the NBM report replaced the one of 30 November. It is computed with INDECO's margin. Section 2 was checked again against it, in the repository and, for the 2025 and 2026 figures, in Chrome.
- Later again that day came **Choose a Paradigm**, **New Paradigm**, **Export Paradigm as CSV** and a Comparison that opens with nothing ticked. The evidence below was not gathered again, so none of it, the WCAG checks included, covers the new screens. Sheet 7 of the [tester guide](tester-guide.md) is for them.
- Later again that day **Import a Paradigm** came to read `.xls`, `.xlsx` and `.ods` files as well as CSV. In the repository, `node --test tests/spreadsheet.test.js` reads INDECO’s three workbooks, copies of them saved by LibreOffice, a changed copy, and damaged and hostile files. In Chrome 157 the app imported one file of each kind, named the 20 cells that differ in the changed copy, and did not scroll sideways at 390 px; each of the three workbooks was read in under 5 ms. No file saved by Excel has been tried, and no screen reader. Sheet 8 of the tester guide is for it.
- Code: `main` at `7425b69`, plus the accessibility fixes and the exercises that are in the same pull request as this document. No formula and no study data is changed by them.
- Machine: Ubuntu, Node 22.22.1, Google Chrome 157 (headless), LibreOffice 26.8.3.1.
- `node --run test`: 2,717 tests, all pass. `node --run lint`: no findings.
- **In the repository** below means a test or a command that anybody can run again. **In Chrome** means the app itself, served from `app/` and driven by a script over the DevTools protocol. Those scripts were written for this check and are not in the repository.

## 1. The workbooks
**Pass.**

| Evidence | Result |
|---|---|
| In the repository: `node --test tests/engine.test.js` | 29 tests pass. All 135 results (45 in each workbook) are equal to the stored values, bit for bit. |
| In Chrome: the Paradigm screen with all its digits, for each built-in Paradigm | All 38 results that the screen shows are the stored value, in each of the three. The other 7 per workbook are repeats of them in the workbook's identity rows. |
| LibreOffice recalculating a copy of each workbook, headless | 45 results read from each. Largest relative difference from the stored values: 1.0e-9. The originals were not written to. |

## 2. The published cases
**Pass.** Every published NBM case comes out at the precision it is printed with. (The IMAS scenarios on p. 12 come from another model, which the app does not have.) The one figure that differs is INDECO's: the table on p. 6 reproduces what INDECO published, and the report's footnote says so (below).

| Evidence | Result |
|---|---|
| In the repository: `node --test tests/engine-published.test.js` | 32 tests pass, comparing 253 printed figures, with the app's own inputs for all three Paradigms. One of them is the figure in the footnote on p. 6: see below. |
| In Chrome: every printed figure that is a cell the app shows, from pp. 5, 6, 7, 8, 9, 11 and 15 | 155 of 155 match at the printed precision. |
| In Chrome, with the corrected edition: the 2025 figures of pp. 8 and 9 and the 2026 figures of p. 8, read from the Paradigm screen | All 42 agree. The app shows four decimals for C46 and A28, where the report prints 4.515 and 29.77343506. |

The count of 155 was made with the edition of 30 November, before the 2025 figures changed.

**INDECO's table on p. 6.** One figure in it does not come out of the workbook: real GDP per resident, printed as 135,217 kroner at 1985 prices, with a change of +11,453. The notes are αναρχία.ελ's. The table reproduces one that INDECO published, and both numbers are printed that way on [samgrep3.htm](https://indeco.no/archive/samgrep3.htm). The report keeps INDECO's figures, and its footnote says that the table combines two runs, and that recalculated real GDP per resident is 135,218 (+11,454).

That table takes its figures from two runs of the workbook. Here is its scenario column with both runs recalculated, unrounded enough to tell them apart:

| p. 6, scenario column | Printed | Exact 1.50 % run, +48.193 bn | 48.23 bn run | Belongs to |
|---|---:|---:|---:|---|
| Gross fixed investment, NOK bn | 176.84 | 176.807 | 176.844 | 48.23 |
| Employment, work-years | 2,109,870 | 2,109,870.000 | 2,110,122.587 | exact |
| Unemployment rate, % | 1.50 | 1.5000 | 1.4882 | exact |
| **Real GDP per resident, 1985 NOK** | **135,217** | **135,218.264** | **135,232.925** | **exact, but one krone off** |
| Real net product per resident, 1985 NOK | 116,892 | 116,891.831 | 116,905.825 | exact |
| Real private consumption per resident, 1985 NOK | 70,843 | 70,843.260 | 70,852.655 | exact |
| Nominal private consumption per resident, NOK | 90,780 | 90,779.883 | 90,788.615 | exact |
| Growth in real capital, % | 3.62 | 3.619 | 3.620 | either |
| Net financial investment abroad, NOK bn | −6.98 | −6.961 | −6.982 | 48.23 |

So:

- 135,217 does **not** come from the 48.23 bn run. That run gives 135,232.925, which is 16 kroner more.
- It belongs to the exact-target run, like the other figures per resident. Unrounded, that run gives **135,218.264**, which rounds to 135,218. The change is 11,454.222, against the printed +11,453. The +9.25 % holds.
- Why it is one krone short is not established. A run with the investment rounded to 48.19 bn would give 135,217.12, but that run also gives 116,891 for net product per resident, where the table has 116,892.

The app does not show this figure: it is calculated from three cells and the population, as `(C50 + A20) / C53 / A6`.

## 3. Goal seek
**Pass.**

| Evidence | Result |
|---|---|
| In the repository: `node --test tests/engine-goal-seek.test.js` | 53 tests pass, among them +48,192,891,949 kr for 1990 and +115.990339 bn for 2027. |
| In Chrome: Goal seek, Norway 1990, from **Higher rate**, to 1.5 % | Required 155.300892 NOK bn, **+48.192892**. Forward run: 1.5000 %. |
| In Chrome: Goal seek, Norway 2026, from a Scenario with A27 at 4.44577614 %, to 1.5 % | Required 1,130.990339 NOK bn, **+115.990339**. Forward run: 1.5000 %. |

## 4. Each task can be completed
**Open.** A script has done the five sheets with numbers in Chrome and got the expected numbers, which shows that the sheets were right. It says nothing about whether a person finds their way. PF fills this in:

- [ ] Sheet 1, print, change, print again
- [ ] Sheet 2, let goal seek find the investment
- [ ] Sheet 3, one point off the margin, with the equations
- [ ] Sheet 4, the walkthrough
- [ ] Sheet 5, one billion more, with and without the tax
- [ ] Sheet 6, the layout and the display settings: header, menu, tabs, Working on, one selection, width and size, colours, the foot, the four switches, the introductions and the ⓘ buttons, New Study, Forget this browser’s data, the printed Comparison
- [ ] Sheet 7, choose, make and export a Paradigm: the start screen, New Paradigm empty and as a copy, export and re-import, the Comparison’s three steps
- [ ] Sheet 8, import a spreadsheet: INDECO’s three `.xls` files straight from indeco.no, and a changed copy with its warning

### The equations
The vision promises "each equation and argument beside the numbers". The arguments were there when the rest of this document was checked. The equations were added after it, in their own pull request, and this is what was checked for them on 17 December 2026. It does not replace sheet 3.

| Evidence | Result |
|---|---|
| In the repository: `node --test tests/equations.test.js` | 289 tests pass. Every formula in the model specification is shown in the app: 45 with their equation, and the 3 that return text with their formula and a note that there is no equation. |
| In the repository: the same file | Every equation is read back from the page as MathML, calculated with the values of each workbook, and comes to the value stored in it, to one part in a billion. That includes the 18 equations from the NBM report (6 it prints and 12 it states in words, for 16 cells). The other 29 cells have their equation written from the workbook formula, and say so. |
| In Chrome 157: the equations shown, on Paradigm, Scenario, Goal seek, Sweep and Comparison | The equations are beside the numbers on all five, drawn in MathML by the browser. An open equation stays open when the results are recalculated. No errors in the console. |
| In Chrome: the accessibility tree, in English and in Norwegian | An equation is there as a sentence, for example *Employment equals open bracket …* and *Sysselsetting er lik parentes …*. The MathML is not, so nothing is read twice. An equation opens with Enter, and Tab goes on to it. |
| In Chrome: at 320 px, with every equation open, on the same five screens | The page does not scroll sideways. |
| Every screen without the equations, compared by a script with `main` at `eadf5ad`: 120 pages, in both languages | Identical. |

Not run for the equations: a screen reader (sheet 3 asks for it, if you have one), Firefox, Safari, and axe. The axe run under 7 below is from before the equations were added.

## 5. Save, close, reopen, print
**Pass**, in Chrome. Safari is deferred, and Firefox was not run.

| Evidence | Result |
|---|---|
| In Chrome: make a Scenario, put six columns in the Comparison, print, save the Study file. Quit Chrome. Open the file in a Chrome with an empty profile and print again. Start the first Chrome again and print a third time. Each of the four ways of showing the numbers that there were then, both languages. | 24 PDFs. In all 8 combinations the three PDFs have identical text, and every one of the 30 numbers in the print preview is in the PDF, in order. |
| In the repository: `node --test tests/persistence.test.js tests/report.test.js` | 249 tests pass. |

## 6. Norwegian
**Pass.** This says that the switch works. It does not say that the Norwegian is good: that is the [review](norwegian-review.md), which is still to be done.

| Evidence | Result |
|---|---|
| In Chrome: 67 states of the app, in each of the four ways of showing the numbers that there were then, each read in English and in Norwegian | 5,363 numbers the same, 4,285 labels compared, no label left in English. The only texts that read the same in both are names that are the same in both, such as NBM Simulator, NBM1, Scenario, EN and NO. |
| In the repository: `node --test tests/language-switch.test.js` | All pass. |

## 7. Scorecard and WCAG
**Fail.**

### OpenSSF Scorecard
Six open findings on `main` at `7425b69`, from `gh api 'repos/AFH-PF/nbm-simulator/code-scanning/alerts?state=open&tool_name=Scorecard'`:

| Finding | Score | What Scorecard says | Fix, or reason to leave it |
|---|---:|---|---|
| Security-Policy | 4 | The policy has no link in it | **Fixed in this pull request.** `SECURITY.md` links the private reporting form. The finding stays open until Scorecard has run on `main` after the merge. |
| SAST | 0 | No static security analysis is run | **Fix.** Switch on CodeQL for JavaScript, under Settings, Code security, default setup. Free for a public repository, and nothing is added to the code. It is a new tool, so it is PF's decision. The score rises as new commits are scanned. |
| Fuzzing | 0 | No fuzzer found | **Leave for version 1.** There is no server, and what reads untrusted files (CSV and spreadsheet import, Study files) validates its input and has negative tests, among them spreadsheets with bytes changed at random. Passing means a new development dependency such as fast-check. |
| Code-Review | 0 | 0 of 22 changes were approved by another account | **Leave.** GitHub does not let the author of a pull request approve it, and this project has one maintainer, who reviews and merges. It changes when a second person reviews. |
| Maintained | 0 | The repository is less than 90 days old | **Leave.** Nothing can be done but wait. It clears by itself around 16 March 2027. |
| CII-Best-Practices | 0 | No OpenSSF Best Practices badge | **Leave until after launch.** It is a self-certification questionnaire at bestpractices.dev, for PF to answer, and it asks about things that launch settles, such as releases. |

### WCAG 2.2 AA
Measured in Chrome, with no findings:

| Success criterion | What was checked |
|---|---|
| 1.4.3 Contrast (minimum) | 3,513 texts, in 22 states of the app |
| 1.4.11 Non-text contrast | The borders of 92 fields, in 20 states. Borders only. |
| 2.5.8 Target size (minimum) | 997 targets, in 42 states, desktop and 320 px |
| 4.1.2 Name, role, value | 521 controls have a name, in 22 states |
| 1.4.12 Text spacing | 20 states, with the spacing the criterion prescribes |
| 1.4.10 Reflow | 20 states at 320 px: the page does not scroll sideways. See the row of screens, below. |
| 2.1.1, 2.1.2 Keyboard | Tab reaches every control on all seven screens and leaves again |
| 2.4.1 Bypass blocks | The skip link works |
| 2.4.7, 2.4.11 Focus visible, not obscured | At every Tab stop |
| 3.1.1 Language of page | `lang` follows the language switch |

The check found five things to fix. They are fixed in the same pull request as this document, each in its own commit:

| Success criterion | Was | Now | Kept by |
|---|---|---|---|
| 1.3.1 Info and relationships | The unit beside a field was not announced with it, nor the "Changed. In NBM1: …" note under it | Both are the field's description | `tests/accessibility.test.js` |
| 2.4.2 Page titled | The page title was the name of the app on every screen | Each screen has its own, such as "Goal seek – Cogrips-NBM" | `tests/accessibility.test.js` |
| 2.4.3 Focus order | Deleting the last Scenario of a Paradigm dropped the focus to the top of the page | The focus goes to **New Scenario** | `tests/accessibility.test.js` |
| 3.3.1 Error identification | A goal seek target that was not a number got an error message, but the field was not marked | The field is `aria-invalid` and described by the message | `tests/accessibility.test.js` |
| 4.1.3 Status messages | New results on Scenario, Goal seek and Sweep were not announced | A live region says what the new result is | `tests/accessibility.test.js` |

### axe
[axe-core](https://www.npmjs.com/package/axe-core) 4.14.1, run once on 17 December 2026, with the fixes above in place. The package was downloaded from the npm registry to a folder outside the repository and checked against its published integrity hash, `sha512-FHfa+lmNjQZfJz1q8wKqIDwC6DExcHt/pkjNQb09a3NPjCKg2rhu5qb2S4r76ASyFNNtuFooJpZe37OgudVGtQ==`. It is not a dependency of the project.

It ran in Chrome 157 at 1400 px on every screen there was, in each of the four ways of showing the numbers that there were then and both languages, 50 runs. Every section that folds was opened first. Rules: the tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa` and `best-practice`.

| Result | Rule | Where |
|---|---|---|
| **No violations of WCAG A or AA** | all of them | all 50 |
| Best practice, not a WCAG failure | `heading-order`: a heading level is skipped | Goal seek and Comparison, every time, in both languages (16 runs) |
| Best practice, not a WCAG failure | `region`: content outside any landmark | The "Norwegian awaiting review" notice, on every screen in Norwegian (25 runs) |
| For a person to look at | `color-contrast` (1.4.3): axe could not decide | 28 runs, 136 elements. 56 are symbols with no letters in them, such as operators and ⚑. 80 are labels inside the SVG charts, where axe cannot work out the background. |

### Still open
- **3.3.1, a gap.** On Sweep, a value that cannot be read gets an error message, announced as an alert, but the field is not marked `aria-invalid`.
- **1.4.10, to judge.** At 320 px the row of screens is 651 px wide in a 305 px box, and slides sideways. That is how it was designed. An auditor may want it to wrap.
- The two best-practice findings from axe, above.

### Not run
- A screen reader. That the right text reaches Chrome's accessibility tree and live region is checked. Nobody has listened to it.
- Safari: deferred by PF. Firefox, and real phones: not run.
- The criteria that take judgement, such as whether headings and labels are good enough (2.4.6).

## The published copy
For PF, in a private window, after the first run of **Publish** ([software notes](software.md#4-turn-it-on)).

- [ ] Published at <https://afh-pf.github.io/nbm-simulator/>: language switch, a Scenario kept after reload, a PDF reference opens at its page

## Manual spot checks against the workbooks in LibreOffice
For PF. Work on a copy of the file in `data/workbooks/`; never save over the original. Inputs are in column A, results in column C, sheet `NBM`. Money cells are in kroner, A27 and A28 are fractions.

- If a value does not update, press Ctrl+Shift+F9.
- The workbooks show few decimals: C46 reads `11.30` and C53 reads `1.27`. To see the digits below, select the cell, press Ctrl+1 and give it six decimal places. Negative numbers are in brackets.
- Start each group from the workbook as opened.
- In the app, choose **Exact** under **Digits**, make a new Scenario on the Paradigm and type what is in the third column. The app takes rates in per cent and money in NOK bn.

The expected values were recalculated with the engine, and read from LibreOffice 26.8.3 by script, on 17 December 2026 (rows 19–21 on 18 December, from INDECO's current file). Tick a row when all three agree: the value here, LibreOffice and the app.

### `NBM1.xls`, Norway 1990

| | # | Set in the workbook | Type in the app | Read | Expected |
|---|---:|---|---|---|---:|
| ☐ | 1 | nothing, as opened | nothing | C46 unemployment rate | 11.3017 % |
| ☐ | 2 | nothing, as opened | nothing | C44 employment | 1,899,918.005 work-years |
| ☐ | 3 | nothing, as opened | nothing | C45 unemployment | 242,081.995 work-years |
| ☐ | 4 | nothing, as opened | nothing | C50 nominal net product | 567,722,000,000 kr |
| ☐ | 5 | nothing, as opened | nothing | C53 price level of the net product | 1.269118 |
| ☐ | 6 | A27 = 0.0688 | A27: 6.88 | C46 | 16.8146 % |
| ☐ | 7 | A27 = 0.0688 | A27: 6.88 | C53 | 1.353227 |
| ☐ | 8 | A27 = 0.0688, A18 = 155300891949 | A27: 6.88, A18: 155.300891949 | C46 | 1.5000 % |
| ☐ | 9 | A27 = 0.0688, A18 = 155300891949 | A27: 6.88, A18: 155.300891949 | C50 | 636,568,988,499 kr |
| ☐ | 10 | A27 = 0.06, A18 = 157108000000 | A18: 157.108 | C46 | -4.5872 % (the app also warns) |
| ☐ | 11 | A27 = 0.06, A18 = 157108000000 | A18: 157.108 | C45 | -98,258.128 work-years |

Rows 1–11 are the ones from the brief. The next rows add what they leave untouched: the margin, public consumption and taxes.

| | # | Set in the workbook | Type in the app | Read | Expected |
|---|---:|---|---|---|---:|
| ☐ | 12 | A28 = 0.0774576 | A28: 7.74576 | C46 | 9.9178 % |
| ☐ | 13 | A28 = 0.0774576 | A28: 7.74576 | C44 | 1,929,561.121 work-years |
| ☐ | 14 | A28 = 0.0774576 | A28: 7.74576 | C50 | 567,722,000,000 kr, as in row 4 |
| ☐ | 15 | A12 = 140291000000 | A12: 140.291 | C46 | 10.9839 % |
| ☐ | 16 | A12 = 140291000000 | A12: 140.291 | C54 imports | 245,962,428,571 kr |
| ☐ | 17 | A12 = 140291000000, A11 = 169272000000 | A12: 140.291, A11: 169.272 | C46 | 11.2063 % |
| ☐ | 18 | A12 = 140291000000, A11 = 169272000000 | A12: 140.291, A11: 169.272 | C50 | 568,150,571,429 kr |

### `NBM2025.xls`, Norway 2025

| | # | Set in the workbook | Type in the app | Read | Expected |
|---|---:|---|---|---|---:|
| ☐ | 19 | nothing, as opened | nothing | C46 | 4.5145 % |
| ☐ | 20 | A27 = 0.0423 | A27: 4.23 | C46 | 4.0755 % |
| ☐ | 21 | A27 = 0.0423 | A27: 4.23 | C44 | 2,647,516.442 work-years |

### `NBM2.xls`, preliminary 2026, and the 2027 proposal

| | # | Set in the workbook | Type in the app | Read | Expected |
|---|---:|---|---|---|---:|
| ☐ | 22 | nothing, as opened | nothing | C46 | 4.3897 % |
| ☐ | 23 | A27 = 0.0444577614, A18 = 1130990339000 | A27: 4.44577614, A18: 1130.990339 | C46 | 1.5000 % |
| ☐ | 24 | A27 = 0.0444577614, A18 = 1130990339000 | A27: 4.44577614, A18: 1130.990339 | C53 | 1.029433 |
| ☐ | 25 | A27 = 0.0444577614, A18 = 1130990339000 | A27: 4.44577614, A18: 1130.990339 | C56 net financial investment abroad | 753,632,806,286 kr |
