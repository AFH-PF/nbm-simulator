# Step 2: Vision for the NBM Simulator (approved by PF, 2026-12-16)

Builds on [step1-project.md](step1-project.md). Usages behind this vision: [../sources/nbm-cogrips/usages.md](../sources/nbm-cogrips/usages.md).

## Vision in one paragraph
The NBM Simulator is a free, open-source (AGPL) web app that runs entirely in the browser, with no login and no server. In it, anyone can open J. H. Østmoe's National Budgeting Model, see every input and calculated field, and test a policy idea. Examples: "what does a one-point lower profit margin do to employment?" or "how much investment gives 1.50% unemployment at a 2% real rate?" Researchers can compare paradigms and scenarios side by side, and save, share and print the result as a report. The model core reproduces the three original workbooks exactly. Everything beyond them is added later as clearly labelled extensions.

## Vocabulary (used in screens, code and documents)
- **Paradigm:** a complete baseline economy with all its inputs. Built in: NBM1 (1990, 1985 prices), NBM2025 (2025), NBM2 (preliminary 2026, 2025 prices). New ones can be added, such as Greece 2025 or US 2024.
- **Scenario:** a set of changes applied to one Paradigm.
- **Comparison:** a side-by-side view of two or more Paradigms or Scenarios.
- **Study:** a saved bundle of Paradigms, Scenarios and Comparisons that can be printed as a report.

## Who it is for: the role switcher
There are no accounts or user groups. A switcher in the browser changes how the same numbers are shown and explained:
| Role | Who | What they get |
|---|---|---|
| Insider | Cogrips authors (INDECO, NACO, αναρχία.ελ) | Speed, goal seek, cell references (A27, C44 ...), exact replication |
| Academic | Economists new to Cogrips | Each equation and argument beside the numbers, with seminar page references |
| Student | Learners | Guided walkthroughs, such as the 1990 competition test step by step |
| Public | Journalists, activists, policy people | Plain-language results and charts ready to quote |

## What a researcher can do in version 1
1. Open a built-in Paradigm and read its national budget, including the three balance checks (expenditure, capacity, demand needed for full employment).
2. Create a Scenario by changing any of the 19 arrow-marked inputs, and see all results recalculate at once.
3. **Goal seek:** set a target (for example 1.50% unemployment) and solve for an instrument (for example gross fixed investment). Show both the forward and the inverse run.
4. **Sensitivity sweep:** run one input over a list or range (for example margin 0.25 / 0.2977 / 0.35) and see a table and chart.
5. Compare Paradigm with Paradigm, Paradigm with Scenario, and Scenario with Scenario, with differences and the inputs that changed. Views follow the Power Query, Power Pivot and Power View idea: a field list, pivot-style tables and charts.
6. Read each result with the Paradigm's political-economic argument (margins, the interest rate working two ways, who chooses the targets).
7. Replicate the published cases in the NBM report and the Norwegian 2027 budget report.
8. Build a new Paradigm by importing a spreadsheet or CSV laid out like the NBM workbook.
9. Save a Study in the browser session, store it locally as a file, reopen it, and print it to PDF.
10. Switch between English and Norwegian.

## Design principles
- **Core plus extensions:** the core is exactly the 48 workbook formulas, tested against the .xls files. Extensions (cost pass-through, market-power and scale split, the β rule from the US Fed report) come later as plug-ins, always labelled as not part of Østmoe's original.
- **Browser only:** HTML5, CSS3 and JavaScript; responsive and minimalist; works offline. No accounts, no server, no tracking.
- **Separate layers:** model engine, Study data, views and language text are separate modules.
- **Modular languages:** all text lives in language files. English and Norwegian in version 1; a new language means adding one file and the guide in that language, with no code change.
- **Secure, open development:** OpenSSF practices for AI-assisted development, AGPL, a public record of every change.
- **Visible sources:** every number can show its cell, formula and source page.

## Not in version 1
Accounts, servers or cloud storage; several people editing one Study; automatic data download (SSB, Eurostat, ECB); the IMAS employment model; household examples and the political map; the extensions above; languages other than English and Norwegian.

## How we will know version 1 works
1. All 45 numeric results in each of the three workbooks match the .xls values.
2. The app reproduces the NBM report's published cases at the precision shown: the 1990 competition, spending and matched-tax tests (p. 15), the 1990 rate-and-investment case (pp. 5-7), 2025 vs 2026 (pp. 8-9), and the 2027 proposal (p. 11).
3. Goal seek finds NOK 115.99 bn (2027 proposal) and NOK 48.193 bn (1990 case) for 1.50% unemployment.
4. In each role, a test user completes that role's own task (for example, the Student finishes the 1990 competition walkthrough).
5. A Study saved, closed, reopened and printed to PDF shows the same numbers.
6. Switching to Norwegian changes every label and no number.
7. The repository passes OpenSSF Scorecard checks, and the screens meet WCAG 2.2 AA.

## Where it lives
The code is in a public GitHub repository under AGPL, with a reference copy on GitHub Pages. αναρχία.ελ and indeco.no link to it or embed it. PF maintains it and accepts contributions. There is no deadline for version 1.

## Next
Step 3: break the work into tasks, decide which are PF's, Claude's or shared, and write the plan, with copy-paste prompts for Claude Code CLI.

## Amendment, 18 December 2026: display settings instead of the role switcher
PF decided this on 17 December 2026. The text above is left as it was written. Where it differs from what follows, what follows holds.

**Who it is for.** The same people as above, but the app no longer asks which of them a visitor is. The four roles under "Who it is for: the role switcher" are replaced by four switches that anybody can set, and that the browser remembers:

| Switch | Choices | At the start |
|---|---|---|
| Digits | Exact, or Rounded for quoting | Exact |
| Cell addresses | on, off | on |
| Equations | on, off | off |
| Explanations | on, off | on |

The switches change how the numbers are shown and explained, never the numbers. There is one set of explanations, and the claims in it are those PF has approved. The guided walkthrough has a screen of its own, the seventh, **Learn**, open to everybody.

**Criterion 4** under "How we will know version 1 works" now reads: each task can be completed. The [tester guide](../docs/tester-guide.md) has the tasks.
