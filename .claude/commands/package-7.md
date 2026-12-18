---
description: "NBM Simulator package 7: Role content"
argument-hint: "[extra instructions]"
---

# Package 7: Role content

## Read first
- `CLAUDE.md`
- `sources/step2-vision.md`
- `sources/step3-plan.md`
- `docs/model-spec.md`
- `docs/software.md`
- `design/a/` (the chosen design). New screens and controls follow its style.

Where `sources/step3-plan.md` and `CLAUDE.md` disagree, `CLAUDE.md` wins.

## Task
Build package 7: replace the placeholder explanations for Insider, Academic, Student and Public on every screen. Draft them from the seminar and the reports in `sources/`, with page references.

## Specifics
- **Mark every political-economic claim for my approval.** Put them in `docs/role-content-review.md`: an id, the exact text, the screen and role it appears in, the seminar page reference, and an empty "Approved" box. A claim with no seminar page is flagged as unsourced, not given a likely-looking page.
- Keep what the source says, what the model calculates and what is your own wording distinguishable. Do not attribute to Østmoe anything that is not in the sources.
- Unapproved claims are visibly marked as drafts in the app.
- Explanations must stay true when someone edits the inputs. Take any number in them from the current results; do not write it into the text.
- A role changes how numbers are explained, never the numbers. Test that.
- The Student role includes the 1990 competition walkthrough, completable from start to finish.
- In the PR description, list the claims you are least sure of first.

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
