# UI mock-ups

Three static, clickable proposals for the NBM Simulator (package 5).

> **Decision (maintainer, 2026-12-16): build from A, Workbench** (changed from C, Guide, the same day). It is the starting point, not a frozen design: the maintainer will propose UI/UX features while working with it. B and C are kept for reference. The comparison and recommendation below were written before the choice.

| | Mock-up | Idea in one line |
|---|---|---|
| **A** | [Workbench](a/index.html) | The workbook, made usable: everything visible, dense, organised around fields. |
| **B** | [Report](b/index.html) | The economic report, made interactive: organised around reading an argument. |
| **C** | [Guide](c/index.html) | Five questions, asked in order: organised around the task, designed for a phone first. |

## How to look at them

Open `design/a/index.html`, `design/b/index.html` or `design/c/index.html` in a browser, straight from disk. (GitHub shows the source, not the page, so check out the branch first.) No build step, no server, no network.

They are HTML and CSS only, with no JavaScript. Screens, roles and language are switched with radio buttons. Fields and buttons do not calculate or save.

A five-minute tour that shows the differences, in any of the three:

1. **Paradigm.** Switch *View as* from Insider to Public and back. The numbers stay; precision, cell references and the explanation change.
2. **Scenario.** Choose *3. Investment +50 bn* to see the warning for an implausible result.
3. **Goal seek.** Change the instrument from private investment to fixed imports. Same question, but now the answer is negative imports.
4. **Comparison.** Switch the table to *Difference from NBM1*, and the chart to net financial investment abroad.
5. **Study.** Press Ctrl+P (Cmd+P) on this screen. Only the report prints, on one A4 page.
6. Switch **Language** to NO, and narrow the window to phone width.

## How they differ

| | A: Workbench | B: Report | C: Guide |
|---|---|---|---|
| Organised around | Fields and cells | Sentences and tables | Questions and steps |
| Navigation | Left rail; scrolling tab strip on a phone | Chapter tabs under the masthead | Five numbered steps; left rail on desktop |
| Desktop layout | Three panes: navigation, work, explanation | One reading column with margin notes | One column of cards beside the rail |
| Phone layout | Panes stack; explanation last | Margin notes move above the text | Close to its native form |
| Paradigm view | Headline strip, balance checks, grouped field tables | A summary sentence, "Does it add up?", field list as an appendix | Large number tiles, then checks, then all fields |
| Scenario editor | All 19 inputs in a grid, results beside them | Changes as a redline (6.00% → 6.88%), other inputs folded away | Before/after tiles, a slider per changed input, other inputs folded away |
| Goal seek | Spreadsheet-style *Set / To / By changing* | A sentence to complete | Three numbered steps, then the answer |
| Comparison | Field wells, then table, then chart | Table 1, then Figure 1 | Chart first, then table |
| Study | Contents beside the preview | Contents, then the page, like the end of a report | Checklist beside the preview |
| Role explanation appears as | An inspector panel | A margin note | A coach card above the task |
| Best for | Insider | Academic | Student, Public |
| Weakest for | Public: it looks like work | Insider: more scrolling per answer | Insider: the guidance is in the way on the hundredth visit |
| Density | High | Medium | Low |
| Effort to build in package 6 | Medium | Lowest | Highest (sliders, step state, two levels of disclosure) |
| Main risk | Grows into another spreadsheet | Editing feels secondary to reading; prose sentences need care in every language | Sliders invite false precision and need sensible ranges for all 19 inputs |

## Recommendation

**B, with A's Scenario editor for the Insider role.**

The vision's distinctive claim is that each result can be read together with its argument and its source. B is the only one of the three where that is the layout itself and not a panel added to it, its screens and its printed report are nearly the same thing, and it holds up for all four roles. Its weak spot is fast, repeated editing by Insiders, which is what A's input grid does well.

If the priority is instead that journalists and students get somewhere on a phone without help, choose C.

## Common to all three

- **Numbers.** Every figure is output from `app/engine/` run on `tests/fixtures/NBM1.json`:

  | | Change from NBM1 | Unemployment rate |
  |---|---|---:|
  | NBM1 | none | 11.30% |
  | Scenario 1 | return on capital (A27) 6.88% | 16.81% |
  | Scenario 2 | A27 6.88% and private investment (A18) +NOK 48.193 bn (report p. 7) | 1.50% |
  | Scenario 3 | private investment (A18) +NOK 50 bn | −4.59% |
  | Goal seek with A25 | from Scenario 1, solve for fixed imports: NOK −19.718 bn | 1.50% |

- **Roles.** Insider: cell references, high precision. Academic: cell references, equations, page references. Student: a five-step walkthrough, fewer decimals. Public: no cell references, rounded numbers, plain sentences. The explanation texts are placeholders to show placement and length. They are marked as drafts; writing and approving them is package 7.
- **Language.** In NO, model terms are the workbook labels as recorded in [`docs/model-spec.md`](../docs/model-spec.md), capitals included. No Norwegian has been written for these mock-ups: anything without a sourced term stays in English with a dotted underline, under the "Norwegian awaiting review" notice.
- **Unapproved English names** from the spec are marked ⚑.
- **Warning style.** Amber surface, dark text, a triangle icon and the word "Implausible", plus hatching in charts, so it never depends on colour alone. It appears at the result, in the comparison table, on the chart and in the printed report. The number is always shown as calculated.
- **Text in the HTML** is hard-coded because these are mock-ups. In the app it all moves to `app/i18n/`.

## What was checked

Each mock-up was run in headless Chrome at 320, 390, 768, 1024 and 1366 px, in every screen, all four roles and both languages, with each Scenario, goal-seek instrument and table mode (1,080 states in all), for:

- horizontal page scrolling (WCAG 1.4.10; wide tables scroll inside their own region)
- text contrast against its background (1.4.3)
- target size of at least 24 × 24 px (2.5.8)
- form controls without a label
- console and CSP errors, and requests to other hosts
- `NaN` or `undefined` on screen
- the Study printing as one A4 page

That is evidence for WCAG 2.2 AA, not a full audit. **Not checked:** screen readers, Safari or Firefox, 200% text spacing, and testing with people. Those belong in packages 6 and 12. The CSS uses `:has()`, so the mock-ups need a browser from 2024 or later.

## Questions the mock-ups raise

These need a decision before or during package 6, whichever design is chosen.

1. **What counts as implausible?** Nothing in the workbooks or the spec defines it. The mock-ups assume two rules: unemployment below zero, and a solved value below zero for something that cannot be negative. The full list of rules is a modelling decision. They would live outside the core formulas.
2. **Norwegian for the interface itself.** The sources give terms for the model, but none for words like *Goal seek*, *View as* or *Save Study file*. Under the current rule (never invent a term), a large part of the Norwegian UI would stay in English. Interface words may need their own rule, for example: drafted, then approved by the maintainer.
3. **Number format in Norwegian.** The mock-ups keep `11.30` in both languages. Norwegian convention is `11,30`. The vision says switching language "changes every label and no number"; it should say whether that includes the decimal separator.
