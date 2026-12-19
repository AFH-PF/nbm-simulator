# User guide

Welcome to Cogrips-NBM!

Here you can analyse the economy yourself. J. H. Østmoe argued that the steering of an economy must not be left only to the state, the ministers and parliament. The municipalities, the organisations and the People, experts included, should take part in the planning (Østmoe, Cogripsmodel-Notatet v. 3.4, p. 105). But if the People are to take part, the People must be able to do the sums.

So do them! This app runs Østmoe's National Budgeting Model in your own web browser. Take a measure, for example 50 billion kroner more public investment in Norway, and see for yourself what it does to jobs, prices and trade, for the economy as a whole. From the bottom up.

You do not need to be an economist. First read the four short sections below. Then take one of the [four tasks](#analyse-it-yourself-four-tasks). The rest of the guide is there for when you need it.

Words in **bold** are words you see on the screen. Text in `this style` is something you type, or the name of a file.

## Contents
- [Open the app](#open-the-app), also in Norwegian: [Åpne appen](#åpne-appen)
- [What the model does](#what-the-model-does)
- [Four words](#four-words)
- [Find your way around](#find-your-way-around)
- [Analyse it yourself: four tasks](#analyse-it-yourself-four-tasks)
  - [What would more public investment do?](#what-would-more-public-investment-do)
  - [Does stronger competition give more jobs?](#does-stronger-competition-give-more-jobs)
  - [How much does the return on capital matter?](#how-much-does-the-return-on-capital-matter)
  - [Can you reproduce a result from the NBM report?](#can-you-reproduce-a-result-from-the-nbm-report)
- [Exercises](#exercises), also in Norwegian: [Øvelser](#øvelser)
- [The screens](#the-screens)
  - [Choose a Paradigm](#choose-a-paradigm) and [New Paradigm](#new-paradigm)
  - [1. Paradigm](#1-paradigm), with [importing a file](#importing-a-paradigm) and [exporting](#export-a-paradigm-as-csv)
  - [2. Scenario](#2-scenario), with [the 19 inputs](#the-19-inputs) and [the main results](#the-main-results)
  - [3. Goal seek](#3-goal-seek)
  - [4. Sweep](#4-sweep)
  - [5. Comparison](#5-comparison)
  - [6. Study](#6-study), with [printing](#print-or-save-as-pdf) and [saving and opening](#save-and-open)
  - [7. Learn](#7-learn)
  - [8. Sources](#8-sources)
- [Explanations and sources](#explanations-and-sources)
- [Warnings](#warnings)
- [Other messages](#other-messages)
- [Languages](#languages)
- [Your data](#your-data)
- [How this was made](#how-this-was-made) · [Slik ble dette laget](#slik-ble-dette-laget)

## Open the app
Open <https://afh-pf.github.io/nbm-simulator/> in a current web browser. There is nothing to install, and there is no account.

What you enter stays in your browser. The pages themselves come from GitHub Pages, and like other web hosts GitHub logs the IP address of whoever fetches them.

Or run it on your own computer. All you need is Node.js 22 or later, Python 3 and a current web browser. Here is how you do it:

1. First, get the files. On [github.com/AFH-PF/nbm-simulator](https://github.com/AFH-PF/nbm-simulator), press Code, then Download ZIP, and unzip what you get.
2. Then, open a terminal in the unzipped folder and run:

   ```sh
   node scripts/build-site.js && python3 -m http.server 8000 --bind 127.0.0.1 --directory _site
   ```

3. Finally, open <http://127.0.0.1:8000/> in your browser. That's it!

The first part of the command puts the app, the workbooks and the PDFs together in a folder called `_site`, and the second serves that folder.

Leave the terminal open while you use the app. When you are done, press Ctrl+C in it.

NB! Double-clicking `index.html` does not work. The page stays blank, because a browser does not let a page opened from disk load the rest of the app.

Either way, once the page has loaded, you can pull out the network cable. The app works without the internet for as long as the page stays open. At the web address, the workbooks and the PDFs still need a connection.

A Study is saved in your browser for one address. To take it from one to the other, save it as a Study file at the first address and open the file at the second.

Reload a tab and you are on the same screen, with the same Paradigm and Scenario open. Each tab has its own place, until you close it.

## What the model does
The model bakes a cake and shares it out. The cake is what the economy produces in one year. 19 numbers, called the inputs, describe the economy, and everything else the model calculates from them. It is four simple questions:

1. First: how big is the cake? Consumption, net investment and exports, less imports, give the **Nominal net product**: the value in kroner of what the economy produces in the year, after wear on its capital. What people earn they partly spend again, some of it at home and some of it on goods from abroad. With the numbers that come with the app, one krone more of exports therefore adds about 1.43 kroner to the net product. That factor is the **Demand multiplier**.
2. Second: who gets which slice? Profit takes one slice. The return on the capital in use takes another. What is left of the cake pays for work. Divide it by the **Annual labour cost**, and you have **Employment**, in work-years. A work-year is one person working full time for a year.
3. Third: how many are left without a job? **Unemployment** is the **Labour force** minus employment.
4. Fourth: what happens to prices? Employment times **Net labour productivity** is the same cake measured in volume, in goods and services instead of kroner. Value divided by volume is the price level. The app calls it what the workbook calls it: **Price level of the net product**.

So if the cake stays the same size, and profit or capital takes a bigger slice, there is less left for work, and the model gives fewer jobs. Remember that, and you have understood the heart of the model!

NB! The model tells you what follows from a set of numbers, given these relations. It is not a forecast, and it does not tell you how to bring a number about. If you want to check the sums, every formula is set out cell by cell in the [model specification](model-spec.md).

## Four words
There are only four words you have to learn. The app uses them the same way every time, and so do we.

- **Paradigm**: a complete baseline economy with all its inputs. Norway in 2025 is a Paradigm.
- **Scenario**: a set of changes applied to one Paradigm, in other words your measures. "Norway in 2025, but with 50 billion kroner more public investment" is a Scenario. The Paradigm itself stays as it was, so try what you like.
- **Comparison**: a side-by-side view of two or more Paradigms or Scenarios, for example before and after a measure.
- **Study**: a saved bundle of Paradigms, Scenarios and Comparisons that can be printed as a report. Everything you make in the app is part of the Study you have open. In this version a Study has one Comparison.

Three Paradigms come with the app. Each holds the numbers from one of Østmoe's workbooks:

| Paradigm | Workbook | Prices of |
|---|---|---|
| **Norway 1990, 1985 prices** | `NBM1.xls` | 1985 |
| **Norway 2025** | `NBM2025.xls` | 2025 |
| **Norway 2026 (preliminary), 2025 prices** | `NBM2.xls` | 2025 |

The first time you open the app, it asks you to [choose a Paradigm](#choose-a-paradigm). The Study already has three Scenarios on Norway 1990, the NBM report’s examples, so you can start analysing straight away.

## Find your way around
The top of the page stays where it is while you scroll. In a window 1024 pixels wide or more it has two rows:

- First the name, **Cogrips-NBM**. In the middle, **Digits** and **Show**. On the right, **Language**.
- Below, in the middle, the eight screens as tabs, numbered 1 to 8: **Paradigm**, **Scenario**, **Goal seek**, **Sweep**, **Comparison**, **Study**, **Learn** and **Sources**. The one you are on is marked. Move between them with the Tab key and press Enter or Space.
- **Working on**, at the right end of that row (where the window has no room for the tabs in the middle beside it, they stand a little to the left), is where you choose what you work on: a Paradigm, and if you like one of its Scenarios, which stands under it. The Paradigms are in two groups, **Workbooks** (the ones that come with the app) and **Your Paradigms** (the ones you make or import). Each says which economy it is, the year, the price base year and the currency. The first item in the list, **Choose a Paradigm…**, takes you to [the screen with the same name](#choose-a-paradigm). You choose once, for **Paradigm**, **Scenario**, **Goal seek** and **Sweep**. **Comparison** and **Study** have their own selection, under **Columns** and **Include in report**, and they share it.

In a narrower window, on a phone, or when you zoom a long way in, the two rows fold into one slim bar. It has a menu button, `☰`, the name, and where you are: the number and name of the screen, and what you work on. Press `☰`, the **Menu** button, to find the tabs, **Working on**, **Digits**, **Show** and **Language**. Esc closes the menu, and so does choosing a screen.

What the settings do:

- **Digits** is how precisely you see the numbers: **Exact**, or **Rounded for quoting** when you want a number to put in a leaflet or an article.
- **Show** turns three things on or off. **Cell addresses**, such as C46, beside the names. **Equations**: under every result, the equation behind it. **Explanations**: a short introduction under the title of each screen, and ⓘ buttons beside some names, with [what the sources say](#explanations-and-sources).
- **Language** switches between **EN** and **NO**.
- None of these changes a single result. The numbers are the same for the top and for the grassroots. Your choices are remembered in this browser.
- While **Explanations** is on, we explain what you are looking at, under the title and behind the ⓘ buttons: see [Explanations and sources](#explanations-and-sources).
- A value you type is used when you press Enter or move to another field. Type it without thousands separators: `1130.5`, not `1,130.5`.

At the bottom of every screen you find which version this is, where the source code is, and how to cite it. **Licence AGPL-3.0**, **Source code**, **Download**, **How to cite**, **Report a problem**, **Security**, **How this was made** and **Contact** each open in a new tab, and need a connection. There, beside the line that says that nothing leaves your device, is also [**Forget this browser’s data**](#your-data).

The page is white. The heads of the tables are dark green, salmon marks where you are and what you have chosen, and amber marks a warning.

At the start you have **Exact** digits, **Cell addresses** on, **Equations** off and **Explanations** on. Here is the same unemployment rate, both ways:

| Digits | Norway 1990 reads |
|---|---|
| **Exact** | 11.3017 % |
| **Rounded for quoting** | 11.3 % |

A cell address tells you where the number is on sheet `NBM` of Østmoe's workbooks, so you can go there and check it.

## Analyse it yourself: four tasks
Enough reading. Now analyse for yourself! Each task starts with a simple question and ends with an answer, and you need nothing but what comes with the app. Take the question that interests you, or do all four, in any order.

### What would more public investment do?
The question is simple: if the public sector had invested 50 billion kroner more in 2025, what would the People have got out of it, according to the model? Here is how you find out.

1. Under **Digits**, choose **Rounded for quoting**.
2. Open **Paradigm**. Under **Working on**, choose **Norway · 2025 · 2025 prices · NOK**. This is the economy as it is, before you have done anything: unemployment is 4.5 %.
3. Now for the measure. Open **Scenario** and press **New Scenario**.
4. In **Scenario name**, replace the name with `More public investment` and press Enter.
5. In **Public gross fixed investment**, replace 305 with `355` and press Enter. The unit is **NOK bn**, billions of kroner, so you have just invested 50 billion more, on the People's behalf.
6. Read the **Results**. Here are four of them:

   | | Norway 2025 | Your Scenario | Change |
   |---|---:|---:|---:|
   | **Unemployment rate** | 4.5 % | 2.5 % | −2.0 percentage points |
   | **Employment** | 2.64 million work-years | 2.69 million work-years | +56,000 |
   | **Imports** | 1,861 NOK bn | 1,890 NOK bn | +29 |
   | **Net financial investment abroad** | 804 NOK bn | 776 NOK bn | −29 |

   The main findings are these. First, there is work for more people: 56,000 more work-years, and unemployment down from 4.5 to 2.5 %. Second, imports rise by 29 billion kroner, because part of the new income is spent on goods from abroad. Third, there is 29 billion kroner less left over to invest abroad.
7. Now see it before and after. Open **Comparison**. Under **Columns**, untick everything that is ticked. Then tick **Norway 2025** and **More public investment**. The table and the chart show you the two side by side.
8. Finally, open **Study** and press **Print or save as PDF**. Choose to save as PDF in the dialog that opens. You now have your own report. Send it to a friend, your union, your local paper or your member of parliament!

NB! When you quote a number from it, say which year it is for, and that it comes from a model calculation.

### Does stronger competition give more jobs?
The question is simple: if stronger competition cuts the slice of the cake that goes to profit, do more people get work? Guess first. Then test whether you are right.

1. Under **Digits**, choose **Exact**.
2. Open **Learn**. You are at **Step 1 of 6**, **Meet the economy**: Norway in 1990, with a lot of people out of work. Read it and press **Next**.
3. **Make a prediction**. What do you think happens to unemployment if the profit margin falls by one percentage point? Choose. **Next** is grey until you have. Then press it.
4. **Run the test**. Press **Lower it by one percentage point**. See what happened, and whether you guessed right. Press **Next**.
5. **What stayed the same?** One of the three results did not move at all. Which one? If you pick another, the app shows you how much that one moved, and you can try again. Press **Next**.
6. **Where did the jobs come from?** Read the explanation. It has your own numbers in it. Press **Next**.
7. **What this does not tell you**. Read it, open **What the sources say**, and press **Finish**.
8. Now do it again, without us holding your hand. Press **Open the Scenario screen**. Check that **Norway · 1990 · 1985 prices · NOK** is chosen under **Working on**, and press **New Scenario**.
9. In **Scenario name**, replace the name with `My competition test` and press Enter. In **Aggregate profit margin**, replace 8.74576 with `7.74576` and press Enter.
10. Compare your **Results** with the walkthrough. You should have:

    | | Norway 1990 | Your Scenario | Change |
    |---|---:|---:|---:|
    | **Unemployment rate** | 11.3017 % | 9.9178 % | −1.3839 percentage points |
    | **Employment** | 1,899,918.005 work-years | 1,929,561.121 work-years | +29,643.116 |
    | **Nominal net product** | 567.722000 NOK bn | 567.722000 NOK bn | 0 |

    There it is: the same cake, a thinner slice to profit, and almost 30,000 more work-years for the People.

11. Finally, write two sentences underneath: what you changed, and what the model held still to get this answer. If you can write both, nobody can fool you with this number.

### How much does the return on capital matter?
From 2025 to 2026 the return on capital falls and employment rises. So was it the return on capital that did it? The question is simple: how much does the model attribute to the rate alone, and how steep is the response?

1. Under **Digits**, choose **Exact**, and under **Show**, tick **Cell addresses** and **Equations**. Under every result there is now an **Equation** you can open, so you can check us against the workbooks and against the report.
2. Open **Comparison**. Under **Columns**, untick everything that is ticked. Then tick **Norway 2025** first and **Norway 2026 (preliminary), 2025 prices** second. The first column is the one the others are measured against, unless you choose another under **Count differences from**.
3. Under **Table shows**, choose **Difference from Norway 2025**. Employment is 43,600.763 work-years higher. Case closed? Not so fast! The row **Inputs that differ from Norway 2025** lists 17 inputs, so this table cannot tell you what the rate did by itself.
4. So change only the rate. Open **Scenario**, choose **Norway · 2025 · 2025 prices · NOK** under **Working on**, and press **New Scenario**. In **Scenario name**, type `2025 with the 2026 rate` and press Enter.
5. In **Nominal annual return on capital**, replace 4.29 with `4.23` and press Enter. The other 18 inputs stay at their 2025 values, so what you see now is the model's response to the rate, and to nothing else:

   | | Norway 2025 | Your Scenario | Change |
   |---|---:|---:|---:|
   | **Unemployment rate** | 4.5145 % | 4.0755 % | −0.4390 percentage points |
   | **Employment** | 2,635,399.264 work-years | 2,647,516.442 work-years | +12,117.179 |

   There is your answer: the rate alone gives 12,117 work-years. For the rest, you have to look at the other inputs that changed.
6. What does Østmoe say about it? With **Explanations** on, press the ⓘ beside **Nominal annual return on capital**. There you find Østmoe's argument about the rate, with pages in the seminar note. Then, at the top of the screen, under **What if?**, open **What the sources say**: there is what the worksheet leaves for you, the analyst, to justify.
7. And how steep is it? Open **Sweep**. It starts from the Scenario you just made, which is the one chosen under **Working on**. Under **Vary**, choose **Nominal annual return on capital (A27)**. Under **Values from**, choose **A list**. Replace the values with `3.5; 4; 4.23; 4.29; 4.5; 5` and press Enter.
8. Read the table. It has six results for each value. Here are the first two:

   | Return on capital (A27) | Unemployment rate (C46) | Employment (C44) |
   |---:|---:|---:|
   | 3.5000 % | −1.2660 % | 2,794,942.114 work-years |
   | 4.0000 % | 2.3925 % | 2,693,965.626 work-years |
   | 4.2300 % | 4.0755 % | 2,647,516.442 work-years |
   | 4.2900 % | 4.5145 % | 2,635,399.264 work-years |
   | 4.5000 % | 6.0511 % | 2,592,989.139 work-years |
   | 5.0000 % | 9.7097 % | 2,492,012.651 work-years |

9. Finally, look at the first row. It is marked **Implausible**: at 3.5 % the formulas put more people to work than there are. Employment is linear in the rate in this model, and nothing in the formulas stops it at full employment. Use the series by all means, but say where it stops being usable!

### Can you reproduce a result from the NBM report?
The [NBM report](../sources/NBM_Economic_Report.pdf), pp. 10–11, takes the 2026 economy, sets the return on capital to 4.44577614 %, and finds the private investment that brings unemployment down to 1.5 %. You do not have to take the report's word for it, or ours. The question is simple: do you get the same? Here is how you check.

1. Under **Digits**, choose **Exact**, and under **Show**, tick **Cell addresses**.
2. Open **Paradigm** and choose **Norway 2026 (preliminary), 2025 prices**. These are the stored values of `NBM2.xls`, the economy before you have touched it: **Unemployment rate** (C46) is 4.3897 %.
3. First, the higher return. Open **Scenario** and press **New Scenario**. In **Scenario name**, type `2027 proposal` and press Enter. In **Nominal annual return on capital** (A27), replace 4.23 with `4.44577614` and press Enter. Unemployment rises to 5.9357 %. So far the measure costs jobs.
4. Then, the investment. Open **Goal seek**. Above the title it says **Goal seek · from 2027 proposal**. Under **To** you want `1.5`, and under **By changing** you want **Private gross fixed investment**. Both are already set, unless you have changed them on this visit.
5. Read **Required**: 1,130.990339 NOK bn, which is 115.990339 more than the Paradigm has. You do not have to believe that either: under **Forward run, as a check**, the app has run that value through the model and got 1.5 % back.
6. Goal seek changes nothing in your Study. To keep the answer, open **Scenario** again and type it into **Private gross fixed investment** (A18): `1130.990339`, without the comma. Press Enter.
7. Now compare the **Results** with the report:

   | | Cell | In the app | In the report |
   |---|---|---:|---:|
   | **Unemployment rate** | C46 | 1.5000 % | 1.5000 % |
   | **Employment** | C44 | 2,759,970.000 work-years | 2,759,970 work-years |
   | **Unemployment** | C45 | 42,030.000 work-years | 42,030 work-years |
   | **Price level of the net product** | C53 | 1.029433 | 1.029433 |
   | **Net financial investment abroad** | C56 | 753.632806 NOK bn | 753.63 NOK bn |

   They agree, to every digit the report prints!
8. Open **Comparison**. Untick everything that is ticked, then tick **Norway 2026 (preliminary), 2025 prices** and **2027 proposal**, in that order. **Inputs that differ from Norway 2026 (preliminary), 2025 prices** should show A18 and A27 and nothing else. Those two changes are the whole proposal.
9. Finally, open **Study** and press **Save Study file**. You get `nbm-study.json`, with the inputs behind all of the above. Send it to anybody who doubts you. When they open it with **Open Study file**, they get the same results, because the app calculates them again.

## Exercises

Five exercises on Norway in 1990, each on a task of its own. Every one of them ends in numbers that are printed in the [NBM report](../sources/NBM_Economic_Report.pdf), so you do not have to take our word for anything. Lay the report beside you, do the sums, and see for yourself!

The page numbers are pages of the report, in its English edition. With **Rounded for quoting** you see fewer digits than the report prints. That is rounding, and nothing else.

### Print, change, print again

INDECO tells you how to analyse a measure with the NBM spreadsheet, in three steps. This is how they put it themselves, on [indeco.no/archive/samgrep3.htm](https://indeco.no/archive/samgrep3.htm):

> Here is how you analyze the results and consequences of various measures using the NBM1 spreadsheet: First, print out the spreadsheet as it is.
>
> Then, make the changes to the exogenously determined variables—marked with an arrow <--- that the measure is expected to bring about; the spreadsheet will automatically calculate the consequences of the measure for the economy as a whole.
>
> Finally, print out the spreadsheet again and compare the results in this second printout with the first one; this will reveal the consequences of the measure.

Now do the same in the app. The measure is INDECO’s own: the return on capital up from 6 to 6.88 %, and 48.193 billion kroner more private investment, which is what it takes for unemployment to be exactly 1.50 %.

1. First printout. Open **Comparison**. Under **Columns**, untick everything and tick **Norway 1990, 1985 prices**. Open **Study**, tick **Full sheet** and press **Print or save as PDF**. First you get the summary, and then the sheet itself, on A4 landscape: every input and every result, in the workbook’s order, under the workbook’s own labels.
2. The measure. Open **Scenario**, choose **Norway 1990, 1985 prices** and press **New Scenario**. Change two of the inputs that have an arrow in the workbook, and nothing else: in **Nominal annual return on capital**, replace 6 with `6.88`, and in **Private gross fixed investment**, replace 107.108 with `155.300892`.
3. Second printout. Open **Comparison**, untick **Norway 1990, 1985 prices** and tick your new Scenario. Open **Study** and press **Print or save as PDF** again. Look at A27 in the sheet: the input as it was, an arrow, and the input as it is now. With **Exact** digits it says `6.0000 → 6.8800`. So nobody has to take your word for what you changed.
4. Compare. Lay the two printouts side by side. This is what they should say, with the **Digits** you have chosen:

|  | Report | **Exact** | **Rounded for quoting** |
|---|---:|---:|---:|
| First printout |  |  |  |
| **Unemployment rate**, % | 11.302 (p. 5) | 11.3017 | 11.3 |
| **Employment**, work-years | 1,899,918 (p. 5) | 1,899,918.005 | 1.90 million |
| **Price level of the net product** | 1.26912 (p. 5) | 1.269118 | 1.27 |
| Second printout |  |  |  |
| **Unemployment rate**, % | 1.500 (p. 5) | 1.5000 | 1.5 |
| **Employment**, work-years | 2,109,870 (p. 5) | 2,109,870.000 | 2.11 million |
| **Price level of the net product** | 1.28142 (p. 5) | 1.281419 | 1.28 |

Those are the consequences of the measure: 209,952 more work-years (p. 7), unemployment down from 11.3 to 1.5 %, and a price level 0.97 % higher (p. 5).

5. You can let the app lay them side by side too. Open **Comparison**, tick **Norway 1990, 1985 prices** again, so that both are ticked, and open **Study**. Your Scenario’s sheet now has one column more: the difference from **Norway 1990, 1985 prices**, cell by cell. Go down to C44, employment. With **Exact** digits it says `+209,951.995`. Then follow the rest of the column, and see for yourself how far two changed inputs reach!

NB! INDECO’s page gives the investment as 48.23 billion. Type `155.338` instead and you get 1.4882 % unemployment, which the report prints too (p. 7). 48.193 is the amount that gives exactly 1.50 %.

### Let goal seek find the investment

The report says it takes 48.193 billion. Does the app find that by itself?

1. Under **Digits**, choose **Exact**. Open **Scenario**, choose **Norway 1990, 1985 prices** and the Scenario **Higher rate**. Only the return on capital has changed, to 6.88 %, and unemployment has gone up.
2. Open **Goal seek**. Under **To** you want `1.5`, and under **By changing** you want **Private gross fixed investment**.
3. Read **Required**, **Forward run, as a check** and **Before and after**, and compare with the report:

|  | Cell | Report | In the app |
|---|---|---:|---:|
| At 6.88 %, before goal seek |  |  |  |
| **Unemployment rate**, % | C46 | 16.815 (p. 5) | 16.8146 |
| **Employment**, work-years | C44 | 1,781,831 (p. 5) | 1,781,830.505 |
| What goal seek requires, on top of the investment there is |  |  |  |
| **Private gross fixed investment**, NOK bn | A18 | 48.193 (p. 7) | +48.192892 |
| At 1.50 %, after goal seek |  |  |  |
| **Unemployment rate**, % | C46 | 1.5000 (p. 7) | 1.5000 |
| **Employment**, work-years | C44 | 2,109,870 (p. 7) | 2,109,870.000 |
| **Price level of the net product** | C53 | 1.28142 (p. 5) | 1.281419 |
| **Net financial investment abroad**, NOK bn | C56 | −6.961 (p. 7) | −6.960795 |

### One point off the margin, with the equations

What does one percentage point less profit margin do to employment? You can get the answer with a pocket calculator, and then see whether the app agrees with you.

1. Under **Digits**, choose **Exact**, and under **Show**, tick **Equations**. Open **Scenario**, choose **Norway 1990, 1985 prices** and press **New Scenario**.
2. In **Aggregate profit margin** (A28), replace 8.74576 with `7.74576` and press Enter.
3. Now work it through. You don’t have to take the equations from us: in the **Results**, under **Employment**, open **Equation**. At the top is the equation, with the page of the report it is from. Under it is the workbook’s own formula, with its cells under the workbook’s own labels. Open the others the same way. Here is the whole chain, with the numbers for 1990 in it. Amounts are in kroner, and bn is billions.

```text
C50 = (A16 + A21 + A23 − A26) / (1 − (A29 − A30))
    = 567.722 bn

C44 = (C50 × (1 − A28) − A27 × A22) / A9
    = (567.722 bn × 0.9225424 − 0.06 × 2,570 bn) / 191,519
    = 1,929,561

C46 = 100 × (A7 − C44) / A7
    = 100 × (2,142,000 − 1,929,561) / 2,142,000
    = 9.918

C51 = A8 × C44
    = 235,450 × 1,929,561
    = 454.315 bn

C53 = C50 / C51
    = 567.722 bn / 454.315 bn
    = 1.24962

C63 = 100 × A9 × C44 / C50
    = 100 × 191,519 × 1,929,561 / 567.722 bn
    = 65.093
```

Notice where A28 is, and where it is not. It is not in the first line, so the nominal net product cannot move. It is in the second, so employment must.

4. Compare your answers with the **Results**, and with the report, p. 15:

|  | Cell | Report | In the app |
|---|---|---:|---:|
| **Nominal net product**, NOK bn | C50 | 567.722 | 567.722000 |
| **Employment**, work-years | C44 | 1,929,561 | 1,929,561.121 |
| **Unemployment rate**, % | C46 | 9.918 | 9.9178 |
| **Real net product**, 1985 NOK bn | C51 | 454.315 | 454.315166 |
| **Price level of the net product** | C53 | 1.24962 | 1.249622 |
| **Imports**, NOK bn | C54 | 245.391 | 245.391000 |

The **Labour share** (C63) is not among the results of a Scenario, so that one you check against your own calculation. Its equation is on **Paradigm**, under **Income and shares**. The report has 65.093 %.

### The walkthrough

If profit takes a thinner slice, do more people get work? Guess before you look!

1. Under **Digits**, choose **Exact**. Open **Learn** and press **Next**.
2. **Make a prediction**. Choose what you think happens to unemployment, and press **Next**.
3. **Run the test**. Press **Lower it by one percentage point**. Compare **Before and after** with the table below, and press **Next**.
4. **What stayed the same?** Choose the result you think did not move, and press **Next**.
5. **Where did the jobs come from?** Read it. Can you say it in your own words? Press **Next**, and then **Finish**.

|  | Report: Before | Report: After | In the app: Before | In the app: After |
|---|---:|---:|---:|---:|
| **Unemployment rate**, % | 11.302 | 9.918 | 11.3017 | 9.9178 |
| **Employment**, work-years | 1,899,918 | 1,929,561 | 1,899,918.005 | 1,929,561.121 |
| **Price level of the net product** | 1.26912 | 1.24962 | 1.269118 | 1.249622 |
| **Labour share**, % | 64.093 | 65.093 | 64.0931 | 65.0931 |
| **Nominal net product**, NOK bn | 567.722 | 567.722 | 567.722000 | 567.722000 |

The nominal net product is the one that stayed the same. The cake is as big as before, profit takes a thinner slice of it, and what that frees pays for 29,643 more work-years.

### One billion more, with and without the tax

The public sector spends one billion kroner more. How many get work? And what if it takes the billion back in taxes?

1. Under **Digits**, choose **Rounded for quoting**. Open **Scenario**, choose **Norway 1990, 1985 prices** and press **New Scenario**.
2. In **Public consumption**, replace 139.291 with `140.291` and press Enter. Read the **Results**: the billion is spent, and nobody has been taxed for it.
3. Now send the bill. In **Public disposable income (T)**, replace 168.272 with `169.272` and press Enter. Read the **Results** again, and compare both with the report, p. 15:

|  | Before | One billion more: Report | One billion more: In the app | With the tax: Report | With the tax: In the app |
|---|---:|---:|---:|---:|---:|
| **Unemployment rate**, % | 11.3 | 10.984 | 11.0 | 11.206 | 11.2 |
| **Employment**, work-years | 1.90 million | 1,906,725 | 1.91 million | 1,901,960 | 1.90 million |
| Change in employment |  |  | +7,000 |  | +2,000 |
| **Nominal net product**, NOK bn | 568 | 569.151 | 569 | 568.151 | 568 |
| Change in nominal net product |  |  | +1 |  | +0.43 |
| **Imports**, NOK bn | 245 | 245.962 | 246 | 245.562 | 246 |

So, according to the model, the billion gives about 7,000 work-years when nobody is taxed for it, and about 2,000 when it is paid for to the last krone. NB! The model does not say what the billion buys, or who pays the tax.

## The screens

### Choose a Paradigm
This is where you begin: the first time you open the app, after [New Study](#new-study), and after [Forget this browser’s data](#your-data). Come back to it at any time with **Choose a Paradigm…**, the first item under **Working on**. It has no number among the tabs. When you have work saved in this browser, the app opens where the work is, not here. And when you reload a tab, you are back where that tab was.

On the left are the Paradigms. Under **Workbooks** are the three that come with the app, each with its economy, year, price base year, currency and workbook. Under Norway 1990 stand the NBM report’s three example Scenarios. Under **Your Paradigms** are the ones you have made or imported. Press a Paradigm to open it, or a Scenario to open that.

Beside the lists you can get a Paradigm that is not there yet:

- [**New Paradigm**](#new-paradigm): type the numbers in yourself.
- **Open Study file**: continue with a Study that you or somebody else has saved, see [Save and open](#save-and-open).
- **Import a Paradigm**: from a spreadsheet or a CSV file, see [importing](#importing-a-paradigm).

### New Paradigm
Do you have the numbers of another country, another year or another municipality? Then you do not need a spreadsheet. Under **New Paradigm** you have two ways:

- **Empty**: every input is for you to fill in.
- **Copy of**: choose any Paradigm in your Study and press **Make the copy**. You get its numbers, and change the ones that differ. The original is not touched. This is also the way to change a Paradigm that you have saved.

Then fill in, from the top: **Name**, **Year (may be left empty)**, **Price base year**, **Currency**, and the 19 inputs, grouped and named as on the **Paradigm** screen, each with the label it has in the workbook. You type no results. All 45 stand beside the inputs from the start, showing —, and each appears as soon as every input it is computed from has a value, as in Østmoe’s sheet. Those that need the most inputs come last.

What you type is kept as you go, so you can stop and come back. Until you save it, the Paradigm is marked “incomplete” under **Working on**, and **Scenario**, **Goal seek**, **Sweep** and **Comparison** are not offered for it. **Save Paradigm** is grey until all 19 inputs, the price base year and the currency are there, and the app says what is still missing. After that the Paradigm is like any other: its numbers are fixed, and you make Scenarios on it.

### 1. Paradigm
This is the economy as it is, before anybody has taken any measures. Choose which one under **Working on**. With **Explanations** on, **Start here** stands under the title, and there is an ⓘ beside **Employment** and **Price level of the net product** among the headline results, beside **3. Demand needed for full employment**, and beside the group **Income and shares**. From the top, you also see:

- Four headline results: **Unemployment rate**, **Employment**, **Nominal net product** and **Price level of the net product**. In short: how large a share are without work, how much work gets done, how big the cake is, and what has happened to prices.
- **Balance checks**: three sums that show you how it all hangs together. The first adds consumption, net investment and exports, less imports, up to the nominal net product. The second adds production and unused capacity up to production capacity. The third is how much more direct demand it would take to give everybody in the labour force a job.
- **Field list**: all 19 inputs and 38 results, in six groups. Press the heading of a group to open or close it.

A ⚑ after a name means that the maintainer has not approved that English name yet.

You cannot change the numbers of a saved Paradigm. To try a measure, make a [Scenario](#2-scenario). To analyse an economy that does not come with the app, Norway in another year for example, make a [New Paradigm](#new-paradigm) or import one.

#### Importing a Paradigm
**Import a Paradigm** reads sheet `NBM` of one of the workbooks from a file of yours: a `.xls`, `.xlsx` or `.ods` spreadsheet, or the sheet saved as `.csv`. You can import INDECO’s own `.xls` files just as they are on indeco.no, or a copy with your own numbers in it. Here is how you make one:

1. First, open a copy of a workbook from `data/workbooks/` in a spreadsheet program, for instance LibreOffice Calc, which is free. Put your numbers in the input cells, which are the rows marked `<--`. Do not add, remove or move rows, and keep the sheet’s name. Then write which currency your amounts are in, as its three-letter code, in cell D5: `NOK` for Norwegian kroner, `SEK` for Swedish kronor, `EUR` for euro.
2. Save it, as `.ods`, `.xlsx` or `.xls`. Let the program calculate before you save, as it does unless you have told it not to.
3. In the app, open **Paradigm**, press **Import a Paradigm** and choose the file.

The new Paradigm is named after the file and opens straight away. The app never runs the formulas or the macros of your file. It reads what is stored in the cells, and nothing else.

##### Are the formulas Østmoe’s?
A spreadsheet keeps the result of every formula. So the app takes your 19 inputs, computes the 45 results itself with the NBM formulas, and compares them with the results your file has stored. You do not have to take anybody’s word for it. Above the Paradigm it then says one of three things:

| The app says | What it means |
|---|---|
| The results stored in the file are those of the NBM formulas. | All 45 agree, to within one part in a thousand million. |
| The results stored in the file are not all those of the NBM formulas. | Some do not. The Paradigm is imported all the same, with the inputs of your file, and the results you see are the app’s own. A table below the message names every cell that differs, with what the file has and what the NBM formulas give. The file’s formulas may not be Østmoe’s: somebody, perhaps you, has changed one or typed a number over it, or the file was saved without calculating. |
| The file has no stored results, so it could not be checked whether its formulas are those of the NBM. | There was nothing to compare with, as in a CSV file that holds the inputs only. |

The message is there during the visit in which you imported the file. It is not saved with your Study.

Forgot D5? No harm done. When a file does not say which currency it is in, the app asks you: **Which currency are the amounts in?** Choose the code under **Currency** and press **Import**, or press **Cancel** and nothing is imported. We will not guess for you. Østmoe's sums are the same in kroner, in euro and in drachmas, so nothing in the numbers says which it is. INDECO’s own workbooks leave D5 empty.

From then on, every amount in that Paradigm and in its Scenarios is shown in its currency: `SEK bn`, `SEK / work-year` and so on. NB! Nothing is converted. No exchange rate touches your numbers, and a billion kronor stays a billion kronor. Is the code wrong? Delete the Paradigm, put D5 right or leave it empty, and import the file again.

If something is wrong with the file, the app tells you what, and imports nothing: see [the messages](#when-a-file-is-not-imported). Numbers that are valid but implausible are imported, with the usual [warnings](#warnings). A file may be at most 1 MB, which is far more than sheet `NBM` needs.

##### Saving as CSV
If you would rather import a CSV file, choose **File** > **Save As** with the sheet `NBM` open, choose the file type **Text CSV (.csv)**, and tick **Edit filter settings**. Press Save, and in the dialog that opens, untick **Save cell content as shown**. NB! This matters. With it ticked, LibreOffice rounds the numbers to what is displayed, and a profit margin of 0.0874576 is saved as 0.09. The app refuses such files. Want to try an import before you make a file of your own? Import [`examples/paradigm-nbm1.csv`](examples/paradigm-nbm1.csv), which holds the inputs only.

If you make the file some other way, this is the layout:

- Row *N* of a CSV file is row *N* of the sheet. The value of input A*N* is in the first column and its label from the workbook in the second. The labels are how the app checks that the rows are in the right place.
- The 19 inputs are in rows 6–12, 14, 17–20, 22, 23, 25 and 27–30. Other rows are ignored.
- Row 5 holds the year in the first column and the price base year in the third, for example `2025`. If the third is empty, the base year is read from the label, as in NBM1: `<-- PERIODE (Basisår 1985)`.
- The fourth column of row 5, cell D5, holds the currency as an ISO 4217 code, for example `SEK`. If it is empty, or holds something that is not such a code, the app asks you.
- In a spreadsheet, a number has to be stored as a number: one typed as text does not count.
- In a CSV file, numbers are plain: no thousands separators, no `%`, no scientific notation. Amounts are in kroner, kronor, euro or whatever your currency is, not in billions of them. Rates and margins are fractions: `0.06` is 6 %.
- In a CSV file, columns are separated by commas, with a point as the decimal sign. Semicolons between columns also work, with either a point or a comma as the decimal sign, but not both in one file.

#### Export a Paradigm as CSV
**Export Paradigm as CSV** saves the Paradigm that is open, one of yours or one that came with the app: its 19 inputs and 45 results, laid out as sheet `NBM`, with the workbook’s labels and units, and the currency in cell D5. Open the file in a spreadsheet, or send it to somebody who imports it with **Import a Paradigm** and gets exactly the same inputs. The results in the file are the numbers as they are calculated, not formulas, so changing an input in the spreadsheet does not change them.

The file is named after the Paradigm. Columns are separated by commas, and decimals have a point, whatever language you use. If your spreadsheet expects a decimal comma, say in the import dialog that the file is in English (USA).

#### Deleting one of your Paradigms
1. Open the Paradigm and press **Delete Paradigm**.
2. Read what will go with it: every Scenario made from the Paradigm, and the columns in the Comparison that show the Paradigm or one of those Scenarios. Only those columns go. The rest of your Comparison stays as you built it, in the same order. Is one of them the column your differences are counted from? Then the app also tells you which column they will be counted from afterwards.
3. Press **Delete Paradigm** again if you mean it, or **Cancel** (or Esc) to keep everything.

NB! Deleting cannot be undone. Study files you saved earlier still contain the Paradigm. The three Paradigms that come with the app cannot be deleted.

### 2. Scenario
This is where you take your measures, and see what comes of them. With **Explanations** on, **What if?** stands under the title, and while a Scenario is chosen there is an ⓘ beside the inputs **Nominal annual return on capital** and **Aggregate profit margin**, and beside **Nominal net product** in the results. Here is how:

1. First, choose the economy you want to start from, under **Working on**. Its Scenarios stand under it in the same list.
2. Then choose one of them, also under **Working on**, or press **New Scenario**. If you have chosen only the Paradigm, the screen says that no Scenario is chosen. A new Scenario starts with no changes. To rename it, edit **Scenario name** and press Enter.
3. Type a new value in any input and press Enter. The **Results** answer at once: the Paradigm's value, the Scenario's value and the change between them.
4. An input you have changed is marked, with the Paradigm's value under it, for example **Changed. In NBM2025:** 305. Changed your mind? Type that value back.

**Delete Scenario** removes the Scenario you have selected, after asking you. One Scenario never touches another, and none of them touches the Paradigm.

#### The 19 inputs
Here they are, all 19, in plain words. The units are those of the Paradigms that come with the app. In a Paradigm of your own in another currency, you see its code where it says NOK here.

| Input | Cell | You type it in | What it is |
|---|---|---|---|
| **Population** | A6 | persons | Everybody who lives in the country. Used for the results per resident. |
| **Labour force** | A7 | work-years | The work that would be done in a year if nobody was unemployed. |
| **Net labour productivity** | A8 | NOK per work-year, at base-year prices | What one work-year produces, after wear on capital. |
| **Annual labour cost** | A9 | NOK per work-year | What one work-year costs the employer. |
| **Net external transfers, interest and similar flows** | A10 | NOK bn | Interest, transfers and the like from abroad, less what the country pays abroad. |
| **Public disposable income (T)** | A11 | NOK bn | Taxes and duties, less what is paid back out as transfers and subsidies. |
| **Public consumption** | A12 | NOK bn | Goods and services that the public sector uses up in the year. |
| **Fixed private consumption** | A14 | NOK bn | The part of private consumption that is given as a fixed amount. |
| **Public gross fixed investment** | A17 | NOK bn | New public buildings, roads, equipment and the like, before wear. |
| **Private gross fixed investment** | A18 | NOK bn | The same for private owners. |
| **Inventory accumulation** | A19 | NOK bn | The change in stocks. Negative when stocks are run down. |
| **Depreciation** | A20 | NOK bn | Wear on capital during the year. |
| **Real capital stock, at money value** | A22 | NOK bn | Land, plant, buildings, equipment and the like, valued in kroner. |
| **Exports** | A23 | NOK bn | What the country sells abroad. |
| **Fixed imports** | A25 | NOK bn | The part of imports that is given as a fixed amount. |
| **Nominal annual return on capital** | A27 | % a year | What the real capital has to earn. The workbook's label also calls it the interest rate. |
| **Aggregate profit margin** | A28 | % | Profit's slice of the cake: the share of the nominal net product that is left as profit when work and the return on capital have been paid for. |
| **Marginal propensity to consume (c)** | A29 | a ratio, such as 0.7 | Of one more krone of net product, how much is spent on consumption. |
| **Marginal propensity to import (b)** | A30 | a ratio, such as 0.4 | Of one more krone of net product, how much is spent on imports. |

#### The main results
And here is what you get back.

| Result | Cell | What it is |
|---|---|---|
| **Unemployment rate** | C46 | How large a share of the labour force is without work, in per cent. |
| **Employment** | C44 | The work that gets done in the year, in work-years. |
| **Unemployment** | C45 | The work that does not get done, because people are without a job: the labour force minus employment, in work-years. |
| **Nominal net product** | C50 | The cake in kroner: the value of the year's production after wear on capital, at that year's prices. |
| **Real net product** | C51 | The same cake in goods and services: the volume of that production, at base-year prices. |
| **Price level of the net product** | C53 | The nominal net product divided by the real one. 1 means the prices of the base year. |
| **Imports** | C54 | What the country buys from abroad. |
| **Net financial investment abroad** | C56 | What the country has left to invest abroad: exports minus imports, plus net external transfers. |
| **Real net product per resident** | C61 | The cake per head: the real net product divided by the population. Shown on the Comparison screen. |

The rest are in the **Field list** on the Paradigm screen, and in the [model specification](model-spec.md).

### 3. Goal seek
Usually you take a measure and see what it gives. Goal seek turns the question around. You start by saying how low unemployment should be, and then you ask the model: what will it take? With **Explanations** on, **What would it take?** stands under the title, and there is an ⓘ beside **Unemployment rate** and beside **By changing**.

1. First, check where it starts from. Above the title it says, for example, **Goal seek · from Higher rate**. That is what you have chosen under **Working on**: a Scenario, or the Paradigm if you have chosen only that.
2. Under **To**, type the unemployment rate you want, in per cent, and press Enter.
3. Under **By changing**, choose the input that may change: **Private gross fixed investment**, **Fixed imports** or **Annual labour cost**. All other inputs stay as they are.
4. Finally, read the answer:
   - **Required** is what it will take: the value the input would need, and how far that is from the value it has now.
   - **Inverse run** is the sum done backwards, from the unemployment rate to the input.
   - **Forward run, as a check** puts the answer back into the model, so you can see for yourself that it gives the rate you asked for.
   - **Before and after** shows what else changes.

Goal seek never changes your Study. Like the answer? Type it into the Scenario.

To start from a Paradigm's own numbers, choose the Paradigm itself under **Working on**.

NB! Algebra will happily give you an answer that is impossible in real life, such as imports below zero. The app shows you such an answer, with a [warning](#warnings).

### 4. Sweep
One answer is good. A whole row of answers is better. A sweep gives one input several values in turn and shows you the results for each, so you can see how much of a measure it takes. With **Explanations** on, **How much does it matter?** stands under the title. There is an ⓘ beside **Vary** while the input chosen there is **Aggregate profit margin**, and one beside **Employment** at the head of its column.

1. First, check where it starts from. It is the same as for goal seek, and it is named above the title. All inputs except the one you vary stay as they are there.
2. Under **Vary**, choose the input. Any of the 19 will do.
3. Under **Values from**, choose how to give the values:
   - **A range**: fill in **From**, **To** and **Number of values**. The fields start at 20 % below and 20 % above the value the input has now, with five values.
   - **A list**: type the values with semicolons between them, for example `25; 29.77; 35`.
4. Finally, read **Results for each value**: one row per value, with six results. Under **Chart shows**, choose which of the six the chart draws.

A sweep can have at most 50 values. It does not change your Study, so sweep away.

### 5. Comparison
In the old days you printed out the NBM spreadsheet, made your changes, printed it out again and laid the two printouts side by side. Then you could see the consequences of the measure. This screen does it for you. With **Explanations** on, **Reading the table** stands under the title, and there is an ⓘ beside the rows **Unemployment rate** and **Real net product per resident**.

Nothing is ticked until you tick it. Meanwhile the screen shows INDECO’s procedure in [three steps](https://www.indeco.no/archive/samgrep3.htm), each with a button: **Choose a Paradigm…**, **Open Scenario** and **Compare Norway 1990 with the NBM report’s examples**. The last one ticks Norway 1990 and its three example Scenarios for you.

1. Under **Columns**, tick the Paradigms and Scenarios to put side by side. They become columns in the order you tick them, except that a Paradigm always stands before its own Scenarios. Tick a Scenario first, and its Paradigm comes first anyway.
2. Read the table. It has the nine results listed under **Rows**.
3. Under **Count differences from**, choose the column that the others are measured against. It is the first column until you choose another. Under **Table shows**, choose **Values**, or the differences from that column.
4. The last row, headed “Inputs that differ from” and the name of the column you chose, lists for each column the inputs that differ from it. That is where you see which measures are behind the numbers. With a Scenario ticked next to its own Paradigm, it lists exactly what the Scenario has changed.
5. Under **Chart shows**, choose **Unemployment rate** or **Net financial investment abroad** for the chart.

You only get a difference when the two numbers are in the same unit: the same currency, and for amounts in base-year prices and for the price level also the same price base year. Otherwise you get a dash, with the reason under it: **Different currency**, **Different price base year** or **Different currency and price base year**.

Take the base years first. A 1985 krone and a 2025 krone are not the same krone, so an amount in 1985 prices cannot be subtracted from an amount in 2025 prices. Under **Values**, the app writes the other base year beside the number.

The same goes for the **Price level of the net product**. It is 1 in the base year, so a price level counted from 1985 and one counted from 2025 are measured with two different sticks. Subtract the one from the other, and you would read that prices have fallen since 1990. Ask anybody who does their own shopping! So here too you get a dash, and the table says which year is 1: `1985 = 1`, `2025 = 1`. It says so in your report as well.

And if one economy counts in Norwegian kroner and the other in Swedish kronor? Then it is not the same money at all, and the app converts nothing. You get a dash for the difference between two amounts and between two price levels, also when the price levels count from the same year. Under **Values** the other currency is written beside the number, `SEK, 2025 = 1` for a price level, and above the table the app tells you why nothing is converted. If the chart shows **Net financial investment abroad**, you get the amounts in a list, each in its own currency and without bars. Bars side by side would make them look like the same money.

But there is no currency in unemployment or employment, so for those you still get your differences, straight across the border. A person without a job is without a job in Oslo and in Stockholm.

#### Print the Comparison
Print the Comparison with your browser’s own print command (Ctrl+P, or ⌘P). It is printed on A4 landscape, with the warnings, the table and the chart, and without the boxes you tick. A page takes the first column and five more. With more columns than that, the table continues on the next page: the row names and the first column are there again, and each part says which columns it has, for example “columns 7–11 of 12”.

### 6. Study
Here you turn your analysis into a report that you can put in other people's hands. And here you save and open your work. With **Explanations** on, **To share** stands under the title. It is not part of the report.

#### Choose what goes into the report
**Include in report** lists every Paradigm, with its Scenarios under it, and then the Comparison itself and **Full sheet**. What you tick among the Paradigms and Scenarios is the same selection as **Columns** on the Comparison screen: tick one here and it is a column there, and the other way round.

**Print preview** shows you the report as it will be printed:

- **Findings**: the unemployment rate of each Paradigm and Scenario you have ticked. A warning about its results, or the reason it has no result, is printed directly under it. The bad news comes with the good.
- **Table 1. Comparison**: unemployment rate, employment and price level of the net product, side by side. With more than four Paradigms and Scenarios, the table continues in numbered parts.
- **Figure 1**: the unemployment rates as bars.
- A line that names the model and the workbooks the numbers come from, so your reader can check you.
- At the very end, the version of the app, its date, and where the sources are.

The table and the figure are included while **Comparison** is ticked. The heading of the report is the name of the Study. There is no way to change that name in the app yet.

#### Print the whole sheet
The summary tells your reader what came out. But perhaps they want to check you, cell by cell? Or you want to do it INDECO’s way: print the sheet, change the inputs that have an arrow, print again, and compare.

Then tick **Full sheet**. After the summary you now get one sheet for each Paradigm and Scenario you have ticked. Each starts on a new page and takes two pages of A4 landscape, so it fits on one piece of paper, front and back. An input that a Scenario has changed is boxed, with a bar at its left, so you find it also in black and white.

- All 19 inputs and all 45 results are there, in the workbook’s order, each with its cell address and the workbook’s own label. The digits are the ones you have chosen. The cell addresses are on the full sheet also when **Cell addresses** is off: they are what you check it by.
- An input that a Scenario has changed says what it was and what it is now, for example `6.0000 → 6.8800`. If your digits round the two to the same number, you get more digits, so the change shows. The same goes for every column that shows a change or a difference: a change that is not zero is never written as `0`. Where your digits would hide it, you get two significant digits instead, for example `+0.43` with **Rounded for quoting**.
- Is the Scenario’s own Paradigm ticked as well? Then the Scenario’s sheet has one column more: the difference, cell by cell, the Scenario minus the Paradigm.

**Full sheet** is not ticked until you tick it, and it is saved with your Study. There is an [exercise](#print-change-print-again) where you try it on INDECO’s own measure.

#### Print or save as PDF
1. First, choose **Digits**, **Cell addresses** and **Language**. The report has the digits, the cell addresses and the language you have chosen.
2. Then, press **Print or save as PDF**. Your browser's print dialog opens, with the report on A4 pages: the summary upright, and the full sheets on their side.
3. For paper, choose your printer. For a PDF file, choose **Save as PDF** as the destination (in Firefox, **Save to PDF**). And then send it to whoever ought to read it!

You do not need to turn on background graphics. The heads of the tables are printed in dark grey, so that they read well in black and white.

Every page says which page it is, such as “page 2 of 5”. Chrome prints this from the app. Firefox prints its own page numbers, with the title and address of the page, unless you turn headers and footers off in the print dialog. Printing has been tested in Chrome and Firefox. NB! It has not been tested in Safari.

#### Save and open
The app saves your Study in this browser as you work. A Study file is a copy that is yours, to keep or to pass on.

- **Save Study file** downloads `nbm-study.json`, with your Paradigms, your Scenarios, the Comparison and what is ticked for the report. It holds inputs only. Results are calculated again when the file is opened.
- **Open Study file** opens such a file, on this computer or another. NB! It replaces the Study you have open. The app asks you first, so if you want to keep the open Study, save it as a file before you say yes. A file from before the app knew about currencies still opens, with all of it in Norwegian kroner.

A file that cannot be used changes nothing: see [the messages](#when-a-study-file-is-not-opened).

#### New Study
Do you want a clean sheet? **New Study** gives you the built-in Paradigms and the three example Scenarios from the NBM report, with nothing ticked in the Comparison, and opens [Choose a Paradigm](#choose-a-paradigm). Your own Paradigms and Scenarios are removed. **Digits**, **Show** and **Language** stay as they are. The app asks you first, and offers **Save Study file**, so that you can keep what you have.

NB! If the app says that there is a saved Study that it cannot read, New Study leaves that one where it is, and your changes are still not saved.

### 7. Learn
Never done anything like this before? Start here. The walkthrough takes you through one experiment on the 1990 economy in six steps, as in the [task on competition and jobs](#does-stronger-competition-give-more-jobs). **Back** takes you back a step, and **Start again** at the end takes you back to the beginning. With **Explanations** on, **How this works** stands under the title.

It calculates on its own copy of the economy, so nothing you do there changes your Study. Your place in it is kept while you visit other screens, and lost if you reload the page: you are back on **Learn**, at the start of it.

### 8. Sources
Don’t take our word for it. Here is everything the app is built on, so that you can check it, and us: **The model (J. H. Østmoe, NØI-INDECO)**, **Reports that use the model**, **αναρχία.ελ** and **This software**.

Each entry says who made it, when and in which language, and each link says what it will do: open a web page or a PDF in a new tab, or download a Word document or a workbook. **Our copy** of a workbook or a PDF comes with the app: on your own computer it is there without the internet, and at the web address it needs a connection. Everything on other sites needs a connection.

A page number anywhere in the app is a link too. Press it, and the PDF opens in a new tab at that page: the NBM report, or **Our copy** of Østmoe’s seminar note. The page numbers are those of our PDF. Opened in Word or LibreOffice, the original may break its pages a little differently.

## Explanations and sources
Under **Show**, **Explanations** is on from the start. It puts two things on the screens:

- An introduction under the title of each of the screens **Paradigm**, **Scenario**, **Goal seek**, **Sweep**, **Comparison**, **Study** and **Learn**. It says what the screen is for. It is open until you press its heading, such as **Start here**, and then it stays folded on that screen, also the next time you come. Press the heading again to open it.
- ⓘ buttons, beside a name or a heading where there is more to say about that one thing. Press one, or go to it with the Tab key and press Enter or Space, and the text opens directly under that row. Press the button again to close it, or press Esc while you are on the button or in the text. A screen reader calls the button “Explanation:” and the name it stands beside. An ⓘ is there only when what it explains is on the screen. On **Paradigm**, the ⓘ of a closed group of fields opens the group too.

We keep apart who says what. What the model calculates is one thing, what Østmoe argues is another, and what αναρχία.ελ argues is a third. You should always be able to see which is which, and make up your own mind. So the texts, in an introduction and behind an ⓘ, stand under these headings:

- **What the model calculates**: a sentence or two with the numbers you have on the screen now. Change the inputs, and it changes.
- **Explanation written for this app**: how to read or use the screen, in our own words.
- **What the sources say**, which in an introduction you press to open. Each statement in it is a short paraphrase, under the name of its source:
  - **From Østmoe’s seminar note**: what J. H. Østmoe argues, with a link to the page in the seminar note, so you can look it up.
  - **From the NBM report, edited by αναρχία.ελ**: with a link to the page in the [NBM report](../sources/NBM_Economic_Report.pdf).
  - **From αναρχία.ελ, not from Østmoe’s note**: with a link to the web page. The links open in a new tab and need a connection.

What the sources argue is not a result of the model, and we do not dress it up as one. A statement that the maintainer has not approved yet is marked **Draft, awaiting approval**.

The introductions and the ⓘ buttons are never printed. Under **Show**, untick **Explanations** if you would rather have the screens without them.

## Warnings
The model does as it is told, also when the answer is *riv ruskende galt*, as the Norwegians say: utterly wrong. We do not hide that, and we do not tidy up the numbers. The app always shows what the formulas give. But when that is unlikely to make sense, it says so. A warning stops nothing and corrects nothing. A Scenario, a column or a row with a warning is also marked **Implausible** or ⚠, and in a report the warning is printed under the finding.

There are five.

| Warning | What it means | What you can do | To see it |
|---|---|---|---|
| **Implausible result: unemployment below zero** | The model has put more people to work than there are: employment has come out larger than the labour force. The formulas have no capacity ceiling, so they go on creating jobs when there is nobody left to take them. | Take a smaller measure. Read the results as "more than full employment", not as a number of jobs. | Open **Scenario**. On **Norway 1990, 1985 prices**, choose **Investment +50 bn**. |
| **Check the propensities: c − b is above 1** | Of one more krone, more than a krone is spent at home. The **Demand multiplier** turns negative, so that more spending gives a smaller cake. | Check **Marginal propensity to consume (c)** and **Marginal propensity to import (b)**. One of them is probably mistyped. | In a new Scenario on **Norway 1990, 1985 prices**, type `1.5` as the propensity to consume. |
| **Implausible: negative wage** | The **Annual labour cost** is below zero, as if people paid to go to work. | Look for a minus sign. If the number came from goal seek, the target cannot be reached through the wage in any realistic way. | In a new Scenario, type `-1` as the **Annual labour cost**. |
| **Implausible result: negative investment** | Goal seek found an answer, but it takes **Private gross fixed investment** below zero. Even if the private owners did not invest a single krone, the economy would not get to the unemployment rate you asked for. | Choose another target, or another input under **By changing**. | On **Goal seek**, from **Higher rate**, choose **Private gross fixed investment** under **By changing** and type `60` under **To**. |
| **Implausible result: negative imports** | Goal seek found an answer, but it takes **Fixed imports** below zero. Even if the fixed imports were cut to nothing, the economy would not get to the unemployment rate you asked for. | Choose another target, or another input under **By changing**. | On **Goal seek**, from **Higher rate**, choose **Fixed imports** under **By changing** and type `1.5` under **To**. |

NB! The last two are checked on goal seek's answers only. If you type a negative investment or negative imports into a Scenario yourself, the app calculates with it and shows no warning.

## Other messages
Sometimes the app cannot calculate something, or cannot use a file. Then it tells you so. Here is what it says, and what you do about it.

### When a number is missing or not accepted
| The app says | What to do |
|---|---|
| Enter a number, without thousands separators. This value has not been applied. | Type `1234.5` and not `1,234.5`. In Norwegian, type `1234,5`. Until you do, the results are those for the last number that was accepted. |
| 1 − (c − b) is zero or very close to it, so the demand multiplier has no usable value. Change c (A29) or b (A30) to see results. | The model divides by 1 − (c − b), and nobody can divide by zero. So there is no result when **Marginal propensity to consume (c)** is 1 more than **Marginal propensity to import (b)**. Change one of the two. |
| **not defined**, where a number should be | That result would mean dividing by zero. There is no **Unemployment rate** when the **Labour force** is 0, for example. Check the inputs. |
| These inputs cannot be calculated. Check the values. | This is rare. Check the inputs of the Scenario, starting with the last one you changed. |

### When goal seek has no answer
| The app says | What to do |
|---|---|
| This input cannot move the target from these values. Try another instrument. | That measure does not bite here. Choose another input under **By changing**. |
| No finite value of this input gives the target. Try another target or instrument. | No amount of it will do the job. Choose another unemployment rate, or another input. |
| The target has no value for these inputs. Check the inputs of the Scenario. | The Scenario has no unemployment rate to start from, for example because its labour force is 0. |
| A value was found, but running it forward does not give the target precisely enough, so no answer is shown. | We would rather give you no answer than a wrong one. Choose another unemployment rate, or another input. |
| No answer could be calculated for this target and instrument. | Choose another unemployment rate, or another input. |

### When a sweep does not run
| The app says | What to do |
|---|---|
| Enter one or more numbers separated by semicolons, without thousands separators. | Write the list like this: `3.5; 4; 4.5`. |
| Enter a whole number of values, 2 or more. | Change **Number of values**. |
| A sweep on this screen can have at most 50 values. | Use fewer values, or run the sweep in two parts. |
| No result: 1 − (c − b) is zero or very close to it at this value. | This is about one row of the table only. The other values have been calculated. |

### When a Study file is not opened
| The app says | What to do |
|---|---|
| Choose a Study file. Its name ends in .json. Nothing was changed. | Choose the `.json` file. |
| This file is larger than a Study file can be (5 MB). Nothing was changed. | Check that it is the right file. |
| This is not a Study file, or it is damaged. Nothing was changed. | Get the file again from where it was saved. |
| This Study file was saved by a newer version of Cogrips-NBM. Nothing was changed. | Get the newest version of the app. |
| This file has missing or invalid values, so it is not a usable Study file. Nothing was changed. | Somebody has probably edited the file outside the app. Get an unedited copy. |
| The file could not be read. Nothing was changed. | Choose the file again. Check that it is still where it was. |
| The file could not be used. Nothing was changed. | Try again, or try another copy of the file. |

### When a file is not imported
*N* stands for the number of the row or cell that the app names.

| The app says | What to do |
|---|---|
| Choose a .csv, .xls, .xlsx or .ods file. Nothing was imported. | Choose a spreadsheet or a CSV file of sheet `NBM`, as described under [importing](#importing-a-paradigm). |
| The numbers in this file are formatted for display, which rounds them. Save the CSV again with “Save cell content as shown” switched off. Nothing was imported. | Save the file again, and untick that option this time. |
| The file is not valid CSV: a quotation mark is not closed. Nothing was imported. | Save the file again from the spreadsheet. |
| This CSV file is not in NBM layout: none of the input labels from sheet NBM are in its second column. Nothing was imported. | Check that it was sheet `NBM` you saved, and not one of the other sheets. |
| Row *N* should be input A*N*, but its label is not the one from sheet NBM. Check that no rows were added, removed or moved. Nothing was imported. | Start again from a fresh copy of the workbook, and change nothing but the numbers. |
| Input A*N* has no value. Nothing was imported. | Fill in that cell. |
| The value of input A*N* is not a plain number. Rates and margins are fractions: write 0.06 for 6%. Nothing was imported. | Take any unit, `%` sign or thousands separator out of that cell. |
| The value of input A*N* has a comma where the rest of the file does not use one as the decimal sign. Use a point, or save with semicolons between columns and commas in all decimals. Nothing was imported. | Use the same decimal sign in the whole file. |
| The price base year is missing. Put it in cell C5, for example 2025. Nothing was imported. | Type the year that the fixed prices are from in cell C5. |
| In this file 1 − (c − b) is zero or very close to it, so the model has no usable result. Check c (A29) and b (A30). Nothing was imported. | Change A29 or A30 in the file. |
| This file is larger than a Paradigm file can be (1 MB). Nothing was imported. | Check that it is the right file. |
| This spreadsheet is larger than 1 MB, the most that is read. A workbook with sheet NBM alone is much smaller. Nothing was imported. | Save a copy with sheet `NBM` alone, without pictures and the like. |
| This file could not be read as a spreadsheet. It may be damaged, or not a .xls, .xlsx or .ods file. Nothing was imported. | Open it in your spreadsheet program and save it again, or fetch the file once more. |
| This file gives a length or a position that cannot be right, so it was not read further. It may be damaged. Nothing was imported. | The same: open it and save it again. |
| The parts of this .xls file do not link up: a chain of its sectors leaves the file or comes back on itself. It may be damaged. Nothing was imported. | The same: open it and save it again. |
| This file unpacks to more than is read: 8 MB for one part of it, 16 MB in all. Nothing was imported. | Save a copy with sheet `NBM` alone. |
| A part of this file unpacks to more than 100 times its size, as a file made to fill the memory does. Nothing was imported. | No workbook does this. Where did the file come from? Save a copy of sheet `NBM` alone, or leave the file be. |
| This file is protected with a password. Save it without one and import that. Nothing was imported. | Save a copy without the password. |
| This .xls file is in a format older than Excel 97. Open it and save it again, as .xls (Excel 97–2003), .xlsx or .ods. Nothing was imported. | Save it again in your spreadsheet program, in one of the newer formats. |
| This spreadsheet has no sheet named NBM. Nothing was imported. | Name the sheet `NBM`, or choose the file that has it. |
| Sheet NBM of this file is not in NBM layout: none of the input labels of the workbooks are in its column B. Nothing was imported. | Check that it is the right file. The inputs stand in column A with their labels in column B, as in the workbooks. |
| Row *N* of sheet NBM should be input A*N*, but its label is not the one of the workbooks. Check that no rows were added, removed or moved. Nothing was imported. | Start again from a fresh copy of the workbook, and change nothing but the numbers. |
| Input A*N* has no value in sheet NBM. Nothing was imported. | Fill in that cell. |
| Cell A*N* of sheet NBM is not a number. A number typed as text does not count. Nothing was imported. | Type the number again, without spaces, units or a `%` sign. A formula must have been calculated before the file was saved. |
| The price base year is missing. Put it in cell C5 of sheet NBM, for example 2025. Nothing was imported. | Type the year that the fixed prices are from in cell C5. |
| In this file 1 − (c − b) is zero or very close to it, so the model has no usable result. Check c (A29) and b (A30). Nothing was imported. | Change A29 or A30 in the file. |
| This Study already has as many Paradigms as a Study can hold. Nothing was imported. | Delete one of your own Paradigms that you no longer need. |

A file that does not say which currency it is in is not refused. The app asks you, and here is what it can say:

| The app says | What to do |
|---|---|
| The file does not say. Choose the currency its amounts are in, and the Paradigm will be imported. | Choose the code under **Currency** and press **Import**. |
| Cell D5 is where a file says its currency, and what is written there is not a currency code we know. Choose the currency the amounts are in, and the Paradigm will be imported. | The same. Next time, write only the three letters in D5: `SEK`, not `kronor`. |
| Choose a currency first, or press Cancel. | You pressed **Import** before you had chosen a code. |

### When something is not saved, deleted or loaded
The **Study** screen always tells you whether your work is being saved in the browser.

| The app says | What to do |
|---|---|
| Changes to this Study are saved in this browser. Save a Study file to keep a copy or move it to another device. | Nothing. All is well. |
| Changes are not being saved in this browser. Save a Study file to keep your work. | The browser will not let the app store anything. Save a Study file before you close the page! |
| There is a Study saved in this browser that could not be read. It has been left as it is, so your changes are not being saved here. Save a Study file to keep your work. Opening a Study file replaces the unreadable one and turns saving back on. | If you have made anything now, save a Study file first. Then open a Study file, when you no longer need the unreadable one. |
| “*name*” was deleted here, but what is saved in this browser could not be updated. It may come back when you reload the page. | Reload the page. If the Paradigm is back, delete it again. |
| That Paradigm is no longer in this Study. Nothing was deleted. | It has been deleted already, in another tab for example. |
| This Study already has as many Scenarios as a Study can hold. Delete one to make room for a new one. | A Study holds 10,000 Scenarios, so this took some doing! Open **Scenario** and delete one that you are done with. |
| This Study is too large to save: a Study file can be at most 5 MB. No file was saved. Delete Scenarios you do not need and try again. | Delete the Scenarios you are done with, and press **Save Study file** again. |
| The app could not be loaded. Reload the page to try again. | Reload the page. If it happens again at the web address, check your internet connection and try again later. On your own computer, check that the terminal from [Open the app](#open-the-app) is still running. |

## Languages
Norsk or English? Choose **NO** or **EN** under **Language**. Labels, explanations, units and messages change. The numbers do not: the same results are written with a decimal comma and a space between groups of digits, so `1,899,918.005` becomes `1 899 918,005`. A number you have typed stays the same number. Names you have given to Scenarios are not translated.

NB! The Norwegian has not been reviewed yet. Until it has, the app says **Norwegian awaiting review** at the top of every screen and on the printed report.

- The names of inputs and results are Østmoe's own: the labels from the workbooks, written as they are there, capital letters and all. They, and a few other terms quoted from the workbooks or from the seminar note, have no underline.
- Other Norwegian text is a draft until it has been reviewed, and has a dotted underline.
- Text that has not been translated at all is shown in English, tagged **EN**.

The [glossary](glossary.md) lists the Norwegian terms and where each one comes from. The drafts are listed for review in [norwegian-review.md](norwegian-review.md). This guide is in English, apart from [Åpne appen](#åpne-appen), [Øvelser](#øvelser) and [Slik ble dette laget](#slik-ble-dette-laget).

## Your data
What you calculate is your own business.

- Nothing is sent anywhere: not to us, not to the top, not to anybody. There are no accounts and no tracking.
- Your Study, your display settings and your language are saved in this browser, so they are there when you come back.
- Where you are is remembered too, for each tab by itself: the screen, the Paradigm and the Scenario, and what you have chosen on **Goal seek**, **Sweep** and **Comparison**. So a reload takes you back there. It is gone when you close the tab. NB! What you have typed to ask a question, such as the target on **Goal seek** or the values on **Sweep**, is not kept.
- What is saved stays on this device. NB! Anyone who uses the same browser profile can see it.
- **Forget this browser’s data**, at the bottom of every screen, removes all of it: your Study, **Digits**, **Show**, **Language**, which introductions you have folded and where you are. The app then loads as on a first visit, and so do other tabs that have it open. It asks first, and offers **Save Study file**. Study files you have saved are not touched. This is the button to press on a computer you share.
- If you clear the browser's data for the site, it is gone too, and the app starts again with the built-in examples. To keep a copy, [save a Study file](#save-and-open).

## Åpne appen
*Norwegian awaiting review · Norsk venter på gjennomgang*

Åpne <https://afh-pf.github.io/nbm-simulator/> i en oppdatert nettleser. Det er ingenting å installere, og ingen konto.

Det du skriver inn, blir i nettleseren din. Selve sidene kommer fra GitHub Pages, og som andre nettverter logger GitHub IP-adressen til den som henter dem.

Eller kjør den på din egen datamaskin. Alt du trenger er Node.js 22 eller nyere, Python 3 og en oppdatert nettleser. Slik gjør du det:

1. Først henter du filene. På [github.com/AFH-PF/nbm-simulator](https://github.com/AFH-PF/nbm-simulator) trykker du Code, deretter Download ZIP, og pakker ut det du får.
2. Så åpner du et terminalvindu i den utpakkede mappen og kjører:

   ```sh
   node scripts/build-site.js && python3 -m http.server 8000 --bind 127.0.0.1 --directory _site
   ```

3. Til slutt åpner du <http://127.0.0.1:8000/> i nettleseren. Det var det!

Den første delen av kommandoen samler appen, arbeidsbøkene og PDF-ene i en mappe som heter `_site`, og den andre serverer den mappen.

La terminalvinduet stå åpent mens du bruker appen. Når du er ferdig, trykker du Ctrl+C i det.

NB! Å dobbeltklikke på `index.html` virker ikke. Siden forblir blank, fordi en nettleser ikke lar en side som er åpnet fra disken, laste resten av appen.

Uansett hvilken vei du velger: Når siden er lastet, kan du trekke ut nettverkskabelen. Appen virker uten internett så lenge siden er åpen. På nettadressen trenger arbeidsbøkene og PDF-ene fortsatt en tilkobling.

En studie lagres i nettleseren din for én adresse. Vil du ta den med fra den ene til den andre, lagrer du den som studiefil på den første adressen og åpner filen på den andre.

Last en fane på nytt, og du er på samme skjermbilde, med det samme paradigmet og scenarioet åpent. Hver fane har sin egen plass, til du lukker den.

| Appen sier | Dette gjør du |
|---|---|
| Appen kunne ikke lastes. Last siden på nytt for å prøve igjen. | Last siden på nytt. Skjer det igjen på nettadressen, sjekker du internettforbindelsen og prøver igjen senere. På din egen datamaskin sjekker du at terminalvinduet fra [Åpne appen](#åpne-appen) fortsatt kjører. |

## Øvelser
*Norwegian awaiting review · Norsk venter på gjennomgang*

Fem øvelser på Norge i 1990, hver med sin egen oppgave. Hver av dem ender i tall som står på trykk i [NBM-rapporten](../sources/NBM_Economic_Report.pdf), så du trenger ikke ta vårt ord for noe. Legg rapporten ved siden av deg, regn, og se selv!

Sidetallene viser til den engelske utgaven av rapporten. Med **Avrundet for sitering** ser du færre siffer enn rapporten. Det er avrunding, og ikke noe annet.

### Skriv ut, endre, skriv ut igjen

INDECO forteller hvordan du analyserer et tiltak med NBM-regnearket, i tre trinn. Slik sier de det selv, på [indeco.no/archive/samgrep3.htm](https://indeco.no/archive/samgrep3.htm):

> Slik analyserer du resultatene og konsekvensene av ulike tiltak ved bruk av NBM1 regnearket: Først print ut regnearket som det er.
>
> Så gjør du endringene i de eksogent gitte variablene merket med pil <--- som tiltaket ventelig vil gjøre, og regnearket vil automatisk beregne konsekvensene av tiltaket for økonomien sett under ett, dvs. i sin helhet.
>
> Så printer du ut regnearket på nytt og sammenligner resultatene i dette andre utprintet, med det første utprintet, så ser du konsekvensene av tiltaket.

Gjør nå det samme i appen. Tiltaket er INDECOs eget: avkastningsraten opp fra 6 til 6,88 %, og 48,193 milliarder kroner mer i private investeringer, som er det som skal til for at arbeidsledigheten blir nøyaktig 1,50 %.

1. Første utskrift. Åpne **Sammenligning**. Under **Kolonner** fjerner du alle hakene og haker av **Norge 1990, 1985-priser**. Åpne **Studie**, hak av **Hele arket** og trykk **Skriv ut eller lagre som PDF**. Først får du sammendraget, og så selve arket, på liggende A4: hver variabel og hvert resultat, i arbeidsbokens rekkefølge, under arbeidsbokens egne ledetekster.
2. Tiltaket. Åpne **Scenario**, velg **Norge 1990, 1985-priser** og trykk **Nytt scenario**. Endre to av variablene som er merket med pil i regnearket, og ingenting annet: I **RENTE/AVKASTNINGSRATE PÅ REALKAPITAL** bytter du 6 med `6,88`, og i **PRIVAT BRUTTO REALINVESTERING - FAST KAPITAL** bytter du 107,108 med `155,300892`.
3. Andre utskrift. Åpne **Sammenligning**, fjern haken ved **Norge 1990, 1985-priser** og hak av det nye scenarioet ditt. Åpne **Studie** og trykk **Skriv ut eller lagre som PDF** en gang til. Se på A27 i arket: variabelen slik den var, en pil, og variabelen slik den er nå. Med **Nøyaktige** sifre står det `6,0000 → 6,8800`. Så ingen trenger å ta ditt ord for hva du endret.
4. Sammenlign. Legg de to utskriftene ved siden av hverandre. Dette skal de vise, med de sifrene du har valgt under **Sifre**:

|  | Rapporten | **Nøyaktige** | **Avrundet for sitering** |
|---|---:|---:|---:|
| Første utskrift |  |  |  |
| **Arbeidsledighet i %** | 11,302 (s. 5) | 11,3017 | 11,3 |
| **Sysselsetting**, årsverk | 1 899 918 (s. 5) | 1 899 918,005 | 1,90 millioner |
| **Prisnivå for nettoproduktet** | 1,26912 (s. 5) | 1,269118 | 1,27 |
| Andre utskrift |  |  |  |
| **Arbeidsledighet i %** | 1,500 (s. 5) | 1,5000 | 1,5 |
| **Sysselsetting**, årsverk | 2 109 870 (s. 5) | 2 109 870,000 | 2,11 millioner |
| **Prisnivå for nettoproduktet** | 1,28142 (s. 5) | 1,281419 | 1,28 |

Det er konsekvensene av tiltaket: 209 952 flere årsverk (s. 7), arbeidsledigheten ned fra 11,3 til 1,5 %, og et prisnivå som er 0,97 % høyere (s. 5).

5. Du kan la appen legge dem ved siden av hverandre også. Åpne **Sammenligning**, hak av **Norge 1990, 1985-priser** igjen, så begge er haket av, og åpne **Studie**. Arket til scenarioet ditt har nå én kolonne til: differansen fra **Norge 1990, 1985-priser**, celle for celle. Gå ned til C44, sysselsettingen. Med **Nøyaktige** sifre står det `+209 951,995`. Følg så resten av kolonnen, og se selv hvor langt to endrede variabler rekker!

NB! På INDECOs side står det 48,23 milliarder. Skriver du `155,338` i stedet, får du 1,4882 % arbeidsledighet, og det står også i rapporten (s. 7). 48,193 er beløpet som gir nøyaktig 1,50 %.

### La målsøkingen finne investeringen

Rapporten sier at det skal 48,193 milliarder til. Finner appen det på egen hånd?

1. Under **Sifre** velger du **Nøyaktige**. Åpne **Scenario**, velg **Norge 1990, 1985-priser** og scenarioet **Høyere rente**. Bare avkastningsraten er endret, til 6,88 %, og arbeidsledigheten har gått opp.
2. Åpne **Målsøking**. Under **Til** skal det stå `1,5`, og under **Ved å endre** velger du **PRIVAT BRUTTO REALINVESTERING - FAST KAPITAL**.
3. Les **Nødvendig**, **Beregning forover, som kontroll** og **Før og etter**, og sammenlign med rapporten:

|  | Celle | Rapporten | I appen |
|---|---|---:|---:|
| Ved 6,88 %, før målsøking |  |  |  |
| **Arbeidsledighet i %** | C46 | 16,815 (s. 5) | 16,8146 |
| **Sysselsetting**, årsverk | C44 | 1 781 831 (s. 5) | 1 781 830,505 |
| Det målsøkingen krever, på toppen av investeringene som er der |  |  |  |
| **PRIVAT BRUTTO REALINVESTERING - FAST KAPITAL**, mrd. kr | A18 | 48,193 (s. 7) | +48,192892 |
| Ved 1,50 %, etter målsøking |  |  |  |
| **Arbeidsledighet i %** | C46 | 1,5000 (s. 7) | 1,5000 |
| **Sysselsetting**, årsverk | C44 | 2 109 870 (s. 7) | 2 109 870,000 |
| **Prisnivå for nettoproduktet** | C53 | 1,28142 (s. 5) | 1,281419 |
| **Netto finansinvestering**, mrd. kr | C56 | −6,961 (s. 7) | −6,960795 |

### Ett poeng av marginen, med ligningene

Hva gjør ett prosentpoeng lavere profittmargin med sysselsettingen? Svaret kan du regne ut med en lommekalkulator, og så se om appen er enig med deg.

1. Under **Sifre** velger du **Nøyaktige**, og under **Vis** haker du av **Ligninger**. Åpne **Scenario**, velg **Norge 1990, 1985-priser** og trykk **Nytt scenario**.
2. I **PROFITTMARGIN = MARKEDSMAKT + SKALAKOEFFISIENT** (A28) bytter du 8,74576 med `7,74576` og trykker Enter.
3. Regn det nå igjennom. Ligningene trenger du ikke ta fra oss: Under **Sysselsetting** i **Resultater** åpner du **Ligning**. Øverst står ligningen, med siden i rapporten den er fra. Under den står arbeidsbokens egen formel, med cellene under arbeidsbokens egne ledetekster. De andre åpner du på samme måte. Her er hele kjeden, med tallene for 1990 satt inn. Beløpene er i kroner, og mrd. er milliarder.

```text
C50 = (A16 + A21 + A23 − A26) / (1 − (A29 − A30))
    = 567,722 mrd.

C44 = (C50 × (1 − A28) − A27 × A22) / A9
    = (567,722 mrd. × 0,9225424 − 0,06 × 2 570 mrd.) / 191 519
    = 1 929 561

C46 = 100 × (A7 − C44) / A7
    = 100 × (2 142 000 − 1 929 561) / 2 142 000
    = 9,918

C51 = A8 × C44
    = 235 450 × 1 929 561
    = 454,315 mrd.

C53 = C50 / C51
    = 567,722 mrd. / 454,315 mrd.
    = 1,24962

C63 = 100 × A9 × C44 / C50
    = 100 × 191 519 × 1 929 561 / 567,722 mrd.
    = 65,093
```

Se hvor A28 står, og hvor den ikke står. Den er ikke i første linje, så det nominelle nettoproduktet kan ikke røre seg. Den er i andre linje, så sysselsettingen må.

4. Sammenlign svarene dine med **Resultater**, og med rapporten, s. 15:

|  | Celle | Rapporten | I appen |
|---|---|---:|---:|
| **Nettoprodukt (verdi)**, mrd. kr | C50 | 567,722 | 567,722000 |
| **Sysselsetting**, årsverk | C44 | 1 929 561 | 1 929 561,121 |
| **Arbeidsledighet i %** | C46 | 9,918 | 9,9178 |
| **Nettoprodukt (volum)**, mrd. 1985-kr | C51 | 454,315 | 454,315166 |
| **Prisnivå for nettoproduktet** | C53 | 1,24962 | 1,249622 |
| **Import**, mrd. kr | C54 | 245,391 | 245,391000 |

**Arbeidsinntekt/kost i %** (C63) står ikke blant resultatene for et scenario, så den kontrollerer du mot din egen utregning. Ligningen står på **Paradigme**, under **Inntekt og andeler**. Rapporten har 65,093 %.

### Gjennomgangen

Hvis profitten tar et tynnere stykke, får flere arbeid da? Gjett før du ser etter!

1. Under **Sifre** velger du **Nøyaktige**. Åpne **Lær** og trykk **Neste**.
2. **Gjett først**. Velg hva du tror skjer med arbeidsledigheten, og trykk **Neste**.
3. **Kjør testen**. Trykk **Senk den med ett prosentpoeng**. Sammenlign **Før og etter** med tabellen under, og trykk **Neste**.
4. **Hva forble uendret?** Velg resultatet du tror ikke rørte seg, og trykk **Neste**.
5. **Hvor kom arbeidsplassene fra?** Les det. Kan du si det med dine egne ord? Trykk **Neste**, og så **Fullfør**.

|  | Rapporten: Før | Rapporten: Etter | I appen: Før | I appen: Etter |
|---|---:|---:|---:|---:|
| **Arbeidsledighet i %** | 11,302 | 9,918 | 11,3017 | 9,9178 |
| **Sysselsetting**, årsverk | 1 899 918 | 1 929 561 | 1 899 918,005 | 1 929 561,121 |
| **Prisnivå for nettoproduktet** | 1,26912 | 1,24962 | 1,269118 | 1,249622 |
| **Arbeidsinntekt/kost i %** | 64,093 | 65,093 | 64,0931 | 65,0931 |
| **Nettoprodukt (verdi)**, mrd. kr | 567,722 | 567,722 | 567,722000 | 567,722000 |

Det nominelle nettoproduktet er det som forble uendret. Kaken er like stor som før, profitten tar et tynnere stykke av den, og det som blir frigjort, betaler for 29 643 flere årsverk.

### Én milliard mer, med og uten skatten

Det offentlige bruker én milliard kroner mer. Hvor mange får arbeid? Og hva om det tar milliarden tilbake i skatt?

1. Under **Sifre** velger du **Avrundet for sitering**. Åpne **Scenario**, velg **Norge 1990, 1985-priser** og trykk **Nytt scenario**.
2. I **OFFENTLIG KONSUM** bytter du 139,291 med `140,291` og trykker Enter. Les **Resultater**: Milliarden er brukt, og ingen er skattlagt for den.
3. Send så regningen. I **OFF.DISP.INNTEKT (T=skatt&avgift-overføringer&subsidier o.a)** bytter du 168,272 med `169,272` og trykker Enter. Les **Resultater** en gang til, og sammenlign begge med rapporten, s. 15:

|  | Før | Én milliard mer: Rapporten | Én milliard mer: I appen | Med skatten: Rapporten | Med skatten: I appen |
|---|---:|---:|---:|---:|---:|
| **Arbeidsledighet i %** | 11,3 | 10,984 | 11,0 | 11,206 | 11,2 |
| **Sysselsetting**, årsverk | 1,90 millioner | 1 906 725 | 1,91 millioner | 1 901 960 | 1,90 millioner |
| Endring i sysselsettingen |  |  | +7 000 |  | +2 000 |
| **Nettoprodukt (verdi)**, mrd. kr | 568 | 569,151 | 569 | 568,151 | 568 |
| Endring i nettoprodukt (verdi) |  |  | +1 |  | +0,43 |
| **Import**, mrd. kr | 245 | 245,962 | 246 | 245,562 | 246 |

Så ifølge modellen gir milliarden rundt 7 000 årsverk når ingen er skattlagt for den, og rundt 2 000 når den er betalt til siste krone. NB! Modellen sier ikke hva milliarden kjøper, eller hvem som betaler skatten.

## How this was made
- αναρχία.ελ produced this app, indeco.no’s Cogrips-NBM, in dialogue with AI.
- **What the AI did.** Claude Code (Anthropic, model Claude Sonnet 5.5) wrote the program code, the automated tests and the documentation, and drafted the explanations and the Norwegian text. Claude on claude.ai helped plan the work, wrote the instructions for Claude Code, reviewed every change before it was merged, and proposed corrections to αναρχία.ελ’s reports.
- **What PF did.** PF set the goals, the design and the wording, decided every question of content, and changed or rejected AI proposals where needed. For example, PF dropped the word “deflator” in favour of Østmoe’s own “price level”, after consulting J. H. Østmoe, and chose INDECO’s current NBM2025 workbook over an older copy. PF reviewed and merged every single change; the AI was not allowed to merge.
- **How it was checked.** The model core reproduces all 45 results of each of Østmoe’s three NBM workbooks exactly, and more than 4,700 automated tests run on every change. PF repeated INDECO’s own method by hand in a spreadsheet and ran the tester guide, including with a screen reader. Every political-economic claim is a paraphrase checked against the page it cites, and approved by PF.
- **What is not yet checked.** The Norwegian text is an AI draft awaiting PF’s review, and is marked as such in the app.
- **Responsibility.** αναρχία.ελ and PF take full responsibility for this app, its numbers and its texts. If you find an error, please use “[Report a problem](https://github.com/AFH-PF/nbm-simulator/issues)”.

## Slik ble dette laget
*Norwegian awaiting review · Norsk venter på gjennomgang*

- αναρχία.ελ har produsert denne appen, Cogrips-NBM fra indeco.no, i dialog med KI.
- **Hva KI-en gjorde.** Claude Code (Anthropic, modell Claude Sonnet 5.5) skrev programkoden, de automatiske testene og dokumentasjonen, og laget utkast til forklaringene og den norske teksten. Claude på claude.ai hjalp til med å planlegge arbeidet, skrev instruksjonene til Claude Code, gikk gjennom hver endring før den ble flettet inn, og foreslo rettelser til rapportene fra αναρχία.ελ.
- **Hva PF gjorde.** PF satte målene, utformingen og ordlyden, avgjorde alle spørsmål om innholdet, og endret eller avviste forslag fra KI-en der det trengtes. For eksempel droppet PF ordet «deflator» til fordel for Østmoes eget «prisnivå», etter å ha rådført seg med J. H. Østmoe, og valgte INDECOs gjeldende NBM2025-regneark framfor en eldre kopi. PF gikk gjennom og flettet inn hver eneste endring; KI-en hadde ikke lov til å flette inn.
- **Hvordan det ble kontrollert.** Modellkjernen gjengir alle 45 resultatene i hvert av Østmoes tre NBM-regneark nøyaktig, og over 4 700 automatiske tester kjøres ved hver endring. PF gjentok INDECOs egen metode for hånd i et regneark og gikk gjennom veiledningen for testere, også med skjermleser. Hver politisk-økonomisk påstand er en omskriving som er kontrollert mot siden den viser til, og godkjent av PF.
- **Hva som ikke er kontrollert ennå.** Den norske teksten er et utkast fra KI-en som venter på gjennomgang av PF, og er merket slik i appen.
- **Ansvar.** αναρχία.ελ og PF tar det fulle ansvaret for denne appen, tallene og tekstene i den. Finner du en feil, så bruk «[Meld fra om et problem](https://github.com/AFH-PF/nbm-simulator/issues)».
