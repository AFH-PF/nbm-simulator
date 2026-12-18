---
description: "NBM Simulator package 8: Languages"
argument-hint: "[extra instructions]"
---

# Package 8: Languages

## Read first
- `CLAUDE.md`
- `sources/step2-vision.md`
- `sources/step3-plan.md`
- `docs/model-spec.md`
- `docs/software.md`
- `design/a/` (the chosen design). New screens and controls follow its style.

Where `sources/step3-plan.md` and `CLAUDE.md` disagree, `CLAUDE.md` wins.

## Task
Build package 8: complete the English and Norwegian language files. Norwegian terms word for word from `samgrip2.doc` and the workbook labels, with a glossary of sources. Flag unsourced terms. Show "Norwegian awaiting review".

## Specifics
- Start from what exists in `app/i18n/`: sourced labels, unapproved drafts, and entries with `"text": null` that have no Norwegian yet.
- Write `docs/glossary.md`: each Norwegian model term, its English name, and its source as a workbook cell or a `samgrip2.doc` page. List unsourced terms in a separate section for me.
- The existing test checks sourced terms against `docs/model-spec.md`. Terms sourced from `samgrip2.doc` need a check that runs in CI without that file, such as against the glossary. Do not weaken the existing check.
- Give me the drafts awaiting approval as one table (key, English, Norwegian) that I can review without reading JSON.
- Switching language changes every label and no number, apart from the decimal comma and digit grouping. Test that.
- Adding a language must not require a code change. Test that.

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
