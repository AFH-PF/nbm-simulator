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

## `spreadsheets/`

Copies of the three workbooks in `.xlsx` and `.ods`, and `NBM1-changed-C44` in `.xls`, `.xlsx` and `.ods`, in which the formula of C44 has `*1.01` added and the workbook is recalculated. The importer must read the first as it reads the workbooks, and warn about the second. The workbooks themselves are tested as they are in `data/workbooks/`.

They are committed, and not made by the tests, because making them needs LibreOffice, which the CI does not have. They were made on 18 December 2026 with LibreOffice 26.8.3.1 by the macro `make_copies.py`, which also clears the document properties, so that no names of persons come with them:

```sh
d=$(mktemp -d ~/nbm-XXXXXX)   # LibreOffice from a snap can only see its own folder, ~/snap/libreoffice/common/
mkdir -p $d/profile/user/Scripts/python $d/out
cp data/workbooks/*.xls $d/
cp tests/fixtures/spreadsheets/make_copies.py $d/profile/user/Scripts/python/
NBM_COPIES=$d libreoffice -env:UserInstallation=file://$d/profile --headless 'vnd.sun.star.script:make_copies.py$make?language=Python&location=user'
cp $d/out/* tests/fixtures/spreadsheets/
```

LibreOffice writes 15 significant digits to `.xlsx` and `.ods`. One input of the workbooks has more, A14 of NBM1, which differs from the workbook in its last digit in these copies. The tests say so. Spreadsheets with every digit, and damaged and hostile files, are written by the tests themselves (`tests/helpers/spreadsheet-files.js`).
