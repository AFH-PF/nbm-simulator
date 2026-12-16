# Step 3: Build plan for the NBM Simulator (approved by Perry, 2026-12-16)

Builds on [step1-project.md](step1-project.md) and the approved [step2-vision.md](step2-vision.md). Usages: [../sources/nbm-cogrips/usages.md](../sources/nbm-cogrips/usages.md).

## How we work
- One Claude Code CLI session per package. Each session works on its own branch and ends with a pull request (PR). Perry reviews every PR before it is merged.
- Phases end at a checkpoint. Work continues only after Perry says "go".
- Claude Code reads `CLAUDE.md` in the repository at the start of every session, so the project rules are written there once (package 0).
- Sources are published with the code (Perry confirmed 2026-12-16): the three workbooks in `data/workbooks/`, and the seminar, notes PDFs and plan files in `sources/`.

## Who does what
| # | Package | Who | Perry's part |
|---|---|---|---|
| 0 | Setup | Together | Create the GitHub repo and its settings |
| 1 | Model spec | Together | Approve the spec (with Østmoe if possible) |
| 2 | Engine | Claude | Run tests, read results |
| 3 | Goal seek, sweeps | Claude | Confirm 115.99 and 48.193 bn |
| 4 | Study data | Claude | Review |
| 5 | UI/UX design | Together | Choose mock-up, set look and feel |
| 6 | Views | Claude | Try them against the mock-up |
| 7 | Role content | Together | Approve the political-economic arguments |
| 8 | Languages | Together | Check Norwegian AFTER launch. Until then every Norwegian term is taken word for word from samgrip2.doc and the workbook labels, with page references; anything unsourced is flagged, never invented; the UI shows "Norwegian awaiting review" |
| 9 | PDF report | Claude | Review |
| 10 | User guide | Together | Check tone matches anarchy.no and indeco.no |
| 11 | Software docs | Claude | Skim |
| 12 | Checks | Together | Find one tester per role |
| 13 | Launch | Perry | Turn on Pages, add links on αναρχία.ελ and indeco.no |

## Phases and checkpoints
| Phase | Packages | Checkpoint (Perry says "go") |
|---|---|---|
| 1 Foundations | 0, 1 | Model spec approved |
| 2 Engine | 2, 3 | All 45 results per workbook and both goal-seek figures match |
| 3 Design | 5 | Mock-up chosen |
| 4 Build | 4, 6, 7, 8, 9 (10, 11 alongside) | Role content and its arguments approved |
| 5 Check and launch | 12, 13 | Four role testers pass, then Perry publishes |

## Before the first session (Perry)
1. Create an empty public GitHub repository, for example `nbm-simulator`, and clone it.
2. In the clone, create `data/workbooks/` and copy NBM1.xls, NBM2.xls, NBM2025.xls into it.
3. Create `sources/` and copy the seminar (Cogrips_Seminar_Source.pdf, samgrip2.doc), the notes PDFs and `usages.md` into it, plus `step1-project.md`, `step2-vision.md` and this plan.
4. Open a terminal in the clone and run `claude`.

## Copy-paste prompts for Claude Code CLI

### Package 0: Setup
```
Read sources/step1-project.md, sources/step2-vision.md and sources/step3-plan.md.
Set up this repository for the NBM Simulator. Create on a new branch:
- LICENSE with the full GNU AGPL v3 text, and a NOTICE crediting J. H. Østmoe (NØI-INDECO) as author of the NBM model and data, published with permission.
- .gitignore for build output and local files (sources/ and data/ are committed).
- sources/README.md listing each source file with author, date and the permission note.
- SECURITY.md, CONTRIBUTING.md, CODE_OF_CONDUCT.md.
- A GitHub Actions workflow for OpenSSF Scorecard, and one that runs tests and lint on every PR. Pin actions by commit hash and give workflows least-privilege permissions.
- CLAUDE.md with the project rules: browser-only HTML5/CSS3/JavaScript with no server and no tracking; separate modules for model engine, study data, views and language text; the vocabulary Paradigm, Scenario, Comparison, Study; the role switcher Insider, Academic, Student, Public; the core contains exactly the workbook formulas and extensions are labelled plug-ins; all user-facing text in language files; follow the OpenSSF Security-Focused Guide for AI Code Assistant Instructions; no new dependency without asking me; every change through a PR.
Propose the folder structure first and wait for my OK before creating files. Then open a PR.
```

### Package 1: Model spec
```
Read CLAUDE.md. Extract the model from data/workbooks/NBM1.xls, NBM2.xls and NBM2025.xls, sheet "NBM": every input (cells marked <--), every formula and every calculated result, with cell address, Norwegian label exactly as written, English name, unit and value in each workbook.
Use sources/NBM_Economic_Report.pdf (p. 16 variable table) and the seminar samgrip2.doc for meanings and page references. Take Norwegian terms word for word from the sources; flag anything you cannot source.
Write docs/model-spec.md (equations in plain notation, one section per formula, with seminar page refs) and test fixtures in tests/fixtures/ (inputs and expected results per workbook, JSON).
Report any formula that differs between the three workbooks. Open a PR.
```
CHECKPOINT: Perry approves docs/model-spec.md.

### Package 2: Engine
```
Read CLAUDE.md and docs/model-spec.md. Write the model engine as a pure JavaScript module (no DOM, no dependencies): input object in, all results out, in the same order as the workbook formulas.
Write tests that check all 45 numeric results of each workbook against tests/fixtures to full precision, and the published cases in sources/NBM_Economic_Report.pdf pp. 5-7, 8-9, 11 and 15. Show me the test output. Open a PR.
```

### Package 3: Goal seek and sweeps
```
Read CLAUDE.md. Add to the engine: (1) goal seek: choose a target result and value and an instrument input, solve for the instrument (use the closed form where the model allows it, otherwise a bracketed numeric solver), forward and inverse runs; (2) sensitivity sweep over a list or range of one input.
Tests: 1.50% unemployment from NBM1 at rate 0.0688 needs 48,192,891,949 NOK extra investment; from NBM2 at rate 0.0444577614 it needs 115.990339 bn. Open a PR.
```
CHECKPOINT: all engine tests pass.

### Package 5: UI/UX design
```
Read CLAUDE.md and sources/step2-vision.md. Design the UI before building it. Make three static, clickable HTML mock-ups of the main screens: Paradigm view with field list, Scenario editor, Comparison (pivot-style table and chart), Study and print. Include the role switcher and language switch, responsive from phone to desktop, minimalist, WCAG 2.2 AA. Use only the NBM1 numbers. Put them in design/ and explain the differences. Open a PR.
```
CHECKPOINT: Perry chooses a mock-up.

### Packages 4, 6-11 (Build)
Run one at a time, each in a new session, starting with:
```
Read CLAUDE.md, sources/step2-vision.md, sources/step3-plan.md and the chosen mock-up in design/. Build package <number and name> as described in the plan and vision. Write tests, update the user guide (package 10) and software docs (package 11) for what you changed, and open a PR.
```
Extra lines per package:
- 4 Study data: "Studies save to the browser and to a JSON file, reopen without change, and new Paradigms import from CSV or a spreadsheet in NBM layout. Validate every imported value."
- 7 Role content: "Draft explanations from the seminar and the reports with page references. Mark every political-economic claim for my approval."
- 8 Languages: "English and Norwegian language files. Norwegian terms word for word from samgrip2.doc and the workbook labels, with a glossary of sources. Flag unsourced terms. Show 'Norwegian awaiting review'."
- 9 PDF report: "Print a Study to PDF through the browser's print, with a print stylesheet; numbers identical to the screen."
CHECKPOINT: Perry approves the role content.

### Package 12: Checks
```
Read CLAUDE.md and sources/step2-vision.md, section "How we will know version 1 works". Run every automatic check (tests, replication cases, Scorecard, accessibility audit) and write docs/release-check.md with pass or fail for each of the seven criteria. Write a one-page task sheet per role for the human testers. Open a PR.
```
CHECKPOINT: four role testers pass.

### Package 13: Launch (Perry)
Turn on GitHub Pages for the main branch, tag version 1.0, and add the links on αναρχία.ελ and indeco.no. After launch, check the Norwegian language file.

## Next
Lesson reflection, then lessons 8-12 reuse this plan.
