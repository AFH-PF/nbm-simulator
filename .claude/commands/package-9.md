---
description: "NBM Simulator package 9: PDF report"
argument-hint: "[extra instructions]"
---

# Package 9: PDF report

## Read first
- `CLAUDE.md`
- `sources/step2-vision.md`
- `sources/step3-plan.md`
- `docs/model-spec.md`
- `docs/software.md`
- `design/a/` (the chosen design). New screens and controls follow its style.

Where `sources/step3-plan.md` and `CLAUDE.md` disagree, `CLAUDE.md` wins.

## Task
Build package 9: print a Study to PDF through the browser's print, with a print stylesheet. Numbers identical to the screen.

## Specifics
- Build on the Study screen and its print preview in `app/views/screens/study.js`. Use the browser's print; no PDF library.
- The report contains what is ticked under "Include in report", and nothing else.
- Warnings are printed with the results they belong to, and do not depend on colour alone.
- The "Norwegian awaiting review" note appears on a Norwegian report.
- Check real output, not only the preview: A4, one and several pages, many Scenarios, long names, all four roles, both languages. Tables, rows and charts must not be cut off or split badly.
- Test that the numbers in the report are the same as on screen for the same role and language.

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
