# Software notes

*In progress (package 11). Covers the app as of package 10.*

## Running it
The app is static files in `app/`, with no build step. It uses ES modules and loads its language files with `fetch`, so it needs to be served over HTTP (opening `index.html` from disk does not work). Any static server will do:

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory app
```

Then open <http://127.0.0.1:8000/>.

## Modules
| Folder | What is in it |
|---|---|
| `app/engine/` | The workbook formulas, validation, goal seek, sweeps. |
| `app/study/` | `store.js`: state of the open Study. `evaluate.js`: the only place the model is run on user input, always after `validateInputs`. `persistence.js`: saving, opening and importing, on top of `study-file.js` (validation of a Study) and `csv.js` (reading a Paradigm from CSV). `builtin.js`: the three Paradigms. |
| `app/views/` | One file per screen in `screens/`. `page.js`: the whole page for one state of the app, which `main.js` puts on screen. `format.js`: numbers to and from text. `warnings.js`: the warning rules. `dom.js`: element building and in-place updates. |
| `app/i18n/` | One JSON file per language, listed in `languages.json`. |

## State
Views read state with `store.get()` and change it through the store's methods; the store notifies the page, which re-renders. State holds inputs only. Every result is recalculated.

## Saving, opening and importing
The views use only `createPersistence(store)` from `app/study/persistence.js`: `saveFile()`, `openFile(file)`, `importParadigm(file)`, and `status()` for whether changes are being saved in the browser. A file that cannot be used rejects with a `FileError`; the views show `file.error.<code>` from the language files.

Deleting a Paradigm takes two steps: `store.removalOf(id)` returns what would be deleted, the view shows it, and `persistence.removeParadigm(plan)` deletes it only if that is still exactly what would be deleted (another tab may have changed the Study in between).

`store.replace()` and `store.addParadigm()` do not validate. Anything from a file or from storage goes through `validateStudy` or `readParadigmCsv` first.

### Study format
A Study file, and the value under `nbm.study` in `localStorage`, is the state returned by `store.get()`:

```json
{
  "version": 1,
  "paradigms": [{ "id": "P1", "name": "...", "baseYear": 2025, "year": 2026, "inputs": { "A6": 5650000 } }],
  "scenarios": [{ "id": "s1", "paradigmId": "P1", "name": "...", "changes": { "A27": 0.05 } }],
  "comparison": { "columns": ["P1", "s1"] },
  "study": { "name": "...", "excluded": ["comparison"] }
}
```

(`inputs` is shortened here: a Paradigm has all 19.) It holds inputs and never results. `validateStudy` checks all of it and rejects unknown keys. Some rules worth knowing:

- A built-in Paradigm (`NBM1`, `NBM2`, `NBM2025`) must have exactly the values in `builtin.js`, so a file cannot show other numbers under a workbook's name.
- An imported Paradigm must pass `validateInputs`. A Scenario's changes only have to be finite numbers, because the editor allows values that have no result.
- `nameKey` (a key in the language files) is accepted only for the names the app itself uses. Everything else has `name`.
- A change to the format that older code cannot read needs a new `version`.

Stored data that fails validation is never overwritten by autosave. Only opening a Study file replaces it.

### CSV
`csv.js` reads the layout described in the [user guide](user-guide.md#importing-a-paradigm-from-csv). The files in `tests/fixtures/csv/` were saved by LibreOffice from the workbooks in `data/workbooks/`, including one saved "as shown" that must be refused.

## The printed report
The report is the `.sheet` element on the Study screen, built by `sheet` in `app/views/screens/study.js`. The preview and the paper are the same markup. The `@media print` block in `app/views/style.css` hides everything else, and the browser makes the PDF: there is no PDF library.

When you add something to the report:

- Nothing may scroll. What is scrolled out of view is left out of the print, which is why the table is split into parts of `COLUMNS_PER_TABLE` columns.
- Names can be 200 characters long with no spaces. They have to wrap, so they are HTML text: text in an SVG does not wrap. The figure is one small SVG per bar for the same reason, and because a drawing taller than a page is cut.
- A page must not end inside a finding and its warnings, a part of the table or a bar, or right after a heading. Such blocks have `break-inside: avoid`, and `section` puts a heading in one block with the first thing under it.
- Write numbers with `num`, as the screens do. `tests/report.test.js` compares them with the Comparison, Paradigm and Scenario screens in every role and language.

The tests cannot see where a page ends. After a change to the report, print it to PDF with many Scenarios, long names and warnings, in both languages.

## Role content
- `app/views/explain.js` decides what the explanation panel says for a screen and a role. It has no DOM and does no calculation of its own: each screen passes in the results it has already computed, and facts are filled from those. Text is in the language files under `xp.*` and `fact.*`. Do not write a number into any of it; a test checks.
- `app/views/claims.js` is the registry of political-economic claims: id, source and whether the maintainer has approved it. The text of claim `X` is `claim.X`. Which panel shows which claim is in `PANEL_CLAIMS` in `explain.js`, and in `STEPS` in `walkthrough.js`.
- [`role-content-review.md`](role-content-review.md) lists every claim for approval. Tests check that it has the exact text, placement and reference of each one, so update it in the same commit as a claim. `approved: true` is only allowed for a claim whose box is ticked there.
- `app/views/walkthrough.js` holds the Student walkthrough's steps and logic (no DOM); `screens/walkthrough.js` draws it. It evaluates the built-in `NBM1` and never writes to the store.

## Languages
`app/i18n/languages.json` lists the language files and names the default. `en.json` is the base: one string per key. Other files have the same keys, and each key is one of:

- `{ "text": "...", "source": "..." }`: quoted from a source. The source is `NBM workbook ..., as recorded in docs/model-spec.md` or `samgrip2.doc, p. N`.
- `{ "text": "...", "source": null, "approved": false }`: a draft with no source. Shown with a dotted underline until the maintainer sets `approved` to `true`. A draft that is letter for letter the English is not underlined.
- `{ "text": null, "source": null, "approved": false }`: not translated yet. The English text is shown, tagged `EN`.

While any text of a language is a draft or untranslated, the app shows "*Norwegian* awaiting review" for it, on every screen and on the printed report.

### Text and numbers in views
- Text on the page goes through `tx` in `app/views/parts.js`, which marks drafts and untranslated text. Inside an SVG `<text>` use `svgTx`, and `txWith` where a placeholder is filled with an element. Plain `i18n.t` is for what cannot hold markup: attributes and `<option>`.
- Numbers are written by `app/views/format.js`, with the language's `decimal` and `group`, and read back with `parseTyped`. A language that groups digits with a point does not accept a point as the decimal sign.
- New state that holds text a person has typed must be carried over in `switchLanguage` in `app/views/page.js`, or changing language changes the number it stands for.

`tests/language-switch.test.js` builds every screen in every role, in English and in Norwegian. It fails if a number differs by more than its separators, if text does not come from the language files, or if draft text is not marked. A new screen or state needs a case there.

### Adding a language
No code changes:

1. Copy `no.json` under a new name, for example `se.json`.
2. Set `_meta`: `lang` (the BCP 47 tag), `label` (what the language switch says), `decimal` and `group` (number separators), `name` (the language's name in itself) and `nameInBase` (its name in English, for the review note).
3. Translate the texts. Keep what is in `{braces}` as it is. Use `"text": null` for anything not translated yet.
4. Add the name of the file, without `.json`, to `files` in `languages.json`.

`tests/add-language.test.js` does this with an invented language.

### Glossary and review
- [`glossary.md`](glossary.md) has the Norwegian model terms with their sources, and the terms that have none. A term with no source is translated from the terminology of the subject (Frisch's and Østmoe's usage first, then Statistics Norway's) and listed with the reason for the choice. `tests/glossary.test.js` checks it against `no.json` and the model spec. It does not read `samgrip2.doc`, so a page number is checked by hand when a row is added.
- [`norwegian-review.md`](norwegian-review.md) is the table of drafts for the maintainer. It is generated: after changing a language file, run `node tests/helpers/review-table.js`. A test fails while it is out of date.

## The user guide
[`user-guide.md`](user-guide.md) is for people who use the app. `tests/user-guide.test.js` compares it with the app, so a change to the app can fail a test until the guide has been changed too:

- A word in bold in the guide is a word on the screen. It has to be a text in `en.json`, or one of the exceptions listed in the test (LibreOffice, the browser's print dialog, names the reader has typed).
- Every warning has a row in the guide. Every message about a file, goal seek, a sweep or saving is quoted there as the app says it, so a new message needs a row.
- The worked tasks are rendered again, and the numbers in their tables compared with what the screens show. The steps themselves are not tested: after a change to how a screen is used, follow the tasks by hand.
- *How this was made* is in both languages. Its texts are the `guide.made.*` keys in the language files, so that the Norwegian is reviewed like other drafts. The app does not show them.
