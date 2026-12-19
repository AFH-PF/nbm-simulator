# Software notes

How to run, test, change and publish Cogrips-NBM, a simulator of J. H. Østmoe’s National Budgeting Model. If you want to use the app, read the [user guide](user-guide.md). If you want to know what the model calculates, read the [model specification](model-spec.md).

## Contents
- [Run it](#run-it)
- [Test and lint it](#test-and-lint-it)
- [How the code is organised](#how-the-code-is-organised)
- [The engine](#the-engine)
- [Study state](#study-state)
- [Saving, opening and importing](#saving-opening-and-importing)
- [The Study file](#the-study-file)
- [The CSV layout](#the-csv-layout)
- [Spreadsheet files](#spreadsheet-files)
- [Screens](#screens)
- [The equations](#the-equations)
- [The printed report](#the-printed-report)
- [Display settings](#display-settings)
- [Header, foot and colours](#header-foot-and-colours)
- [Explanations and claims](#explanations-and-claims)
- [Text and languages](#text-and-languages)
- [Make a change](#make-a-change)
- [Publish it on GitHub Pages](#publish-it-on-github-pages)
- [Known limitations](#known-limitations)
- [Known bugs](#known-bugs)

## Run it
You need Git, Node.js 22 or later, Python 3 and a current web browser.

```sh
git clone https://github.com/AFH-PF/nbm-simulator.git
cd nbm-simulator
node scripts/build-site.js && python3 -m http.server 8000 --bind 127.0.0.1 --directory _site
```

Open <http://127.0.0.1:8000/>. Stop the server with Ctrl+C.

The website is the folder `_site/`, which `scripts/build-site.js` builds: `app/` as it is, and beside it the PDFs and workbooks that the app links to, which `app/views/documents.js` lists. Nothing else of the repository goes in, and `_site/` is not committed. Python is only there to serve it, and any static file server will do. There has to be one, though: the app uses ES modules and loads its language files with `fetch`, and a browser allows neither from a page opened from disk.

To see a change, edit the file, run `node scripts/build-site.js` again and reload the page. If nothing has changed, the browser has probably used its cache: reload without it (Ctrl+Shift+R in Chrome and Firefox).

What the app keeps in the browser, and where:

| What | Where | Keys | How long |
|---|---|---|---|
| The open Study | `localStorage`, shared by the tabs | `nbm.study` | Until it is removed |
| The language and the [display settings](#display-settings) | `localStorage` | `nbm.language`, `nbm.digits`, `nbm.addresses`, `nbm.equations`, `nbm.explanations` | Until they are removed |
| Which [introductions](#explanations-and-claims) are folded | `localStorage` | `nbm.intro.<screen>`, for example `nbm.intro.paradigm` | Until they are removed |
| The [place](#screens) of a tab | `sessionStorage`, one for each tab | `nbm.place` | Until the tab is closed, so also over a reload |

To start again as a new visitor, deleting the Study saved in this browser, run this in the browser's console and reload:

```js
for (const area of [localStorage, sessionStorage]) {
  Object.keys(area).filter((key) => key.startsWith('nbm.')).forEach((key) => area.removeItem(key));
}
```

## Test and lint it
You need Node.js 22.13 or later. The tests need Git, and one of them reads the PDFs in `sources/` with `pdftotext`, from the package `poppler-utils`. Without `pdftotext` that check is skipped, and the run says so. CI installs it.

```sh
node --run test                     # all of them, in a few seconds
node --test tests/engine.test.js    # one file
```

The linter is ESLint, the only thing the project installs. You need npm for this part:

```sh
npm ci --ignore-scripts             # once
node --run lint
```

[CI](../.github/workflows/ci.yml) runs the tests and the linter on every pull request. [OpenSSF Scorecard](../.github/workflows/scorecard.yml) runs on `main`.

What each test file is there to catch:

| File in `tests/` | Fails when |
|---|---|
| `engine.test.js` | A result differs from any of the three workbooks, in any bit. |
| `engine-published.test.js` | A case published in the NBM report no longer comes out. |
| `engine-goal-seek.test.js` | Goal seek gives another answer, gives one it should not, or gives the wrong reason for having none. |
| `engine-sweep.test.js` | A sweep gives other results or accepts a request it should refuse. |
| `study.test.js` | A built-in Paradigm differs from its workbook, or the store misbehaves. |
| `pages.test.js` | `pages.yml` skips a step of `ci.yml`, asks for more permissions or leaves a folder out of its paths filter, or `_site/` holds more than the app and its documents. |
| `persistence.test.js` | Saving and reopening changes a Study, or an invalid file or CSV gets in. |
| `place.test.js` | A reload loses the screen, the Paradigm or the Scenario of a tab, a stored place that does not fit the Study is used, or New Study or **Forget this browser’s data** leaves it behind. |
| `spreadsheet.test.js` | A spreadsheet gives other inputs than its workbook, a changed formula goes unnoticed, or a damaged or hostile file is taken, hangs or is refused with the wrong reason. |
| `delete-paradigm.test.js` | Deleting a Paradigm removes more or less than the person confirmed, or the question says something else. |
| `currency.test.js` | An amount is shown in another currency than its Paradigm's, or amounts in two currencies are subtracted. |
| `draft.test.js` | A result depends on another set of inputs than the app says, a draft is lost, saved too soon or changes its original, a Study file with a wrong draft gets in, or the editor for a new Paradigm shows a result it cannot know. |
| `start.test.js` | Choose a Paradigm lists the wrong things or offers too little, or the Comparison with nothing ticked does not show INDECO’s three steps. |
| `export.test.js` | An exported Paradigm comes back with another input, a cell of the CSV file is not where the NBM layout has it, or the file holds something a spreadsheet would run. |
| `views.test.js` | A number is formatted or read wrongly, or a warning is missing. |
| `accessibility.test.js` | A unit is no longer announced with its field, focus is lost after a deletion, new results are not announced, a target that cannot be read is not marked invalid, or two screens share a page title. |
| `report.test.js` | The printed report has another number than the screens, or leaves out a warning. |
| `print.test.js` | A wide Comparison is printed with a column lost or without its first column, the wrong pages lie on their side, or “page N of M” has its words from somewhere else. |
| `reset.test.js` | New Study or **Forget this browser’s data** replaces or removes what it should not, changes a display setting or the language, leaves something behind, or goes ahead without a yes. |
| `question.test.js` | After Cancel, Esc or a click outside a question, the focus is not on the button that opened it, or a click inside the question closes it. |
| `full-sheet.test.js` | The full sheet leaves out a cell, has the cells in another order than the workbook, or says the wrong thing about a change or a difference. |
| `explanations.test.js` | An explanation shows a number that was not calculated, **Explanations** off leaves a claim, or a claim and its approval disagree. |
| `placement.test.js` | [`explanation-mapping.md`](explanation-mapping.md) and `app/views/placement.js` disagree, a text is shown at another place or nowhere, or an approved claim has other words. |
| `explainer.test.js` | An introduction or an ⓘ button has the wrong state or name for a keyboard or a screen reader, a fold is not remembered or not forgotten, Esc does something else, or an explanation would be printed. |
| `display.test.js` | A display setting is not remembered, takes a stored value it should not, or does not do what its control says. |
| `header.test.js` | The header or the menu has the wrong things in it or in the wrong order, the name does not lead home or says it badly, going there changes the Study, Esc or a chosen tab does not return the focus to the menu button, or the header, menu or foot would be printed. |
| `footer.test.js` | A link in the foot is wrong or does not say that it opens a new tab, `CITATION.cff` and `app/version.js` disagree, the app gets a way to send data out, or a text says “simulator”. |
| `colours.test.js` | A colour has too little contrast on what it sits on, or a colour is written outside `:root`. |
| `sources.test.js` | A link in tab 8 or a reference to a page leads somewhere else or does not say what it does, or the printed Study does not end with the version. |
| `build.test.js` | The built website holds more or less than `app/` and the listed documents, or git would take in `samgrip2.doc`. |
| `i18n.test.js` | The language files disagree, or the table of drafts is out of date. |
| `language-switch.test.js` | Switching language changes a number, or text on a screen is not from the language files. |
| `add-language.test.js` | A new language would need a change to the app's code. |
| `glossary.test.js` | A Norwegian term and its entry in the glossary disagree. |
| `app-rules.test.js` | A module imports what it may not, or uses `innerHTML` or `eval`. |
| `user-guide.test.js` | The user guide names a button, message or number that the app no longer has. |
| `comparison-order.test.js` | The columns of the Comparison or the Study are in another order than a Paradigm before its Scenarios, or differences and changed inputs are counted from another column than the one chosen. |
| `layout.test.js` | A tab is not marked, Working on lists or picks the wrong thing, the Comparison and the report no longer share their selection, or the style sheet has text in `px` or `vw` alone. |
| `change-digits.test.js` | A column that shows a change writes 0 for a change that is not zero. |
| `price-level-wording.test.js` | A tracked text file, or a published report in `sources/`, uses the textbook word for a price level other than to name the textbook measure. |
| `exercises.test.js` | An exercise in the user guide or the tester guide has another number than the app shows. |
| `equations.test.js` | A formula in the model specification has no equation when **Equations** is on, the generated equations are out of date, or an equation does not give the number in the workbooks. |
| `software-docs.test.js` | This document names a file or function that is not there, or an example in it has stopped working. |

The tests run in Node, with a very small stand-in for the DOM (`tests/helpers/page.js`). They know what is on a page. They do not know what it looks like, where a printed page ends or where focus goes, so try a change to a screen in a browser.

The expected results in `tests/fixtures/` come from the workbooks: see its [README](../tests/fixtures/README.md). Never edit them to make a test pass.

## How the code is organised
| Folder | What is in it | May import from |
|---|---|---|
| `app/engine/` | The workbook formulas, input validation, goal seek, sweeps. No DOM, no text for users. | `engine` |
| `app/study/` | The open Study: its state, validation, saving, opening, CSV and spreadsheet import. | `study`, `engine` |
| `app/views/` | Screens, header and foot, charts, number formatting, warnings, explanations, the printed report. | `views`, `study`, `engine`, `i18n`, `app/version.js` |
| `app/i18n/` | The language files and the translator. | `i18n` |
| `app/plugins/` | Anything beyond the workbooks. Does not exist yet: see [below](#plug-ins). | `plugins`, `engine` |

`tests/app-rules.test.js` enforces the imports.

This is what happens when someone changes a number on the Scenario screen:

1. `app/views/main.js` gets the `change` event, reads the text with `parseTyped` and calls `store.setChange(id, cell, value)`.
2. The store changes its state and tells its subscribers. One of them saves the Study in the browser, another schedules a render.
3. `page` in `app/views/page.js` builds the whole page again. The screen calls `evaluate`, which validates the inputs and then runs the model.
4. `morph` in `app/views/dom.js` updates the document in place, so focus and the caret stay where they were.

No result is stored anywhere. State holds inputs, and every render calculates again.

Four rules hold this together:

- Inputs from a person or a file are validated before the model sees them. Outside the engine, only `app/study/evaluate.js` calls `runModel`. (`goalSeek` validates its own inputs.)
- An implausible result is shown as calculated, with a warning from `app/views/warnings.js`. Nothing is blocked or corrected.
- Elements are built with `h` from `app/views/dom.js`, which inserts text as text. Never `innerHTML`.
- Text for users is in `app/i18n/`, never in the code.

### Plug-ins
`CLAUDE.md` reserves `app/plugins/` for extensions. There are none, and nothing loads them. Whoever adds the first has two things to sort out:

- `tests/app-rules.test.js` does not know the folder, and fails on the first import. Add `plugins: ['engine', 'plugins'],` to `allowed` in it.
- `app/views/` may not import from `app/plugins/`. How a plug-in gets onto the screen has not been designed.

## The engine
Four modules in `app/engine/`. They have no dependencies and run in a browser or in Node.

Inputs and results are keyed by their cell address on sheet `NBM` of the workbooks. Money is in units of the currency, not in billions, and the engine does not know which currency (the workbooks are in kroner). Rates are fractions (0.06 is 6 %), except C43, C46 and C63, which are percentages. What each cell means and how it is calculated is in the [model specification](model-spec.md#equations-one-section-per-formula).

To try it, save this as `try.mjs` in the root of the repository and run `node try.mjs`:

```js
import { runModel } from './app/engine/nbm.js';
import { validateInputs } from './app/engine/validate.js';
import { goalSeek } from './app/engine/goal-seek.js';
import { sweep } from './app/engine/sweep.js';
import { BUILTIN_PARADIGMS } from './app/study/builtin.js';

const inputs = validateInputs(BUILTIN_PARADIGMS.find((p) => p.id === 'NBM1').inputs);

// Unemployment in Norway in 1990, in per cent.
const results = runModel(inputs);
console.log(results.C46.toFixed(2)); // prints 11.30

// At a 6.88 % return on capital: how much more private investment, in NOK bn,
// would bring unemployment to 1.5 %?
const answer = goalSeek({ ...inputs, A27: 0.0688 }, { target: 'C46', value: 1.5, instrument: 'A18' });
console.log((answer.instrument.change / 1e9).toFixed(3)); // prints 48.193

// Unemployment at profit margins of 7, 8 and 9 %.
const { points } = sweep(inputs, { cell: 'A28', from: 0.07, to: 0.09, count: 3 });
console.log(points.map((point) => point.results.C46.toFixed(2)).join('  ')); // prints 8.89  10.27  11.65
```

### `app/engine/nbm.js`
| Export | |
|---|---|
| `runModel(inputs)` | Runs the model. Takes an object with exactly the 19 inputs, all finite numbers, and returns a frozen object with the 45 results. A result is `null` where it is undefined for those inputs, as where Excel would show `#DIV/0!`. Throws `ModelInputError`. |
| `INPUT_CELLS` | The addresses of the 19 inputs, in sheet order. |
| `RESULT_CELLS` | The addresses of the 45 results, in sheet order. |
| `ModelInputError` | Has a `code`: `not-an-object`, `unknown-input`, `missing-input`, `not-a-number`, `not-finite` or `near-zero-multiplier-divisor`. `cell` is the input it is about, or `null`. |

### `app/engine/validate.js`
| Export | |
|---|---|
| `validateInputs(inputs)` | What to call on inputs from a person or a file. Checks what `runModel` checks, and also refuses inputs for which the divisor of the [demand multiplier](model-spec.md#c37) is zero or nearly zero, because the formulas then give huge numbers that look like results. Returns a new object with the 19 inputs. Throws `ModelInputError`. |
| `multiplierDivisor(inputs)` | That divisor. |
| `MIN_MULTIPLIER_DIVISOR` | How near zero is too near. The limit is the app's own: the workbooks do no validation. |

### `app/engine/goal-seek.js`
| Export | |
|---|---|
| `goalSeek(inputs, request)` | Finds the value of one input (the instrument) at which one result (the target) has a given value. `request` is `{ target, value, instrument }`, and optionally `bracket` and `method`. Returns `{ method, target, instrument, before, after }`, where `instrument` is `{ cell, from, to, change }` and `after` is a forward run at the answer. Throws `ModelInputError` for bad inputs, and `GoalSeekError` for a bad request or when there is no answer. |
| `forwardRun(inputs, changes)` | Runs the model before and after changing some of the inputs. Returns `{ before, after }`, each `{ inputs, results }`. Throws `ModelInputError`. |
| `GoalSeekError` | Has a `code`: `invalid-request`, `unknown-target`, `unknown-instrument`, `invalid-target-value`, `invalid-bracket`, `bracket-required`, `no-closed-form`, `no-effect`, `no-solution`, `outside-bracket`, `near-zero-multiplier-divisor`, `target-undefined` or `target-not-reached`. |

`method` is `'auto'` (the default), `'closed-form'` or `'bracketed'`. There is a closed form for unemployment (C45, C46), employment (C44), real and nominal net product (C51, C50) and the cells that only display them. Any other target is solved by bisection, which needs `bracket: [low, high]` with the answer between the two. With a closed form the bracket is optional, and an answer outside it is refused.

An answer is returned only if running it forward gives the target back. Whether it makes economic sense is not checked: a negative wage is a valid answer.

### `app/engine/sweep.js`
| Export | |
|---|---|
| `sweep(inputs, request)` | Runs the model for a series of values of one input. `request` is `{ cell, values }` with a list, or `{ cell, from, to, count }` with a range that includes both ends. Returns `{ cell, points }` with one point per value: `{ value, results, error: null }`, or `{ value, results: null, error }` where that value does not pass `validateInputs`. Throws `SweepError` for a bad request and `ModelInputError` for malformed inputs. |
| `MAX_POINTS` | The most values one sweep can have: 10,000. |
| `SweepError` | Has a `code`: `invalid-request`, `unknown-input`, `invalid-values`, `invalid-range` or `too-many-points`. |

### `app/study/evaluate.js`
Not part of the engine, but this is what the screens call instead of it.

| Export | |
|---|---|
| `evaluate(inputs)` | `validateInputs`, then `runModel`. Returns `{ ok: true, inputs, results }`, or `{ ok: false, code, cell }` where those would have thrown a `ModelInputError`. |
| `evaluateSweep(inputs, request)` | The same for `sweep`. Returns `{ ok: true, points }` or `{ ok: false, code, cell }`. |
| `evaluatePartial(inputs)` | For a Paradigm that is being made, which has only some of the inputs. Runs the model with 0 for the others and returns `{ results, code }`. Only a result whose inputs are all there means anything: the caller shows no other, see `app/views/dependencies.js`. `code` is `near-zero-multiplier-divisor` where c and b are both there and give no multiplier, and otherwise `null`. |

## Study state
`createStore` in `app/study/store.js` holds the open Study. Screens read it with `get()` and change it through the other methods. The state is plain JSON:

```text
{
  version: 3,
  paradigms:  [{ id, nameKey | name, inputs, baseYear, currency, year?, workbook?, draft? }],
  scenarios:  [{ id, paradigmId, nameKey | name, changes }],
  comparison: { columns: [id, ...] },
  study:      { nameKey | name, excluded: [id | 'comparison', ...], fullSheet?: true },
}
```

A Paradigm with `draft: true` is being made under **New Paradigm**: it has a `name` and whatever else has been typed, so `inputs` has 0 to 19 cells and `baseYear` and `currency` can be missing. It has no Scenario and is in no Comparison. `saveDraft` takes `draft` off, and only when `draftMissing` in `app/study/draft.js` finds nothing missing.

A Scenario holds only the inputs it changes. `nameKey` is a key in the language files, for the names the app comes with, so that they change with the language. Whatever a person has named has `name`.

`currency` is an ISO 4217 code from `CURRENCIES` in `app/study/currency.js`. It says what the Paradigm's amounts are amounts of, and nothing more: no amount is ever converted. A Scenario is in the currency of its Paradigm.

| Method | |
|---|---|
| `get()` | A copy of the state. |
| `subscribe(listener)` | Calls `listener` after every change. Returns a function that stops it. |
| `inputsOf(id)` | The 19 inputs of a Paradigm, or of a Scenario with its changes applied. |
| `addScenario(paradigmId, name)` | Adds a Scenario with no changes and returns its id. Refuses when the Study has as many Scenarios as a Study file can hold. |
| `renameScenario(id, name)` | Renames a Scenario. A name is trimmed, not empty and at most 200 characters. |
| `removeScenario(id)` | Deletes a Scenario, and takes it out of the Comparison. |
| `setChange(id, cell, value)` | Sets one input of a Scenario, in the engine's units. `null` goes back to the Paradigm's value. |
| `setComparisonColumn(id, included)` | Ticks or unticks a column. A column that is ticked goes last in the store. The screens show a Paradigm before its Scenarios, see `orderColumns` in `app/views/screens/compare.js`. |
| `setIncluded(id, included)` | Ticks or unticks something in the printed report. The id `'comparison'` is the table and the figure. |
| `setFullSheet(on)` | Ticks or unticks the full sheets in the printed report. |
| `addParadigm(paradigm)` | Adds a Paradigm. Does not validate it. |
| `addDraft(name, from)` | Starts a new Paradigm and returns its id: empty, or with the numbers of the Paradigm `from`, which is left as it is. A draft cannot be copied. |
| `setDraftInput(id, cell, value)` | Sets one input of a draft. `null` takes it away. |
| `setDraftField(id, field, value)` | Sets `name`, `year`, `baseYear` or `currency` of a draft. `null` takes away any but the name. |
| `saveDraft(id)` | Makes a draft that has all it needs a Paradigm like any other. |
| `removalOf(id)` | What deleting a Paradigm would delete, to show before asking. `null` if it cannot be deleted. |
| `removeParadigm(confirmed)` | Deletes a Paradigm and its Scenarios. Takes what `removalOf` returned, and throws if that is no longer what would be deleted. |
| `replace(next)` | Replaces the whole Study. Does not validate it. |

A method that refuses throws an `Error` with a code as its message, such as `unknown-scenario`. `addParadigm` and `replace` trust their caller: anything from a file or from storage is validated by `persistence.js` first.

The built-in Paradigms are in `app/study/builtin.js`, and the Study a new visitor gets is `freshStudy()` in `store.js`: `defaultStudy()` with nothing ticked in the Comparison. `examplesIn` says which of the NBM report’s three example Scenarios are still as `defaultStudy` has them.

The display settings, the language, the [place](#screens) in the app and what has been typed on the goal seek, sweep and New Paradigm screens are not part of the Study. The values that could be read from a new Paradigm’s fields are. They live in `app/views/main.js`: the language in a variable of its own, the rest in `ui`.

## Saving, opening and importing
`createPersistence(store)` in `app/study/persistence.js` connects a store to the browser and to files. Creating it loads the Study saved in the browser, if there is one, and from then on it saves after every change.

| Method | |
|---|---|
| `saveFile()` | Downloads the Study as `nbm-study.json`: indented, or without indentation if only that is small enough to open again. Rejects if neither is. |
| `openFile(file)` | Replaces the Study with the one in a `File`, if all of it is valid. |
| `importParadigm(file, askCurrency, report)` | Adds a Paradigm from a `.csv`, `.xls`, `.xlsx` or `.ods` `File` and returns its id. If the file does not say which currency it is in, it calls `askCurrency({ unknown })` first, which resolves to a code, or to `null` to import nothing. Then it returns `null`. After an import it calls `report({ id, inputs, status, differences })` with how the file’s [stored results](#the-stored-results) compare with the computed ones. |
| `exportParadigm(id, { name, workbook })` | Downloads a Paradigm as CSV in the [NBM layout](#the-csv-layout), with its results. `name` becomes the file name, without the characters a file name cannot have. `workbook` is `{ labels, units }`, the workbook’s own words from `app/views/equations-data.js`. |
| `removeParadigm(confirmed)` | Calls the store's `removeParadigm`. Returns `false` if the copy in the browser could not be updated. |
| `restored()` | Whether there was a saved Study when the page was opened, readable or not. Where there was none, the app starts on **Choose a Paradigm**. |
| `forget()` | Removes every `nbm.*` key from the browser: the Study and the settings in `localStorage`, and this tab’s place in `sessionStorage`. Nothing is saved after it, so the caller reloads the page. Returns `false` if the browser would not remove them. |
| `forgotten()` | Whether the data has been removed, here or in another tab, so that nothing may be written back. |
| `status()` | `'on'`: changes are being saved in the browser. `'unavailable'`: the browser will not store them. `'unreadable'`: there is a saved Study that does not validate. It is left untouched, and nothing is saved until a Study file is opened. |
| `subscribe(listener)` | Calls `listener` when `status()` changes. |

A file that cannot be used changes nothing. The method rejects with a `FileError` from `app/study/file-error.js`, and the screen shows the text `file.error.<code>` from the language files.

If another tab saves the Study, this one follows it. If another tab removes it, which only **Forget this browser's data** does, this one removes its own place and reloads, so that it does not write its own Study back.

Both **New Study** and **Forget this browser's data** ask first, with `confirmReset` in `app/views/confirm-reset.js`, which offers **Save Study file**. What follows a yes is `newStudy` and `forgetData` in the same file. New Study replaces the Study with `freshStudy()` from `store.js`, removes the tab’s `nbm.place` and goes to **Choose a Paradigm**, which is then the place that a reload goes back to. It does not touch the display settings or the language: each tab of the app has its own, read when the page is loaded, so a change made in one tab is not seen in another until that one is reloaded. A saved Study that is `'unreadable'` is left as it is by New Study, and removed by `forget`.

Every question in a dialog, also the one before a Paradigm is deleted and the one about the currency of a file, is asked with `ask` in `app/views/question.js`. Cancel, Esc and a click outside the box are all a no, and after a no it puts the focus on the button that opened the question, by its id. A new question needs such a button and a case in `tests/question.test.js`.

## The Study file
A Study file is the state as JSON. So is the value under `nbm.study` in `localStorage`. This is a complete one:

```json
{
  "version": 3,
  "paradigms": [
    {
      "id": "P1",
      "name": "Norway 1990, my copy",
      "baseYear": 1985,
      "currency": "NOK",
      "year": 1990,
      "inputs": {
        "A6": 4249817, "A7": 2142000, "A8": 235450, "A9": 191519,
        "A10": -25432000000, "A11": 168272000000, "A12": 139291000000, "A14": 75792400000,
        "A17": 21506000000, "A18": 107108000000, "A19": 16004000000, "A20": 99802000000,
        "A22": 2570000000000, "A23": 291401000000, "A25": 28475000000,
        "A27": 0.06, "A28": 0.0874576, "A29": 0.7, "A30": 0.4
      }
    }
  ],
  "scenarios": [
    { "id": "s1", "paradigmId": "P1", "name": "Higher rate", "changes": { "A27": 0.0688 } }
  ],
  "comparison": { "columns": ["P1", "s1"] },
  "study": { "name": "My Study", "excluded": ["comparison"] }
}
```

`validateStudy` in `app/study/study-file.js` checks all of it, and refuses the whole file if any part is wrong:

- `version` is `3`. A higher number gets its own message, which says that the file is from a newer version of the app. Versions 1 and 2 are still read. Version 2 has no drafts. Version 1 is from before Paradigms had a currency: it has no `currency` anywhere, and every Paradigm in it is in NOK.
- There are 1 to 200 Paradigms and at most 10,000 Scenarios.
- The file's name ends in `.json`, and the file is at most 5 MB. `saveFile` applies the same limit, so that the app does not write a file it will not open.
- An `id` is up to 64 letters, digits, `_` or `-`, is not `comparison`, and is used once.
- A name is not blank and is at most 200 characters. `nameKey` is accepted only for the names the app itself uses.
- An imported Paradigm has `id`, `name`, `baseYear`, `currency`, `inputs` and optionally `year`. Its inputs must pass `validateInputs`, and its `currency` must be one of the codes in `app/study/currency.js`.
- A draft has `draft: true`, `id` and `name`, and of `baseYear`, `year`, `currency` and `inputs` what there is. Each input in it is a finite number, but they are not run through the model. No Scenario, column or `excluded` names a draft, and a built-in Paradigm is never one.
- A built-in Paradigm (`NBM1`, `NBM2`, `NBM2025`) must be exactly as it is in `builtin.js`, so that a file cannot show other numbers under a workbook's name. The one exception is a Paradigm whose inputs are those of an earlier version of the app, listed in `EARLIER_INPUTS` in `builtin.js`: it is accepted, and opens with the inputs of today. When the inputs of a built-in Paradigm change, add the old ones there, or every Study saved before the change is refused.
- A Scenario's `changes` are finite numbers for input cells. They are not run through the model: a person can type inputs that have no result, and that Scenario must still reopen.
- `comparison.columns` and `study.excluded` hold ids from the same file, without repeats. `excluded` can also hold `"comparison"`.
- `study.fullSheet` is `true` when the report is to have the full sheets, and is left out otherwise. No other value is accepted.
- There are no other keys.

Study files, and the Studies saved in people's browsers, outlive the code that wrote them. A change to the format that older code cannot read needs a new `VERSION`, and the new code still has to read every version before it.

## The CSV layout
A Paradigm can be imported from sheet `NBM` of a workbook, saved as CSV. How to save one is in the [user guide](user-guide.md#importing-a-paradigm), and [`examples/paradigm-nbm1.csv`](examples/paradigm-nbm1.csv) is a file that works.

Row *N* of the file is row *N* of the sheet. The value of input A*N* is in the first column and its label from the workbook in the second. `readParadigmCsv` in `app/study/csv.js` checks that each input is where it should be by how its label begins:

| Input | Row | Its label begins |
|---|---:|---|
| A6 | 6 | `POPULASJONEN` |
| A7 | 7 | `ARBEIDSSTYRKEN` |
| A8 | 8 | `ARBEIDSPRODUKTIVITET` |
| A9 | 9 | `ARBEIDSGODTGJ` |
| A10 | 10 | `NETTO EKSTERNE` |
| A11 | 11 | `OFF.DISP.INNTEKT` |
| A12 | 12 | `OFFENTLIG KONSUM` |
| A14 | 14 | `FAST PRIVAT KONSUM` |
| A17 | 17 | `OFFENTLIG BRUTTO REALINVESTERING` |
| A18 | 18 | `PRIVAT BRUTTO REALINVESTERING` |
| A19 | 19 | `LAGERENDRING` |
| A20 | 20 | `KAPITALSLIT` |
| A22 | 22 | `REALKAPITAL` |
| A23 | 23 | `EKSPORT` |
| A25 | 25 | `FAST IMPORT` |
| A27 | 27 | `RENTE/AVKASTNINGSRATE` |
| A28 | 28 | `PROFITTMARGIN` |
| A29 | 29 | `MARGINAL KONSUMTILB` |
| A30 | 30 | `MARGINAL IMPORTTILB` |

- Before a label is compared, a leading `<--` and a prefix like `(c)` or `(1)` are dropped. Case does not matter.
- Row 5 has the year in the first column (optional), the price base year in the third (required) and the currency in the fourth (optional). If the third column is empty, the base year is read from the label, as in `<-- PERIODE (Basisår 1985)`.
- The currency is an ISO 4217 code, in capitals or not. Where the fourth column is empty, as it is in the workbooks, or has something else in it, the person is asked. It is never guessed from the labels, which say `Kr` whatever the numbers are.
- All other rows are ignored.
- Values are as in the workbook: money in units of the currency (not billions), rates and margins as fractions. They are plain numbers, with no thousands separators, no `%` and no exponent.
- Columns are separated by commas or by semicolons. A decimal comma is accepted only in a semicolon file that has no decimal points.
- A file whose numbers look formatted for display is refused, because the spreadsheet will have rounded them.
- Results in the other cells are not imported. They are only [compared](#the-stored-results) with the computed ones.
- The file's name ends in `.csv`, and the file is at most 1 MB.
- The 19 values must pass `validateInputs`.

**Export Paradigm as CSV** writes the same layout, with `paradigmCsv` in `app/study/csv-export.js`: the 76 rows of the sheet in columns A to E, separated by commas, with CRLF and a byte order mark, so that a spreadsheet reads the Norwegian letters. Each input and result is in its own cell, with the workbook’s label and unit; row 5 has the year, the price base year and the currency in D5. A result that is not defined is an empty field. Nothing that a person typed is written, so nothing in the file can be taken for a formula. Numbers are written in full, so that they come back bit for bit, which `tests/export.test.js` checks. The file does not hold the name: the import asks for none and takes it from the file name.

The files in `tests/fixtures/csv/` were saved by LibreOffice from the three workbooks, plus one saved "as shown" that must be refused.

## Spreadsheet files
`readParadigmSpreadsheet` in `app/study/spreadsheet.js` reads sheet `NBM` of a `.xls`, `.xlsx` or `.ods` file. Which of the three a file is shows from its contents. The name of the sheet may be in any case. The result goes the same way as a CSV file’s: `paradigmFromSheet` in `app/study/nbm-sheet.js` checks the labels in column B, takes the 19 inputs, reads row 5 and compares the stored results, for both. So the [layout](#the-csv-layout) above holds for a spreadsheet too, and a change to it changes both imports.

Only what is stored is read. No formula is evaluated and no macro is run: they are not even looked at. A number is the stored double. A number that is typed as text is not a number.

| File | What is read | Where |
|---|---|---|
| `.xls` | The container (a Compound File: sector table, mini stream, directory), and in its `Workbook` stream the list of sheets, the shared strings with their `CONTINUE` records, and the cell records `LABELSST`, `LABEL`, `NUMBER`, `RK`, `MULRK` and the stored result of `FORMULA`. Excel 97 to 2003 (BIFF8). Every other record is passed over. | `cfb.js`, `xls.js` |
| `.xlsx` | The ZIP directory, then only the workbook, its relationships, sheet `NBM` and, if it uses them, the shared strings. | `zip.js`, `xml.js`, `xlsx.js` |
| `.ods` | The ZIP directory, then only `content.xml`, as far as row 76 of sheet `NBM`. | `zip.js`, `xml.js`, `ods.js` |

One thing is read from a formula itself. LibreOffice, when it saves a `.xls`, stores 0 as the result of a formula that is nothing but a quoted text, as `B14` of the workbooks is (`="<-- (3) FAST PRIVAT KONSUM (kr)"`). The reader takes the text from the formula then, which needs no evaluation.

### The stored results
`compareResults` sets the 45 results that the file has stored beside those that the engine computes from the file’s 19 inputs.

- `agree`: every one is the same, to a relative difference of at most 1e-9, which is what the fixtures are tested with.
- `differ`: the Paradigm is imported all the same, and the screen names every cell that differs, with both values. A result that the file does not have, or has as a text or an error, differs, unless the model has no value there either.
- `none`: the file has none of the results, so nothing could be checked.

A CSV file is checked in the same way. What was found is shown during the visit and is not part of the Study.

### Limits
A file that someone else made can be made to do harm. Each limit below refuses the file with its own code, `file.error.sheet-*`, and `tests/spreadsheet.test.js` has a file for each.

- The file is at most 1 MB, checked before it is read.
- A ZIP archive has at most 1000 entries. An entry inflates to at most 8 MB, all that are read to at most 16 MB, and one that inflates to more than 1 MB to at most 100 times its size. This is checked against what the directory says, and again as the bytes come out. ZIP64 is not read. Each entry’s length and CRC-32 must be right.
- In a Compound File, a chain of sectors that leaves the file or comes back on itself is refused, and so is a directory tree that does. At most 109 sector tables are read, which is all the header can name.
- Every length and position is checked against what is there before it is used.
- Of a sheet, only rows 1 to 76 and columns A to E are kept, however many times a `.ods` file says that a row or a cell is repeated.
- XML with a document type declaration, and so with entities of its own, is refused. A tag is at most 64 KB and elements are at most 100 deep.
- A file protected with a password, and a `.xls` older than Excel 97, are refused and said so.

Whatever else goes wrong while a file is read is reported as a damaged file.

### Why there is no library
Libraries that read spreadsheets are large, read far more than the 19 inputs and 45 results that are wanted here, and would be code from elsewhere to trust with files from anywhere. A library would be a new dependency, which the project adds only when the maintainer has agreed, see [CONTRIBUTING.md](../CONTRIBUTING.md). What the browser already has is used: `DecompressionStream` to inflate and `TextDecoder` to decode. The XML is read by `xml.js`, a page of code, and not by `DOMParser`, so that the tests run in Node the very code that the browser runs.

## Screens
Each screen is a file in `app/views/screens/` that exports a function from a context to DOM nodes. `SCREENS` in `app/views/page.js` lists those that have a tab.

Two screens are not in that list. **Choose a Paradigm** (`screens/start.js`, `ui.screen` `'start'`) is reached on a first visit, after New Study and from the first item of **Working on**. Its groups, and those of **Working on**, come from `PARADIGM_GROUPS` in `app/views/paradigm-groups.js`: another group of Paradigms is one more entry there, and a title in the language files. The editor for a new Paradigm (`screens/draft.js`) is what tab **Paradigm** shows for a draft. It shows a result only when the inputs that the result depends on are there: the lists are in `app/views/dependencies.js`, worked out from the generated equations, and `tests/draft.test.js` checks each of them against the engine.

The context, `ctx`, has the `store`, the open `paradigm` and `scenario`, the `display` settings, the translator `i18n`, and `ui`: what is on screen but not part of the Study. `context` in `app/views/main.js` builds it. The `scenario` is null unless one of the open Paradigm's Scenarios is picked: a screen must work with the Paradigm alone, as Goal seek and Sweep do (`ctx.scenario ?? ctx.paradigm`).

The page is the header, the screen and the foot. The header has the numbered tabs, which are buttons marked with `aria-current="page"` and handled by the `screen` case of `onClick`, and **Working on**, which is `app/views/working-on.js`. That one list picks the Paradigm and, under it, a Scenario, for the screens in `SCREENS_WORKING_ON`. `selection` turns `ui.paradigmId` and `ui.scenarioId` into what is open, and `choose` turns a value of the list into a new selection and refuses what is not an option. A screen does not have a picker of its own for these. Its option values are `p:` and `s:` followed by the id, since a Paradigm and a Scenario in a file can have the same id.

The name **Cogrips-NBM** in the header is the way home, to **Choose a Paradigm**. It is a button with `data-action="goto"` and `data-screen="start"`, named “Cogrips-NBM, go to Choose a Paradigm” and drawn without a box, so that it does not look like a tab. It goes there with `go` in `app/views/navigate.js`, as any choice on a page that leads to another screen does: the Study, what is picked in it and the settings stay as they are. `atStart` in the same file is what is open at the start of a visit and of a new Study.

The place in the app is kept for each tab by `app/views/place.js`, in `sessionStorage` under `nbm.place`: `screen`, `paradigmId`, `scenarioId`, `instrument`, `measure`, `mode`, `base` and, of `sweep`, `cell`, `mode` and `measure`. Nothing typed is in it, and no open ⓘ text, error or notice. `placeKeeper` writes it after a render in which it has changed, and `restorePlace` reads it once, after the Study has been restored. A stored value is untrusted: each part is used only if it is valid in that Study, so a deleted Paradigm or Scenario falls back to what `atStart` has. Another choice that a reload should keep goes in both functions, with the values it is allowed to have, and in `tests/place.test.js`.

The Paradigms and Scenarios in the Comparison and in the report are one selection, `comparison.columns`. `study.excluded` can only hold `'comparison'` now, the table and the figure of the report. A Study file from before, with a column left out of the report, is read with that column left out of the Comparison.

The sizes in `style.css` are in `rem`. The text of the page grows with the window by `clamp()` on `html`, so that a person's own size in the browser is what grows. `tests/layout.test.js` fails for a size in `px` on text, or `vw` outside `clamp()`.

Tab 8, `app/views/screens/sources.js`, is a list of entries with links. A new source is a new entry there, with its title, author, date and language in the language files. A title that is quoted as its work has it is the same in every language file, is given a `titleLang`, and goes in the list of unchanged texts in `tests/language-switch.test.js`. A new document that is published with the app goes in `app/views/documents.js` and in the list in `tests/build.test.js`.

A reference to a page is a link made by `pdfLink` in `app/views/parts.js`. It cannot go inside a `<summary>`.

A screen only draws. To react to something, give the element a `data-action` and handle that name in `onChange` or `onClick` in `main.js`.

- Write text with `tx(ctx, key)` from `app/views/parts.js`, which marks drafts and untranslated text. Use `txWith` where a placeholder is filled with an element and `svgTx` inside an SVG `<text>`. Plain `ctx.i18n.t` is for places that cannot hold markup: attributes and `<option>`.
- Write numbers with `num(ctx, cell, value)`. **Digits** chooses the precision and the language the separators, in `app/views/format.js`. What kind of number each cell is, and which cells each table shows, is in `app/views/fields.js`.
- Read typed numbers with `parseTyped`. If you keep what was typed in `ui`, carry it over in `switchLanguage` in `page.js`, or changing language changes the number it stands for.
- Fill an input field with `editableText`, not with `String`: `String` writes small numbers with an exponent, which `parseTyped` does not read.
- Take the unit of a cell from `unitLabel` or `unitText` in `app/views/parts.js`, with the Paradigm the value belongs to. A unit with money in it is two texts: the key itself says kroner, and `<key>.other` has `{currency}` in it for every other currency.
- Two values can be subtracted, or put on one scale, only if they are in the identical unit. Amounts need the same currency. Amounts in base-year prices need the same price base year too, and the price level of the net product (C53) needs both. In a table with a column per Paradigm, ask `sameUnit` in `app/views/screens/compare.js` first, or `unitMismatch` in the same file if you also have to say why not, and take the unit from `columnUnit` in `app/views/parts.js`.
- A new screen, or a new state of one, needs a case in `tests/language-switch.test.js`.
- A new screen needs a `title.<id>` in the language files: it is the page title.
- A screen that recalculates results in place needs a case in `app/views/result-status.js`, or a screen reader hears nothing when they change. A unit beside a field needs an id, and the field an `aria-describedby` that names it.

## Display settings
Four switches at the top say how the page shows things. None of them changes a number.

| Setting | Values | At the start | Changes |
|---|---|---|---|
| `digits` | `exact`, `rounded` | `exact` | The precision, in `app/views/format.js`. |
| `addresses` | on, off | on | Cell addresses beside names, and the Cell column of the field list. The full sheet keeps its column. |
| `equations` | on, off | off | The equations, and the lines on the Paradigm screen about the formulas that return text and the price level note. |
| `explanations` | on, off | on | The introductions under the titles, the ⓘ buttons, and the claims in the walkthrough on Learn. |

They are in `ui.display`, and a screen gets them as `ctx.display`. `app/views/settings.js` reads and writes them in `localStorage`, as `nbm.<name>`, with `on` and `off` for the three switches. A stored value that is not one of those is ignored, and so is storage that refuses. A new switch needs a name in `SWITCHES` and `DEFAULT_DISPLAY` there, a text `display.<name>`, a handler in `main.js` and a case in `tests/display.test.js`. The first version kept a `nbm.role` here: nothing reads it now.

## Header, foot and colours
`page` in `app/views/page.js` builds the header in one of two ways, by `ui.narrow`. In a wide window it has the name and the settings in one row and the tabs and **Working on** in the next. That row is a grid of three columns, which puts the tabs in the middle and **Working on** at the right end. Where there is not room for both, at about 1200 pixels and below, the right column keeps its 12 rem and the tabs stand left of the middle. The column is there also on a screen without **Working on**, so that the tabs do not move from screen to screen. The classes are placed only as children of `.bar`: the menu uses the same two elements. In a window narrower than 1024 px, which `NARROW` in `app/views/header.js` says, it has a slim bar with the menu button, and a panel that holds the rest. The order in the page is the order on screen in both, so CSS does not move anything about. `main.js` watches the width and builds the page again when it changes.

The menu closes on Esc or when a tab is chosen, and then the focus goes back to its button. It also closes when the focus or a click lands outside the header, so that it never covers what has the focus. Something that sends the focus to an element in the header has to go through `reachable` in `app/views/header.js`: inside a closed menu it cannot be focused. The menu button and the name are on the slim bar itself, and are listed there.

The header is sticky. `main.js` measures it and sets `scroll-padding-top` to its height, so that a field that gets the focus is not scrolled to under it. A browser does not scroll for a field that is in the window but behind the header, so `main.js` also moves the page then, by what `hiddenBy` in `header.js` says. The tests cannot see this: after a change to the header, tab forwards and back through the Study screen with the full sheet on.

The foot is `app/views/footer.js`. Its version and date are in `app/version.js`, and `CITATION.cff` has the same two: change both in one commit. When a release is published, set `RELEASED` in `app/version.js` to `true`, and **Download** points to the latest release instead of the ZIP of `main`.

The page is white, and what has to stand out has a border (`--control`, `#767676`), not a grey fill. The head of every table is white on dark green (`--head`), and on dark grey in print (`--head-print`). The black focus frame has a white ring inside it, because black on the green is under 3:1. A changed input on the full sheet is boxed in the dark salmon-red, and the column of differences has a grey line in front of it.

Every colour is a variable in `:root` in `app/views/style.css`, and `tests/helpers/colours.js` lists which of them meet on screen. Add a pair there when you put a colour on a new background. `node tests/helpers/colours.js` prints the contrasts.

## The equations
With **Equations** on, every formula can be opened as an equation. There is one source for all of it, [`model-spec.md`](model-spec.md): the formulas are its `As stored` lines, the NBM report's equations its `Report equation` lines, and the workbook labels come from its tables.

`docs/` is not served, so the app has its own copy, `app/views/equations-data.js`. It is generated. After changing the specification, run

```sh
node tests/helpers/equations.js
```

`tests/equations.test.js` fails until you have. It also reads the MathML back from the page, calculates it and compares with the workbooks, so a misplaced bracket or a mistyped report equation fails too.

`app/views/equations.js` draws an equation in MathML and says the same tree in words. The MathML has `aria-hidden`, and the words are what a screen reader gets. A table that gains equation rows has rows of class `eqn-row` between its rows of numbers.

Opening or closing an equation is said through the live region of `main.js`: `toggleMessage` gives “Equation for Employment expanded” or “collapsed”, and nothing of the equation, which is not read twice. It is there because Orca in Chrome did not say that a `<summary>` had been expanded. A browser that does say it may say it twice. Listen with Orca in Chrome and in Firefox after a change here.

## The printed report
The report is the `.sheet` element on the Study screen, built by `sheet` in `app/views/screens/study.js`. The preview and the paper are the same markup.

The Comparison screen has a second `.sheet`, `.cmp-sheet`, which is only seen on paper: `printed` in `app/views/screens/compare.js`. A screen cannot be split into pages by the style sheet, so it builds the table in parts of the first column and `PRINT_COLUMNS` more (`printParts`), each with its own head, which the browser repeats when the rows go on to another page. On paper each input that differs has a row of its own, not a list in one cell: a row taller than a page is split, and Chrome then leaves the head off. Five fit on A4 landscape with exact digits.

Pages are A4 upright. `.cmp-sheet`, the full sheets and the line after them have the named page `landscape`. Firefox loses the name after a forced break unless the children have it too, hence `.sheet.cmp-sheet > *`. “page N of M” is in the bottom margin, from `@page`, between words that `app/views/print-words.js` takes from `print.page` in the language files and `main.js` sets as custom properties. Chrome prints it. Firefox has no margin boxes and prints its own numbers, about 17 mm up from the edge, which is why the bottom margin is 20 mm. The `@media print` block in `app/views/style.css` hides everything else, and the browser makes the PDF: there is no PDF library.

When you add something to the report:

- Nothing may scroll. What is scrolled out of view is left out of the print, which is why the table is split into parts of `COLUMNS_PER_TABLE` columns.
- Names can be 200 characters long with no spaces. They have to wrap, so they are HTML text: text in an SVG does not wrap. The figure is one small SVG per bar for the same reason, and because a drawing taller than a page is cut.
- A page must not end inside a finding and its warnings, a part of the table or a bar, or right after a heading. Such blocks have `break-inside: avoid`, and `section` puts a heading in one block with the first thing under it.
- Write numbers with `num`, as the screens do. `tests/report.test.js` compares them with the screens in both languages, with each display setting both ways.

After the summary comes the full sheet of each Paradigm and Scenario, when **Full sheet** is ticked. It is built by `app/views/screens/full-sheet.js`, with the workbook's labels from `equations-data.js`. Its table is the exception to the rule about pages: it is longer than one, so it may be divided between two rows, and its `thead`, which has the name of the Paradigm or Scenario in it, is printed again on each page. Chrome only repeats a `thead` that has `break-inside: avoid`.

The tests cannot see where a page ends. After a change to the report or to the printed Comparison, print to PDF in Chrome and in Firefox with 2, 6 and 12 columns, long names and warnings, in both languages, with **Full sheet** ticked and without.

## Explanations and claims
Each of seven screens has an introduction under its title, and ⓘ buttons beside some fields and headings. [`explanation-mapping.md`](explanation-mapping.md) is the plan that PF approved: which text goes where.

- `app/views/placement.js` is that plan as data: `PLACEMENT`, for each screen a list of items per place. A place is `intro`, the cell of a field (`C44`) or the text key of a heading (`group.income`). An item is a text key or the id of a claim. `tests/placement.test.js` fails when it and the document disagree: change both, and only with PF's approval.
- `app/views/explain.js` decides which facts are true of a screen and fills them in. It has no DOM and does no calculation of its own: each screen passes in the results it has already computed. Text is in the language files under `xp.*` and `fact.*`. Do not write a number into any of it.
- `app/views/explainer.js` draws them. A screen calls `explainer(ctx, screen, data)` with what `explain.js` needs, puts `intro()` under its title, and for each of its places `button(place)` beside the name and `text(place)` directly under that row. In a table, the text has a row of its own, `infoRow` in `app/views/parts.js`. All of them give nothing when **Explanations** is off, and nothing of them is printed.
- A new place needs an entry in `PLACEMENT`, a `button` and a `text` on the screen, and the document changed. A heading that is a place is named by its key, so that the button's name, `info.name`, is the heading's text.
- Which introductions are folded is in `ui.folded`, and which texts are open in `ui.info`. The folds are saved by `app/views/settings.js`, so **Forget this browser’s data** removes them with everything under `nbm.`. The open texts are not saved. Esc is `infoKey` in `explainer.js`, which `main.js` asks after the menu has had the key.
- `app/views/claims.js` is the registry of political-economic claims: id, source and whether the maintainer has approved it. The text of claim `X` is `claim.X`. Which screen shows which claim is in `PLACEMENT`, from which `explain.js` makes `PANEL_CLAIMS`, and in `STEPS` in `app/views/walkthrough.js`.
- [`role-content-review.md`](role-content-review.md) lists every claim with its text, placement and reference. Change it in the same commit as a claim. A claim is approved when the maintainer has ticked its box there and its id is in `approvedIds` in `claims.js`. The tests fail if the two disagree.
- `app/views/walkthrough.js` holds the steps and logic of the walkthrough on **Learn**, and `app/views/screens/walkthrough.js` draws it. It evaluates the built-in `NBM1` and never writes to the store.

## Text and languages
`app/i18n/languages.json` lists the language files and names the default. `app/i18n/en.json` is the base, with one string per key. Every other file has the same keys, and each entry is one of these:

| Entry | What it is | How it is shown |
|---|---|---|
| `{ "text": "...", "source": "..." }` | Quoted from a source. | As it is. |
| `{ "text": "...", "source": null, "approved": false }` | A draft. | With a dotted underline, until the maintainer has it set to `true`. A draft that is letter for letter the English is not underlined. |
| `{ "text": null, "source": null, "approved": false }` | Not translated yet. | In English, tagged `EN`. |

While a language has any draft or untranslated text, the app says that it is awaiting review, on every screen and on the printed report.

In `app/i18n/no.json` a `source` is either a cell, written `NBM workbook label for A6, as recorded in docs/model-spec.md` (or `label in`, or `unit in`), or a page, written `samgrip2.doc, p. N`.

### Add or change a text
1. Add the key to `en.json`, and to `no.json` as a draft.
2. Show it with `tx`.
3. Run `node tests/helpers/review-table.js`. It rewrites [`norwegian-review.md`](norwegian-review.md), which is the maintainer's list of drafts to read.
4. Run `node --run test`. If the key is shown on none of the pages that `tests/language-switch.test.js` builds, the test fails: add a page that shows it or, if no page can, add the key to `elsewhere` in that test.

If you change a text that already exists, look at its translation too, and set an approved translation back to `"approved": false` if you change it.

### Add a language
The app itself needs no change. To add Swedish:

1. Copy `app/i18n/no.json` to `app/i18n/sv.json`.
2. In `_meta`, set `lang` (the BCP 47 tag: `sv`), `label` (what the language switch says: `SV`), `decimal` and `group` (the number separators), `name` (the language's name in itself: `svenska`) and `nameInBase` (its name in English: `Swedish`).
3. Translate the texts, leaving whatever is in `{braces}` as it is. Set `"source": null, "approved": false` on every entry, including the ones that came over with a Norwegian source or approval, or they will be shown as already checked. Use `"text": null` for what you have not translated.
4. Add `"sv"` to `files` in `app/i18n/languages.json`.
5. Run `node --run test`. No test needs changing for the new language.

### Glossary
[`glossary.md`](glossary.md) has the Norwegian model terms with their sources, and the terms that have none, each with the reason for the choice. `tests/glossary.test.js` checks it against `no.json` and the model specification. It does not read `samgrip2.doc`, so check a page number by hand when you add a row.

## Make a change
The workflow is in [CONTRIBUTING.md](../CONTRIBUTING.md) and the project's rules are in [CLAUDE.md](../CLAUDE.md). In short: work on a branch, run the tests and the linter, open a pull request. The maintainer merges. Ask before adding a dependency of any kind.

Where to start, for the usual changes:

| To change | Start in | And then |
|---|---|---|
| Words on a screen | `app/i18n/en.json` and `app/i18n/no.json` | See [Add or change a text](#add-or-change-a-text). |
| When a warning is shown, or add one | `app/views/warnings.js` | A new one needs `warning.<code>.title` and `warning.<code>.text`, and a row in the user guide. |
| What a file is refused for | `app/study/study-file.js`, `app/study/nbm-sheet.js`, `app/study/csv.js` or a reader | A new reason needs a code in `app/study/file-error.js`, a text `file.error.<code>`, a row in the user guide and a test with a file that is refused. |
| How precise a number is, or its unit | `app/views/format.js` and `app/views/fields.js` | `tests/views.test.js` |
| Which results a table shows | `app/views/fields.js` | |
| Which currencies a Paradigm can be in | `app/study/currency.js` | Only add to the list. A code that is taken out makes the Study files that use it invalid. |
| What is explained on a screen, and where | `app/views/placement.js` and `app/views/explain.js` | See [Explanations and claims](#explanations-and-claims). |
| A formula | Nowhere. | The core is the workbooks as they are, including what looks wrong. Report it instead. The known cases are under [Findings for review](model-spec.md#findings-for-review). |

### The user guide
[`user-guide.md`](user-guide.md) is tested against the app, so a change to the app can fail a test until the guide has been changed too:

- A word in bold in the guide is a word on the screen. It has to be a text in `en.json`, or one of the exceptions listed in `tests/user-guide.test.js`.
- Every warning has a row in the guide. Every message about a file, goal seek, a sweep or saving is quoted there as the app says it.
- The numbers in the worked tasks are compared with what the screens show. The steps are not tested: after a change to how a screen is used, follow the tasks by hand.
- *How this was made* is in both languages. Its texts are the `guide.made.*` keys in the language files, so that the Norwegian is reviewed like the other drafts. The app does not show them. In the guide, *Report a problem* is a link to the same page as at the foot of the app, and the bold lead-ins are not words on the screen.

## Publish it on GitHub Pages
The reference copy of the app is at <https://afh-pf.github.io/nbm-simulator/> (PF’s decision of 19 December 2026). The app is tied to no domain: it uses only relative paths, and anybody can still run it on their own computer or server.

Publishing means serving the contents of `_site/`, as `scripts/build-site.js` builds it. This takes a workflow, [`pages.yml`](../.github/workflows/pages.yml). When GitHub Pages deploys from a branch, it can serve only the root of the branch or its `/docs` folder, so it would either put the whole repository on the web or serve these documents.

### 1. The address, and why it is safe
`localStorage`, where the app keeps a visitor’s Study, belongs to an origin, not to a path. The origin here is `https://afh-pf.github.io`, and every Pages site of the AFH-PF account is on it: **any one of them could read or overwrite what a visitor has saved.** So the rule is that **the AFH-PF account publishes no other Pages site**, neither another project’s nor one of its own at `https://afh-pf.github.io/`. Then the app has the origin to itself. A site of an organisation is on the organisation’s own origin, `<org>.github.io`, and is not affected.

Before you switch Pages on in another repository of the account, give the app an address of its own first.

### 2. Moving to another address
Saved Studies do not move with the app. A visitor takes theirs along with **Save Study file** at the old address and **Open Study file** at the new one. Display settings and language are chosen again.

So tell visitors before the move, and keep the old address working while they save their files. NB! GitHub Pages redirects `github.io` addresses to [a custom domain](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site) once one is set, and then nobody can open the old address to save their file. Publish at the new address from somewhere else first, or ask people to save their files before you set the domain.

### 3. Try it from a subfolder
To see the app the way Pages serves it:

```sh
site=$(mktemp -d)
node scripts/build-site.js && cp -R _site "$site/nbm-simulator"
python3 -m http.server 8000 --bind 127.0.0.1 --directory "$site"
```

Open <http://127.0.0.1:8000/nbm-simulator/>.

### 4. Turn it on
In this order:

1. In the repository on GitHub, open Settings > Pages. Under Build and deployment, set Source to **GitHub Actions**. Do this before `pages.yml` reaches `main`, or the first deploy fails.
2. Open Settings > Environments > `github-pages` (create it if it is not there) and limit the deployment branches to `main`.
3. Merge the pull request that adds the workflow. Watch the run called **Publish** under Actions.
4. Open the address in a private window and do the line for the published copy in [`release-check.md`](release-check.md#the-published-copy).

### 5. Afterwards
- A push to `main` that changes what is in `_site/`, or how it is built, is tested as a pull request is, built and published. The paths that start a run are listed in `pages.yml`, and `tests/pages.test.js` fails if `scripts/build-site.js` starts copying from somewhere that the list leaves out. **Run workflow** under Actions publishes `main` again by hand.
- The test job repeats the steps of `ci.yml`. Change both together: `tests/pages.test.js` compares them.
- File names have no version in them. For a while after a change is published, a browser can still be using files it cached before.
- The actions are pinned to the commits of their releases as of 19 December 2026. Dependabot will propose newer ones.
- To take the site down, unpublish it under Settings > Pages and disable the workflow under Actions. With the workflow left on, the next change to the website publishes the app again.

## Known limitations
As of 18 December 2026.

Browsers:

- The app has been tested in Chrome 157.
- In Firefox 161 the printed report and the printed Comparison have been tested, and nothing else.
- Safari has never been tested, on a Mac or on an iPhone or iPad. Edge has not been tested.
- It has never been tried on a real phone or tablet. Narrow layouts have been checked in Chrome on a computer.
- Only current browsers are targeted. There are no polyfills or fallbacks.

Accessibility. WCAG 2.2 AA is the target, and the app has not had a full audit against it. What has been checked, and what is open, is in [`release-check.md`](release-check.md#wcag-22-aa). Beyond that:

- It has never been tested with a screen reader: not NVDA, JAWS, VoiceOver, TalkBack or Orca. The markup has labels, live regions and focus handling, but nobody has listened to the result.
- It has not been tested with voice control, switch access or Windows high contrast.
- Nobody with a disability has tried it.
- The tests include no general accessibility checker. `tests/accessibility.test.js` covers units, focus after deleting a Scenario, the announcement of results, an unreadable goal seek target and the page titles.

The app itself:

- On paper, a name of some 150 characters or more in the Comparison makes the head of its table taller than a quarter of the page, and then Chrome does not repeat the head when the rows go on to another page. Nothing is cut off.
- It works offline only while the page stays open. There is no service worker, so reloading or reopening the page needs the server, or at the web address a connection.
- A Study is saved in one browser, on one device, under one web address. A Study file is the only way to move it.
- One Study is open at a time, and it has one Comparison. A Study cannot be renamed. There is no undo.
- No file saved by Excel itself has been imported, in any of the four formats. The spreadsheets tested are INDECO’s `.xls` files, copies saved by LibreOffice 26.8, and files written by the tests.
- LibreOffice writes 15 significant digits to `.xlsx`, `.ods` and CSV. In a copy of `NBM1.xls` saved so, `A14` differs from the workbook in its last digit.
- A `.xls` in a format older than Excel 97 is not read, nor a file protected with a password.
- A new Paradigm cannot be edited after it has been saved. Make a copy of it and change that.
- Nothing is converted between currencies, and the currency of an imported Paradigm cannot be changed without importing it again or making a copy of it.
- The screens offer less than the engine can do. Goal seek on screen targets the unemployment rate, with three instruments to choose from, and a sweep on screen has at most 50 values.
- The Norwegian, apart from the terms quoted from the workbooks and the seminar note, is drafted and has not been reviewed.

## Known bugs
None that we know of. When you find one and do not fix it in the same change, write it down here: what happens, how to see it and where in the code.
