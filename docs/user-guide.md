# User guide

The NBM Simulator runs J. H. Østmoe's National Budgeting Model in your web browser. You start from an economy, for example Norway in 2025, change some of its numbers, and read what the model calculates for jobs, prices and trade.

You do not need to know the model to use it. Read the first four sections, which are short, and then do the [worked task](#four-worked-tasks) for your role. The rest is there when you need it.

Words in **bold** are words you see on the screen. Text in `this style` is something you type, or the name of a file.

## Contents
- [Open the app](#open-the-app)
- [What the model does](#what-the-model-does)
- [Four words](#four-words)
- [Find your way around](#find-your-way-around)
- [Four worked tasks](#four-worked-tasks)
  - [Public: what would more public investment do?](#public-what-would-more-public-investment-do)
  - [Student: does stronger competition give more jobs?](#student-does-stronger-competition-give-more-jobs)
  - [Academic: how much does the return on capital matter?](#academic-how-much-does-the-return-on-capital-matter)
  - [Insider: can you reproduce a result from the NBM report?](#insider-can-you-reproduce-a-result-from-the-nbm-report)
- [The screens](#the-screens)
  - [1. Paradigm](#1-paradigm), with [importing from CSV](#importing-a-paradigm-from-csv)
  - [2. Scenario](#2-scenario), with [the 19 inputs](#the-19-inputs) and [the main results](#the-main-results)
  - [3. Goal seek](#3-goal-seek)
  - [4. Sweep](#4-sweep)
  - [5. Comparison](#5-comparison)
  - [6. Study](#6-study), with [printing](#print-or-save-as-pdf) and [saving and opening](#save-and-open)
  - [7. Walkthrough](#7-walkthrough)
- [Explanations and sources](#explanations-and-sources)
- [Warnings](#warnings)
- [Other messages](#other-messages)
- [Languages](#languages)
- [Your data](#your-data)
- [How this was made](#how-this-was-made) · [Hvordan dette ble laget](#hvordan-dette-ble-laget)

## Open the app
The app does not have a public web address yet. You run it on your own computer, in three steps. You need Python 3 and a current web browser.

1. Get the files. On [github.com/AFH-PF/nbm-simulator](https://github.com/AFH-PF/nbm-simulator), press Code, then Download ZIP, and unzip what you get.
2. Open a terminal in the unzipped folder and run:

   ```sh
   python3 -m http.server 8000 --bind 127.0.0.1 --directory app
   ```

3. Open <http://127.0.0.1:8000/> in your browser.

Leave the terminal open while you use the app. When you are done, press Ctrl+C in it.

Double-clicking `index.html` does not work. The page stays blank, because a browser does not let a page opened from disk load the rest of the app.

Once the page has loaded, the app works without an internet connection.

## What the model does
The model describes one economy in one year with 19 numbers, called the inputs. Everything else it calculates from them. The main line has four steps:

1. Consumption, net investment and exports, less imports, give the **Nominal net product**: the value in kroner of what the economy produces in the year, after wear on its capital. Part of consumption and part of imports depend on the net product itself. With the numbers that come with the app, one krone more of exports therefore adds about 1.43 kroner to the net product. That factor is the **Demand multiplier**.
2. The net product has to cover three things: profit, a return on the capital in use, and pay for work. Take away the first two and divide what is left by the **Annual labour cost**. The answer is **Employment**, in work-years. A work-year is one person working full time for a year.
3. **Unemployment** is the **Labour force** minus employment.
4. Employment times **Net labour productivity** is the same production measured in volume. Value divided by volume is the price level, which the app calls the **Net product deflator**.

So the model tells you what follows from a set of numbers, given these relations. It is not a forecast, and it does not tell you how to bring a number about. The formulas are set out cell by cell in the [model specification](model-spec.md).

## Four words
The app uses four words in a fixed way, and so does this guide.

- **Paradigm**: a complete baseline economy with all its inputs. Norway in 2025 is a Paradigm.
- **Scenario**: a set of changes applied to one Paradigm. "Norway in 2025, but with 50 billion kroner more public investment" is a Scenario. The Paradigm itself stays as it was.
- **Comparison**: a side-by-side view of two or more Paradigms or Scenarios.
- **Study**: a saved bundle of Paradigms, Scenarios and Comparisons that can be printed as a report. Whatever you make in the app is part of the Study you have open. In this version a Study has one Comparison.

Three Paradigms come with the app. Each holds the numbers from one of Østmoe's workbooks:

| Paradigm | Workbook | Prices of |
|---|---|---|
| **Norway 1990, 1985 prices** | `NBM1.xls` | 1985 |
| **Norway 2025** | `NBM2025.xls` | 2025 |
| **Norway 2026 (preliminary), 2025 prices** | `NBM2.xls` | 2025 |

The app opens with a Study that already has three Scenarios on Norway 1990, so that there is something to look at.

## Find your way around
- The six screens are listed on the left: **Paradigm**, **Scenario**, **Goal seek**, **Sweep**, **Comparison** and **Study**. On a phone they are in a row across the top, which you can slide sideways.
- **View as**, at the top, chooses your role: **Insider**, **Academic**, **Student** or **Public**. A role is not an account and locks nothing. It changes how many digits you see and how the numbers are explained. It never changes a result.
- **Language**, also at the top, switches between **EN** and **NO**. That changes no result either.
- An explanation of what you are looking at is beside each screen, or below it if the window is narrow.
- A value you type is used when you press Enter or move to another field. Type it without thousands separators: `1130.5`, not `1,130.5`.

The same unemployment rate, in the four roles:

| Role | Norway 1990 reads | Cell addresses such as C46 |
|---|---|---|
| **Insider** | 11.3017 % | Shown |
| **Academic** | 11.30 % | Shown |
| **Student** | 11.30 % | Hidden |
| **Public** | 11.3 % | Hidden |

A cell address says where the number is on sheet `NBM` of Østmoe's workbooks.

## Four worked tasks
Each task goes from a question to an answer, using only what comes with the app. Do the one for your role. They do not depend on each other.

### Public: what would more public investment do?
The question: in 2025, what does the model say happens to unemployment if the public sector invests 50 billion kroner more?

1. Under **View as**, choose **Public**.
2. Open **Paradigm**. Under **Open Paradigm**, choose **Norway 2025**. This is where you start from: unemployment is 4.5 %.
3. Open **Scenario** and press **New Scenario**.
4. In **Scenario name**, replace the name with `More public investment` and press Enter.
5. In **Public gross fixed investment**, replace 305 with `355` and press Enter. The unit is **NOK bn**, billions of kroner, so you have added 50 billion.
6. Read the **Results**. These are four of them:

   | | Norway 2025 | Your Scenario | Change |
   |---|---:|---:|---:|
   | **Unemployment rate** | 4.5 % | 2.5 % | −2.0 percentage points |
   | **Employment** | 2.64 million work-years | 2.69 million work-years | +56,000 |
   | **Imports** | 1,861 NOK bn | 1,890 NOK bn | +29 |
   | **Net financial investment abroad** | 804 NOK bn | 776 NOK bn | −29 |

   The model gives more work and lower unemployment. It also gives higher imports, and net financial investment abroad that is lower by the same amount.
7. Open **Comparison**. Under **Columns**, untick everything that is ticked. Then tick **Norway 2025** and **More public investment**. The table and the chart now show the two side by side.
8. Open **Study** and press **Print or save as PDF**. Choose to save as PDF in the dialog that opens. You now have a report you can send to someone.

If you quote a number from it, say which year it is for, and that it comes from a model calculation.

### Student: does stronger competition give more jobs?
The question: if stronger competition brought the profit margin down, what does the model say would happen to unemployment? You will guess first, then test it.

1. Under **View as**, choose **Student**. A seventh screen appears in the list.
2. Open **Walkthrough**. You are at **Step 1 of 6**, **Meet the economy**: Norway in 1990. Read it and press **Next**.
3. **Make a prediction**. Choose what you think happens to unemployment if the profit margin falls by one percentage point. **Next** is grey until you have chosen. Press it.
4. **Run the test**. Press **Lower it by one percentage point**. Read what happened, and whether it is what you predicted. Press **Next**.
5. **What stayed the same?** One of the three results did not move at all. Choose the one you think it is. If you pick another, the app shows you how much that one moved, and you can try again. Press **Next**.
6. **Where did the jobs come from?** Read the explanation, which has your numbers in it. Press **Next**.
7. **What this does not tell you**. Read it, open **What the sources say**, and press **Finish**.
8. Now do the same without help. Press **Open the Scenario screen**. Check that **Norway 1990, 1985 prices** is chosen under **Open Paradigm**, and press **New Scenario**.
9. In **Scenario name**, replace the name with `My competition test` and press Enter. In **Aggregate profit margin**, replace 8.74576 with `7.74576` and press Enter.
10. Compare your **Results** with the walkthrough. You should have:

    | | Norway 1990 | Your Scenario | Change |
    |---|---:|---:|---:|
    | **Unemployment rate** | 11.30 % | 9.92 % | −1.38 percentage points |
    | **Employment** | 1,899,918 work-years | 1,929,561 work-years | +29,643 |
    | **Nominal net product** | 567.7 NOK bn | 567.7 NOK bn | 0 |

11. Write two sentences underneath: what you changed, and what the model held still to get this answer.

### Academic: how much does the return on capital matter?
The question: from the 2025 Paradigm to the 2026 Paradigm, the return on capital falls and employment rises. How much of that does the model attribute to the rate alone, and how steep is the response?

1. Under **View as**, choose **Academic**. Cell addresses appear beside the names.
2. Open **Comparison**. Under **Columns**, untick everything that is ticked. Then tick **Norway 2025** first and **Norway 2026 (preliminary), 2025 prices** second. The first column is the one the others are measured against.
3. Under **Table shows**, choose **Difference from Norway 2025**. Employment is 43,429 work-years higher. But the row **Inputs that changed** lists 16 inputs, so this table cannot tell you what the rate did by itself.
4. Change only the rate. Open **Scenario**, choose **Norway 2025** under **Open Paradigm**, and press **New Scenario**. In **Scenario name**, type `2025 with the 2026 rate` and press Enter.
5. In **Nominal annual return on capital**, replace 4.29 with `4.23` and press Enter. The other 18 inputs stay at their 2025 values, so the change in the results is the model's response to the rate:

   | | Norway 2025 | Your Scenario | Change |
   |---|---:|---:|---:|
   | **Unemployment rate** | 4.51 % | 4.07 % | −0.44 percentage points |
   | **Employment** | 2,635,571 work-years | 2,647,688 work-years | +12,117 |

6. In the explanation, open **What the sources say**. It has what Østmoe argues about the rate, with pages in the seminar note, and what the worksheet leaves for the analyst to justify.
7. Open **Sweep**. It starts from the Scenario you just made. Under **Vary**, choose **Nominal annual return on capital (A27)**. Under **Values from**, choose **A list**. Replace the values with `3.5; 4; 4.23; 4.29; 4.5; 5` and press Enter.
8. Read the table. It has six results for each value. These are the first two:

   | Return on capital (A27) | Unemployment rate (C46) | Employment (C44) |
   |---:|---:|---:|
   | 3.50 % | −1.27 % | 2,795,113 work-years |
   | 4.00 % | 2.39 % | 2,694,137 work-years |
   | 4.23 % | 4.07 % | 2,647,688 work-years |
   | 4.29 % | 4.51 % | 2,635,571 work-years |
   | 4.50 % | 6.04 % | 2,593,160 work-years |
   | 5.00 % | 9.70 % | 2,492,184 work-years |

9. Look at the first row. It is marked **Implausible**: at 3.5 % the formulas give more employment than there is labour force. Employment is linear in the rate in this model, and nothing in the formulas stops it at full employment. If you use the series, say where it stops being usable.

### Insider: can you reproduce a result from the NBM report?
The [NBM report](../sources/NBM_Economic_Report.pdf), pp. 10–11, takes the 2026 economy, sets the return on capital to 4.44577614 %, and finds the private investment that brings unemployment down to 1.5 %. You will do the same.

1. Under **View as**, choose **Insider**.
2. Open **Paradigm** and choose **Norway 2026 (preliminary), 2025 prices**. These are the stored values of `NBM2.xls`: **Unemployment rate** (C46) is 4.3897 %.
3. Open **Scenario** and press **New Scenario**. In **Scenario name**, type `2027 proposal` and press Enter. In **Nominal annual return on capital** (A27), replace 4.23 with `4.44577614` and press Enter. Unemployment rises to 5.9357 %.
4. Open **Goal seek**. Above the title it says **Goal seek · from 2027 proposal**. Under **To** you want `1.5`, and under **By changing** you want **Private gross fixed investment**. Both are already set, unless you have changed them on this visit.
5. Read **Required**: 1,130.990339 NOK bn, which is 115.990339 more than the Paradigm has. Under **Forward run, as a check**, the app has run that value through the model and got 1.5 % back.
6. Goal seek changes nothing in your Study. To keep the answer, open **Scenario** again and type it into **Private gross fixed investment** (A18): `1130.990339`, without the comma. Press Enter.
7. Compare the **Results** with the report:

   | | Cell | In the app | In the report |
   |---|---|---:|---:|
   | **Unemployment rate** | C46 | 1.5000 % | 1.5000 % |
   | **Employment** | C44 | 2,759,970.000 work-years | 2,759,970 work-years |
   | **Unemployment** | C45 | 42,030.000 work-years | 42,030 work-years |
   | **Net product deflator** | C53 | 1.029433 | 1.029433 |
   | **Net financial investment abroad** | C56 | 753.632806 NOK bn | 753.63 NOK bn |

8. Open **Comparison**. Untick everything that is ticked, then tick **Norway 2026 (preliminary), 2025 prices** and **2027 proposal**, in that order. **Inputs that changed** should show A18 and A27 and nothing else.
9. Open **Study** and press **Save Study file**. You get `nbm-study.json`, with the inputs behind all of the above. Whoever opens it with **Open Study file** gets the same results, because the app calculates them again.

## The screens

### 1. Paradigm
This screen shows one Paradigm as it is, before any changes. Choose which under **Open Paradigm**. From the top, you see:

- Four headline results: **Unemployment rate**, **Employment**, **Nominal net product** and **Net product deflator**.
- **Balance checks**: three sums that show how the results hang together. The first adds consumption, net investment and exports, less imports, up to the nominal net product. The second adds production and unused capacity up to production capacity. The third is how much more direct demand it would take to reach full employment.
- **Field list**: the 19 inputs and 38 results, in six groups. Press the heading of a group to open or close it.

A ⚑ after a name means that the maintainer has not approved that English name yet.

You cannot change the numbers of a Paradigm. To try other numbers, make a [Scenario](#2-scenario). To work on an economy that does not come with the app, import one.

#### Importing a Paradigm from CSV
The file is sheet `NBM` of one of the workbooks, saved as CSV. With LibreOffice Calc:

1. Open a copy of a workbook from `data/workbooks/` and put your numbers in the input cells, which are the rows marked `<--`. Do not add, remove or move rows.
2. Open the sheet called `NBM`. Choose **File** > **Save As**, choose the file type **Text CSV (.csv)**, and tick **Edit filter settings**.
3. Press Save. In the dialog that opens, untick **Save cell content as shown**. This matters: with it ticked, LibreOffice rounds the numbers to what is displayed, and a profit margin of 0.0874576 is saved as 0.09. The app refuses such files.
4. In the app, open **Paradigm**, press **Import a Paradigm from CSV** and choose the file.

The new Paradigm is named after the file and opens straight away. To try it without making a file, import [`examples/paradigm-nbm1.csv`](examples/paradigm-nbm1.csv).

If something is wrong with the file, the app says what and imports nothing: see [the messages](#when-a-csv-file-is-not-imported). Numbers that are valid but implausible are imported, with the usual [warnings](#warnings). Excel files (`.xls`, `.xlsx`) cannot be imported directly. Save them as CSV first.

If you make the file some other way, this is the layout:

- Row *N* of the file is row *N* of the sheet. The value of input A*N* is in the first column and its label from the workbook in the second. The labels are how the app checks that the rows are in the right place.
- The 19 inputs are in rows 6–12, 14, 17–20, 22, 23, 25 and 27–30. Other rows are ignored.
- Row 5 holds the year in the first column and the price base year in the third, for example `2025`. If the third is empty, the base year is read from the label, as in NBM1: `<-- PERIODE (Basisår 1985)`.
- Numbers are plain: no thousands separators, no `%`, no scientific notation. Amounts are in kroner, not billions. Rates and margins are fractions: `0.06` is 6 %.
- Columns are separated by commas, with a point as the decimal sign. Semicolons between columns also work, with either a point or a comma as the decimal sign, but not both in one file.

#### Deleting an imported Paradigm
1. Open the Paradigm and press **Delete Paradigm**.
2. Read what will go with it: every Scenario made from the Paradigm, and the columns in the Comparison that show the Paradigm or one of those Scenarios. The other columns stay as they are.
3. Press **Delete Paradigm** again to go ahead, or **Cancel** (or Esc) to keep everything.

Deleting cannot be undone. Study files you saved earlier still contain the Paradigm. The three Paradigms that come with the app cannot be deleted.

### 2. Scenario
This screen is where you change numbers.

1. Under **Open Paradigm**, choose the Paradigm you want to start from. Its Scenarios are listed below.
2. Choose a Scenario, or press **New Scenario**. A new Scenario starts with no changes. To rename it, edit **Scenario name** and press Enter.
3. Type a new value in any input and press Enter. The **Results** update at once: the Paradigm's value, the Scenario's value and the change between them.
4. An input you have changed is marked, with the Paradigm's value under it, for example **Changed. In NBM2025:** 305. To undo the change, type that value back.

**Delete Scenario** removes the Scenario you have selected, after asking you. Changes to one Scenario do not touch the others, or the Paradigm.

#### The 19 inputs
| Input | Cell | You type it in | What it is |
|---|---|---|---|
| **Population** | A6 | persons | Residents. Used for the results per resident. |
| **Labour force** | A7 | work-years | The work that would be done in a year with nobody unemployed. |
| **Net labour productivity** | A8 | NOK per work-year, at base-year prices | What one work-year produces, after wear on capital. |
| **Annual labour cost** | A9 | NOK per work-year | What one work-year costs the employer. |
| **Net external transfers, interest and similar flows** | A10 | NOK bn | Interest, transfers and the like from abroad, less what is paid abroad. |
| **Public disposable income (T)** | A11 | NOK bn | Taxes and duties, less transfers and subsidies. |
| **Public consumption** | A12 | NOK bn | Goods and services that the public sector uses up in the year. |
| **Fixed private consumption** | A14 | NOK bn | Private consumption that is given as a fixed amount. |
| **Public gross fixed investment** | A17 | NOK bn | New public buildings, roads, equipment and the like, before wear. |
| **Private gross fixed investment** | A18 | NOK bn | The same for private owners. |
| **Inventory accumulation** | A19 | NOK bn | The change in stocks. Negative when stocks are run down. |
| **Depreciation** | A20 | NOK bn | Wear on capital during the year. |
| **Real capital stock, at money value** | A22 | NOK bn | Land, plant, buildings, equipment and the like, valued in kroner. |
| **Exports** | A23 | NOK bn | What is sold abroad. |
| **Fixed imports** | A25 | NOK bn | Imports that are given as a fixed amount. |
| **Nominal annual return on capital** | A27 | % a year | The return that the real capital has to earn. The workbook's label also calls it the interest rate. |
| **Aggregate profit margin** | A28 | % | The share of the nominal net product that is left as profit when work and the return on capital have been paid for. |
| **Marginal propensity to consume (c)** | A29 | a ratio, such as 0.7 | Of one more krone of net product, how much is spent on consumption. |
| **Marginal propensity to import (b)** | A30 | a ratio, such as 0.4 | Of one more krone of net product, how much is spent on imports. |

#### The main results
| Result | Cell | What it is |
|---|---|---|
| **Unemployment rate** | C46 | Unemployment as a percentage of the labour force. |
| **Employment** | C44 | The work done in the year, in work-years. |
| **Unemployment** | C45 | The labour force minus employment, in work-years. |
| **Nominal net product** | C50 | The value of the year's production after wear on capital, at that year's prices. |
| **Real net product** | C51 | The volume of the same production, at base-year prices. |
| **Net product deflator** | C53 | The price level: the nominal net product divided by the real one. 1 means the prices of the base year. |
| **Imports** | C54 | What is bought from abroad. |
| **Net financial investment abroad** | C56 | Exports minus imports, plus net external transfers. |
| **Real net product per resident** | C61 | The real net product divided by the population. Shown on the Comparison screen. |

The rest are in the **Field list** on the Paradigm screen, and in the [model specification](model-spec.md).

### 3. Goal seek
Usually you change an input and read the result. Goal seek works backwards: you choose the unemployment rate, and it finds the value of one input that gives it.

1. Check where it starts from. Above the title it says, for example, **Goal seek · from Higher rate**. That is the Scenario selected on the Scenario screen. If the Paradigm has no Scenarios, it is the Paradigm.
2. Under **To**, type the unemployment rate you want, in per cent, and press Enter.
3. Under **By changing**, choose the input that may change: **Private gross fixed investment**, **Fixed imports** or **Annual labour cost**. All other inputs stay as they are.
4. Read the answer:
   - **Required** is the value the input would need, and how far that is from the value it has now.
   - **Inverse run** is the calculation backwards, from the unemployment rate to the input.
   - **Forward run, as a check** puts the answer back into the model and shows that it gives the rate you asked for.
   - **Before and after** shows what else changes.

Goal seek never changes your Study. To keep an answer, type it into the Scenario.

To start from a Paradigm's own numbers when it already has Scenarios, press **New Scenario** on the Scenario screen and change nothing in it.

The algebra can have an answer that is impossible in practice, such as imports below zero. The app shows such an answer with a [warning](#warnings).

### 4. Sweep
A sweep gives one input several values in turn, and shows the results for each.

1. Check where it starts from. It is the same Scenario as for goal seek, and it is named above the title. All inputs except the one you vary stay as they are there.
2. Under **Vary**, choose the input. Any of the 19 will do.
3. Under **Values from**, choose how to give the values:
   - **A range**: fill in **From**, **To** and **Number of values**. The fields start at 20 % below and 20 % above the value the input has now, with five values.
   - **A list**: type the values with semicolons between them, for example `25; 29.77; 35`.
4. Read **Results for each value**: one row per value, with six results. Under **Chart shows**, choose which of the six the chart draws.

A sweep can have at most 50 values. It does not change your Study.

### 5. Comparison
1. Under **Columns**, tick the Paradigms and Scenarios to put side by side. They become columns in the order you tick them.
2. Read the table. It has the nine results listed under **Rows**.
3. Under **Table shows**, choose **Values**, or the differences from the first column. To measure from another column, untick the columns before it and tick them again, so that it comes first.
4. The last row, **Inputs that changed**, lists for each column the inputs that differ from the first column.
5. Under **Chart shows**, choose **Unemployment rate** or **Net financial investment abroad** for the chart.

Amounts in base-year prices cannot be subtracted when two Paradigms have different base years. The table then shows a dash in place of the difference, and under **Values** it writes the other base year beside the number.

### 6. Study
This screen makes the report, and saves and opens your work.

#### Choose what goes into the report
**Include in report** lists the Paradigms and Scenarios that are ticked on the Comparison screen, and the Comparison itself. If one you want is missing, tick it on the Comparison screen first.

**Print preview** shows the report as it will be printed:

- **Findings**: the unemployment rate of each Paradigm and Scenario you have ticked. A warning about its results, or the reason it has no result, is printed directly under it.
- **Table 1. Comparison**: unemployment rate, employment and net product deflator, side by side. With more than four Paradigms and Scenarios, the table continues in numbered parts.
- **Figure 1**: the unemployment rates as bars.
- A last line that names the model and the workbooks the numbers come from.

The table and the figure are included while **Comparison** is ticked. The heading of the report is the name of the Study. There is no way to change that name in the app yet.

#### Print or save as PDF
1. Choose **View as** and **Language** first. The report has the digits, the cell addresses and the language you have chosen.
2. Press **Print or save as PDF**. Your browser's print dialog opens, with the report on A4 pages.
3. For paper, choose your printer. For a PDF file, choose **Save as PDF** as the destination (in Firefox, **Save to PDF**).

You do not need to turn on background graphics.

#### Save and open
The app saves your Study in this browser as you work. A Study file is a copy that you keep yourself, or give to someone else.

- **Save Study file** downloads `nbm-study.json`, with your Paradigms, your Scenarios, the Comparison and what is ticked for the report. It holds inputs only. Results are calculated again when the file is opened.
- **Open Study file** opens such a file, on this computer or another. It replaces the Study you have open, so the app asks you first. If you want to keep the open Study, save it as a file before you say yes.

A file that cannot be used changes nothing: see [the messages](#when-a-study-file-is-not-opened).

### 7. Walkthrough
This screen is there when **View as** is **Student**. It takes you through one experiment on the 1990 economy in six steps, as in the [Student task](#student-does-stronger-competition-give-more-jobs). **Back** takes you back a step, and **Start again** at the end takes you back to the beginning.

It calculates on its own copy of the economy, so nothing you do there changes your Study. Your place is kept while you visit other screens, and lost if you reload the page.

## Explanations and sources
The explanation beside each screen is written for the role under **View as**. It keeps apart who is saying what:

- **What the model calculates**: a sentence or two with the numbers you have on the screen now. It changes when you change the inputs.
- **Explanation by the NBM Simulator**: how to read or use the screen, in the app's own words.
- **What the sources say**, which you press to open. Each statement in it is a short paraphrase, under the name of its source:
  - **From Østmoe’s seminar note**: what J. H. Østmoe argues, with the page in the seminar note.
  - **From the NBM report, edited by αναρχία.ελ**: with the page in the [NBM report](../sources/NBM_Economic_Report.pdf).
  - **From αναρχία.ελ, not from Østmoe’s note**: with a link to the web page. The links open in a new tab and need a connection.

What the sources argue is not a result of the model, and the app does not present it as one. A statement that the maintainer has not approved yet is marked **Draft, awaiting approval**.

## Warnings
The app always shows what the formulas give. When that is unlikely to make sense, it adds a warning. A warning stops nothing and corrects nothing. A Scenario, a column or a row with a warning is also marked **Implausible** or ⚠, and in a report the warning is printed under the finding.

There are five.

| Warning | What it means | What you can do | To see it |
|---|---|---|---|
| **Implausible result: unemployment below zero** | Employment has come out larger than the labour force. The formulas have no capacity ceiling, so they go on creating work when there is nobody left to do it. | Make the change smaller. Read the results as "more than full employment", not as a number of jobs. | Open **Scenario**. On **Norway 1990, 1985 prices**, choose **Investment +50 bn**. |
| **Check the propensities: c − b is above 1** | Of one more krone, more than a krone is spent at home. The **Demand multiplier** turns negative, so that more spending gives a smaller net product. | Check **Marginal propensity to consume (c)** and **Marginal propensity to import (b)**. One of them is probably mistyped. | In a new Scenario on **Norway 1990, 1985 prices**, type `1.5` as the propensity to consume. |
| **Implausible: negative wage** | The **Annual labour cost** is below zero. | Look for a minus sign. If the number came from goal seek, the target cannot be reached through the wage in any realistic way. | In a new Scenario, type `-1` as the **Annual labour cost**. |
| **Implausible result: negative investment** | Goal seek found an answer, but it needs **Private gross fixed investment** below zero. Even with no private investment at all, the economy would not get to the unemployment rate you asked for. | Choose another target, or another input under **By changing**. | On **Goal seek**, from **Higher rate**, choose **Private gross fixed investment** under **By changing** and type `60` under **To**. |
| **Implausible result: negative imports** | Goal seek found an answer, but it needs **Fixed imports** below zero. Even with no fixed imports at all, the economy would not get to the unemployment rate you asked for. | Choose another target, or another input under **By changing**. | On **Goal seek**, from **Higher rate**, choose **Fixed imports** under **By changing** and type `1.5` under **To**. |

The last two are checked on goal seek's answers only. If you type a negative investment or negative imports into a Scenario yourself, the app calculates with it and shows no warning.

## Other messages
When the app cannot calculate something, or cannot use a file, it says so. These are the messages and what to do about them.

### When a number is missing or not accepted
| The app says | What to do |
|---|---|
| Enter a number, without thousands separators. This value has not been applied. | Type `1234.5` and not `1,234.5`. In Norwegian, type `1234,5`. The results are still those for the last number that was accepted. |
| 1 − (c − b) is zero or very close to it, so the demand multiplier has no usable value. Change c (A29) or b (A30) to see results. | The model divides by 1 − (c − b), so there is no result when **Marginal propensity to consume (c)** is 1 more than **Marginal propensity to import (b)**. Change one of the two. |
| **not defined**, where a number should be | That result would need a division by zero. For example, there is no **Unemployment rate** when the **Labour force** is 0. Check the inputs. |
| These inputs cannot be calculated. Check the values. | This is rare. Check the inputs of the Scenario, starting with the last one you changed. |

### When goal seek has no answer
| The app says | What to do |
|---|---|
| This input cannot move the target from these values. Try another instrument. | Choose another input under **By changing**. |
| No finite value of this input gives the target. Try another target or instrument. | Choose another unemployment rate, or another input. |
| The target has no value for these inputs. Check the inputs of the Scenario. | The Scenario has no unemployment rate to start from, for example because its labour force is 0. |
| A value was found, but running it forward does not give the target precisely enough, so no answer is shown. | Choose another unemployment rate, or another input. |
| No answer could be calculated for this target and instrument. | Choose another unemployment rate, or another input. |

### When a sweep does not run
| The app says | What to do |
|---|---|
| Enter one or more numbers separated by semicolons, without thousands separators. | Write the list like this: `3.5; 4; 4.5`. |
| Enter a whole number of values, 2 or more. | Change **Number of values**. |
| A sweep on this screen can have at most 50 values. | Use fewer values, or run the sweep in two parts. |
| No result: 1 − (c − b) is zero or very close to it at this value. | This is about one row of the table. The other values have been calculated. |

### When a Study file is not opened
| The app says | What to do |
|---|---|
| Choose a Study file. Its name ends in .json. Nothing was changed. | Choose the `.json` file. |
| This file is larger than a Study file can be (5 MB). Nothing was changed. | Check that it is the right file. |
| This is not a Study file, or it is damaged. Nothing was changed. | Get the file again from where it was saved. |
| This Study file was saved by a newer version of the NBM Simulator. Nothing was changed. | Get the newest version of the app. |
| This file has missing or invalid values, so it is not a usable Study file. Nothing was changed. | The file has probably been edited outside the app. Get an unedited copy. |
| The file could not be read. Nothing was changed. | Choose the file again. Check that it is still where it was. |
| The file could not be used. Nothing was changed. | Try again, or try another copy of the file. |

### When a CSV file is not imported
*N* stands for the number of the row or cell that the app names.

| The app says | What to do |
|---|---|
| Choose a CSV file. Its name ends in .csv. Spreadsheet files (.xls, .xlsx) must be saved as CSV first. | Save sheet `NBM` as CSV, as described under [importing](#importing-a-paradigm-from-csv). |
| The numbers in this file are formatted for display, which rounds them. Save the CSV again with “Save cell content as shown” switched off. Nothing was imported. | Save the file again, and untick that option this time. |
| The file is not valid CSV: a quotation mark is not closed. Nothing was imported. | Save the file again from the spreadsheet. |
| This CSV file is not in NBM layout: none of the input labels from sheet NBM are in its second column. Nothing was imported. | Check that it was sheet `NBM` that you saved, and not another sheet. |
| Row *N* should be input A*N*, but its label is not the one from sheet NBM. Check that no rows were added, removed or moved. Nothing was imported. | Start again from a fresh copy of the workbook, and change only the numbers. |
| Input A*N* has no value. Nothing was imported. | Fill in that cell. |
| The value of input A*N* is not a plain number. Rates and margins are fractions: write 0.06 for 6%. Nothing was imported. | Take any unit, `%` sign or thousands separator out of that cell. |
| The value of input A*N* has a comma where the rest of the file does not use one as the decimal sign. Use a point, or save with semicolons between columns and commas in all decimals. Nothing was imported. | Use the same decimal sign in the whole file. |
| The price base year is missing. Put it in cell C5, for example 2025. Nothing was imported. | Type the year that the fixed prices are from in cell C5. |
| In this file 1 − (c − b) is zero or very close to it, so the model has no usable result. Check c (A29) and b (A30). Nothing was imported. | Change A29 or A30 in the file. |
| This file is larger than a Paradigm file can be (1 MB). Nothing was imported. | Check that it is the right file. |
| This Study already has as many Paradigms as a Study can hold. Nothing was imported. | Delete an imported Paradigm that you no longer need. |

### When something is not saved, deleted or loaded
The **Study** screen always says whether your work is being saved in the browser.

| The app says | What to do |
|---|---|
| Changes to this Study are saved in this browser. Save a Study file to keep a copy or move it to another device. | Nothing. This is how it should be. |
| Changes are not being saved in this browser. Save a Study file to keep your work. | The browser is not letting the app store anything. Save a Study file before you close the page. |
| There is a Study saved in this browser that could not be read. It has been left as it is, so your changes are not being saved here. Save a Study file to keep your work. Opening a Study file replaces the unreadable one and turns saving back on. | Save a Study file if you have made anything now. Then open a Study file, when you no longer need the unreadable one. |
| “*name*” was deleted here, but what is saved in this browser could not be updated. It may come back when you reload the page. | Reload the page. If the Paradigm is back, delete it again. |
| That Paradigm is no longer in this Study. Nothing was deleted. | It was deleted already, for example in another tab. |
| The app could not be loaded. Reload the page to try again. | Reload the page. If it happens again, check that the terminal from [Open the app](#open-the-app) is still running. |

## Languages
Choose **EN** or **NO** under **Language**. Labels, explanations, units and messages change. No number does: the same results are written with a decimal comma and a space between groups of digits, so `1,899,918.005` becomes `1 899 918,005`. A number you have typed stays the same number. Names you have given to Scenarios are not translated.

The Norwegian has not been reviewed yet. While that is so, the app says **Norwegian awaiting review** at the top of every screen and on the printed report.

- The names of inputs and results are the labels from Østmoe's workbooks, written as they are there, capital letters included. They and a few other terms quoted from the workbooks or from the seminar note have no underline.
- Other Norwegian text is a draft until it has been reviewed, and has a dotted underline.
- Text that has not been translated at all is shown in English, tagged **EN**.

The [glossary](glossary.md) lists the Norwegian terms and where each one comes from. The drafts are listed for review in [norwegian-review.md](norwegian-review.md). This guide is in English, apart from [Hvordan dette ble laget](#hvordan-dette-ble-laget).

## Your data
- Nothing is sent anywhere. There are no accounts and no tracking.
- Your Study, your role and your language are saved in this browser, so they are there when you come back.
- What is saved stays on this device, and is visible to anyone who uses the same browser profile.
- Clearing the browser's data for the site removes it. The app then starts again with the built-in examples. To keep a copy, [save a Study file](#save-and-open).

## How this was made
- The simulator was built by PF with Claude Code, Anthropic’s AI coding assistant.
- Every change was reviewed and merged by PF.
- The model core is tested against J. H. Østmoe’s three workbooks.
- The political-economic claims in the app were approved by PF.

## Hvordan dette ble laget
*Norwegian awaiting review · Norsk venter på gjennomgang*

- Simulatoren er laget av PF med Claude Code, Anthropics KI-assistent for programmering.
- Hver endring er gjennomgått og flettet inn av PF.
- Modellkjernen er testet mot J. H. Østmoes tre arbeidsbøker.
- De politisk-økonomiske påstandene i appen er godkjent av PF.
