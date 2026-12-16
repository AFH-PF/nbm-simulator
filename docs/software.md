# Software notes

*In progress (package 11). Covers the app as of package 6.*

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
| `app/study/` | `store.js`: state of the open Study. `evaluate.js`: the only place the model is run on user input, always after `validateInputs`. `persistence.js`: the interface for saving, opening and importing. `builtin.js`: the three Paradigms. |
| `app/views/` | One file per screen in `screens/`. `format.js`: numbers to and from text. `warnings.js`: the warning rules. `dom.js`: element building and in-place updates. |
| `app/i18n/` | One JSON file per language, listed in `languages.json`. |

## State
Views read state with `store.get()` and change it through the store's methods; the store notifies the page, which re-renders. State holds inputs only. Every result is recalculated.

## For package 4
Implement `createPersistence(store)` in `app/study/persistence.js` and set its `can` flags to `true`. The Save and Open buttons and the Import control are already wired to it, so the views should not need to change. Validate file contents there: `store.replace()` and `store.addParadigm()` expect data that has been validated. An imported Paradigm needs `id`, `name`, `baseYear` and the 19 `inputs`.

## Languages
`en.json` is the base: one string per key. In other files each key is one of:

- `{ "text": "...", "source": "..." }`: quoted from a source. Shown.
- `{ "text": "...", "source": null, "approved": false }`: a draft with no source. Shown with a dotted underline, under the "Norwegian awaiting review" note, until the maintainer sets `approved` to `true`.
- `{ "text": null, "source": null, "approved": false }`: not translated yet. The English text is shown, tagged `EN`.

To add a language, add its file and list it in `languages.json`.
