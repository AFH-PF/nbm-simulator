# Role content: claims for approval

Every political-economic claim the app makes is listed here. Nothing else in the explanation panels or the walkthrough is meant to be one: the rest is either a sentence filled in with the current results ("What the model calculates") or a description of how to read or use the screen ("Explanation by the NBM Simulator"). If you find a claim in one of those two, that is a bug.

A claim with a ticked box is **approved**. The app shows a claim whose box is not ticked with the mark "Draft, awaiting approval". The maintainer approved all 29 claims of package 7 on 16 December 2026. R02 was reworded on 17 December 2026 and approved again the same day.

## How to approve
1. Read the text and, if you want to check it, the page it cites. Each text is a short paraphrase in the app's words, not a quotation.
2. Tick its box: change `- [ ] Approved` to `- [x] Approved`.
3. Ask for the ticked claims to be switched on. That sets `approved: true` for them in `app/views/claims.js` and removes their draft mark. A test refuses `approved: true` for a claim whose box is not ticked.

To reject a claim or change its wording, write what you want under it. A claim whose text changes needs approving again.

## References
- **Seminar page** is the page in the 533-page PDF edition of Østmoe, *Cogripsmodel-Notatet* v. 3.4 (see [`sources/README.md`](../sources/README.md)). Each page number below was checked against that page.
- Claims from the NBM report or from αναρχία.ελ have **no seminar page** and are flagged as unsourced in the seminar note. They are cited to where they do come from. The web pages were read on 16 December 2026.
- The Norwegian versions of the claims are drafts in `app/i18n/no.json`, for review with the rest of the Norwegian.

## Østmoe’s seminar note

### S01

> Østmoe describes the basic Cogrips model as accounting relations that are practically certain, and the extensions built on top of it as more uncertain and in need of testing.

- Appears in: Paradigm · Academic; Study · Academic
- Seminar page: p. 94
- [x] Approved

### S02

> Østmoe holds that full employment requires total nominal demand to equal the price level times labour productivity times the labour force, year after year. He calls keeping that balance the knife-edge problem.

- Appears in: Paradigm · Academic; Paradigm · Student
- Seminar page: p. 95
- [x] Approved

### S03

> Østmoe writes employment as turnover less profit, divided by the full cost of a job: the wage plus interest on the capital each worker uses.

- Appears in: Paradigm · Insider; Paradigm · Academic; Walkthrough, step 5 · Student
- Seminar page: p. 103
- [x] Approved

### S04

> In Østmoe’s account, the profit margin is the sum of two parts: a market-power coefficient and a scale coefficient.

- Appears in: Sweep · Academic; Walkthrough, step 1 · Student
- Seminar page: p. 102
- [x] Approved

### S05

> Østmoe argues that weaker competition pulls the profit margin up, and that economies of scale pull it down.

- Appears in: Sweep · Insider; Sweep · Academic; Sweep · Student; Walkthrough, step 5 · Student
- Seminar page: p. 103
- [x] Approved

### S06

> Østmoe argues that the so-called natural rate of unemployment is not given by nature. It depends, among other things, on industrial, market-power, competition and incomes policy.

- Appears in: Goal seek · Academic; Goal seek · Student
- Seminar page: p. 103
- Note: The page goes on to cite Switzerland and Iceland. I left the countries out.
- [x] Approved

### S07

> Østmoe argues that a higher interest rate, taken by itself, raises the price level and inflation, and more so the more capital there is per worker.

- Appears in: Scenario · Academic; Scenario · Student
- Seminar page: p. 101
- [x] Approved

### S08

> Østmoe holds that raising the policy rate works two ways. It can weaken demand, and with it margins and prices, and it raises capital costs, and with them prices. Which effect is stronger he calls an empirical question.

- Appears in: Scenario · Academic
- Seminar page: p. 104
- [x] Approved

### S09

> Østmoe’s view is that a high-interest-rate policy should be avoided.

- Appears in: Scenario · Public
- Seminar page: p. 104
- Note: p. 104 says "bør unngås" in the numbered summary and "bør antakelig generelt unngås" ("should probably generally be avoided") higher on the same page. I used the unhedged one. Say if you want the hedge in.
- [x] Approved

### S10

> As a provisional working hypothesis, NØI-INDECO reckons with a multiplier close to one for expansionary measures in Norway, because ripple effects are probably small and public demand may crowd out private demand.

- Appears in: Scenario · Academic
- Seminar page: p. 96
- Note: Please read this one closely. The page says it, but the three workbooks calculate with a multiplier of about 1.43 (cell C37), so the app shows this claim beside results that do not follow it.
- [x] Approved

### S11

> Østmoe argues that a higher profit margin and a higher real interest rate both reduce the real wage.

- Appears in: Scenario · Student
- Seminar page: p. 103
- [x] Approved

### S12

> Østmoe notes that which variables are taken as given and which the model determines can depend on policy.

- Appears in: Goal seek · Insider; Goal seek · Academic
- Seminar page: p. 104
- [x] Approved

### S13

> Østmoe argues that municipalities, organisations and the People, experts included, should take part in economic planning, and that steering must not be left only to the state, ministers and parliament.

- Appears in: Goal seek · Academic; Goal seek · Public
- Seminar page: p. 105
- Note: The source says "må helst med" ("should preferably take part") and "ikke kun overlates til" ("not be left only to"). Check that "should" and "only" carry that.
- [x] Approved

### S14

> Østmoe writes that the model can set out possible and probable scenarios, but that estimates of future inputs are uncertain, so one cannot decide with certainty in advance which scenario will happen.

- Appears in: Scenario · Public; Comparison · Insider; Comparison · Academic; Comparison · Student; Study · Student
- Seminar page: pp. 104–105
- Note: The passage starts at the bottom of p. 104 and ends on p. 105.
- [x] Approved

### S15

> Østmoe proposes that the model be updated continuously with current data and rolling scenarios, so that an approaching crisis can be seen and met with measures.

- Appears in: Study · Insider; Study · Academic
- Seminar page: p. 105
- [x] Approved

### S16

> Østmoe notes that high market power and a high profit margin are in principle compatible with full employment, but that the distribution of income can then become very unequal and be considered unfair.

- Appears in: Comparison · Academic; Comparison · Public; Walkthrough, step 6 · Student
- Seminar page: p. 105
- [x] Approved

### S17

> When capacity is idle, Østmoe argues, income transfers to the People can be an effective way to full employment, because the grassroots as a rule spend a larger share than the top of society.

- Appears in: Study · Public
- Seminar page: p. 105
- Note: "as a rule spend a larger share" condenses "har i regelen større konsum- og etterspørsels-tilbøyelighet". Check that it does not say more than the page.
- [x] Approved

### S18

> Østmoe argues that recessions can only be solved with a broad set of measures on both the demand side and the supply side, democracy included, and that traditional Keynesian fiscal and monetary policy is not enough.

- Appears in: Goal seek · Public
- Seminar page: p. 94
- [x] Approved

## The NBM report, edited by αναρχία.ελ

### R01

> The NBM worksheet has no estimated rule linking the return on capital to investment, household spending or market power. An analyst who wants those responses has to change the inputs and justify the change.

- Appears in: Scenario · Insider; Scenario · Academic
- Seminar page: **none. Unsourced in the seminar note.**
- Source: NBM report, p. 13 ([`sources/NBM_Economic_Report.pdf`](../sources/NBM_Economic_Report.pdf))
- [x] Approved

### R02

> A claim about employment has to say what is held fixed. In this worksheet, higher productivity leaves employment unchanged if nominal demand (in the Paradigm’s currency), the annual labour cost, the capital charge and the profit margin are held fixed. The reason is the employment formula (C44): employment is nominal net product, less profit and the capital charge, divided by the annual labour cost. Productivity does not enter it.

- Appears in: Sweep · Academic
- Seminar page: **none. Unsourced in the seminar note.**
- Source: NBM report, p. 3 ([`sources/NBM_Economic_Report.pdf`](../sources/NBM_Economic_Report.pdf))
- Note: This is the report's reading of the worksheet. It is close to a statement about the formulas, but it is phrased as advice, so it is here for approval.
- Reworded on 17 December 2026, in three places, and approved in this wording. “demand in kroner” became “nominal demand (in the Paradigm’s currency)”, because a Paradigm can now be in another currency than kroner. “the wage” became “the annual labour cost”, in Norwegian “lønnskostnaden per årsverk”. And the text from “The reason is” to the end is new: it cites the employment formula, [C44 in the model spec](model-spec.md#c44), as the reason.
- [x] Approved

### R03

> Turning a competition measure in one sector into a change in the profit margin of the whole economy would take sector weights, cost data and evidence on how far prices follow.

- Appears in: Sweep · Public; Walkthrough, step 6 · Student
- Seminar page: **none. Unsourced in the seminar note.**
- Source: NBM report, p. 3 ([`sources/NBM_Economic_Report.pdf`](../sources/NBM_Economic_Report.pdf))
- [x] Approved

### R04

> The workbook gives totals and averages per resident. Saying which households gain or lose takes evidence about distribution from outside the workbook.

- Appears in: Paradigm · Public; Comparison · Public; Walkthrough, step 6 · Student
- Seminar page: **none. Unsourced in the seminar note.**
- Source: NBM report, p. 13 ([`sources/NBM_Economic_Report.pdf`](../sources/NBM_Economic_Report.pdf))
- [x] Approved

## αναρχία.ελ

### A01

> αναρχία.ελ defines capitalism as economic plutarchy, meaning significant economic hierarchy and concentration of economic power, and holds that it is not the same as markets, private initiative or entrepreneurship.

- Appears in: Comparison · Public; Walkthrough, step 6 · Student
- Seminar page: **none. Unsourced in the seminar note.**
- Source: αναρχία.ελ, On “middle-class capitalism” (economic-plutarchy): [English](https://www.αναρχια.ελ/economy/economic-plutarchy-en.html#chapter-1), [Norwegian](https://www.αναρχια.ελ/economy/economic-plutarchy-no.html#chapter-1)
- Note: The page attributes this definition to the Economic-Political Map and "the theory of programmatic anarchy". I attribute it to αναρχία.ελ as the publisher.
- [x] Approved

### A02

> αναρχία.ελ holds that a large concentration of capital can make it easier to concentrate market power and to influence economic policy, but that the size of a firm alone is not a sufficient criterion.

- Appears in: Sweep · Academic
- Seminar page: **none. Unsourced in the seminar note.**
- Source: αναρχία.ελ, On “middle-class capitalism” (economic-plutarchy): [English](https://www.αναρχια.ελ/economy/economic-plutarchy-en.html#chapter-3), [Norwegian](https://www.αναρχια.ελ/economy/economic-plutarchy-no.html#chapter-3)
- [x] Approved

### A03

> αναρχία.ελ argues for economic development from the grassroots upwards, with the prosperity and purchasing power of the People as driving forces, rather than expecting their prosperity to follow from the top getting richer.

- Appears in: Scenario · Public
- Seminar page: **none. Unsourced in the seminar note.**
- Source: αναρχία.ελ, On “middle-class capitalism” (economic-plutarchy): [English](https://www.αναρχια.ελ/economy/economic-plutarchy-en.html#chapter-6), [Norwegian](https://www.αναρχια.ελ/economy/economic-plutarchy-no.html#chapter-6)
- Note: The statement is on the page. Showing it beside a Scenario is my placement.
- [x] Approved

### A04

> αναρχία.ελ holds that profits and free competition are compatible with a socialist economy, provided economic concentration does not lead to undesirable monopolies and oligopolies.

- Appears in: Sweep · Public
- Seminar page: **none. Unsourced in the seminar note.**
- Source: αναρχία.ελ, The Progressive Centre: [English](https://www.αναρχια.ελ/progressive-centre/#market-economies), [Norwegian](https://www.αναρχια.ελ/progressive-centre/progressive-centre-nb.html#market-economies)
- Note: The statement is on the page. Showing it beside a sweep of the profit margin is my placement.
- [x] Approved

### A05

> αναρχία.ελ holds that market regulations should be decided from below by the people concerned, rather than imposed from above through hierarchical government.

- Appears in: Goal seek · Public
- Seminar page: **none. Unsourced in the seminar note.**
- Source: αναρχία.ελ, The Progressive Centre: [English](https://www.αναρχια.ελ/progressive-centre/#market-economies), [Norwegian](https://www.αναρχια.ελ/progressive-centre/progressive-centre-nb.html#market-economies)
- Note: The statement is on the page. Showing it on Goal seek, under "What would it take?", is my placement.
- [x] Approved

### A06

> αναρχία.ελ argues that an official consumer price index, being an average over the whole population, does not necessarily show the inflation experienced by the People, whose budgets are heavily tied up in necessities.

- Appears in: Paradigm · Public
- Seminar page: **none. Unsourced in the seminar note.**
- Source: αναρχία.ελ, The People’s Consumer Price Index: [English](https://www.αναρχια.ελ/pcpi/#pcpi-in-brief)
- Note: Please read this one closely. The pcpi page is an analysis of Greece. I took the general statement from its section "The PCPI in Brief" and it is shown beside Norwegian figures, where it could read as a criticism of those figures.
- [x] Approved

### A07

> αναρχία.ελ places economic and political systems on a map of economic democracy and political-administrative autonomy, and describes anarchism as real democracy, from the People, the grassroots, and upwards.

- Appears in: Goal seek · Academic; Goal seek · Public
- Seminar page: **none. Unsourced in the seminar note.**
- Source: αναρχία.ελ, The Economic-Political Map: [English app](https://www.αναρχια.ελ/epmap/), [Norwegian app](https://www.anarchy.no/epmapx.html) (the page itself is in English)
- Note: Please read this one closely. The epmap page is about economic-political systems in general. Putting it on the Goal seek screen, next to the question of who chooses the target, is my connection. The page does not make it.
- [x] Approved

## Norwegian terms taken from αναρχία.ελ

For this package the maintainer asked that the Norwegian versions of the pages be used as sources for Norwegian terms. These are the terms the Norwegian drafts take from them, as written there. The sentences around them are still drafts.

| English | Norwegian, as written | Source |
|---|---|---|
| economic plutarchy | økonomisk plutarki | [economic-plutarchy-no, ch. 1](https://www.αναρχια.ελ/economy/economic-plutarchy-no.html#chapter-1) |
| concentration of economic power | konsentrasjon av økonomisk makt | [economic-plutarchy-no, ch. 1](https://www.αναρχια.ελ/economy/economic-plutarchy-no.html#chapter-1) |
| private initiative | privat initiativ | [economic-plutarchy-no, ch. 1](https://www.αναρχια.ελ/economy/economic-plutarchy-no.html#chapter-1) |
| market power | markedsmakt | [economic-plutarchy-no, ch. 3](https://www.αναρχια.ελ/economy/economic-plutarchy-no.html#chapter-3) |
| concentration of capital | kapitalkonsentrasjon | [economic-plutarchy-no, ch. 3](https://www.αναρχια.ελ/economy/economic-plutarchy-no.html#chapter-3) |
| purchasing power | kjøpekraft | [economic-plutarchy-no, ch. 6](https://www.αναρχια.ελ/economy/economic-plutarchy-no.html#chapter-6) |
| full employment | full sysselsetting | [economic-plutarchy-no, ch. 6](https://www.αναρχια.ελ/economy/economic-plutarchy-no.html#chapter-6) |
| profits | fortjeneste | [progressive-centre-nb](https://www.αναρχια.ελ/progressive-centre/progressive-centre-nb.html#market-economies) |
| free competition | frikonkurranse | [progressive-centre-nb](https://www.αναρχια.ελ/progressive-centre/progressive-centre-nb.html#market-economies) |
| monopolies and oligopolies | monopoler og oligopoler | [progressive-centre-nb](https://www.αναρχια.ελ/progressive-centre/progressive-centre-nb.html#market-economies) |
| socialist economy | sosialistisk økonomi | [progressive-centre-nb](https://www.αναρχια.ελ/progressive-centre/progressive-centre-nb.html#market-economies) |
| market regulations | markedsreguleringer | [progressive-centre-nb](https://www.αναρχια.ελ/progressive-centre/progressive-centre-nb.html#market-economies) |
| from below | nedenfra | [progressive-centre-nb](https://www.αναρχια.ελ/progressive-centre/progressive-centre-nb.html#market-economies) |

The pcpi and epmap pages are in English, so the Norwegian drafts of A06 and A07 take no terms from them. In Norwegian, A06 links to the same pcpi page and A07 links to the interactive map on anarchy.no, as the maintainer specified.
