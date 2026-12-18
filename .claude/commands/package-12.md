---
description: "NBM Simulator package 12: Checks"
argument-hint: "[extra instructions]"
---

# Package 12: Checks

## Read first
- `CLAUDE.md`
- `sources/step2-vision.md`
- `sources/step3-plan.md`
- `docs/model-spec.md`
- `docs/software.md`
- `design/a/` (the chosen design). New screens and controls follow its style.

Where `sources/step3-plan.md` and `CLAUDE.md` disagree, `CLAUDE.md` wins.

## Task
Build package 12: go through `sources/step2-vision.md`, section "How we will know version 1 works". Run every automatic check (tests, replication cases, Scorecard, accessibility audit) and write `docs/release-check.md` with pass or fail for each of the seven criteria. Write a one-page task sheet per role for the human testers.

## Specifics
- Every "pass" names the evidence: the command and its result. A check you could not run is "not run", with the reason. Criteria that need a person stay open until a person has done them.
- Report failures; do not fix them in this PR unless I ask.
- If a check needs a tool we do not have (an accessibility checker, for example), ask before installing it.
- Include this section in `docs/release-check.md`, as a checklist for me. Extend it if you see gaps, and recompute the expected values with the engine before you write them down:

### Manual spot checks against NBM1.xls in LibreOffice
Work on a copy of `data/workbooks/NBM1.xls`; never save over the original. Inputs are in column A, results in column C, sheet `NBM`. Money cells are in kroner, A27 is a fraction. If a value does not update, press Ctrl+Shift+F9. For each row, enter the same inputs in the app (Insider role) and compare all three: the value below, LibreOffice and the app.

| # | Set in the workbook | Read | Expected |
|---|---|---|---:|
| 1 | nothing, as opened | C46 unemployment rate | 11.3017 % |
| 2 | nothing, as opened | C44 employment | 1,899,918.005 work-years |
| 3 | nothing, as opened | C45 unemployment | 242,081.995 work-years |
| 4 | nothing, as opened | C50 nominal net product | 567,722,000,000 kr |
| 5 | nothing, as opened | C53 price level of the net product | 1.269118 |
| 6 | A27 = 0.0688 | C46 | 16.8146 % |
| 7 | A27 = 0.0688 | C53 | 1.353227 |
| 8 | A27 = 0.0688, A18 = 155300891949 | C46 | 1.5000 % |
| 9 | A27 = 0.0688, A18 = 155300891949 | C50 | 636,568,988,499 kr |
| 10 | A27 = 0.06, A18 = 157108000000 | C46 | -4.5872 % (the app also warns) |
| 11 | A27 = 0.06, A18 = 157108000000 | C45 | -98,258.128 work-years |

## Rules for every package
- Work on a new branch from an up-to-date `main`.
- Call `validateInputs` before `runModel` on any user or imported input. `app/study/evaluate.js` does this; go through it.
- Warn, never block, on implausible results. Show the numbers as calculated.
- Keep all user-facing text in the `app/i18n/` files. Norwegian model terms come only from the workbook labels and `samgrip2.doc`, with cell or page references; never invent one. Other Norwegian is a draft (`"source": null, "approved": false`), shown with the "Norwegian awaiting review" note. Flag anything unsourced, and never set `approved` to `true` yourself.
- `sources/samgrip2.doc` exists only on the maintainer's machine. Never commit it or copy its text in bulk, link to it as https://www.indeco.no/archive/samgrip2.doc, and keep tests and CI independent of it. If it is missing, say so; do not work from memory of it.
- Keep Study state behind the interfaces in `app/study/`.
- Ask me before adding any dependency, runtime or development, including copied-in libraries.
- Write tests, including negative tests for anything that reads untrusted input.
- Update `docs/user-guide.md` and `docs/software.md` for what you changed.
- Run `node --run test` and `node --run lint` before the PR, and report the results as they are.

Extra instructions for this run, if any: $ARGUMENTS

## Finish
Open a PR to main. Do not merge.
