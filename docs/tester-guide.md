# Tester guide

Criterion 4 of version 1 says that each task can be completed. No script can tick that box. This guide is for doing it: five sheets, one per task and about one page each, a sixth about the layout and the display settings, a seventh about choosing, making and exporting a Paradigm, and an eighth about importing a spreadsheet. PF tests them all. Sheet 6 has no numbers.

The exercises are the ones in the [user guide](user-guide.md#exercises), and the expected numbers are from the [NBM report](../sources/NBM_Economic_Report.pdf), pp. 5–7 and 15. A test keeps the two documents and the app in step (`tests/exercises.test.js`).

## Before you start
1. Start the app as in the user guide, under [Open the app](user-guide.md#open-the-app).
2. Use a private window, or clear the site's data first. The sheets assume the Study the app opens with. The app starts on **Choose a Paradigm**: each sheet begins by going to one of the tabs from there.
3. Choose **EN** under **Language**. Sheet 1 has a column for each of the **Digits**: do it with **Exact**, then switch to **Rounded for quoting** and print again.
4. Use Chrome or Firefox. Safari is deferred: there is nothing to test there for now.
5. When you are done, record the outcome in [release-check.md](release-check.md#4-each-task-can-be-completed).

If a number is not as in the table, that is a finding. Write down the number you got. Do not work out why first.

## Sheet 1. Print, change, print again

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

- [ ] I got to the end without help
- [ ] Every number was as in the table
- [ ] C46, C44 and C53 said the same in the full sheet as in the summary
- [ ] The second sheet had an arrow at A18 and at A27, and at no other input
- [ ] The difference column was there when both were ticked, and not before
- [ ] On paper the summary was A4 upright and the sheets A4 landscape, two pages each, with nothing cut off at the sides, and every page of a sheet had its name and the column headings at the top

Browser and date: ____________

Where I stopped or hesitated: ____________

Anything wrong, unclear or missing: ____________

---

## Sheet 2. Let goal seek find the investment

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

- [ ] I got to the end without help
- [ ] Every number was as in the table

Browser and date: ____________

Where I stopped or hesitated: ____________

Anything wrong, unclear or missing: ____________

---

## Sheet 3. One point off the margin, with the equations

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

5. Last, the equations themselves. Open **Equation** under each of these, in the **Results**, and see that it says where it is from:

|  | Cell | Beside **Equation** |
|---|---|---|
| **Unemployment rate** | C46 | from the workbook formula |
| **Employment** | C44 | NBM report, p. 3 |
| **Nominal net product** | C50 | NBM report, p. 2 |
| **Imports** | C54 | NBM report, p. 2 |

Then lay the report beside you. Is the equation for **Employment** the one printed on p. 3? Are the cells under the workbook’s formula called what the workbook calls them? **Imports** is one that the report writes with other terms than the workbook does, and the app should tell you so. If you use a screen reader, open **Equation** under **Employment** and listen. It should say “Equation for Employment expanded”, and say “collapsed” when you close it, without reading the equation. Then have it read you the equation. Could you follow it? Write down which screen reader and which browser you used, for example Orca with Chrome, and Orca with Firefox. Does either say “expanded” twice?

- [ ] I got to the end without help
- [ ] Every number was as in the table
- [ ] Every equation was from where the table says

Browser and date: ____________

Where I stopped or hesitated: ____________

Anything wrong, unclear or missing: ____________

---

## Sheet 4. The walkthrough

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

- [ ] I got to the end without help
- [ ] Every number was as in the table

Browser and date: ____________

Where I stopped or hesitated: ____________

Anything wrong, unclear or missing: ____________

---

## Sheet 5. One billion more, with and without the tax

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

- [ ] I got to the end without help
- [ ] Every number was as in the table

Browser and date: ____________

Where I stopped or hesitated: ____________

Anything wrong, unclear or missing: ____________

---

## Sheet 6. The layout and the display settings

No numbers in this one. It is about finding your way, about the size of things, about the colours, about the switches at the top, about the explanations, about the two buttons that start again and about paper. Do it in Chrome and in Firefox, if you can. Start with a window as wide as your screen.

1. **The header.** At the top: **Cogrips-NBM** on the left, **Digits** and **Show** in the middle, **Language** on the right. Below, in the middle, the eight screens as tabs, numbered 1 to 8: **Paradigm**, **Scenario**, **Goal seek**, **Sweep**, **Comparison**, **Study**, **Learn** and **Sources**, with **Working on** at the right end. Do the tabs stand in the middle, and stay there when you go from one screen to another? (In a window narrower than about 1200 pixels they stand to the left of the middle, to make room for **Working on**.) Scroll down a long screen. Do both rows stay where they are, and do they leave enough room for the rest? Press **Cogrips-NBM**, with the mouse and then with Tab and Enter. Are you on **Choose a Paradigm**, with your Scenarios and your ticks as they were?
2. **Colours.** Is the page white, with no grey panels, and is there a grey line above the foot and a grey frame around the introduction under the title? Are the heads of the tables dark green with white text, on **Paradigm**, **Scenario**, **Comparison** and **Study**? Is the tab you are on filled with salmon, and is there a thin salmon line under the header? Are **Exact** and **EN** filled the same way, and the bars of the chart on **Comparison**? Are warnings still amber? Is any text hard to read? On **Scenario**, is there a line in front of the **Change** column?
3. **Keyboard.** Click in the empty part of the page and press Tab until you are in the row of tabs. Is there a clear black frame around the tab you are on? Press Enter or Space on another one. Does the screen change, and is the new tab marked? With a screen reader, does it say that it is the current page? On **Comparison**, Tab on until the black frame is around the whole table. Can you see it against the green head?
4. **Nothing under the header.** Open **Study** and tick **Full sheet**. Go to the bottom of the page, and press Shift+Tab again and again until you are back at the top. Can you always see what has the focus, or does it ever hide behind the header?
5. **The menu.** Make the window about 400 pixels wide, or zoom to 200 % or more. Do the two rows fold into one slim bar, with `☰`, **Cogrips-NBM** and where you are? Using the keyboard only: Tab to `☰` and press Enter. Are the tabs, **Working on**, **Digits**, **Show** and **Language** there, in that order? Press Esc. Does the menu close, with the focus back on `☰`? Open it again and choose a tab. Does the same happen, on the new screen? With Orca or another screen reader, is the button called **Menu**, and does it say whether it is expanded?
6. **Working on.** Open **Paradigm**. The first item of **Working on** is **Choose a Paradigm…**, and under it are two groups, **Workbooks** and, once you have made or imported a Paradigm, **Your Paradigms**. Each Paradigm says the economy, the year, the price base year and the currency, for example **Norway · 1990 · 1985 prices · NOK**. The Scenarios stand under it, a little to the right. Choose **Norway · 2025 · 2025 prices · NOK**. Open **Scenario**. Is it the same one there, and does the screen say that no Scenario is chosen? Choose one of the Scenarios under **Norway · 1990 · 1985 prices · NOK** and open **Goal seek** and **Sweep**. Do both say its name above the title, without you choosing again? Reload: are you still on the same screen, with the same Scenario open? **Comparison** and **Study** have no **Working on**.
7. **One selection.** Open **Comparison**, press **Compare Norway 1990 with the NBM report’s examples** if nothing is ticked, and look under **Columns**. Open **Study** and look under **Include in report**. Each has a line that says that it is one selection. Untick a Scenario on **Comparison**. Is it unticked on **Study** too? Tick a Paradigm on **Study**. Is it a column on **Comparison**? On **Study**, does each Scenario stand under its own Paradigm, also those that are not ticked?
8. **Width.** Open **Comparison** with Norway 1990 and its three examples ticked, in a window as wide as your screen. Do the table and the chart use the whole width? Press the ⓘ beside **Unemployment rate**. Does the text open directly under that row, and are its sentences short enough to read without losing your place?
9. **Size.** Zoom the browser to 200 %. Is any text cut off, hidden behind something else or too small to read? Does the page scroll sideways anywhere other than inside a table?
10. **The display settings.** Change **Digits**, and untick or tick each of **Cell addresses**, **Equations** and **Explanations**, with the mouse and with the keyboard. Does the screen follow at once, and do the numbers stay the same apart from the digits? With **Explanations** off, are the introductions and the ⓘ buttons gone from every screen? Reload the page: are your choices still there?
11. **The introduction.** With **Explanations** on, open **Paradigm**. Is **Start here** directly under the title, and is it open? Press it. Does it fold? Reload the page: is it still folded, and is **What if?** on **Scenario** still open? Using the keyboard only, Tab to **Start here** and press Enter, then Space. Does it open and fold? With Orca or another screen reader, does it say that it is a button, and whether it is expanded?
12. **The ⓘ buttons.** On **Paradigm**, Tab to the ⓘ beside **Employment** and press Enter. Does the text open directly under it, with the cursor still on the button? Tab into the text and press Esc. Does it close, with the focus back on the ⓘ? With Orca or another screen reader, is the button called “Explanation: Employment”, does it say whether it is expanded, and can you read the text that opens with the down arrow? Is the ⓘ sign itself left unread? Then go through **Scenario** (with a Scenario chosen), **Goal seek**, **Sweep** and **Comparison**, and open each ⓘ. In a narrow window or on a phone, can you hit each of them with a finger, and does no text reach outside the screen? Then choose **NO** under **Language**: is the button called “Forklaring: …”? Last, press Ctrl+P with a text open. Are the introduction, the ⓘ and the text left out on paper?
13. **The foot.** At the bottom of the screen: the version and date, **Licence AGPL-3.0**, **Source code**, **Download**, **How to cite**, **Report a problem**, **Security**, **How this was made** and **Contact**. Does each open the right page in a new tab?
14. **Print the Comparison.** Open **Comparison**, tick six Paradigms and Scenarios (make more Scenarios if you need them) and open the browser's print preview with Ctrl+P. Are the header and the foot left out, and is the page A4 landscape? Then tick twelve. Does the table continue on the next page, with the row names and the first column there again, and does each part say which columns it has? Does every page say which page it is? Then turn on black and white in the print dialog: can you read the heads of the tables? Tick two, and it should fit on one page. Do this in Chrome and in Firefox.
15. **Three references.** With **Explanations** on, open **Paradigm**, and under **Start here** open **What the sources say**. Press the reference to Østmoe's seminar note, **Østmoe, Cogripsmodel-Notatet v. 3.4, p. 94**. Does a PDF open in a new tab, at the page with the number 94? Open **Sweep**, press the ⓘ beside **Employment** above the table, and press the reference to the **NBM report**, at p. 3. Does the report open at page 3? Then tick **Equations**, and press **NBM report, p. 2** beside **Equation** under **Nominal net product**. Does it open at page 2? Some browsers download a PDF and do not show it: if yours does, write that down.
16. **The sources.** Open **Sources**. Are there four groups? Try one link of each kind: a web page, a PDF, a Word document and a workbook. Does each do what it says it will?
17. **New Study.** With only one tab of the app open (each tab has its own **Digits**), change **Digits** to **Rounded for quoting**, make a Scenario and then open **Study** and press **New Study**. Is there a question, with **Save Study file** in it? Press Esc. Is nothing changed, and is the focus back on **New Study**, with a black frame around it? Press it again and click outside the question. Does it close in the same way? Press it once more, save the file, and then **Start new Study**. Are you on **Choose a Paradigm**, is your Scenario gone, is nothing ticked on **Comparison**, and are your **Digits** still **Rounded for quoting**? Open the file you saved. Is your work back?
18. **Forget this browser’s data.** Open the app in a second tab. In the first, press **Forget this browser’s data** at the bottom, then **Cancel**: nothing happens, and the focus is back on the button. Press it again and then **Forget and reload**. Is the app as on a first visit, on **Choose a Paradigm**, with **Exact**, **EN** and nothing ticked on **Comparison**? Did the second tab reload too?

- [ ] I got to the end without help
- [ ] The four display settings did what they say, and were remembered
- [ ] The introductions and the ⓘ buttons worked with the mouse, the keyboard and a screen reader
- [ ] The tabs and the menu worked with the keyboard, and nothing with the focus was hidden
- [ ] Nothing was lost at 200 % or in a narrow window
- [ ] All three references opened at the right page
- [ ] The two buttons asked first, removed what they said and nothing else
- [ ] The printed Comparison had every column, and the first one on every page

Browser and date: ____________

Where I stopped or hesitated: ____________

Anything wrong, unclear or missing: ____________

---

## Sheet 7. Choose, make and export a Paradigm

Start as on a first visit: press **Forget this browser’s data** at the bottom of the screen, or use a new private window. Choose **Exact** under **Digits**.

1. **Choose a Paradigm.** Is this the screen you are on? Under **Workbooks**, are there three Paradigms, each with economy, year, price base year, currency and workbook, and three example Scenarios under Norway 1990? Does **Your Paradigms** say that there are none yet? Press **Higher rate**. Are you on **Scenario**, with it chosen under **Working on**? Choose **Choose a Paradigm…**, the first item there, to come back, and press **Norway · 2025 · 2025 prices · NOK**. Are you on **Paradigm**?
2. **New Paradigm, empty.** Come back to **Choose a Paradigm** and press **Empty**. Do all 45 results show —? In **Aggregate profit margin**, type `20` and press Tab. Does one result appear, and is the cursor in the next field? Under **Working on**, is the Paradigm marked “incomplete”? Is **Save Paradigm** grey, and does the screen say what is missing? Open **Scenario**: does it say why there is none? Reload the page. Is what you typed still there? Press **Delete Paradigm**, and then confirm.
3. **New Paradigm, a copy.** Come back to **Choose a Paradigm**. Under **Copy of**, choose **Norway 1990, 1985 prices** and press **Make the copy**. Are all 19 inputs filled in, and all 45 results shown? Then, in **Nominal annual return on capital**, replace 6 with `6.88` and press Enter. Compare with the table below, and press **Save Paradigm**.
4. **Export and import.** On the **Paradigm** screen, press **Export Paradigm as CSV**. Open the file in LibreOffice Calc (decimals with a point: the language of the import is English (USA)). Are the inputs on the rows of the workbook, and is `NOK` in cell D5? Close it without saving. In the app, press **Import a Paradigm** and choose the file. Were you asked nothing? Is there a new Paradigm under **Your Paradigms** with the same inputs and the same results? Export **Norway 1990, 1985 prices** too, and import that.
5. **Comparison.** Press **New Study** on **Study**, saving first if you want to keep your work, and open **Comparison**. Is nothing ticked, with three steps and a button at each? Press each of the three buttons in turn (come back to **Comparison** in between). Does the last one give you the table, with Norway 1990 and its three examples?

|  | Cell | In the app |
|---|---|---:|
| Step 2, the empty Paradigm with its margin |  |  |
| **Price-to-average-cost ratio** | C38 | 1.250000 |
| Step 3, the copy as it was made |  |  |
| **Unemployment rate**, % | C46 | 11.3017 |
| **Employment**, work-years | C44 | 1,899,918.005 |
| Step 3, the copy at 6.88 %, and step 4, the same after import |  |  |
| **Unemployment rate**, % | C46 | 16.8146 |
| **Employment**, work-years | C44 | 1,781,830.505 |
| Step 5, the **Unemployment rate** of each column, % |  |  |
| **Norway 1990, 1985 prices** | C46 | 11.3017 |
| **Higher rate** | C46 | 16.8146 |
| **Higher rate + investment** | C46 | 1.5000 |
| **Investment +50 bn** | C46 | −4.5872 |

- [ ] I got to the end without help
- [ ] Every number was as in the table
- [ ] The export came back with every input unchanged
- [ ] A draft was kept over a reload, and could not be used before it was saved

Browser and date: ____________

Where I stopped or hesitated: ____________

Anything wrong, unclear or missing: ____________

---

## Sheet 8. Import a spreadsheet

Start as on a first visit: press **Forget this browser’s data** at the bottom of the screen, or use a new private window. Choose **Exact** under **Digits**. Step 4 needs LibreOffice Calc.

1. **Fetch the workbooks** straight from indeco.no: [`NBM1.xls`](https://www.indeco.no/archive/NBM1.xls), [`NBM2.xls`](https://www.indeco.no/archive/NBM2.xls) and [`NBM2025.xls`](https://www.indeco.no/archive/NBM2025.xls). Do not open or change them.
2. **Import them.** On **Choose a Paradigm**, press **Import a Paradigm** and choose `NBM1.xls`. Are you asked which currency the amounts are in? Choose `NOK`. Are you on **Paradigm**, with `NBM1` under **Your Paradigms**, and does it say “The results stored in the file are those of the NBM formulas.”? Do the same with the other two, from the **Paradigm** screen.
3. **Compare with the built-in Paradigms.** Open **Comparison** and tick `NBM1` beside **Norway 1990, 1985 prices**. Are the two columns the same in every row? Then the same for `NBM2` with **Norway 2026 (preliminary), 2025 prices**, and `NBM2025` with **Norway 2025**.
4. **A changed copy.** Open `NBM1.xls` in LibreOffice Calc, go to the sheet `NBM`, double-click cell C44 and add `*1.01` at the end of its formula (`*1,01` if your LibreOffice writes decimals with a comma). Press Enter and save, keeping the `.xls` format. Import the copy. Is it imported, with a warning that the stored results are not all those of the NBM formulas and that the file’s formulas may not be Østmoe’s? Does the table below the warning name C44, with the two numbers below?

|  | Cell | In the app |
|---|---|---:|
| Step 2, the **Unemployment rate** of each import, % |  |  |
| **NBM1** | C46 | 11.3017 |
| **NBM2** | C46 | 4.3897 |
| **NBM2025** | C46 | 4.5145 |
| Step 4, **Employment** in the changed copy, work-years |  |  |
| **In the file** | C44 | 1,918,917.185119639 |
| **By the NBM formulas** | C44 | 1,899,918.0050689494 |
| **Cells that differ** |  | 20 |

- [ ] I got to the end without help
- [ ] Every number was as in the table
- [ ] Each import was the same as its built-in Paradigm
- [ ] The warning came, and said which cells differ

Browser and date: ____________

Where I stopped or hesitated: ____________

Anything wrong, unclear or missing: ____________
