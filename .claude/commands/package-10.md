---
description: "NBM Simulator package 10: User guide"
argument-hint: "[extra instructions]"
---

# Package 10: User guide

## Read first
- `CLAUDE.md`
- `sources/step2-vision.md`
- `sources/step3-plan.md`
- `docs/model-spec.md`
- `docs/software.md`
- `design/a/` (the chosen design), if the work touches anything visual.

Where `sources/step3-plan.md` and `CLAUDE.md` disagree, `CLAUDE.md` wins.

## Task
Build package 10: finish `docs/user-guide.md`, so that someone who has never seen the model can use every part of the app.

## Specifics
- Check every instruction against the running app. Do not document a feature that is not there; list gaps in the PR.
- Give each role a worked task from start to finish, using the built-in Paradigms.
- Explain Paradigm, Scenario, Comparison and Study once, early, with the meanings in `CLAUDE.md`.
- Cover goal seek, sweeps, saving and opening, importing, printing, and what each warning means.
- The tone should match anarchy.no and indeco.no. Read both if you can; if you cannot, say so. I check the tone in review.
- If the guide is made available in the app or in Norwegian, that text follows the i18n rules below.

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
