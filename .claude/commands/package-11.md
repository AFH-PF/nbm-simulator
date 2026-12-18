---
description: "NBM Simulator package 11: Software docs"
argument-hint: "[extra instructions]"
---

# Package 11: Software docs

## Read first
- `CLAUDE.md`
- `sources/step2-vision.md`
- `sources/step3-plan.md`
- `docs/model-spec.md`
- `docs/software.md`
- `design/a/` (the chosen design), if the work touches anything visual.

Where `sources/step3-plan.md` and `CLAUDE.md` disagree, `CLAUDE.md` wins.

## Task
Build package 11: finish `docs/software.md`, so that a developer new to the project can run, test, change and publish it.

## Specifics
- Cover: running it locally, tests and lint, the modules and what each may import, the engine's public functions, the Study state and file format, the CSV layout, adding a language, and publishing `app/` to GitHub Pages.
- Run every command you document and check every path and function name against the code.
- Link to `docs/model-spec.md` for formulas; do not restate them.
- State known limitations plainly, including browsers or assistive technology that have not been tested.
- If the docs and the code disagree, or you find a bug while writing, report it. Do not change behaviour in a docs PR without asking me.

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
