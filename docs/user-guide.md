# User guide

*In progress (package 10). Covers what the app does as of package 6.*

The NBM Simulator has six screens, listed down the left side (across the top on a phone). **View as** changes how precisely numbers are shown and how they are explained. **Language** changes the text and the decimal sign. Neither changes any result.

## 1. Paradigm
A Paradigm is a complete economy with all its inputs. Choose one of the three built-in Paradigms under **Open Paradigm**. You see the headline results, the three balance checks and the full field list.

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
Choose what goes into the report and press **Print or save as PDF**. Saving and opening Study files is not available yet.

## Norwegian
Model terms are quoted from the workbooks. Other Norwegian text is a draft until it has been reviewed, and is shown with a dotted underline. Text that has not been translated yet is shown in English, tagged EN.

## Warnings
The app always shows what the formulas give. It adds a warning when:
- unemployment is below zero (employment is larger than the labour force),
- the wage is below zero,
- goal seek needs imports, investment or the wage to be below zero,
- c − b is above 1, which makes the demand multiplier negative.

If 1 − (c − b) is zero or very close to it, there is no usable result and the app says so.

## Your data
Nothing is sent anywhere. The app remembers your role and language in the browser. Scenarios are not saved yet: they are gone when you reload the page.
