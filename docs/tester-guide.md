# Tester guide

Criterion 4 of version 1 says that in each role, a test user completes that role's own task. No script can tick that box. This guide is for doing it: five sheets, about one page each. Sheet 1 is the same for everybody, and sheets 2 to 5 are one per role. PF tests all four roles.

The exercises are the ones in the [user guide](user-guide.md#exercises), and the expected numbers are from the [NBM report](../sources/NBM_Economic_Report.pdf), pp. 5–7 and 15. A test keeps the two documents and the app in step (`tests/exercises.test.js`).

## Before you start
1. Start the app as in the user guide, under [Open the app](user-guide.md#open-the-app).
2. Use a private window, or clear the site's data first. The sheets assume the Study the app opens with.
3. Choose **EN** under **Language**. Sheet 1 is for any role: do it once in each, or once and then switch **View as** and print again.
4. Use Chrome or Firefox. Safari is deferred: there is nothing to test there for now.
5. When you are done, record the outcome in [release-check.md](release-check.md#4-each-role-completes-its-own-task).

If a number is not as in the table, that is a finding. Write down the number you got. Do not work out why first.

## Sheet 1. For everybody: print, change, print again

INDECO tells you how to analyse a measure with the NBM spreadsheet, in three steps. This is how they put it themselves, on [indeco.no/archive/samgrep3.htm](https://indeco.no/archive/samgrep3.htm):

> Here is how you analyze the results and consequences of various measures using the NBM1 spreadsheet: First, print out the spreadsheet as it is.
>
> Then, make the changes to the exogenously determined variables—marked with an arrow <--- that the measure is expected to bring about; the spreadsheet will automatically calculate the consequences of the measure for the economy as a whole.
>
> Finally, print out the spreadsheet again and compare the results in this second printout with the first one; this will reveal the consequences of the measure.

Now do the same in the app. The measure is INDECO’s own: the return on capital up from 6 to 6.88 %, and 48.193 billion kroner more private investment, which is what it takes for unemployment to be exactly 1.50 %.

1. First printout. Open **Comparison**. Under **Columns**, untick everything and tick **Norway 1990, 1985 prices**. Open **Study**, tick **Full sheet** and press **Print or save as PDF**. First you get the summary, and then the sheet itself: every input and every result, in the workbook’s order, under the workbook’s own labels.
2. The measure. Open **Scenario**, choose **Norway 1990, 1985 prices** and press **New Scenario**. Change two of the inputs that have an arrow in the workbook, and nothing else: in **Nominal annual return on capital**, replace 6 with `6.88`, and in **Private gross fixed investment**, replace 107.108 with `155.300892`.
3. Second printout. Open **Comparison**, untick **Norway 1990, 1985 prices** and tick your new Scenario. Open **Study** and press **Print or save as PDF** again. Look at A27 in the sheet: the input as it was, an arrow, and the input as it is now. In **Academic** it says `6.00 → 6.88`. So nobody has to take your word for what you changed.
4. Compare. Lay the two printouts side by side. This is what they should say, in your role:

|  | Report | **Insider** | **Academic** | **Student** | **Public** |
|---|---:|---:|---:|---:|---:|
| First printout |  |  |  |  |  |
| **Unemployment rate**, % | 11.302 (p. 5) | 11.3017 | 11.30 | 11.30 | 11.3 |
| **Employment**, work-years | 1,899,918 (p. 5) | 1,899,918.005 | 1,899,918 | 1,899,918 | 1.90 million |
| **Price level of the net product** | 1.26912 (p. 5) | 1.269118 | 1.2691 | 1.27 | 1.27 |
| Second printout |  |  |  |  |  |
| **Unemployment rate**, % | 1.500 (p. 5) | 1.5000 | 1.50 | 1.50 | 1.5 |
| **Employment**, work-years | 2,109,870 (p. 5) | 2,109,870.000 | 2,109,870 | 2,109,870 | 2.11 million |
| **Price level of the net product** | 1.28142 (p. 5) | 1.281419 | 1.2814 | 1.28 | 1.28 |

Those are the consequences of the measure: 209,952 more work-years (p. 7), unemployment down from 11.3 to 1.5 %, and a price level 0.97 % higher (p. 5).

5. You can let the app lay them side by side too. Open **Comparison**, tick **Norway 1990, 1985 prices** again, so that both are ticked, and open **Study**. Your Scenario’s sheet now has one column more: the difference from **Norway 1990, 1985 prices**, cell by cell. Go down to C44, employment. In **Academic** it says `+209,952`. Then follow the rest of the column, and see for yourself how far two changed inputs reach!

NB! INDECO’s page gives the investment as 48.23 billion. Type `155.338` instead and you get 1.4882 % unemployment, which the report prints too (p. 7). 48.193 is the amount that gives exactly 1.50 %.

- [ ] I got to the end without help
- [ ] Every number was as in the table
- [ ] C46, C44 and C53 said the same in the full sheet as in the summary
- [ ] The second sheet had an arrow at A18 and at A27, and at no other input
- [ ] The difference column was there when both were ticked, and not before
- [ ] On paper the sheets were A4, upright, with nothing cut off at the sides, and every page of a sheet had its name and the column headings at the top

Browser and date: ____________

Where I stopped or hesitated: ____________

Anything wrong, unclear or missing: ____________

---

## Sheet 2. Insider: let goal seek find the investment

The report says it takes 48.193 billion. Does the app find that by itself?

1. Under **View as**, choose **Insider**. Open **Scenario**, choose **Norway 1990, 1985 prices** and the Scenario **Higher rate**. Only the return on capital has changed, to 6.88 %, and unemployment has gone up.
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

## Sheet 3. Academic: one point off the margin, with the equations

What does one percentage point less profit margin do to employment? You can get the answer with a pocket calculator, and then see whether the app agrees with you.

1. Under **View as**, choose **Academic**. Open **Scenario**, choose **Norway 1990, 1985 prices** and press **New Scenario**.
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
| **Nominal net product**, NOK bn | C50 | 567.722 | 567.722 |
| **Employment**, work-years | C44 | 1,929,561 | 1,929,561 |
| **Unemployment rate**, % | C46 | 9.918 | 9.92 |
| **Real net product**, 1985 NOK bn | C51 | 454.315 | 454.315 |
| **Price level of the net product** | C53 | 1.24962 | 1.2496 |
| **Imports**, NOK bn | C54 | 245.391 | 245.391 |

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

## Sheet 4. Student: the walkthrough

If profit takes a thinner slice, do more people get work? Guess before you look!

1. Under **View as**, choose **Student**. Open **Walkthrough** and press **Next**.
2. **Make a prediction**. Choose what you think happens to unemployment, and press **Next**.
3. **Run the test**. Press **Lower it by one percentage point**. Compare **Before and after** with the table below, and press **Next**.
4. **What stayed the same?** Choose the result you think did not move, and press **Next**.
5. **Where did the jobs come from?** Read it. Can you say it in your own words? Press **Next**, and then **Finish**.

|  | Report: Before | Report: After | In the app: Before | In the app: After |
|---|---:|---:|---:|---:|
| **Unemployment rate**, % | 11.302 | 9.918 | 11.30 | 9.92 |
| **Employment**, work-years | 1,899,918 | 1,929,561 | 1,899,918 | 1,929,561 |
| **Price level of the net product** | 1.26912 | 1.24962 | 1.27 | 1.25 |
| **Labour share**, % | 64.093 | 65.093 | 64.09 | 65.09 |
| **Nominal net product**, NOK bn | 567.722 | 567.722 | 567.7 | 567.7 |

The nominal net product is the one that stayed the same. The cake is as big as before, profit takes a thinner slice of it, and what that frees pays for 29,643 more work-years.

- [ ] I got to the end without help
- [ ] Every number was as in the table

Browser and date: ____________

Where I stopped or hesitated: ____________

Anything wrong, unclear or missing: ____________

---

## Sheet 5. Public: one billion more, with and without the tax

The public sector spends one billion kroner more. How many get work? And what if it takes the billion back in taxes?

1. Under **View as**, choose **Public**. Open **Scenario**, choose **Norway 1990, 1985 prices** and press **New Scenario**.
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
