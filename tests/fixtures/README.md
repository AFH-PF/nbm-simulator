# Test fixtures

One file per workbook in `data/workbooks/`, extracted from sheet `NBM`. Cell addresses, names, units and formulas are documented in [`docs/model-spec.md`](../../docs/model-spec.md).

| Key | Contents |
|---|---|
| `workbook` | Source file, its SHA-256 and the sheet name |
| `period` | Accounting year (A5) and price base year (C5, `null` in NBM1). No formula reads them. |
| `inputs` | The 19 economic inputs, by cell address |
| `expected` | The 45 numeric formula results as Excel stored them, by cell address |
| `expectedText` | The 3 formulas with text results (B3, B14, C59). Layout and label text, not model results. |

Numbers are the stored IEEE 754 doubles, unrounded. Evaluating the workbook formulas in JavaScript, with the operation order given in the spec, reproduces every value in `expected` exactly. Money is in NOK, rates and margins are fractions, and C43, C46 and C63 are percentages.

Do not edit these files by hand or adjust them to make a test pass.

## `csv/`

Sheet `NBM` of each workbook, saved as CSV by LibreOffice Calc with "Save cell content as shown" switched off (it writes 15 significant digits). The command is `libreoffice --headless --convert-to 'csv:Text - txt - csv (StarCalc):44,34,76,1,,1033,false,false,false' NBM2025.xls`. `NBM1-as-shown.csv` is the same sheet saved with that option on, which rounds the values. The importer must refuse it.
