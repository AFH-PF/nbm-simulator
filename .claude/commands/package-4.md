---
description: "NBM Simulator package 4: Study data"
argument-hint: "[extra instructions]"
---

# Package 4: Study data

## Read first
- `CLAUDE.md`
- `sources/step2-vision.md`
- `sources/step3-plan.md`
- `docs/model-spec.md`
- `docs/software.md`
- `design/a/` (the chosen design), if the work touches anything visual.

Where `sources/step3-plan.md` and `CLAUDE.md` disagree, `CLAUDE.md` wins.

## Task
Build package 4: Studies save to the browser and to a JSON file, reopen without change, and new Paradigms import from CSV in NBM layout. Validate every imported value.

## Specifics
- Implement the existing interface in `app/study/persistence.js`. Save, Open and Import are already wired to its `can` flags. If a view has to change, say which and why in the PR.
- Import a new Paradigm from **CSV in NBM layout**. Document the layout in the user guide and include an example file that imports cleanly.
- **Spreadsheet import (.xls/.xlsx) only if I approve a library.** Do not start it, add a library or write a parser for it before I have said yes. If you want to propose one, give its name, licence, size and maintenance state, and finish CSV without waiting.
- Treat Study and CSV files as untrusted: check size, type, shape, version, ids, cell addresses and every number before anything reaches the store. A file that fails changes nothing.
- A file that cannot be read or has invalid values is rejected with a translated message. A valid file that gives implausible results is imported, with warnings.
- Test that save, close and reopen gives identical inputs and identical results.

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
