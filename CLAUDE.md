# Cogrips-NBM: project rules

An open-source (AGPL v3) web app that lets people run J. H. Østmoe's National Budgeting Model in the browser. Background: `sources/step1-project.md`, `sources/step2-vision.md`, `sources/step3-plan.md`.

## Platform
- Browser only: HTML5, CSS3 and JavaScript. No server, no accounts, no tracking, no analytics.
- Must work offline. Load no scripts, fonts, styles or data from other hosts at runtime.
- Responsive and minimalist. Screens meet WCAG 2.2 AA.

## Architecture
Keep the model engine, study data, views and language text in separate modules. Folders are created by the package that first needs them.

| Folder | Module | May import |
|---|---|---|
| `app/engine/` | Model engine: workbook formulas, goal seek, sweeps. Pure JavaScript, no DOM. | nothing outside itself |
| `app/study/` | Study data: Paradigms, Scenarios, Comparisons, Studies; save and import. | `engine` |
| `app/views/` | Screens, header, display settings, charts, print. | `engine`, `study`, `i18n`, `app/version.js` |
| `app/i18n/` | Language text, one file per language. | nothing outside itself |
| `app/plugins/` | Extensions beyond the workbooks. | `engine` |

Only `app/` is meant to be served as the website. Tests go in `tests/`, documentation in `docs/`, mock-ups in `design/`.

## Vocabulary
Use these words, with these meanings, in screens, code and documents:
- **Paradigm**: a complete baseline economy with all its inputs.
- **Scenario**: a set of changes applied to one Paradigm.
- **Comparison**: a side-by-side view of two or more Paradigms or Scenarios.
- **Study**: a saved bundle of Paradigms, Scenarios and Comparisons that can be printed as a report.

## Display settings
Four switches, remembered in the browser: **Digits** (Exact or Rounded for quoting), **Cell addresses**, **Equations** and **Explanations**. They start as Exact, on, off and on. A setting changes how the numbers are shown and explained, never the numbers themselves, and there is one set of explanations for everybody.

## Core and extensions
- The core contains exactly the workbook formulas, tested against the `.xls` files in `data/workbooks/`. Do not add, simplify or "correct" a formula in the core. If a workbook looks wrong or the workbooks disagree, report it.
- Everything beyond the workbook formulas is a plug-in in `app/plugins/`, labelled in the UI as not part of Østmoe's original. The core never imports a plug-in.

## Text and languages
- All user-facing text lives in the language files in `app/i18n/`, including errors, chart labels, tooltips and accessibility labels. No hard-coded UI strings.
- English and Norwegian in version 1. Adding a language must not require a code change.
- Norwegian model terms are taken word for word from the seminar note and the workbook labels, with page or cell references. Flag anything unsourced; never invent a model term.
- Norwegian for interface words that are not model terms (for example *Goal seek*, *Save Study file*) may be drafted and flagged as unsourced. Drafts are shown, marked "Norwegian awaiting review", until the maintainer has approved them.
- Numbers in Norwegian use a decimal comma (`11,30`). Only the formatting changes, never the value.
- The UI shows "Norwegian awaiting review" until the maintainer has checked it.

## Security
Follow the [OpenSSF Security-Focused Guide for AI Code Assistant Instructions](https://best.openssf.org/Security-Focused-Guide-for-AI-Code-Assistant-Instructions). As it applies here:
- Treat all external input as untrusted, including imported spreadsheets, CSV and Study files and URL parameters. Validate type, format, range and size before use.
- Prevent XSS: render data with `textContent` or equivalent safe DOM APIs. Never put untrusted data into `innerHTML`. No `eval`, `new Function` or inline event handlers. Use a restrictive Content Security Policy (as a `<meta>` tag, since there is no server).
- Keep user data on the device. Collect nothing.
- Never put secrets or personal data in code, tests, fixtures, workflows or commits.
- Fail safely, with error messages that do not expose internals.
- Write tests for security-relevant code, including negative tests.
- GitHub Actions: pin every action to a full commit SHA, set `permissions` to the least each job needs, and keep secrets out of workflow files.
- Review your own output for bugs and vulnerabilities before opening a PR, and fix what you find.

## Dependencies
- No new dependency, runtime or development, without asking the maintainer first. This includes CDN scripts and copied-in libraries.

## Workflow
- Every change goes through a PR from its own branch. Never push to `main`. The maintainer reviews and merges.
- Never merge a PR or push to main; only PF merges.
- Before opening a PR, run `node --run test` and `node --run lint` and report the results as they are.

## Sources that stay local
`sources/Cogrips_Seminar_Source.pdf` and `sources/samgrip2.doc` contain private correspondence. They exist only on the maintainer's machine and are gitignored. Never commit them, never `git add -f` them, and never copy their text in bulk or any personal data from them into the repository, a PR or an issue. Cite the seminar by title, author and page as shown in `sources/README.md`. Tests and CI must not depend on these files. (`sources/step3-plan.md` predates this decision where it says they are published.)
