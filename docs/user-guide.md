# User guide

*In progress (package 10). Covers what the app does as of package 9.*

The NBM Simulator has six screens, listed down the left side (across the top on a phone). **View as** changes how precisely numbers are shown and how they are explained. **Language** changes the text, the decimal sign and how digits are grouped. Neither changes any result.

## Explanations
Beside every screen (below it on a phone) there is an explanation, written for the role chosen under **View as**. It keeps four things apart:

- **What the model calculates**: a sentence or two with the numbers from what you have on screen now. It changes when you change the inputs.
- **Explanation by the NBM Simulator**: how to read or use the screen. This is the app's own wording.
- **From Østmoe's seminar note**, under *What the sources say*: what J. H. Østmoe argues, paraphrased, each with its page in the seminar note.
- **From the NBM report** or **From αναρχία.ελ**, also under *What the sources say*: claims that are not from the seminar note, each with the report page or a link to the web page. The links open in a new tab and need a connection. The rest of the app works offline.

A claim marked **Draft, awaiting approval** has not been approved by the maintainer yet.

The role changes the wording and how many digits are shown. It never changes a result.

## Walkthrough
Choose **View as: Student** and open **Walkthrough**, the seventh screen. It takes you through the 1990 competition test in six steps: predict what a lower profit margin does to unemployment, run it, find what stayed the same, and see where the new jobs came from. It calculates on its own copy of the built-in 1990 economy, so nothing you do there changes your Study. Progress is not kept when you reload the page.

## 1. Paradigm
A Paradigm is a complete economy with all its inputs. Choose one of the three built-in Paradigms under **Open Paradigm**. You see the headline results, the three balance checks and the full field list.

### Importing a Paradigm from CSV
You can add an economy of your own. The file is sheet `NBM` of one of the workbooks, saved as CSV:

1. Open a copy of a workbook from `data/workbooks/` in LibreOffice Calc and put your numbers in the input cells (the rows marked `<--`). Do not add, remove or move rows.
2. Choose **File > Save As**, file type **Text CSV**, and tick **Edit filter settings**.
3. In the dialog, **untick "Save cell content as shown"**. This matters: with it ticked, LibreOffice rounds the numbers as they are displayed, and NBM1's profit margin of 0.0874576 is saved as 0.09. The app refuses such files.
4. In the app, on the Paradigm screen, press **Import a Paradigm from CSV** and choose the file.

The new Paradigm is named after the file and opens straight away. [`examples/paradigm-nbm1.csv`](examples/paradigm-nbm1.csv) is a file that imports as it is.

The layout, if you make the file some other way:

- Row *N* of the file is row *N* of the sheet. The value of input A*N* is in the first column and its label from the workbook in the second. The labels are how the app checks that the rows are in the right place.
- The 19 inputs are in rows 6-12, 14, 17-20, 22, 23, 25 and 27-30. Other rows are ignored.
- Row 5 holds the year in the first column and the price base year in the third (`2025`). If the third is empty, the base year is read from the label, as in NBM1: `<-- PERIODE (Basisår 1985)`.
- Numbers are plain: no thousands separators, no `%`, no scientific notation. Amounts are in NOK. Rates and margins are fractions: `0.06` is 6%.
- Columns are separated by commas, with a point as the decimal sign. Semicolons between columns also work, with either a point or a comma as the decimal sign (not both in one file).

If something is wrong with the file, the app says what and imports nothing. Numbers that are valid but implausible are imported, with the usual warnings.

Excel files (`.xls`, `.xlsx`) cannot be imported directly. Save them as CSV first.

### Deleting an imported Paradigm
Open the Paradigm and press **Delete Paradigm**. Before anything happens you are shown what will go with it:

- every Scenario made from this Paradigm,
- the columns in the Comparison that show this Paradigm or one of its Scenarios. The other columns of the Comparison stay as they are.

Press **Delete Paradigm** again to go ahead, or **Cancel** (or Esc) to keep everything. Deleting also removes it from what is saved in this browser and cannot be undone. Study files you saved earlier still contain it.

The three built-in Paradigms cannot be deleted.

## 2. Scenario
A Scenario is a set of changes to the open Paradigm. Choose one, or press **New Scenario**. Type a new value in any input and leave the field (Tab or click elsewhere): the results update, and the field shows what the Paradigm's value was. Typing the Paradigm's value back removes the change.

Type numbers without thousands separators (spaces are fine): `4249817`, `6.88`. In Norwegian you can write `6,88`.

## 3. Goal seek
Choose the unemployment rate you want and the input that may change. The app shows the value that input would need, and runs it forward again as a check. Goal seek starts from the Scenario that is selected on the Scenario screen.

## 4. Sweep
Choose one input to vary, and give either a range (from, to, number of values) or a list of values separated by semicolons, such as `25; 29.77; 35`. You get a table with the results for each value and a chart of the result you pick. All other inputs stay as they are in the Scenario that is selected on the Scenario screen. Up to 50 values.

## 5. Comparison
Tick the Paradigms and Scenarios to put side by side. The table shows values, or differences from the first column. Results in base-year prices are not subtracted between Paradigms with different base years.

## 6. Study
Tick what goes into the report under **Include in report**. **Print preview** shows the report, and nothing but what is ticked is in it.

- Each ticked Paradigm and Scenario gets a finding with its unemployment rate. A warning about its results, or the reason it has no result, is printed directly under the finding.
- **Comparison** adds a table and a figure of the ticked Paradigms and Scenarios. The table has four side by side, and continues in numbered parts if there are more.
- You can choose between the Paradigms and Scenarios that are ticked on the Comparison screen. Tick one there first if it is missing.

The numbers are the ones on the other screens, in the role and language you have chosen, so set those before you print.

To print, press **Print or save as PDF**. Your browser's print dialog opens with the report on A4 pages. For a PDF file, choose **Save as PDF** as the printer (**Save to PDF** in Firefox). You do not need to turn on background graphics.

**Save Study file** downloads `nbm-study.json`: your Paradigms, Scenarios, Comparison and what is ticked for the report. **Open Study file** opens such a file again, on this device or another, and replaces the Study you have open. A file that is damaged or has invalid values is refused and nothing changes.

## Languages
Choose **EN** or **NO** under **Language**, at the top of the page. Labels, explanations, units and messages change. No number does: the same results are written with a decimal comma and a space between groups of digits, so `1,899,918` becomes `1 899 918` and `11.30` becomes `11,30`. A number you have typed stays the same number, with the other decimal sign. Names you have given to Scenarios are not translated.

### About the Norwegian
The Norwegian has not been reviewed yet. While that is so, the app says **Norwegian awaiting review** at the top of every screen and on the printed report.

- The names of inputs and results are the labels from Østmoe's workbooks, written as they are there, capital letters included. They and a few other terms quoted from the workbooks or from Østmoe's seminar note have no underline.
- Other Norwegian text is a draft until it has been reviewed, and has a dotted underline. A draft sentence can contain terms that are quoted.
- Text that has not been translated at all is shown in English, tagged **EN**.

The [glossary](glossary.md) lists the Norwegian terms and where each one comes from, or why it was chosen if it has no source. The drafts are listed for review in [norwegian-review.md](norwegian-review.md).

## Warnings
The app always shows what the formulas give. It adds a warning when:
- unemployment is below zero (employment is larger than the labour force),
- the wage is below zero,
- goal seek needs imports, investment or the wage to be below zero,
- c − b is above 1, which makes the demand multiplier negative.

If 1 − (c − b) is zero or very close to it, there is no usable result and the app says so.

## Your data
Nothing is sent anywhere. The app saves your Study, role and language in this browser, so they are there when you come back. The Study screen tells you if saving in the browser is not working.

What is saved in the browser stays on this device and is visible to anyone who uses the same browser profile. Clearing the browser's data for the site removes it, and the app then starts again with the built-in examples. To keep a copy, save a Study file.
