# Where each explanation goes

The explanation column is to go, so that the work has the full width (PF’s decision, UI round 3). Its texts move to two places:

- an **intro** under the title of a screen, which can be folded away;
- an **ⓘ button** beside a field or a heading, which opens its explanation directly under that row, as **Equation** does.

The **Explanations** setting keeps its meaning: on shows the ⓘ buttons and the intros, off hides them.

This is the plan for where each text goes. Nothing is built yet. The texts are as they are on `main` at `5ed352e`, and are copied from `app/i18n/en.json`.

## How to approve
1. Read a group: the **Intro**, the **ⓘ** or the **Labels** of one screen.
2. Tick its box: change `- [ ] Approved` to `- [x] Approved`.
3. To move a text or change its wording, write what you want under that group’s table, and leave the box open. An approved claim whose wording changes needs approving again.
4. Read [What PF has to decide](#what-pf-has-to-decide). The build waits for those answers too.

## Approved claims that would change
**None.** All 29 claims are approved (`app/views/claims.js`), and every claim here moves word for word.

## Rows that are not moved as is
**None.** Every row is **Yes**, so there is no DRAFT wording.

## How to read the tables
- **Text today** is word for word. A name in braces, such as `{C46}`, is where the app fills in a live value.
- A claim keeps its reference line (the `cite.*` text and link) wherever it goes.
- `claims.js` names no cells for any claim, only its source. So the place of a claim is chosen from what its text says, and **Why there** says how.
- A field with several texts has one ⓘ, with each text under its own label.
- On **Paradigm**, C46, C44, C50 and C53 stand in the strip at the top and again in the field list. Their ⓘ is in the strip, which is always open.
- **Labels** are the panel’s own headings. They say who is speaking, so they go wherever their texts go. That is often more than one place, and the column says which.
- The only Norwegian here is the workbook’s own label of a field, given with its cell to name it.

## Left out: Learn
The walkthrough on **Learn** stays as it is, with its claims. So does that screen’s own panel (`xp.learn.title`, `xp.learn.own`). See decision 1.


## Paradigm

### Paradigm: Intro

| Item (key or claim id) | Text today (English, word for word) | Proposed place | Why there | Moved as is? |
|---|---|---|---|---|
| `xp.paradigm.title` | Start here | Intro of Paradigm | The panel’s title becomes the heading of the intro, the line you press to fold it. | Yes |
| `xp.paradigm.own` | A Paradigm is one economy with all its numbers filled in. A work-year is one person working full time for a year. Read from the inputs down: employment is calculated from nominal net product, the profit margin, the return on real capital and the labour cost per work-year. A built-in Paradigm holds the stored workbook values; one you have made or imported holds what was typed or what was in the file. For a complete experiment, step by step, open Learn. | Intro of Paradigm | It is about the screen as a whole. | Yes |
| `fact.paradigm.headline` | Unemployment is {C46}. That is {C45} of labour not being used. | Intro of Paradigm | The screen’s main finding (C46 and C45). In the intro it is seen without pressing anything, as today. | Yes |
| `fact.overCapacity` | With these inputs the model calculates more employment than there is labour force, which cannot happen in practice. See the warning. | Intro of Paradigm | Takes the place of the headline when employment exceeds the labour force, so it stands where the headline does. | Yes |
| `fact.noResult` | With these inputs the model has no result to explain. The message on the screen says why. | Intro of Paradigm | With no result the screen has no result fields to put it beside. | Yes |
| `S01` | Østmoe describes the basic Cogrips model as accounting relations that are practically certain, and the extensions built on top of it as more uncertain and in need of testing. | Intro of Paradigm | About the model as a whole. | Yes |

- [x] Approved

### Paradigm: ⓘ

| Item (key or claim id) | Text today (English, word for word) | Proposed place | Why there | Moved as is? |
|---|---|---|---|---|
| `fact.paradigm.relation` | Here nominal net product is {C50}, the profit margin {A28} and the labour cost {A9}. With the return on capital, that gives employment of {C44} against a labour force of {A7}. | ⓘ beside field C44 (`Sysselsetting:`) | It says how Employment (C44) comes out of the inputs. It also names C50, A28, A9 and A7, and is one sentence group about C44. | Yes |
| `S03` | Østmoe writes employment as turnover less profit, divided by the full cost of a job: the wage plus interest on the capital each worker uses. | ⓘ beside field C44 (`Sysselsetting:`) | About the employment formula. | Yes |
| `S02` | Østmoe holds that full employment requires total nominal demand to equal the price level times labour productivity times the labour force, year after year. He calls keeping that balance the knife-edge problem. | ⓘ beside heading “3. Demand needed for full employment” | About the balance needed for full employment. This check measures how much direct demand is still missing from it (C57). The balance checks are always open, while the field group with C57 is closed at first. | Yes |
| `A06` | αναρχία.ελ argues that an official consumer price index, being an average over the whole population, does not necessarily show the inflation experienced by the People, whose budgets are heavily tied up in necessities. | ⓘ beside field C53 (`Prisnivå for nettoproduktet:`) | About measuring the price level (C53). | Yes |
| `R04` | The workbook gives totals and averages per resident. Saying which households gain or lose takes evidence about distribution from outside the workbook. | ⓘ beside heading “Income and shares” | About totals and averages per resident, which are that group (C60, C61, C67 and others). | Yes |

- [x] Approved

### Paradigm: Labels

| Item (key or claim id) | Text today (English, word for word) | Proposed place | Why there | Moved as is? |
|---|---|---|---|---|
| `xp.kind.model` | What the model calculates | Intro of Paradigm; and in ⓘ at C44 | Heads the filled-in sentences. | Yes |
| `xp.kind.ours` | Explanation written for this app | Intro of Paradigm | Heads our own explanation. | Yes |
| `xp.kind.seminar` | From Østmoe’s seminar note | Intro of Paradigm; and in ⓘ at C44 and at heading 3 | Heads each claim from the seminar note. | Yes |
| `xp.kind.report` | From the NBM report, edited by αναρχία.ελ | ⓘ at heading “Income and shares” | Heads R04. | Yes |
| `xp.kind.anarchia` | From αναρχία.ελ, not from Østmoe’s note | ⓘ at C53 | Heads A06. | Yes |
| `xp.sources` | What the sources say ({count}) | Intro of Paradigm; and in every ⓘ above that has a claim | In the intro it stays the fold that it is today. In an ⓘ, which is itself a fold, it is a heading. {count} counts the claims in that place. | Yes |
| `xp.sourcesNote` | Each statement is a short paraphrase. Follow the reference for the source’s own words. | Intro of Paradigm; and in every ⓘ above that has a claim | Goes with the claims it qualifies. | Yes |

- [x] Approved

**18 items today, 18 placed.**

## Scenario

### Scenario: Intro

| Item (key or claim id) | Text today (English, word for word) | Proposed place | Why there | Moved as is? |
|---|---|---|---|---|
| `xp.scenario.title` | What if? | Intro of Scenario | Heading of the intro. | Yes |
| `xp.scenario.own` | A Scenario changes some numbers and shows what the model says would follow. It is a calculation, not a forecast. Every input you leave alone is held at the Paradigm’s value, so the difference in the results is the model’s response to the changed inputs taken together. Change one input at a time. Before you look at the results, say what you think will happen. Then check. | Intro of Scenario | It is about the screen as a whole. | Yes |
| `fact.scenario.up` | With these changes unemployment is higher: {before} before, {after} after. | Intro of Scenario | The main finding (C46), seen without pressing anything, as today. | Yes |
| `fact.scenario.down` | With these changes unemployment is lower: {before} before, {after} after. | Intro of Scenario | As above: one of three sentences, in one place. | Yes |
| `fact.scenario.same` | With these changes unemployment is about the same: {before} before, {after} after. | Intro of Scenario | As above. | Yes |
| `fact.scenario.totals` | Employment: {jobsBefore} in the Paradigm, {jobsAfter} in the Scenario. Nominal net product: {productBefore} in the Paradigm, {productAfter} in the Scenario. | Intro of Scenario | It is about two fields, C44 and C50. Whole in the intro it needs no splitting. | Yes |
| `fact.scenario.none` | This Paradigm has no Scenario yet, so there is nothing to compare with. | Intro of Scenario | With no Scenario the screen has no fields. | Yes |
| `fact.noResult` | With these inputs the model has no result to explain. The message on the screen says why. | Intro of Scenario | With no result there is no result field to put it beside. | Yes |
| `S14` | Østmoe writes that the model can set out possible and probable scenarios, but that estimates of future inputs are uncertain, so one cannot decide with certainty in advance which scenario will happen. | Intro of Scenario | About what a scenario can and cannot tell: the whole screen. | Yes |
| `R01` | The NBM worksheet has no estimated rule linking the return on capital to investment, household spending or market power. An analyst who wants those responses has to change the inputs and justify the change. | Intro of Scenario | About what the worksheet as a whole leaves to the analyst. It would be the fourth text at A27. | Yes |
| `A03` | αναρχία.ελ argues for economic development from the grassroots upwards, with the prosperity and purchasing power of the People as driving forces, rather than expecting their prosperity to follow from the top getting richer. | Intro of Scenario | About economic development in general, not about one input. | Yes |

- [x] Approved

### Scenario: ⓘ

| Item (key or claim id) | Text today (English, word for word) | Proposed place | Why there | Moved as is? |
|---|---|---|---|---|
| `S07` | Østmoe argues that a higher interest rate, taken by itself, raises the price level and inflation, and more so the more capital there is per worker. | ⓘ beside field A27 (`<-- RENTE/AVKASTNINGSRATE PÅ REALKAPITAL (Nominelt i % p.a/100)`) | About the interest rate (the input Nominal annual return on capital). | Yes |
| `S08` | Østmoe holds that raising the policy rate works two ways. It can weaken demand, and with it margins and prices, and it raises capital costs, and with them prices. Which effect is stronger he calls an empirical question. | ⓘ beside field A27 (`<-- RENTE/AVKASTNINGSRATE PÅ REALKAPITAL (Nominelt i % p.a/100)`) | About raising the policy rate. | Yes |
| `S09` | Østmoe’s view is that a high-interest-rate policy should be avoided. | ⓘ beside field A27 (`<-- RENTE/AVKASTNINGSRATE PÅ REALKAPITAL (Nominelt i % p.a/100)`) | About a high interest rate. | Yes |
| `S11` | Østmoe argues that a higher profit margin and a higher real interest rate both reduce the real wage. | ⓘ beside field A28 (`<-- PROFITTMARGIN = MARKEDSMAKT + SKALAKOEFFISIENT (Ubenevnt)`) | About the profit margin and the real interest rate both lowering the real wage. A27 is full, so it goes to the other input it names. | Yes |
| `S10` | As a provisional working hypothesis, NØI-INDECO reckons with a multiplier close to one for expansionary measures in Norway, because ripple effects are probably small and public demand may crowd out private demand. | ⓘ beside field C50 (`Nettoprodukt (verdi):`) | About the multiplier, which shows in how much Nominal net product moves. The multiplier’s own cell (C37) is not on this screen. | Yes |

- [x] Approved

### Scenario: Labels

| Item (key or claim id) | Text today (English, word for word) | Proposed place | Why there | Moved as is? |
|---|---|---|---|---|
| `xp.kind.model` | What the model calculates | Intro of Scenario | Heads the filled-in sentences. | Yes |
| `xp.kind.ours` | Explanation written for this app | Intro of Scenario | Heads our own explanation. | Yes |
| `xp.kind.seminar` | From Østmoe’s seminar note | Intro of Scenario; and in ⓘ at A27, A28 and C50 | Heads each claim from the seminar note. | Yes |
| `xp.kind.report` | From the NBM report, edited by αναρχία.ελ | Intro of Scenario | Heads R01. | Yes |
| `xp.kind.anarchia` | From αναρχία.ελ, not from Østmoe’s note | Intro of Scenario | Heads A03. | Yes |
| `xp.sources` | What the sources say ({count}) | Intro of Scenario; and in ⓘ at A27, A28 and C50 | A fold in the intro, a heading in an ⓘ. | Yes |
| `xp.sourcesNote` | Each statement is a short paraphrase. Follow the reference for the source’s own words. | Intro of Scenario; and in ⓘ at A27, A28 and C50 | Goes with the claims. | Yes |

- [x] Approved

**23 items today, 23 placed.**

## Goal seek

### Goal seek: Intro

| Item (key or claim id) | Text today (English, word for word) | Proposed place | Why there | Moved as is? |
|---|---|---|---|---|
| `xp.goal.title` | What would it take? | Intro of Goal seek | Heading of the intro. | Yes |
| `xp.goal.own` | Usually you change an input and read the result. Goal seek does the reverse: you pick the unemployment rate you want, and it finds what one input would have to be, with all other inputs fixed. The answer is run forward again as a check. The algebra does not say whether that value is feasible, or who should choose the target. | Intro of Goal seek | It is about the screen as a whole. | Yes |
| `fact.goal.answer` | For unemployment to be {target}, with everything else unchanged, “{field}” would have to be {to}. Today it is {from}. | Intro of Goal seek | The finding, in words. | Yes |
| `fact.goal.none` | There is no answer to explain for this target and instrument. The message on the screen says why. | Intro of Goal seek | With no answer there is no result to put it beside. | Yes |
| `fact.hasWarning` | At least one of these results has a warning. Read it before you use the number. | Intro of Goal seek | It points at the warnings in the result. | Yes |
| `S13` | Østmoe argues that municipalities, organisations and the People, experts included, should take part in economic planning, and that steering must not be left only to the state, ministers and parliament. | Intro of Goal seek | About who takes part in planning, so who chooses the target: the whole screen. | Yes |
| `A05` | αναρχία.ελ holds that market regulations should be decided from below by the people concerned, rather than imposed from above through hierarchical government. | Intro of Goal seek | About who should decide: the whole screen. | Yes |
| `A07` | αναρχία.ελ places economic and political systems on a map of economic democracy and political-administrative autonomy, and describes anarchism as real democracy, from the People, the grassroots, and upwards. | Intro of Goal seek | About economic and political systems, not about one input. | Yes |

- [x] Approved

### Goal seek: ⓘ

| Item (key or claim id) | Text today (English, word for word) | Proposed place | Why there | Moved as is? |
|---|---|---|---|---|
| `S06` | Østmoe argues that the so-called natural rate of unemployment is not given by nature. It depends, among other things, on industrial, market-power, competition and incomes policy. | ⓘ beside field C46 (`Arbeidsledighet i %:`), at “Set” | About the rate of unemployment that is being set. “Set” is there also when there is no answer. | Yes |
| `S12` | Østmoe notes that which variables are taken as given and which the model determines can depend on policy. | ⓘ beside heading “By changing” | About which variable is taken as given and which is solved for. | Yes |
| `S18` | Østmoe argues that recessions can only be solved with a broad set of measures on both the demand side and the supply side, democracy included, and that traditional Keynesian fiscal and monetary policy is not enough. | ⓘ beside heading “By changing” | About one measure not being enough, where this screen changes one input. | Yes |

- [x] Approved

### Goal seek: Labels

| Item (key or claim id) | Text today (English, word for word) | Proposed place | Why there | Moved as is? |
|---|---|---|---|---|
| `xp.kind.model` | What the model calculates | Intro of Goal seek | Heads the filled-in sentences. | Yes |
| `xp.kind.ours` | Explanation written for this app | Intro of Goal seek | Heads our own explanation. | Yes |
| `xp.kind.seminar` | From Østmoe’s seminar note | Intro of Goal seek; and in ⓘ at C46 and “By changing” | Heads each claim from the seminar note. | Yes |
| `xp.kind.anarchia` | From αναρχία.ελ, not from Østmoe’s note | Intro of Goal seek | Heads A05 and A07. | Yes |
| `xp.sources` | What the sources say ({count}) | Intro of Goal seek; and in ⓘ at C46 and “By changing” | A fold in the intro, a heading in an ⓘ. | Yes |
| `xp.sourcesNote` | Each statement is a short paraphrase. Follow the reference for the source’s own words. | Intro of Goal seek; and in ⓘ at C46 and “By changing” | Goes with the claims. | Yes |

- [x] Approved

**17 items today, 17 placed.**

## Sweep

### Sweep: Intro

| Item (key or claim id) | Text today (English, word for word) | Proposed place | Why there | Moved as is? |
|---|---|---|---|---|
| `xp.sweep.title` | How much does it matter? | Intro of Sweep | Heading of the intro. | Yes |
| `xp.sweep.own` | This asks the same “what if” several times, with a different number for one input each time, so you can see how much that number matters. All the other inputs are held fixed. Look first at the direction of the effect, then at how big it is. A sweep says nothing about which value of the assumption is right. | Intro of Sweep | It is about the screen as a whole. | Yes |
| `fact.sweep.ends` | With “{field}” at {x0}, “{measure}” is {y0}. At {x1} it is {y1}. | Intro of Sweep | The finding, in words. It names whichever two fields are chosen. | Yes |
| `fact.sweep.none` | There are not two results to compare yet. | Intro of Sweep | There is no result to put it beside. | Yes |
| `fact.hasWarning` | At least one of these results has a warning. Read it before you use the number. | Intro of Sweep | It points at the warnings in the result. | Yes |
| `A02` | αναρχία.ελ holds that a large concentration of capital can make it easier to concentrate market power and to influence economic policy, but that the size of a firm alone is not a sufficient criterion. | Intro of Sweep | About concentration of capital and market power. It would be the fourth text at A28, and is the least tied to the margin’s value. | Yes |
| `A04` | αναρχία.ελ holds that profits and free competition are compatible with a socialist economy, provided economic concentration does not lead to undesirable monopolies and oligopolies. | Intro of Sweep | About profits and competition in an economy as a whole. | Yes |

- [x] Approved

### Sweep: ⓘ

| Item (key or claim id) | Text today (English, word for word) | Proposed place | Why there | Moved as is? |
|---|---|---|---|---|
| `S04` | In Østmoe’s account, the profit margin is the sum of two parts: a market-power coefficient and a scale coefficient. | ⓘ beside field A28 (`<-- PROFITTMARGIN = MARKEDSMAKT + SKALAKOEFFISIENT (Ubenevnt)`), at “Vary” | About what the profit margin consists of. A28 is the input the screen varies at first. | Yes |
| `S05` | Østmoe argues that weaker competition pulls the profit margin up, and that economies of scale pull it down. | ⓘ beside field A28 (`<-- PROFITTMARGIN = MARKEDSMAKT + SKALAKOEFFISIENT (Ubenevnt)`), at “Vary” | About what moves the profit margin. | Yes |
| `R03` | Turning a competition measure in one sector into a change in the profit margin of the whole economy would take sector weights, cost data and evidence on how far prices follow. | ⓘ beside field A28 (`<-- PROFITTMARGIN = MARKEDSMAKT + SKALAKOEFFISIENT (Ubenevnt)`), at “Vary” | About turning a competition measure into a change in the margin. | Yes |
| `R02` | A claim about employment has to say what is held fixed. In this worksheet, higher productivity leaves employment unchanged if nominal demand (in the Paradigm’s currency), the annual labour cost, the capital charge and the profit margin are held fixed. The reason is the employment formula (C44): employment is nominal net product, less profit and the capital charge, divided by the annual labour cost. Productivity does not enter it. | ⓘ beside field C44 (`Sysselsetting:`), at its column head | About a claim on employment. The column C44 is in the results table whatever input is varied. At a column head, the text opens under the head row of the table. | Yes |

- [x] Approved

### Sweep: Labels

| Item (key or claim id) | Text today (English, word for word) | Proposed place | Why there | Moved as is? |
|---|---|---|---|---|
| `xp.kind.model` | What the model calculates | Intro of Sweep | Heads the filled-in sentences. | Yes |
| `xp.kind.ours` | Explanation written for this app | Intro of Sweep | Heads our own explanation. | Yes |
| `xp.kind.seminar` | From Østmoe’s seminar note | ⓘ at A28 | Heads S04 and S05. | Yes |
| `xp.kind.report` | From the NBM report, edited by αναρχία.ελ | ⓘ at A28 and at C44 | Heads R03 and R02. | Yes |
| `xp.kind.anarchia` | From αναρχία.ελ, not from Østmoe’s note | Intro of Sweep | Heads A02 and A04. | Yes |
| `xp.sources` | What the sources say ({count}) | Intro of Sweep; and in ⓘ at A28 and C44 | A fold in the intro, a heading in an ⓘ. | Yes |
| `xp.sourcesNote` | Each statement is a short paraphrase. Follow the reference for the source’s own words. | Intro of Sweep; and in ⓘ at A28 and C44 | Goes with the claims. | Yes |

- [x] Approved

**18 items today, 18 placed.**

## Comparison

### Comparison: Intro

| Item (key or claim id) | Text today (English, word for word) | Proposed place | Why there | Moved as is? |
|---|---|---|---|---|
| `xp.compare.title` | Reading the table | Intro of Comparison | Heading of the intro. | Yes |
| `xp.compare.own` | Differences are calculated from unrounded values, against the base column, which is the first one until you choose another. The last row shows which inputs differ. Real amounts from Paradigms with different price base years cannot be compared directly. When you quote a number, say which economy and which year it is for, and that it comes from a model calculation. | Intro of Comparison | It is about the table as a whole. | Yes |
| `fact.compare.range` | Among these columns, unemployment is lowest in {low}, at {lowValue}, and highest in {high}, at {highValue}. | Intro of Comparison | The finding, in words (C46). | Yes |
| `fact.compare.one` | Only one column has a result: {name}, with unemployment at {value}. | Intro of Comparison | Takes the place of the range when one column has a result. | Yes |
| `fact.compare.none` | No column with a result is selected. | Intro of Comparison | With nothing ticked there is no table. | Yes |
| `fact.hasWarning` | At least one of these results has a warning. Read it before you use the number. | Intro of Comparison | It points at the warnings above the table. | Yes |
| `S14` | Østmoe writes that the model can set out possible and probable scenarios, but that estimates of future inputs are uncertain, so one cannot decide with certainty in advance which scenario will happen. | Intro of Comparison | About how far scenarios can be relied on: the whole screen. | Yes |
| `A01` | αναρχία.ελ defines capitalism as economic plutarchy, meaning significant economic hierarchy and concentration of economic power, and holds that it is not the same as markets, private initiative or entrepreneurship. | Intro of Comparison | About what capitalism is, not about one row. | Yes |

- [x] Approved

### Comparison: ⓘ

| Item (key or claim id) | Text today (English, word for word) | Proposed place | Why there | Moved as is? |
|---|---|---|---|---|
| `S16` | Østmoe notes that high market power and a high profit margin are in principle compatible with full employment, but that the distribution of income can then become very unequal and be considered unfair. | ⓘ beside field C46 (`Arbeidsledighet i %:`) | About full employment being possible with a very unequal distribution: how to read a low Unemployment rate. | Yes |
| `R04` | The workbook gives totals and averages per resident. Saying which households gain or lose takes evidence about distribution from outside the workbook. | ⓘ beside field C61 (`Nettoprodukt, vol. pr capita:`) | About averages per resident, and this is the row per resident. | Yes |

- [x] Approved

### Comparison: Labels

| Item (key or claim id) | Text today (English, word for word) | Proposed place | Why there | Moved as is? |
|---|---|---|---|---|
| `xp.kind.model` | What the model calculates | Intro of Comparison | Heads the filled-in sentences. | Yes |
| `xp.kind.ours` | Explanation written for this app | Intro of Comparison | Heads our own explanation. | Yes |
| `xp.kind.seminar` | From Østmoe’s seminar note | Intro of Comparison; and in ⓘ at C46 | Heads S14 and S16. | Yes |
| `xp.kind.report` | From the NBM report, edited by αναρχία.ελ | ⓘ at C61 | Heads R04. | Yes |
| `xp.kind.anarchia` | From αναρχία.ελ, not from Østmoe’s note | Intro of Comparison | Heads A01. | Yes |
| `xp.sources` | What the sources say ({count}) | Intro of Comparison; and in ⓘ at C46 and C61 | A fold in the intro, a heading in an ⓘ. | Yes |
| `xp.sourcesNote` | Each statement is a short paraphrase. Follow the reference for the source’s own words. | Intro of Comparison; and in ⓘ at C46 and C61 | Goes with the claims. | Yes |

- [x] Approved

**17 items today, 17 placed.**

## Study

### Study: Intro

| Item (key or claim id) | Text today (English, word for word) | Proposed place | Why there | Moved as is? |
|---|---|---|---|---|
| `xp.study.title` | To share | Intro of Study | Heading of the intro. | Yes |
| `xp.study.own` | The printed report has the digits you have chosen, and cell addresses if they are on, so a reader can check each figure against the workbook. Under your result, write two sentences: what you changed, and what the model assumed. A Study file holds inputs only; every number is recalculated when the file is opened. | Intro of Study | It is about the report as a whole. | Yes |
| `fact.study.count` | Columns in the report: {count}. Every number in it is calculated from the saved inputs when the report is shown. | Intro of Study | About the report as a whole. | Yes |
| `fact.study.none` | Nothing is selected for the report yet. | Intro of Study | Takes the place of the count when nothing is ticked. | Yes |
| `S01` | Østmoe describes the basic Cogrips model as accounting relations that are practically certain, and the extensions built on top of it as more uncertain and in need of testing. | Intro of Study | About the model as a whole. | Yes |
| `S14` | Østmoe writes that the model can set out possible and probable scenarios, but that estimates of future inputs are uncertain, so one cannot decide with certainty in advance which scenario will happen. | Intro of Study | About how to present scenarios to others. | Yes |
| `S15` | Østmoe proposes that the model be updated continuously with current data and rolling scenarios, so that an approaching crisis can be seen and met with measures. | Intro of Study | About keeping a model up to date: no field or heading here is about that. | Yes |
| `S17` | When capacity is idle, Østmoe argues, income transfers to the People can be an effective way to full employment, because the grassroots as a rule spend a larger share than the top of society. | Intro of Study | About a measure, and the screen has no field of an input: the preview is the printed report, which gets no ⓘ. | Yes |

- [x] Approved

### Study: ⓘ

None: every text on this screen is in the intro.

### Study: Labels

| Item (key or claim id) | Text today (English, word for word) | Proposed place | Why there | Moved as is? |
|---|---|---|---|---|
| `xp.kind.model` | What the model calculates | Intro of Study | Heads the filled-in sentences. | Yes |
| `xp.kind.ours` | Explanation written for this app | Intro of Study | Heads our own explanation. | Yes |
| `xp.kind.seminar` | From Østmoe’s seminar note | Intro of Study | Heads the four claims. | Yes |
| `xp.sources` | What the sources say ({count}) | Intro of Study | The fold that it is today. | Yes |
| `xp.sourcesNote` | Each statement is a short paraphrase. Follow the reference for the source’s own words. | Intro of Study | Goes with the claims. | Yes |

- [x] Approved

**13 items today, 13 placed.**

## Learn

### Learn: Intro

| Item (key or claim id) | Text today (English, word for word) | Proposed place | Why there | Moved as is? |
|---|---|---|---|---|
| `xp.learn.title` | How this works | Intro of Learn | Heading of the intro. | Yes |
| `xp.learn.own` | Nothing you do here changes your Study. The walkthrough calculates on its own copy of the built-in economy, and you can go back a step at any time. | Intro of Learn | It is about the screen as a whole. | Yes |

- [x] Approved

## Screens that would get an intro but have no text yet
None of the six. Each has a title and an explanation of its own today.

Three other screens have no explanation panel and get neither intro nor ⓘ in this plan: **Choose a Paradigm**, the editor for a **New Paradigm** (it has a line of its own under the title, which stays) and **Sources**. If you want an intro on any of them, its text has to be written.

## Fields with more than three explanations
None as proposed. Two would have had more, and the tables above already move the extra ones to the intro:

| Field | Screen | Would have had | Moved to the intro | Left at the field |
|---|---|---|---|---|
| A27 (return on capital) | Scenario | S07, S08, S09, R01 | R01 | S07, S08, S09 |
| A28 (profit margin) | Sweep | S04, S05, R03, A02 | A02 | S04, S05, R03 |

A27 on Scenario still has three claims from the same few pages (S07, S08, S09). If that reads as crowded, S09, which is Østmoe’s conclusion, is the one I would move to the intro.

## Print and Study
The task takes it that the panel is not printed today. **That is so only in part.** Tried in Chrome on `main`:

| Screen, printed with the browser’s Print | Is the panel on paper today? |
|---|---|
| Study | No: only the report is printed |
| Comparison, with columns ticked | No: only the Comparison is printed |
| Comparison, nothing ticked | **Yes** |
| Paradigm, Scenario, Goal seek, Sweep | **Yes** |

**Proposal: intros and ⓘ texts are not printed, on any screen.** The printed report and the printed Comparison stay as they are. On the other screens this changes what Print gives today: the explanation would no longer come out on paper.

- [x] Approved: not printed on any screen
- [ ] Instead: keep them on paper where the panel is today (the intro, and any ⓘ that is open)

## What PF has to decide
1. **Learn’s column.** Learn also has the column, with “How this works” and two sentences. The task leaves Learn as it is, so as planned it is the one screen that keeps a column. The other way is to make those two texts its intro. My advice: make them its intro, so that no screen has the column.
   - **PF’s answer, 2026-12-18:** Learn’s two texts (`xp.learn.title`, `xp.learn.own`) become Learn’s intro, so no screen keeps the column.
2. **A text beside a field is there only when the field is.** Today the panel shows all its claims whatever is on the screen. As planned:
   - **Scenario** with no Scenario yet: S07–S11 are not shown. With a Scenario that has no result, S10 is not.
   - **Sweep** of another input than the profit margin: S04, S05 and R03 are not shown. With no result, R02 is not either.
   - **Comparison** with nothing ticked: S16 and R04 are not shown.

   They concern what is not on the screen then, so my advice is to accept this.
   - **PF’s answer, 2026-12-18:** a text beside a field is shown only when that field is on the screen, as listed.
3. **Printing**, above.
   - **PF’s answer, 2026-12-18:** intros and ⓘ texts are not printed on any screen.
