# Norwegian drafts awaiting approval

<!-- Written by tests/helpers/review-table.js from app/i18n/en.json and no.json. Do not edit by hand. -->

Every Norwegian text in the app that has no source and has not been approved yet: 637 texts. No text is waiting to be translated.

Where a row has […], a word quoted as a contrast is left out: read it under the same key in the language files.

Words quoted from the workbooks or from the seminar note are not in this table. They are in the [glossary](glossary.md), which also lists the unsourced terms used inside these drafts.

## How to review
1. Read the rows. `{name}`, `{year}` and other words in braces are filled in by the app and stay as they are.
2. Say which rows are fine, and what the others should say instead. Keys are grouped by where they appear, so a range such as "all of `file.error.*`" works.
3. An approved text gets `"approved": true` under its key in `app/i18n/no.json`, only on your instruction. It then loses its dotted underline and leaves this table. The "Norwegian awaiting review" note goes away when the table is empty.

## Drafts

| Key | English | Norwegian |
|---|---|---|
| `app.name` | Cogrips-NBM | Cogrips-NBM |
| `app.home` | Cogrips-NBM, go to Choose a Paradigm | Cogrips-NBM, gå til Velg et paradigme |
| `menu.label` | Menu | Meny |
| `footer.about` | Cogrips-NBM: J. H. Østmoe’s National Budgeting Model (NØI-INDECO), produced by αναρχία.ελ | Cogrips-NBM: J. H. Østmoes National Budgeting Model (NØI-INDECO), produsert av αναρχία.ελ |
| `footer.version` | Version {version} · {date} | Versjon {version} · {date} |
| `footer.local` | Runs in your browser. Nothing you enter leaves this device. | Kjører i nettleseren din. Ingenting du skriver inn, forlater denne enheten. |
| `footer.forget` | Forget this browser’s data | Glem dataene i denne nettleseren |
| `footer.licence` | Licence AGPL-3.0 | Lisens AGPL-3.0 |
| `footer.source` | Source code | Kildekode |
| `footer.download` | Download | Last ned |
| `footer.cite` | How to cite | Slik siterer du |
| `footer.made` | How this was made | Slik ble dette laget |
| `footer.report` | Report a problem | Meld fra om et problem |
| `footer.security` | Security | Sikkerhet |
| `footer.contact` | Contact | Kontakt |
| `app.skip` | Skip to content | Hopp til innholdet |
| `app.loadError` | The app could not be loaded. Reload the page to try again. | Appen kunne ikke lastes. Last siden på nytt for å prøve igjen. |
| `notice.review` | {language} awaiting review | {language} venter på gjennomgang |
| `notice.detail` | Model terms are quoted from the workbooks and from Østmoe’s seminar note. Text with a dotted underline is a draft that has not been reviewed yet. Text marked {base} has not been translated yet. | Modelltermer er sitert fra arbeidsbøkene og fra Østmoes seminarnotat. Tekst med prikket understreking er et utkast som ikke er gjennomgått ennå. Tekst merket {base} er ikke oversatt ennå. |
| `display.digits` | Digits | Sifre |
| `display.exact` | Exact | Nøyaktige |
| `display.rounded` | Rounded for quoting | Avrundet for sitering |
| `display.show` | Show | Vis |
| `display.addresses` | Cell addresses | Celleadresser |
| `display.equations` | Equations | Ligninger |
| `display.explanations` | Explanations | Forklaringer |
| `language.legend` | Language | Språk |
| `screens.label` | Screens | Skjermbilder |
| `working.label` | Working on | Arbeider med |
| `working.start` | Choose a Paradigm… | Velg et paradigme… |
| `working.hint` | Choose a Paradigm, and if you like one of its Scenarios. Scenario, Goal seek and Sweep work on what you choose. The first item, “Choose a Paradigm…”, opens the screen where you can also make or import one. | Velg et paradigme, og om du vil ett av scenariene på det. Scenario, Målsøking og Følsomhetsanalyse arbeider med det du velger. Det første valget, «Velg et paradigme…», åpner skjermbildet der du også kan lage eller importere et. |
| `working.workbooks` | Workbooks | Arbeidsbøker |
| `working.yours` | Your Paradigms | Dine paradigmer |
| `working.scenario` | Scenario: {name} | Scenario: {name} |
| `working.line` | {name} · {year} · {baseYear} prices · {currency} | {name} · {year} · {baseYear}-priser · {currency} |
| `working.lineNoYear` | {name} · {baseYear} prices · {currency} | {name} · {baseYear}-priser · {currency} |
| `working.lineDraft` | {name} · incomplete | {name} · ikke ferdig |
| `title.start` | Choose a Paradigm – Cogrips-NBM | Velg et paradigme – Cogrips-NBM |
| `start.title` | Choose a Paradigm | Velg et paradigme |
| `start.noneYours` | None yet. Make a new Paradigm, or import one. | Ingen ennå. Lag et nytt paradigme, eller importer et. |
| `start.new` | New Paradigm | Nytt paradigme |
| `start.empty` | Empty | Tomt |
| `start.copyOf` | Copy of | Kopi av |
| `start.copy` | Make the copy | Lag kopien |
| `start.full` | This Study already has as many Paradigms as a Study can hold. Delete one to make room for a new one. | Denne studien har allerede det høyeste antallet paradigmer en studie kan inneholde. Slett ett for å gjøre plass til et nytt. |
| `start.study` | Study file | Studiefil |
| `start.opened` | “{file}” is open. Choose a Paradigm. | «{file}» er åpnet. Velg et paradigme. |
| `start.import` | From a spreadsheet | Fra et regneark |
| `draft.kicker` | New Paradigm · {id} | Nytt paradigme · {id} |
| `draft.intro` | Fill in the 19 inputs. The 45 results are computed from them, as in Østmoe’s sheet: each appears as soon as every input it is computed from has a value. What you type is kept in this Study as you go. | Fyll inn de 19 inndataene. De 45 resultatene regnes ut fra dem, slik som i Østmoes ark: hvert av dem vises så snart alle inndataene det regnes ut fra, har en verdi. Det du skriver, tas vare på i studien underveis. |
| `draft.name` | Name | Navn |
| `draft.year` | Year (may be left empty) | År (kan stå tomt) |
| `draft.baseYear` | Price base year | Basisår for prisene |
| `draft.badYear` | Write the year with four digits. | Skriv året med fire sifre. |
| `draft.inWorkbook` | In the workbook: | I arbeidsboken: |
| `draft.someCurrency` | currency | valuta |
| `draft.someYear` | base-year | basisår |
| `draft.results` | Results | Resultater |
| `draft.progress` | {inputs} of 19 inputs have a value. {results} of 45 results are shown. | {inputs} av 19 inndata har en verdi. {results} av 45 resultater vises. |
| `draft.resultsNote` | Those that need the most inputs come last. | De som trenger flest inndata, kommer sist. |
| `draft.waiting` | waiting for inputs | venter på inndata |
| `draft.repeat` | identity row | identitetsrad |
| `draft.announce` | {count} of 45 results are shown. | {count} av 45 resultater vises. |
| `draft.needInputs` | Inputs still without a value: {count}. | Inndata som fortsatt mangler verdi: {count}. |
| `draft.needBaseYear` | The price base year is missing. | Basisåret for prisene mangler. |
| `draft.needCurrency` | No currency is chosen. | Ingen valuta er valgt. |
| `draft.needUsable` | 1 − (c − b) must not be zero or very close to it. | 1 − (c − b) kan ikke være null eller svært nær null. |
| `draft.ready` | Everything is filled in. Save the Paradigm to make Scenarios on it and to compare it. | Alt er fylt inn. Lagre paradigmet for å lage scenarier på det og sammenligne det. |
| `draft.save` | Save Paradigm | Lagre paradigmet |
| `draft.saved` | “{name}” is saved. | «{name}» er lagret. |
| `draft.notOffered` | {name} is incomplete. Scenario, Goal seek, Sweep and Comparison are not offered for it until it is saved. | {name} er ikke ferdig. Scenario, Målsøking, Følsomhetsanalyse og Sammenligning tilbys ikke for det før det er lagret. |
| `draft.continue` | Go on filling it in | Fortsett å fylle det ut |
| `draft.newName` | New Paradigm {n} | Nytt paradigme {n} |
| `draft.copyName` | Copy of {name} | Kopi av {name} |
| `paradigm.country.NBM1` | Norway | Norge |
| `paradigm.country.NBM2025` | Norway | Norge |
| `paradigm.country.NBM2` | Norway | Norge |
| `compare.shared` | The columns are also what the report on the Study screen includes: one selection for both. | Kolonnene er også det rapporten på Studie-skjermen tar med: ett utvalg for begge. |
| `study.shared` | What you tick here is also ticked under Columns on the Comparison screen: one selection for both. | Det du haker av her, er også avhaket under Kolonner på Sammenligning-skjermen: ett utvalg for begge. |
| `screen.paradigm` | Paradigm | Paradigme |
| `screen.scenario` | Scenario | Scenario |
| `screen.goal` | Goal seek | Målsøking |
| `screen.compare` | Comparison | Sammenligning |
| `screen.study` | Study | Studie |
| `paradigm.NBM1` | Norway 1990, 1985 prices | Norge 1990, 1985-priser |
| `paradigm.NBM2025` | Norway 2025 | Norge 2025 |
| `paradigm.NBM2` | Norway 2026 (preliminary), 2025 prices | Norge 2026 (foreløpig), 2025-priser |
| `paradigm.header` | Paradigm · {id} | Paradigme · {id} |
| `paradigm.import` | Import a Paradigm | Importer et paradigme |
| `paradigm.export` | Export Paradigm as CSV | Eksporter paradigmet som CSV |
| `paradigm.exportHint` | The inputs and results in NBM layout, which “Import a Paradigm” reads back. | Inndata og resultater i NBM-oppsett, som «Importer et paradigme» leser inn igjen. |
| `checks.title` | Balance checks | Balansekontroller |
| `checks.expenditure` | 1. Expenditure | 1. Anvendelse |
| `checks.capacity` | 2. Capacity | 2. Kapasitet |
| `checks.fullEmployment` | 3. Demand needed for full employment | 3. Etterspørsel som trengs for full sysselsetting |
| `checks.fullEmploymentNote` | NOK bn of additional direct demand | Mrd. kr i økt direkte etterspørsel |
| `checks.fullEmploymentNote.other` | {currency} bn of additional direct demand | Mrd. {currency} i økt direkte etterspørsel |
| `fields.title` | Field list | Feltliste |
| `group.inputs` | Inputs | Inndata |
| `group.consumption` | Consumption, investment, imports | Konsum, investering, import |
| `group.capacity` | Capacity and full employment | Kapasitet og full sysselsetting |
| `group.income` | Income and shares | Inntekt og andeler |
| `fields.note` | 38 results listed. The 7 identity-display cells in rows 71 and 75 repeat results shown above. | 38 resultater er oppført. De 7 cellene i rad 71 og 75 viser to definisjonssammenhenger og gjentar resultater som står ovenfor. |
| `eqn.summary` | Equation | Ligning |
| `eqn.summaryFor` | for {name} | til {name} |
| `eqn.short.report` | NBM report, p. {page} | NBM-rapporten, s. {page} |
| `eqn.short.workbook` | from the workbook formula | fra formelen i arbeidsboken |
| `eqn.short.text` | text, no equation | tekst, ingen ligning |
| `eqn.from.printed` | From the NBM report, p. {page}. | Fra NBM-rapporten, s. {page}. |
| `eqn.from.words` | From the NBM report, p. {page}, which says it in words. | Fra NBM-rapporten, s. {page}, som sier det med ord. |
| `eqn.from.workbook` | Not from the NBM report. We have written it out from the workbook’s formula, so check us against it! | Ikke fra NBM-rapporten. Vi har skrevet den ut fra formelen i arbeidsboken, så kontroller oss mot den! |
| `eqn.otherTerms` | NB! The report writes it with other terms than the workbook does. It comes to the same number. | NB! Rapporten skriver den med andre ledd enn arbeidsboken gjør. Det blir samme tall. |
| `eqn.where` | where {letter} is: {name} | der {letter} er: {name} |
| `eqn.formula` | The workbook’s own formula | Arbeidsbokens egen formel |
| `eqn.cells` | Its cells, under the workbook’s own labels | Cellene i den, under arbeidsbokens egne ledetekster |
| `eqn.text` | This formula returns text, so there is no equation to show. | Denne formelen gir tekst, så det er ingen ligning å vise. |
| `eqn.opened` | Equation for {name} expanded | Ligning til {name} er åpnet |
| `eqn.closed` | Equation for {name} collapsed | Ligning til {name} er lukket |
| `eqn.box` | Equation for {name} | Ligning for {name} |
| `eqn.group` | Identity rows and text cells | Identitetsrader og tekstceller |
| `eqn.list` | Equations for these results | Ligninger for disse resultatene |
| `eqn.say.equals` | {left} equals {right} | {left} er lik {right} |
| `eqn.say.plus` | {left} plus {right} | {left} pluss {right} |
| `eqn.say.minus` | {left} minus {right} | {left} minus {right} |
| `eqn.say.times` | {left} times {right} | {left} ganger {right} |
| `eqn.say.over` | {left} divided by {right} | {left} delt på {right} |
| `eqn.say.brackets` | open bracket {inner} close bracket | parentes {inner} parentes slutt |
| `table.cell` | Cell | Celle |
| `table.field` | Field | Felt |
| `table.value` | Value | Verdi |
| `table.unit` | Unit | Enhet |
| `table.scenario` | Scenario | Scenario |
| `table.change` | Change | Endring |
| `table.before` | Before | Før |
| `table.after` | After | Etter |
| `unapprovedName` | English name not yet approved by the maintainer | Det engelske navnet er ikke godkjent av vedlikeholderen ennå |
| `unit.money` | NOK bn | mrd. kr |
| `unit.money.other` | {currency} bn | mrd. {currency} |
| `unit.baseMoney` | {year} NOK bn | mrd. {year}-kr |
| `unit.baseMoney.other` | {year} {currency} bn | mrd. {currency} i {year}-priser |
| `unit.baseNokPerWorkYear` | {year} NOK / work-year | {year}-kr/årsverk |
| `unit.baseNokPerWorkYear.other` | {year} {currency} / work-year | {currency}/årsverk i {year}-priser |
| `unit.nokPerWorkYear.other` | {currency} / work-year | {currency}/årsverk |
| `unit.nokPerResident.other` | {currency} / resident | {currency}/person |
| `unit.baseNokPerResident` | {year} NOK / resident | {year}-kr/person |
| `unit.baseNokPerResident.other` | {year} {currency} / resident | {currency}/person i {year}-priser |
| `unit.fractionAsPercent` | % | % |
| `unit.percent` | % | % |
| `unit.ratio` | *(empty)* | *(empty)* |
| `unit.indexBase` | {year} = 1 | {year} = 1 |
| `unit.indexBaseCurrency` | {currency}, {year} = 1 | {currency}, {year} = 1 |
| `unit.effect` | as labelled, see spec finding 1 | som oppgitt, se funn 1 i spesifikasjonen |
| `unit.perMillion` | as labelled, see spec finding 1 | som oppgitt, se funn 1 i spesifikasjonen |
| `number.million` | million | millioner |
| `value.undefined` | not defined | ikke definert |
| `scenario.kicker` | Scenario editor | Scenarioredigering |
| `scenario.title` | Change inputs, read results | Endre inndata, les av resultatene |
| `scenario.none` | This Paradigm has no Scenarios yet. Press New Scenario to make one. | Dette paradigmet har ingen scenarier ennå. Trykk Nytt scenario for å lage ett. |
| `scenario.choose` | No Scenario is chosen. Choose one under Working on, or press New Scenario. | Ingen scenarier er valgt. Velg ett under Arbeider med, eller trykk Nytt scenario. |
| `scenario.on` | {name}, a Scenario on {paradigm} | {name}, et scenario på {paradigm} |
| `scenario.new` | New Scenario | Nytt scenario |
| `scenario.newName` | New Scenario {n} | Nytt scenario {n} |
| `scenario.full` | This Study already has as many Scenarios as a Study can hold. Delete one to make room for a new one. | Denne studien har allerede det høyeste antallet scenarier en studie kan inneholde. Slett ett for å gjøre plass til et nytt. |
| `scenario.name` | Scenario name | Navn på scenarioet |
| `scenario.delete` | Delete Scenario | Slett scenario |
| `scenario.confirmDelete` | Delete “{name}”? This cannot be undone. | Slette «{name}»? Dette kan ikke angres. |
| `scenario.higherRate` | Higher rate | Høyere rente |
| `scenario.higherRateInvestment` | Higher rate + investment | Høyere rente + investering |
| `scenario.investment50` | Investment +50 bn | Investering +50 mrd. |
| `scenario.changed` | Changed. In {paradigm}: | Endret. I {paradigm}: |
| `title.paradigm` | Paradigm – Cogrips-NBM | Paradigme – Cogrips-NBM |
| `title.scenario` | Scenario – Cogrips-NBM | Scenario – Cogrips-NBM |
| `title.goal` | Goal seek – Cogrips-NBM | Målsøking – Cogrips-NBM |
| `title.sweep` | Sweep – Cogrips-NBM | Følsomhetsanalyse – Cogrips-NBM |
| `title.compare` | Comparison – Cogrips-NBM | Sammenligning – Cogrips-NBM |
| `title.study` | Study – Cogrips-NBM | Studie – Cogrips-NBM |
| `title.learn` | Learn – Cogrips-NBM | Lær – Cogrips-NBM |
| `title.sources` | Sources – Cogrips-NBM | Kilder – Cogrips-NBM |
| `scenario.results` | Results | Resultater |
| `announce.scenario` | Results updated. {field}: {value}. | Resultatene er oppdatert. {field}: {value}. |
| `announce.goal` | Results updated. Required {field}: {value}. | Resultatene er oppdatert. Nødvendig {field}: {value}. |
| `announce.sweep` | Results updated. Values in the table: {count}. | Resultatene er oppdatert. Verdier i tabellen: {count}. |
| `scenario.caption` | Results, {scenario} against {paradigm} | Resultater, {scenario} målt mot {paradigm} |
| `input.invalid` | Enter a number, without thousands separators. This value has not been applied. | Skriv et tall, uten tusenskilletegn. Denne verdien er ikke tatt i bruk. |
| `error.near-zero-multiplier-divisor` | 1 − (c − b) is zero or very close to it, so the demand multiplier has no usable value. Change c (A29) or b (A30) to see results. | 1 − (c − b) er null eller svært nær null, så multiplikatoren har ingen brukbar verdi. Endre c (A29) eller b (A30) for å se resultater. |
| `error.inputs` | These inputs cannot be calculated. Check the values. | Modellen kan ikke regne med disse inndataene. Kontroller verdiene. |
| `warning.mark` | Warning | Advarsel |
| `warning.implausible` | Implausible | Urimelig |
| `warning.propensities-above-one.title` | Check the propensities: c − b is above 1 | Kontroller tilbøyelighetene: c − b er større enn 1 |
| `warning.propensities-above-one.text` | The marginal propensity to consume (A29) minus the marginal propensity to import (A30) is larger than 1, so the demand multiplier (C37) is negative. The numbers are shown as calculated. | Den marginale konsumtilbøyeligheten (A29) minus den marginale importtilbøyeligheten (A30) er større enn 1, så multiplikatoren (C37) er negativ. Tallene vises slik de er beregnet. |
| `warning.unemployment-below-zero.title` | Implausible result: unemployment below zero | Urimelig resultat: arbeidsledighet under null |
| `warning.unemployment-below-zero.text` | Employment (C44) is larger than the labour force (A7). The workbook formulas have no capacity ceiling. The numbers are shown as calculated, not corrected. | Sysselsettingen (C44) er større enn arbeidsstyrken (A7). Formlene i arbeidsboken har ingen kapasitetsgrense. Tallene vises slik de er beregnet, ikke korrigert. |
| `warning.negative-wage.title` | Implausible: negative wage | Urimelig: negativ lønn |
| `warning.negative-wage.text` | The annual labour cost (A9) is below zero. The numbers are shown as calculated. | Arbeidsgodtgjørelsen (A9) er under null. Tallene vises slik de er beregnet. |
| `warning.negative-investment.title` | Implausible result: negative investment | Urimelig resultat: negativ investering |
| `warning.negative-investment.text` | The algebra has a solution, but it needs private gross fixed investment (A18) below zero. Gross investment cannot be negative. Try another instrument. | Det finnes en algebraisk løsning, men den krever at den private bruttorealinvesteringen (A18) er under null. Bruttoinvesteringer kan ikke være negative. Prøv et annet virkemiddel. |
| `warning.negative-imports.title` | Implausible result: negative imports | Urimelig resultat: negativ import |
| `warning.negative-imports.text` | The algebra has a solution, but it needs fixed imports (A25) below zero. Imports cannot be negative. Try another instrument. | Det finnes en algebraisk løsning, men den krever at den faste importen (A25) er under null. Import kan ikke være negativ. Prøv et annet virkemiddel. |
| `goal.kicker` | Goal seek · from {name} | Målsøking · fra {name} |
| `goal.title` | Solve for an input | Løs med hensyn på en inndatavariabel |
| `goal.set` | Set | Sett |
| `goal.to` | To | Til |
| `goal.by` | By changing | Ved å endre |
| `goal.required` | Required | Nødvendig |
| `goal.from` | from | fra |
| `goal.inverse` | Inverse run | Invers beregning |
| `goal.forward` | Forward run, as a check | Beregning forover, som kontroll |
| `goal.reproduced` | target reproduced | målet er reprodusert |
| `goal.table` | Before and after | Før og etter |
| `goalError.no-effect` | This input cannot move the target from these values. Try another instrument. | Med disse verdiene har denne inndatavariabelen ingen virkning på målet. Prøv et annet virkemiddel. |
| `goalError.no-solution` | No finite value of this input gives the target. Try another target or instrument. | Ingen endelig verdi av denne inndatavariabelen gir målet. Prøv et annet mål eller virkemiddel. |
| `goalError.target-undefined` | The target has no value for these inputs. Check the inputs of the Scenario. | Målvariabelen har ingen verdi med disse inndataene. Kontroller inndataene i scenarioet. |
| `goalError.target-not-reached` | A value was found, but running it forward does not give the target precisely enough, so no answer is shown. | Det ble funnet en verdi, men når den regnes forover, gir den ikke målet nøyaktig nok. Derfor vises ikke noe svar. |
| `goalError.generic` | No answer could be calculated for this target and instrument. | Det kunne ikke beregnes noe svar for dette målet og virkemiddelet. |
| `compare.title` | Paradigms and Scenarios side by side | Paradigmer og scenarier side om side |
| `compare.rows` | Rows | Rader |
| `compare.columns` | Columns | Kolonner |
| `compare.mode` | Table shows | Tabellen viser |
| `compare.values` | Values | Verdier |
| `compare.difference` | Difference from {name} | Differanse fra {name} |
| `compare.paradigm` | Paradigm | Paradigme |
| `compare.scenario` | Scenario on {paradigm} | Scenario for {paradigm} |
| `compare.inputs` | Inputs that differ from {name} | Inndata som skiller seg fra {name} |
| `compare.base` | Count differences from | Tell differanser fra |
| `compare.table` | Comparison table | Sammenligningstabell |
| `compare.empty` | Nothing is ticked yet. The table appears as soon as you tick a Paradigm or Scenario under Columns. A measure is analysed in three steps: | Ingenting er haket av ennå. Tabellen vises så snart du haker av et paradigme eller scenario under Kolonner. Et tiltak analyseres i tre trinn: |
| `compare.step1` | Choose the baseline Paradigm. | Velg paradigmet du går ut fra. |
| `compare.step2` | Make or choose a Scenario. The inputs you change are marked, as INDECO marks them with \<---. | Lag eller velg et scenario. Inndataene du endrer, blir merket, slik INDECO merker dem med \<---. |
| `compare.step3` | Compare: the Paradigm, the Scenario and the difference column. Tick them under Columns; “Table shows” turns the values into differences. | Sammenlign: paradigmet, scenarioet og differansekolonnen. Hak dem av under Kolonner; «Tabellen viser» gjør verdiene om til differanser. |
| `compare.toScenario` | Open Scenario | Åpne Scenario |
| `compare.examples` | Compare Norway 1990 with the NBM report’s examples | Sammenlign Norge 1990 med eksemplene i NBM-rapporten |
| `compare.stepsSource` | The steps are INDECO’s own, in | Trinnene er INDECOs egne, i |
| `compare.shown` | The table is shown. | Tabellen vises. |
| `compare.currencies` | These columns are not all in the same currency, and nothing is converted. Amounts and price levels in different currencies cannot be subtracted, so you see a dash instead of a difference. Unemployment and employment you can compare as they are. | Disse kolonnene er ikke i samme valuta, og ingenting regnes om. Beløp og prisnivåer i ulike valutaer kan ikke trekkes fra hverandre, så du ser en strek i stedet for en differanse. Arbeidsledighet og sysselsetting kan du sammenligne som de er. |
| `compare.dash.currency` | Different currency | Annen valuta |
| `compare.dash.baseYear` | Different price base year | Annet basisår for prisene |
| `compare.dash.both` | Different currency and price base year | Annen valuta og annet basisår for prisene |
| `compare.chart` | Chart shows | Diagrammet viser |
| `chart.label` | Bar chart. The same figures are listed below it. | Stolpediagram. De samme tallene står i en liste under diagrammet. |
| `chart.currencies` | These amounts are not in the same currency, so there are no bars: side by side, they would look like the same money. | Disse beløpene er ikke i samme valuta, derfor er det ingen stolper: side om side ville de sett ut som de samme pengene. |
| `study.default` | Norway 1990: the rate and investment | Norge 1990: renten og investeringene |
| `study.include` | Include in report | Ta med i rapporten |
| `study.print` | Print or save as PDF | Skriv ut eller lagre som PDF |
| `study.save` | Save Study file | Lagre studiefil |
| `study.open` | Open Study file | Åpne studiefil |
| `study.new` | New Study | Ny studie |
| `study.preview` | Print preview | Forhåndsvisning av utskrift |
| `study.findings` | Findings | Funn |
| `study.finding` | {name}: {field} {value} {unit} | {name}: {field} {value} {unit} |
| `study.table` | Table 1. Comparison | Tabell 1. Sammenligning |
| `study.part` | Part {n} of {total} | Del {n} av {total} |
| `study.figure` | Figure 1 | Figur 1 |
| `study.warning` | {name}: {warning} | {name}: {warning} |
| `study.source` | Model: J. H. Østmoe, National Budgeting Model. | Modell: J. H. Østmoe, National Budgeting Model. |
| `study.workbooks` | Workbooks: {files}. | Arbeidsbøker: {files}. |
| `study.cells` | Cells refer to sheet NBM. | Celleadressene viser til arket NBM. |
| `newStudy.title` | Start a new Study? | Starte en ny studie? |
| `newStudy.text` | The Study you have open is replaced by a new one, with the built-in Paradigms, the three example Scenarios from the NBM report and nothing ticked in the Comparison. Your imported Paradigms and your own Scenarios are removed. | Studien du har åpen, erstattes av en ny, med de innebygde paradigmene, de tre eksempelscenariene fra NBM-rapporten og ingenting avhaket i sammenligningen. Paradigmene du har importert, og dine egne scenarier fjernes. |
| `newStudy.stays` | Digits, Show and Language stay as they are. | Sifre, Vis og Språk blir stående som de er. |
| `newStudy.confirm` | Start new Study | Start ny studie |
| `newStudy.done` | A new Study was started. | En ny studie er startet. |
| `forget.title` | Forget this browser’s data? | Glemme dataene i denne nettleseren? |
| `forget.text` | Everything Cogrips-NBM has stored in this browser is removed: your Study, Digits, Show and Language. The app then loads as on a first visit. Study files you have saved are not changed. | Alt Cogrips-NBM har lagret i denne nettleseren, fjernes: studien din, Sifre, Vis og Språk. Deretter lastes appen som ved første besøk. Studiefiler du har lagret, endres ikke. |
| `forget.tabs` | Other open tabs of the app are reloaded too. | Andre åpne faner med appen lastes også på nytt. |
| `forget.confirm` | Forget and reload | Glem og last på nytt |
| `forget.failed` | The data could not be removed. Clear the site’s data in your browser’s settings. | Dataene kunne ikke fjernes. Slett dataene for nettstedet i innstillingene i nettleseren. |
| `reset.saveFirst` | To keep your work, save a Study file first. | Vil du beholde arbeidet ditt, så lagre en studiefil først. |
| `reset.saved` | The browser is downloading {file}. | Nettleseren laster ned {file}. |
| `print.page` | page {n} of {total} | side {n} av {total} |
| `print.columns` | columns {from}–{to} of {total} | kolonnene {from}–{to} av {total} |
| `print.column` | column {n} of {total} | kolonne {n} av {total} |
| `study.empty` | Nothing is included in the report. | Ingenting er tatt med i rapporten. |
| `study.fullSheet` | Full sheet | Hele arket |
| `sheet.of` | Full sheet: {name} | Hele arket: {name} |
| `sheet.label` | Label in the workbook | Ledetekst i arbeidsboken |
| `sheet.changedTo` | changed to | endret til |
| `screen.sweep` | Sweep | Følsomhetsanalyse |
| `sweep.kicker` | Sweep · from {name} | Følsomhetsanalyse · fra {name} |
| `sweep.title` | Run one input over several values | Kjør modellen for flere verdier av én inndatavariabel |
| `sweep.vary` | Vary | Varier |
| `sweep.mode` | Values from | Verdier fra |
| `sweep.range` | A range | Et intervall |
| `sweep.list` | A list | En liste |
| `sweep.from` | From | Fra |
| `sweep.to` | To | Til |
| `sweep.count` | Number of values | Antall verdier |
| `sweep.listHint` | Separate the values with semicolons. | Skill verdiene med semikolon. |
| `sweep.invalidList` | Enter one or more numbers separated by semicolons, without thousands separators. | Skriv ett eller flere tall skilt med semikolon, uten tusenskilletegn. |
| `sweep.invalidCount` | Enter a whole number of values, 2 or more. | Skriv antall verdier som et heltall, 2 eller høyere. |
| `sweep.tooMany` | A sweep on this screen can have at most {max} values. | En følsomhetsanalyse på dette skjermbildet kan ha høyst {max} verdier. |
| `sweep.table` | Results for each value | Resultater for hver verdi |
| `sweep.nearZero` | No result: 1 − (c − b) is zero or very close to it at this value. | Ikke noe resultat: 1 − (c − b) er null eller svært nær null ved denne verdien. |
| `paradigm.importHint` | The file is sheet NBM of a workbook, as .xls, .xlsx or .ods, or saved as .csv with “Save cell content as shown” switched off. Write the currency of the amounts in cell D5, for example NOK, SEK or EUR. If it is not there, you will be asked. | Filen er arket NBM fra en arbeidsbok, som .xls, .xlsx eller .ods, eller lagret som .csv med «Lagre celleinnholdet som vist» slått av. Skriv valutaen beløpene er i, i celle D5, for eksempel NOK, SEK eller EUR. Står den ikke der, blir du spurt. |
| `import.agree` | The results stored in the file are those of the NBM formulas. | Resultatene som er lagret i filen, er de NBM-formlene gir. |
| `import.none` | The file has no stored results, so it could not be checked whether its formulas are those of the NBM. | Filen har ingen lagrede resultater, så det kunne ikke kontrolleres om formlene i den er de i NBM. |
| `import.differ` | The results stored in the file are not all those of the NBM formulas. | Ikke alle resultatene som er lagret i filen, er de NBM-formlene gir. |
| `import.differ.text` | The file’s formulas may not be Østmoe’s. The Paradigm was imported with the inputs of the file, and the results the app shows are computed from them with the NBM formulas. Cells that differ: {count}. | Formlene i filen er kanskje ikke Østmoes. Paradigmet ble importert med inndataene i filen, og resultatene appen viser, er beregnet av dem med NBM-formlene. Celler som avviker: {count}. |
| `import.differ.caption` | The stored results that differ, as the cells hold them | De lagrede resultatene som avviker, slik de står i cellene |
| `import.inFile` | In the file | I filen |
| `import.byFormulas` | By the NBM formulas | Etter NBM-formlene |
| `import.nothing` | nothing | ingenting |
| `import.notNumber` | not a number | ikke et tall |
| `currency.title` | Which currency are the amounts in? | Hvilken valuta er beløpene i? |
| `currency.missing` | The file does not say. Choose the currency its amounts are in, and the Paradigm will be imported. | Filen sier det ikke. Velg valutaen beløpene er i, så blir paradigmet importert. |
| `currency.unknown` | Cell D5 is where a file says its currency, and what is written there is not a currency code we know. Choose the currency the amounts are in, and the Paradigm will be imported. | En fil sier hvilken valuta den er i, i celle D5, og det som står der, er ikke en valutakode vi kjenner. Velg valutaen beløpene er i, så blir paradigmet importert. |
| `currency.label` | Currency | Valuta |
| `currency.choose` | Choose a code | Velg en kode |
| `currency.required` | Choose a currency first, or press Cancel. | Velg en valuta først, eller trykk Avbryt. |
| `currency.note` | These are the ISO 4217 codes: NOK is Norwegian kroner, SEK Swedish kronor, EUR euro. Nothing is converted. The amounts stay as they are in the file, and the code is shown with them. | Dette er kodene i ISO 4217: NOK er norske kroner, SEK svenske kroner, EUR euro. Ingenting regnes om. Beløpene blir stående som i filen, og koden vises sammen med dem. |
| `currency.import` | Import | Importer |
| `currency.cancel` | Cancel | Avbryt |
| `study.confirmOpen` | Open “{file}”? It replaces the Study you have open now. Save that one as a file first if you want to keep it. | Åpne «{file}»? Den erstatter studien du har åpen nå. Lagre den som fil først hvis du vil beholde den. |
| `study.browser.on` | Changes to this Study are saved in this browser. Save a Study file to keep a copy or move it to another device. | Endringer i denne studien lagres i denne nettleseren. Lagre en studiefil for å beholde en kopi eller flytte den til en annen enhet. |
| `study.browser.unavailable` | Changes are not being saved in this browser. Save a Study file to keep your work. | Endringer lagres ikke i denne nettleseren. Lagre en studiefil for å beholde arbeidet ditt. |
| `study.browser.unreadable` | There is a Study saved in this browser that could not be read. It has been left as it is, so your changes are not being saved here. Save a Study file to keep your work. Opening a Study file replaces the unreadable one and turns saving back on. | Det ligger en studie lagret i denne nettleseren som ikke kunne leses. Den har fått stå urørt, så endringene dine lagres ikke her. Lagre en studiefil for å beholde arbeidet ditt. Når du åpner en studiefil, erstatter den studien som ikke kunne leses, og lagringen slås på igjen. |
| `file.error.generic` | The file could not be used. Nothing was changed. | Filen kunne ikke brukes. Ingenting ble endret. |
| `file.error.file-unreadable` | The file could not be read. Nothing was changed. | Filen kunne ikke leses. Ingenting ble endret. |
| `file.error.study-file-type` | Choose a Study file. Its name ends in .json. Nothing was changed. | Velg en studiefil. Navnet slutter på .json. Ingenting ble endret. |
| `file.error.study-too-large` | This file is larger than a Study file can be (5 MB). Nothing was changed. | Denne filen er større enn en studiefil kan være (5 MB). Ingenting ble endret. |
| `file.error.study-not-json` | This is not a Study file, or it is damaged. Nothing was changed. | Dette er ikke en studiefil, eller den er skadet. Ingenting ble endret. |
| `file.error.study-version` | This Study file was saved by a newer version of Cogrips-NBM. Nothing was changed. | Denne studiefilen er lagret av en nyere versjon av Cogrips-NBM. Ingenting ble endret. |
| `file.error.study-invalid` | This file has missing or invalid values, so it is not a usable Study file. Nothing was changed. | Denne filen har manglende eller ugyldige verdier, så den er ikke en brukbar studiefil. Ingenting ble endret. |
| `file.error.study-too-large-to-save` | This Study is too large to save: a Study file can be at most 5 MB. No file was saved. Delete Scenarios you do not need and try again. | Denne studien er for stor til å lagres: en studiefil kan være på høyst 5 MB. Ingen fil ble lagret. Slett scenarier du ikke trenger, og prøv igjen. |
| `file.error.paradigm-file-type` | Choose a .csv, .xls, .xlsx or .ods file. Nothing was imported. | Velg en .csv-, .xls-, .xlsx- eller .ods-fil. Ingenting ble importert. |
| `file.error.csv-too-large` | This file is larger than a Paradigm file can be (1 MB). Nothing was imported. | Denne filen er større enn en paradigmefil kan være (1 MB). Ingenting ble importert. |
| `file.error.csv-malformed` | The file is not valid CSV: a quotation mark is not closed. Nothing was imported. | Filen er ikke gyldig CSV: et anførselstegn er ikke lukket. Ingenting ble importert. |
| `file.error.csv-not-nbm` | This CSV file is not in NBM layout: none of the input labels from sheet NBM are in its second column. Nothing was imported. | Denne CSV-filen har ikke NBM-oppsett: ingen av inndataetikettene fra arket NBM står i den andre kolonnen. Ingenting ble importert. |
| `file.error.csv-wrong-row` | Row {row} should be input {cell}, but its label is not the one from sheet NBM. Check that no rows were added, removed or moved. Nothing was imported. | Rad {row} skulle ha vært inndata {cell}, men etiketten er ikke den samme som i arket NBM. Kontroller at ingen rader er lagt til, fjernet eller flyttet. Ingenting ble importert. |
| `file.error.csv-as-shown` | The numbers in this file are formatted for display, which rounds them. Save the CSV again with “Save cell content as shown” switched off. Nothing was imported. | Tallene i denne filen er formatert for visning, noe som avrunder dem. Lagre CSV-filen på nytt med «Lagre celleinnholdet som vist» slått av. Ingenting ble importert. |
| `file.error.csv-missing-value` | Input {cell} has no value. Nothing was imported. | Inndata {cell} har ingen verdi. Ingenting ble importert. |
| `file.error.csv-not-a-number` | The value of input {cell} is not a plain number. Rates and margins are fractions: write 0.06 for 6%. Nothing was imported. | Verdien for inndata {cell} er ikke et rent tall. Satser og marginer oppgis som desimalbrøk: skriv 0,06 for 6 %. Ingenting ble importert. |
| `file.error.csv-decimal-comma` | The value of input {cell} has a comma where the rest of the file does not use one as the decimal sign. Use a point, or save with semicolons between columns and commas in all decimals. Nothing was imported. | Verdien for inndata {cell} har et komma der resten av filen ikke bruker komma som desimaltegn. Bruk punktum, eller lagre med semikolon mellom kolonnene og komma i alle desimaltall. Ingenting ble importert. |
| `file.error.csv-base-year` | The price base year is missing. Put it in cell C5, for example 2025. Nothing was imported. | Basisåret for prisene mangler. Skriv det i celle C5, for eksempel 2025. Ingenting ble importert. |
| `file.error.csv-near-zero` | In this file 1 − (c − b) is zero or very close to it, so the model has no usable result. Check c (A29) and b (A30). Nothing was imported. | I denne filen er 1 − (c − b) null eller svært nær null, så modellen har ikke noe brukbart resultat. Kontroller c (A29) og b (A30). Ingenting ble importert. |
| `file.error.sheet-too-large` | This spreadsheet is larger than 1 MB, the most that is read. A workbook with sheet NBM alone is much smaller. Nothing was imported. | Dette regnearket er større enn 1 MB, som er det meste som leses. En arbeidsbok med bare arket NBM er mye mindre. Ingenting ble importert. |
| `file.error.sheet-damaged` | This file could not be read as a spreadsheet. It may be damaged, or not a .xls, .xlsx or .ods file. Nothing was imported. | Denne filen kunne ikke leses som et regneark. Den kan være skadet, eller ikke være en .xls-, .xlsx- eller .ods-fil. Ingenting ble importert. |
| `file.error.sheet-bad-length` | This file gives a length or a position that cannot be right, so it was not read further. It may be damaged. Nothing was imported. | Denne filen oppgir en lengde eller en plassering som ikke kan stemme, så den ble ikke lest videre. Den kan være skadet. Ingenting ble importert. |
| `file.error.sheet-chain` | The parts of this .xls file do not link up: a chain of its sectors leaves the file or comes back on itself. It may be damaged. Nothing was imported. | Delene av denne .xls-filen henger ikke sammen: en kjede av sektorer går ut av filen eller tilbake til seg selv. Den kan være skadet. Ingenting ble importert. |
| `file.error.sheet-unpacked-too-large` | This file unpacks to more than is read: 8 MB for one part of it, 16 MB in all. Nothing was imported. | Denne filen pakkes ut til mer enn det som leses: 8 MB for én del av den, 16 MB til sammen. Ingenting ble importert. |
| `file.error.sheet-ratio` | A part of this file unpacks to more than 100 times its size, as a file made to fill the memory does. Nothing was imported. | En del av denne filen pakkes ut til mer enn 100 ganger sin størrelse, slik en fil som er laget for å fylle minnet, gjør. Ingenting ble importert. |
| `file.error.sheet-encrypted` | This file is protected with a password. Save it without one and import that. Nothing was imported. | Denne filen er beskyttet med passord. Lagre den uten, og importer den. Ingenting ble importert. |
| `file.error.sheet-old-format` | This .xls file is in a format older than Excel 97. Open it and save it again, as .xls (Excel 97–2003), .xlsx or .ods. Nothing was imported. | Denne .xls-filen har et format som er eldre enn Excel 97. Åpne den og lagre den på nytt, som .xls (Excel 97–2003), .xlsx eller .ods. Ingenting ble importert. |
| `file.error.sheet-no-nbm` | This spreadsheet has no sheet named NBM. Nothing was imported. | Dette regnearket har ikke noe ark med navnet NBM. Ingenting ble importert. |
| `file.error.sheet-not-nbm` | Sheet NBM of this file is not in NBM layout: none of the input labels of the workbooks are in its column B. Nothing was imported. | Arket NBM i denne filen har ikke NBM-oppsett: ingen av inndataetikettene i arbeidsbøkene står i kolonne B. Ingenting ble importert. |
| `file.error.sheet-wrong-row` | Row {row} of sheet NBM should be input {cell}, but its label is not the one of the workbooks. Check that no rows were added, removed or moved. Nothing was imported. | Rad {row} i arket NBM skulle ha vært inndata {cell}, men etiketten er ikke den samme som i arbeidsbøkene. Kontroller at ingen rader er lagt til, fjernet eller flyttet. Ingenting ble importert. |
| `file.error.sheet-missing-value` | Input {cell} has no value in sheet NBM. Nothing was imported. | Inndata {cell} har ingen verdi i arket NBM. Ingenting ble importert. |
| `file.error.sheet-not-a-number` | Cell {cell} of sheet NBM is not a number. A number typed as text does not count. Nothing was imported. | Celle {cell} i arket NBM er ikke et tall. Et tall som er skrevet inn som tekst, teller ikke. Ingenting ble importert. |
| `file.error.sheet-base-year` | The price base year is missing. Put it in cell C5 of sheet NBM, for example 2025. Nothing was imported. | Basisåret for prisene mangler. Skriv det i celle C5 i arket NBM, for eksempel 2025. Ingenting ble importert. |
| `file.error.sheet-near-zero` | In this file 1 − (c − b) is zero or very close to it, so the model has no usable result. Check c (A29) and b (A30). Nothing was imported. | I denne filen er 1 − (c − b) null eller svært nær null, så modellen har ikke noe brukbart resultat. Kontroller c (A29) og b (A30). Ingenting ble importert. |
| `file.error.too-many-paradigms` | This Study already has as many Paradigms as a Study can hold. Nothing was imported. | Denne studien har allerede det høyeste antallet paradigmer en studie kan inneholde. Ingenting ble importert. |
| `paradigm.delete` | Delete Paradigm | Slett paradigme |
| `paradigm.delete.title` | Delete {name}? | Slette {name}? |
| `paradigm.delete.quoted` | “{name}” | «{name}» |
| `paradigm.delete.scenarios` | These Scenarios use this Paradigm and will be deleted too: | Disse scenariene bruker dette paradigmet og blir også slettet: |
| `paradigm.delete.noScenarios` | No Scenarios use this Paradigm. | Ingen scenarier bruker dette paradigmet. |
| `paradigm.delete.columns` | Only these columns will be removed from the Comparison: | Bare disse kolonnene fjernes fra sammenligningen: |
| `paradigm.delete.columnsKeep` | The other columns stay in the Comparison, in the same order. | De andre kolonnene blir stående i sammenligningen, i samme rekkefølge. |
| `paradigm.delete.columnsFirst` | Your differences are counted from the base column, which is one of these. After this, they will be counted from “{name}”. | Differansene dine regnes fra basiskolonnen, som er en av disse. Etter dette regnes de fra «{name}». |
| `paradigm.delete.columnsEmpty` | The Comparison will have no columns left. | Sammenligningen får ingen kolonner igjen. |
| `paradigm.delete.noColumns` | This Paradigm has no columns in the Comparison. | Dette paradigmet har ingen kolonner i sammenligningen. |
| `paradigm.delete.final` | This cannot be undone. Study files you have already saved are not changed. | Dette kan ikke angres. Studiefiler du allerede har lagret, endres ikke. |
| `paradigm.delete.changed` | This Study has changed since you were asked. Check the list again. | Studien er endret siden du ble spurt. Se over listen på nytt. |
| `paradigm.delete.cancel` | Cancel | Avbryt |
| `paradigm.deleted` | “{name}” was deleted. “{next}” is now open. | «{name}» ble slettet. «{next}» er nå åpent. |
| `paradigm.deletedNotSaved` | “{name}” was deleted here, but what is saved in this browser could not be updated. It may come back when you reload the page. | «{name}» ble slettet her, men det som er lagret i denne nettleseren, kunne ikke oppdateres. Det kan komme tilbake når du laster siden på nytt. |
| `paradigm.deleteGone` | That Paradigm is no longer in this Study. Nothing was deleted. | Det paradigmet er ikke lenger i denne studien. Ingenting ble slettet. |
| `xp.kind.model` | What the model calculates | Hva modellen regner ut |
| `xp.kind.ours` | Explanation written for this app | Forklaring skrevet for denne appen |
| `xp.kind.seminar` | From Østmoe’s seminar note | Fra Østmoes seminarnotat |
| `xp.kind.report` | From the NBM report, edited by αναρχία.ελ | Fra NBM-rapporten, redigert av αναρχία.ελ |
| `xp.kind.anarchia` | From αναρχία.ελ, not from Østmoe’s note | Fra αναρχία.ελ, ikke fra Østmoes notat |
| `xp.sources` | What the sources say ({count}) | Hva kildene sier ({count}) |
| `xp.sourcesNote` | Each statement is a short paraphrase. Follow the reference for the source’s own words. | Hvert utsagn er en kort parafrase. Følg henvisningen for kildens egne ord. |
| `xp.claimDraft` | Draft, awaiting approval | Utkast, venter på godkjenning |
| `info.name` | Explanation: {name} | Forklaring: {name} |
| `cite.seminar` | Østmoe, Cogripsmodel-Notatet v. 3.4, p. {pages} | Østmoe, Cogripsmodel-Notatet v. 3.4, s. {pages} |
| `cite.report` | NBM report, 30 November 2026, p. {page}. | NBM-rapporten, 30. november 2026, s. {page}. |
| `cite.plutarchy` | αναρχία.ελ: On “middle-class capitalism” | αναρχία.ελ: Om «middelklassekapitalisme» |
| `cite.centre` | αναρχία.ελ: The Progressive Centre | αναρχία.ελ: Det progressive sentrum |
| `cite.pcpi` | αναρχία.ελ: The People’s Consumer Price Index (in English) | αναρχία.ελ: Folkets konsumprisindeks (på engelsk) |
| `cite.epmap` | αναρχία.ελ: Open the interactive Economic-Political Map (in English) | anarchy.no: Åpne det interaktive økonomisk-politiske kartet (på engelsk) |
| `cite.newTab` | (opens in a new tab, needs a connection) | (åpnes i ny fane, krever internettforbindelse) |
| `cite.page` | p. {page} | s. {page} |
| `claim.S01` | Østmoe describes the basic Cogrips model as accounting relations that are practically certain, and the extensions built on top of it as more uncertain and in need of testing. | Østmoe beskriver basis-samgripingsmodellen som regnskapsmessige sammenhenger som er praktisk talt sikre, og overbygningene på den som mer usikre og med behov for etterprøving. |
| `claim.S02` | Østmoe holds that full employment requires total nominal demand to equal the price level times labour productivity times the labour force, year after year. He calls keeping that balance the knife-edge problem. | Østmoe hevder at full sysselsetting krever at total etterspørsel nominelt er lik prisnivået ganger arbeidsproduktiviteten ganger arbeidsstyrken, år etter år. Å holde den balansen kaller han knivseggsproblemet. |
| `claim.S03` | Østmoe writes employment as turnover less profit, divided by the full cost of a job: the wage plus interest on the capital each worker uses. | Østmoe skriver sysselsettingen som omsetningen fratrukket profitten, dividert med hele kostnaden per arbeidsplass: lønn pluss rente på kapitalen hver sysselsatt bruker. |
| `claim.S04` | In Østmoe’s account, the profit margin is the sum of two parts: a market-power coefficient and a scale coefficient. | Hos Østmoe er profittmarginen summen av to deler: en markedsmaktkoeffisient og en skalakoeffisient. |
| `claim.S05` | Østmoe argues that weaker competition pulls the profit margin up, and that economies of scale pull it down. | Østmoe argumenterer for at svekket konkurranse drar profittmarginen opp, og at stordriftsfordeler drar den ned. |
| `claim.S06` | Østmoe argues that the so-called natural rate of unemployment is not given by nature. It depends, among other things, on industrial, market-power, competition and incomes policy. | Østmoe argumenterer for at den såkalte naturlige arbeidsledighetsraten ikke er naturgitt. Den avhenger blant annet av nærings-, markedsmakt-, konkurranse- og inntektspolitikken. |
| `claim.S07` | Østmoe argues that a higher interest rate, taken by itself, raises the price level and inflation, and more so the more capital there is per worker. | Østmoe argumenterer for at økt rente partielt og isolert øker prisnivået og inflasjonen, og mer jo større kapitalintensiviteten er. |
| `claim.S08` | Østmoe holds that raising the policy rate works two ways. It can weaken demand, and with it margins and prices, and it raises capital costs, and with them prices. Which effect is stronger he calls an empirical question. | Østmoe hevder at økt styringsrente virker i to retninger. Den kan svekke etterspørselen, og dermed marginer og priser, og den øker kapitalkostnadene, og dermed prisene. Hvilken effekt som er sterkest, kaller han et empirisk spørsmål. |
| `claim.S09` | Østmoe’s view is that a high-interest-rate policy should be avoided. | Østmoes syn er at høyrentepolitikk bør unngås. |
| `claim.S10` | As a provisional working hypothesis, NØI-INDECO reckons with a multiplier close to one for expansionary measures in Norway, because ripple effects are probably small and public demand may crowd out private demand. | Som en foreløpig arbeidshypotese regner NØI-INDECO med en multiplikator på nær én for Norge ved ekspansive tiltak, fordi ringvirkningene antakelig er små og offentlig etterspørsel kan fortrenge privat. |
| `claim.S11` | Østmoe argues that a higher profit margin and a higher real interest rate both reduce the real wage. | Østmoe argumenterer for at både økt profittmargin og økt realrente reduserer reallønnen. |
| `claim.S12` | Østmoe notes that which variables are taken as given and which the model determines can depend on policy. | Østmoe påpeker at hva som er eksogent og endogent i modellen, kan være politikkavhengig. |
| `claim.S13` | Østmoe argues that municipalities, organisations and the People, experts included, should take part in economic planning, and that steering must not be left only to the state, ministers and parliament. | Østmoe argumenterer for at kommunene, organisasjonene og Folket, ekspertene inkludert, bør delta i den økonomiske planleggingen, og at styringen ikke må overlates til stat, statsråd og storting alene. |
| `claim.S14` | Østmoe writes that the model can set out possible and probable scenarios, but that estimates of future inputs are uncertain, so one cannot decide with certainty in advance which scenario will happen. | Østmoe skriver at modellen kan brukes til å angi mulige og sannsynlige scenarier, men at anslag på framtidige eksogene variable er usikre, slik at man ikke med sikkerhet kan avgjøre på forhånd hvilket scenario som vil inntreffe. |
| `claim.S15` | Østmoe proposes that the model be updated continuously with current data and rolling scenarios, so that an approaching crisis can be seen and met with measures. | Østmoe foreslår at modellen oppdateres kontinuerlig med aktuelle data og rullerende scenarier, slik at man kan se når en krise nærmer seg og sette inn tiltak. |
| `claim.S16` | Østmoe notes that high market power and a high profit margin are in principle compatible with full employment, but that the distribution of income can then become very unequal and be considered unfair. | Østmoe påpeker at stor markedsmakt og høy profittmargin i prinsippet er forenlig med full sysselsetting, men at inntektsfordelingen da kan bli svært skjev og oppfattes som urettferdig. |
| `claim.S17` | When capacity is idle, Østmoe argues, income transfers to the People can be an effective way to full employment, because the grassroots as a rule spend a larger share than the top of society. | Østmoe argumenterer for at inntektsoverføringer til Folket kan være en effektiv vei til full sysselsetting når det er ledig kapasitet, fordi grasrota som regel har høyere konsumtilbøyelighet enn toppen av pyramiden. |
| `claim.S18` | Østmoe argues that recessions can only be solved with a broad set of measures on both the demand side and the supply side, democracy included, and that traditional Keynesian fiscal and monetary policy is not enough. | Østmoe argumenterer for at resesjonsproblemet bare kan løses ved et bredt sett av virkemidler på både etterspørselssiden og tilbudssiden, herunder demokrati, og at tradisjonell Keynes-inspirert finans- og pengepolitikk er utilstrekkelig. |
| `claim.R01` | The NBM worksheet has no estimated rule linking the return on capital to investment, household spending or market power. An analyst who wants those responses has to change the inputs and justify the change. | NBM-regnearket har ingen estimert atferdsrelasjon som knytter avkastningsraten på realkapital til investeringer, husholdningenes konsum eller markedsmakt. Den som vil ta med slike virkninger, må endre inndataene og begrunne endringen. |
| `claim.R02` | A claim about employment has to say what is held fixed. In this worksheet, higher productivity leaves employment unchanged if nominal demand (in the Paradigm’s currency), the annual labour cost, the capital charge and the profit margin are held fixed. The reason is the employment formula (C44): employment is nominal net product, less profit and the capital charge, divided by the annual labour cost. Productivity does not enter it. | En påstand om sysselsetting må si hva som holdes fast. I dette regnearket endrer ikke høyere arbeidsproduktivitet sysselsettingen dersom den nominelle etterspørselen (i paradigmets valuta), lønnskostnaden per årsverk, kapitalkostnadene og profittmarginen holdes fast. Grunnen er sysselsettingsformelen (C44): Sysselsettingen er det nominelle nettoproduktet minus profitten og kapitalkostnadene, delt på lønnskostnaden per årsverk. Arbeidsproduktiviteten inngår ikke i den. |
| `claim.R03` | Turning a competition measure in one sector into a change in the profit margin of the whole economy would take sector weights, cost data and evidence on how far prices follow. | Å oversette et konkurransetiltak i én sektor til en endring i profittmarginen for hele økonomien krever sektorvekter, kostnadsdata og empiri for hvor mye som overveltes i prisene. |
| `claim.R04` | The workbook gives totals and averages per resident. Saying which households gain or lose takes evidence about distribution from outside the workbook. | Arbeidsboken gir totaler og gjennomsnitt per innbygger. Skal man si hvilke husholdninger som vinner eller taper, trengs det kunnskap om fordelingen, og den finnes ikke i arbeidsboken. |
| `claim.A01` | αναρχία.ελ defines capitalism as economic plutarchy, meaning significant economic hierarchy and concentration of economic power, and holds that it is not the same as markets, private initiative or entrepreneurship. | αναρχία.ελ definerer kapitalisme som økonomisk plutarki, det vil si betydelig økonomisk hierarki og konsentrasjon av økonomisk makt, og hevder at det ikke er det samme som markeder, privat initiativ eller entreprenørskap. |
| `claim.A02` | αναρχία.ελ holds that a large concentration of capital can make it easier to concentrate market power and to influence economic policy, but that the size of a firm alone is not a sufficient criterion. | αναρχία.ελ hevder at stor kapitalkonsentrasjon kan legge til rette for konsentrasjon av markedsmakt og for innflytelse på den økonomiske politikken, men at størrelsen på et foretak alene ikke er et tilstrekkelig kriterium. |
| `claim.A03` | αναρχία.ελ argues for economic development from the grassroots upwards, with the prosperity and purchasing power of the People as driving forces, rather than expecting their prosperity to follow from the top getting richer. | αναρχία.ελ argumenterer for økonomisk utvikling fra grasrota og opp, med Folkets velstand og kjøpekraft som drivkrefter, i stedet for å vente at velstanden skal sive ned til Folket når toppen blir rikere. |
| `claim.A04` | αναρχία.ελ holds that profits and free competition are compatible with a socialist economy, provided economic concentration does not lead to undesirable monopolies and oligopolies. | αναρχία.ελ hevder at fortjeneste og frikonkurranse er forenlige med en sosialistisk økonomi, så lenge økonomisk konsentrasjon ikke fører til uønskede monopoler og oligopoler. |
| `claim.A05` | αναρχία.ελ holds that market regulations should be decided from below by the people concerned, rather than imposed from above through hierarchical government. | αναρχία.ελ hevder at markedsreguleringer bør bestemmes nedenfra av de berørte, ikke påtvinges ovenfra gjennom hierarkisk styring. |
| `claim.A06` | αναρχία.ελ argues that an official consumer price index, being an average over the whole population, does not necessarily show the inflation experienced by the People, whose budgets are heavily tied up in necessities. | αναρχία.ελ argumenterer for at en offisiell konsumprisindeks, som er et gjennomsnitt for hele befolkningen, ikke nødvendigvis viser inflasjonen slik Folket opplever den, siden en stor del av Folkets budsjett går til nødvendighetsvarer. |
| `claim.A07` | αναρχία.ελ places economic and political systems on a map of economic democracy and political-administrative autonomy, and describes anarchism as real democracy, from the People, the grassroots, and upwards. | αναρχία.ελ plasserer økonomiske og politiske systemer på et kart over økonomisk demokrati og politisk-administrativ autonomi, og beskriver anarkisme som reelt demokrati, fra Folket, grasrota, og opp. |
| `fact.noResult` | With these inputs the model has no result to explain. The message on the screen says why. | Med disse inndataene har modellen ikke noe resultat å forklare. Meldingen på skjermen sier hvorfor. |
| `fact.overCapacity` | With these inputs the model calculates more employment than there is labour force, which cannot happen in practice. See the warning. | Med disse inndataene gir modellen en sysselsetting som er høyere enn arbeidsstyrken, noe som ikke kan skje i praksis. Se advarselen. |
| `fact.hasWarning` | At least one of these results has a warning. Read it before you use the number. | Minst ett av disse resultatene har en advarsel. Les den før du bruker tallet. |
| `fact.paradigm.relation` | Here nominal net product is {C50}, the profit margin {A28} and the labour cost {A9}. With the return on capital, that gives employment of {C44} against a labour force of {A7}. | Her er det nominelle nettoproduktet {C50}, profittmarginen {A28} og arbeidsgodtgjørelsen {A9}. Sammen med avkastningsraten på realkapital gir det en sysselsetting på {C44}, mot en arbeidsstyrke på {A7}. |
| `fact.paradigm.headline` | Unemployment is {C46}. That is {C45} of labour not being used. | Arbeidsledigheten er {C46}. Det er {C45} arbeidskraft som ikke blir brukt. |
| `fact.scenario.none` | This Paradigm has no Scenario yet, so there is nothing to compare with. | Dette paradigmet har ikke noe scenario ennå, så det er ikke noe å sammenligne med. |
| `fact.scenario.totals` | Employment: {jobsBefore} in the Paradigm, {jobsAfter} in the Scenario. Nominal net product: {productBefore} in the Paradigm, {productAfter} in the Scenario. | Sysselsetting: {jobsBefore} i paradigmet, {jobsAfter} i scenarioet. Nominelt nettoprodukt: {productBefore} i paradigmet, {productAfter} i scenarioet. |
| `fact.scenario.up` | With these changes unemployment is higher: {before} before, {after} after. | Med disse endringene er arbeidsledigheten høyere: {before} før, {after} etter. |
| `fact.scenario.down` | With these changes unemployment is lower: {before} before, {after} after. | Med disse endringene er arbeidsledigheten lavere: {before} før, {after} etter. |
| `fact.scenario.same` | With these changes unemployment is about the same: {before} before, {after} after. | Med disse endringene er arbeidsledigheten omtrent den samme: {before} før, {after} etter. |
| `fact.goal.none` | There is no answer to explain for this target and instrument. The message on the screen says why. | Det finnes ikke noe svar å forklare for dette målet og virkemiddelet. Meldingen på skjermen sier hvorfor. |
| `fact.goal.answer` | For unemployment to be {target}, with everything else unchanged, “{field}” would have to be {to}. Today it is {from}. | For at arbeidsledigheten skulle bli {target}, med alt annet uendret, måtte «{field}» være {to}. I dag er den {from}. |
| `fact.sweep.none` | There are not two results to compare yet. | Det finnes ikke to resultater å sammenligne ennå. |
| `fact.sweep.ends` | With “{field}” at {x0}, “{measure}” is {y0}. At {x1} it is {y1}. | Når «{field}» er {x0}, er «{measure}» {y0}. Ved {x1} er den {y1}. |
| `fact.compare.none` | No column with a result is selected. | Ingen kolonne med resultat er valgt. |
| `fact.compare.one` | Only one column has a result: {name}, with unemployment at {value}. | Bare én kolonne har et resultat: {name}, med en arbeidsledighet på {value}. |
| `fact.compare.range` | Among these columns, unemployment is lowest in {low}, at {lowValue}, and highest in {high}, at {highValue}. | Blant disse kolonnene er arbeidsledigheten lavest i {low}, med {lowValue}, og høyest i {high}, med {highValue}. |
| `fact.study.none` | Nothing is selected for the report yet. | Ingenting er valgt til rapporten ennå. |
| `fact.study.count` | Columns in the report: {count}. Every number in it is calculated from the saved inputs when the report is shown. | Kolonner i rapporten: {count}. Hvert tall i den regnes ut fra de lagrede inndataene når rapporten vises. |
| `xp.paradigm.title` | Start here | Start her |
| `xp.paradigm.own` | A Paradigm is one economy with all its numbers filled in. A work-year is one person working full time for a year. Read from the inputs down: employment is calculated from nominal net product, the profit margin, the return on real capital and the labour cost per work-year. A built-in Paradigm holds the stored workbook values; one you have made or imported holds what was typed or what was in the file. For a complete experiment, step by step, open Learn. | Et paradigme er én økonomi med alle tallene fylt inn. Et årsverk er én person i full jobb i ett år. Les fra inndataene og nedover: Sysselsettingen regnes ut fra det nominelle nettoproduktet, profittmarginen, avkastningsraten på realkapital og arbeidsgodtgjørelsen per årsverk. Et innebygd paradigme har de lagrede verdiene fra arbeidsboken; et du har laget eller importert, har det som ble skrevet inn, eller det som sto i filen. Vil du ha et helt eksperiment, steg for steg, åpner du Lær. |
| `xp.scenario.title` | What if? | Hva om? |
| `xp.scenario.own` | A Scenario changes some numbers and shows what the model says would follow. It is a calculation, not a forecast. Every input you leave alone is held at the Paradigm’s value, so the difference in the results is the model’s response to the changed inputs taken together. Change one input at a time. Before you look at the results, say what you think will happen. Then check. | Et scenario endrer noen tall og viser hva som ville følge, ifølge modellen. Det er en utregning, ikke en prognose. Alle inndata du ikke rører, holdes på paradigmets verdier. Forskjellen i resultatene er derfor modellens respons på de endrede inndataene sett under ett. Endre én ting om gangen. Si hva du tror vil skje før du ser på resultatene. Sjekk etterpå. |
| `xp.goal.title` | What would it take? | Hva skal til? |
| `xp.goal.own` | Usually you change an input and read the result. Goal seek does the reverse: you pick the unemployment rate you want, and it finds what one input would have to be, with all other inputs fixed. The answer is run forward again as a check. The algebra does not say whether that value is feasible, or who should choose the target. | Vanligvis endrer du en inndataverdi og leser av resultatet. Målsøking gjør det motsatte: du velger den arbeidsledigheten du ønsker deg, og den finner hva én inndataverdi måtte være, med alle andre inndata holdt fast. Svaret kontrolleres ved å regne forover igjen. Algebraen sier ikke om verdien er gjennomførbar, eller hvem som bør velge målet. |
| `xp.sweep.title` | How much does it matter? | Hvor mye betyr det? |
| `xp.sweep.own` | This asks the same “what if” several times, with a different number for one input each time, so you can see how much that number matters. All the other inputs are held fixed. Look first at the direction of the effect, then at how big it is. A sweep says nothing about which value of the assumption is right. | Her stilles det samme «hva om»-spørsmålet flere ganger, med et nytt tall for én inndatavariabel hver gang, så du kan se hvor mye det tallet betyr. Alle de andre holdes fast. Se først på hvilken vei effekten går, deretter på hvor stor den er. En følsomhetsanalyse sier ingenting om hvilken verdi av forutsetningen som er riktig. |
| `xp.compare.title` | Reading the table | Slik leser du tabellen |
| `xp.compare.own` | Differences are calculated from unrounded values, against the base column, which is the first one until you choose another. The last row shows which inputs differ. Real amounts from Paradigms with different price base years cannot be compared directly. When you quote a number, say which economy and which year it is for, and that it comes from a model calculation. | Differansene regnes ut fra uavrundede verdier, i forhold til basiskolonnen, som er den første til du velger en annen. Den siste raden viser hvilke inndata som er forskjellige. Beløp i faste priser fra paradigmer med ulike basisår kan ikke sammenlignes direkte. Når du siterer et tall, si hvilken økonomi og hvilket år det gjelder, og at det kommer fra en modellberegning. |
| `xp.study.title` | To share | Til deling |
| `xp.study.own` | The printed report has the digits you have chosen, and cell addresses if they are on, so a reader can check each figure against the workbook. Under your result, write two sentences: what you changed, and what the model assumed. A Study file holds inputs only; every number is recalculated when the file is opened. | Den utskrevne rapporten har de sifrene du har valgt, og celleadresser hvis de er på, så en leser kan kontrollere hvert tall mot arbeidsboken. Skriv to setninger under resultatet ditt: hva du endret, og hva modellen forutsatte. En studiefil inneholder bare inndata; alle tall regnes ut på nytt når filen åpnes. |
| `xp.learn.title` | How this works | Slik virker det |
| `xp.learn.own` | Nothing you do here changes your Study. The walkthrough calculates on its own copy of the built-in economy, and you can go back a step at any time. | Ingenting du gjør her, endrer studien din. Gjennomgangen regner på sin egen kopi av den innebygde økonomien, og du kan gå et steg tilbake når som helst. |
| `screen.learn` | Learn | Lær |
| `screen.sources` | Sources | Kilder |
| `walk.kicker` | Walkthrough | Gjennomgang |
| `walk.title` | The {year} competition test | Konkurransetesten for {year} |
| `walk.progress` | Step {n} of {total} | Steg {n} av {total} |
| `walk.back` | Back | Tilbake |
| `walk.next` | Next | Neste |
| `walk.finish` | Finish | Fullfør |
| `walk.restart` | Start again | Start på nytt |
| `walk.toScenario` | Open the Scenario screen | Åpne scenarioskjermen |
| `walk.meet.title` | Meet the economy | Bli kjent med økonomien |
| `walk.meet.text` | This is Norway in {year}, as the first of Østmoe’s workbooks describes it. You will change one number in it and find out what the model says happens to jobs. | Dette er Norge i {year}, slik den første av Østmoes arbeidsbøker beskriver det. Du skal endre ett tall og finne ut hva som ifølge modellen skjer med arbeidsplassene. |
| `walk.meet.fact` | There are {A7} of labour available and {C44} are worked, so unemployment is {C46}. The profit margin is {A28}. | Det er {A7} tilgjengelig arbeidskraft, og det utføres {C44}, så arbeidsledigheten er {C46}. Profittmarginen er {A28}. |
| `walk.meet.term` | The profit margin is the share of the price that is left when the average cost of labour and capital has been paid. | Profittmarginen er den delen av prisen som er igjen når gjennomsnittskostnaden for arbeid og kapital er betalt. |
| `walk.predict.title` | Make a prediction | Gjett først |
| `walk.predict.question` | Suppose stronger competition brings the profit margin down by one percentage point, and nothing else changes. What do you think the model says happens to unemployment? | Anta at sterkere konkurranse får profittmarginen ned med ett prosentpoeng, og at ingenting annet endres. Hva tror du modellen sier skjer med arbeidsledigheten? |
| `walk.predict.down` | It goes down | Den går ned |
| `walk.predict.same` | It stays the same | Den blir den samme |
| `walk.predict.up` | It goes up | Den går opp |
| `walk.run.title` | Run the test | Kjør testen |
| `walk.run.text` | Lower the margin and read the results. Use the button, or type a margin of your own. | Senk marginen og les av resultatene. Bruk knappen, eller skriv inn en margin selv. |
| `walk.run.field` | Profit margin for this test | Profittmargin i denne testen |
| `walk.run.lower` | Lower it by one percentage point | Senk den med ett prosentpoeng |
| `walk.run.untouched` | This is the margin the economy already has. Change it to see what happens. | Dette er marginen økonomien allerede har. Endre den for å se hva som skjer. |
| `walk.run.invalid` | The model cannot run that. Type a number, for example {example}. | Det kan ikke modellen regne med. Skriv et tall, for eksempel {example}. |
| `walk.run.down` | Unemployment went down: {before} before, {after} now. | Arbeidsledigheten gikk ned: {before} før, {after} nå. |
| `walk.run.same` | Unemployment did not move: {before} before, {after} now. | Arbeidsledigheten endret seg ikke: {before} før, {after} nå. |
| `walk.run.up` | Unemployment went up: {before} before, {after} now. | Arbeidsledigheten gikk opp: {before} før, {after} nå. |
| `walk.run.match` | Your prediction was “{prediction}”. The model agrees. | Du gjettet «{prediction}». Modellen er enig. |
| `walk.run.miss` | Your prediction was “{prediction}”. The model says otherwise, and the next two steps show why. If you typed a margin of your own, try the button too. | Du gjettet «{prediction}». Modellen sier noe annet, og de to neste stegene viser hvorfor. Hvis du skrev inn en margin selv, prøv knappen også. |
| `walk.run.caption` | Before and after | Før og etter |
| `walk.same.title` | What stayed the same? | Hva forble uendret? |
| `walk.same.question` | One of these three did not move at all. Which one? | Én av disse tre størrelsene endret seg ikke i det hele tatt. Hvilken? |
| `walk.same.right` | Yes. “{field}” is {value}, before and after. The profit margin is not part of how the model calculates it. | Ja. «{field}» er {value} både før og etter. Profittmarginen inngår ikke når modellen regner den ut. |
| `walk.same.wrong` | Not that one. “{field}” was {before} and is now {after}. Try another. | Ikke den. «{field}» var {before} og er nå {after}. Prøv en annen. |
| `walk.why.title` | Where did the jobs come from? | Hvor kom arbeidsplassene fra? |
| `walk.why.less` | Nominal net product is still {product}, but firms now keep {amount} less of it as profit. That money pays for labour instead. At a labour cost of {wage}, it pays for {jobs} more. | Det nominelle nettoproduktet er fortsatt {product}, men bedriftene beholder nå {amount} mindre av det som profitt. De pengene går i stedet til å betale for arbeid. Med en arbeidsgodtgjørelse på {wage} rekker de til {jobs} ekstra. |
| `walk.why.more` | Nominal net product is still {product}, but firms now keep {amount} more of it as profit. That leaves less to pay for labour. At a labour cost of {wage}, it means {jobs} fewer. | Det nominelle nettoproduktet er fortsatt {product}, men bedriftene beholder nå {amount} mer av det som profitt. Da blir det mindre igjen til å betale for arbeid. Med en arbeidsgodtgjørelse på {wage} betyr det {jobs} færre. |
| `walk.limits.title` | What this does not tell you | Hva dette ikke forteller deg |
| `walk.limits.text` | You changed one number and held every other input still. The model tells you what follows from that. It does not tell you how to get the margin down, what else would change on the way, or who would gain. | Du endret ett tall og holdt alle andre inndata fast. Modellen forteller deg hva som følger av det. Den forteller ikke hvordan man får marginen ned, hva annet som ville endre seg på veien, eller hvem som ville tjene på det. |
| `walk.limits.sources` | Read what the sources add before you finish. | Les hva kildene legger til før du fullfører. |
| `walk.done.title` | You have finished the {year} competition test | Du har fullført konkurransetesten for {year} |
| `walk.done.text` | You made a prediction, ran the model, found what stayed fixed and traced where the jobs came from. You can run the same test on any economy from the Scenario screen. | Du gjettet, kjørte modellen, fant ut hva som lå fast, og sporet hvor arbeidsplassene kom fra. Du kan kjøre den samme testen på hvilken som helst økonomi fra scenarioskjermen. |
| `cite.seminarRange` | Østmoe, Cogripsmodel-Notatet v. 3.4, pp. {pages} | Østmoe, Cogripsmodel-Notatet v. 3.4, s. {pages} |
| `guide.open.title` | Open the app | Åpne appen |
| `guide.open.web` | Open \<https://afh-pf.github.io/nbm-simulator/> in a current web browser. There is nothing to install, and there is no account. | Åpne \<https://afh-pf.github.io/nbm-simulator/> i en oppdatert nettleser. Det er ingenting å installere, og ingen konto. |
| `guide.open.privacy` | What you enter stays in your browser. The pages themselves come from GitHub Pages, and like other web hosts GitHub logs the IP address of whoever fetches them. | Det du skriver inn, blir i nettleseren din. Selve sidene kommer fra GitHub Pages, og som andre nettverter logger GitHub IP-adressen til den som henter dem. |
| `guide.open.local` | Or run it on your own computer. All you need is Node.js 22 or later, Python 3 and a current web browser. Here is how you do it: | Eller kjør den på din egen datamaskin. Alt du trenger er Node.js 22 eller nyere, Python 3 og en oppdatert nettleser. Slik gjør du det: |
| `guide.open.step1` | First, get the files. On [github.com/AFH-PF/nbm-simulator](https://github.com/AFH-PF/nbm-simulator), press Code, then Download ZIP, and unzip what you get. | Først henter du filene. På [github.com/AFH-PF/nbm-simulator](https://github.com/AFH-PF/nbm-simulator) trykker du Code, deretter Download ZIP, og pakker ut det du får. |
| `guide.open.step2` | Then, open a terminal in the unzipped folder and run: | Så åpner du et terminalvindu i den utpakkede mappen og kjører: |
| `guide.open.step3` | Finally, open \<http://127.0.0.1:8000/> in your browser. That's it! | Til slutt åpner du \<http://127.0.0.1:8000/> i nettleseren. Det var det! |
| `guide.open.parts` | The first part of the command puts the app, the workbooks and the PDFs together in a folder called `\_site`, and the second serves that folder. | Den første delen av kommandoen samler appen, arbeidsbøkene og PDF-ene i en mappe som heter `\_site`, og den andre serverer den mappen. |
| `guide.open.stop` | Leave the terminal open while you use the app. When you are done, press Ctrl+C in it. | La terminalvinduet stå åpent mens du bruker appen. Når du er ferdig, trykker du Ctrl+C i det. |
| `guide.open.file` | NB! Double-clicking `index.html` does not work. The page stays blank, because a browser does not let a page opened from disk load the rest of the app. | NB! Å dobbeltklikke på `index.html` virker ikke. Siden forblir blank, fordi en nettleser ikke lar en side som er åpnet fra disken, laste resten av appen. |
| `guide.open.offline` | Either way, once the page has loaded, you can pull out the network cable. The app works without the internet for as long as the page stays open. At the web address, the workbooks and the PDFs still need a connection. | Uansett hvilken vei du velger: Når siden er lastet, kan du trekke ut nettverkskabelen. Appen virker uten internett så lenge siden er åpen. På nettadressen trenger arbeidsbøkene og PDF-ene fortsatt en tilkobling. |
| `guide.open.move` | A Study is saved in your browser for one address. To take it from one to the other, save it as a Study file at the first address and open the file at the second. | En studie lagres i nettleseren din for én adresse. Vil du ta den med fra den ene til den andre, lagrer du den som studiefil på den første adressen og åpner filen på den andre. |
| `guide.open.reload` | Reload a tab and you are on the same screen, with the same Paradigm and Scenario open. Each tab has its own place, until you close it. | Last en fane på nytt, og du er på samme skjermbilde, med det samme paradigmet og scenarioet åpent. Hver fane har sin egen plass, til du lukker den. |
| `guide.open.loadError` | Reload the page. If it happens again at the web address, check your internet connection and try again later. On your own computer, check that the terminal from [Open the app](#open-the-app) is still running. | Last siden på nytt. Skjer det igjen på nettadressen, sjekker du internettforbindelsen og prøver igjen senere. På din egen datamaskin sjekker du at terminalvinduet fra [Åpne appen](#åpne-appen) fortsatt kjører. |
| `guide.ex.title` | Exercises | Øvelser |
| `guide.ex.intro` | Five exercises on Norway in 1990, each on a task of its own. Every one of them ends in numbers that are printed in the [NBM report](../sources/NBM\_Economic\_Report.pdf), so you do not have to take our word for anything. Lay the report beside you, do the sums, and see for yourself! | Fem øvelser på Norge i 1990, hver med sin egen oppgave. Hver av dem ender i tall som står på trykk i [NBM-rapporten](../sources/NBM\_Economic\_Report.pdf), så du trenger ikke ta vårt ord for noe. Legg rapporten ved siden av deg, regn, og se selv! |
| `guide.ex.pages` | The page numbers are pages of the report, in its English edition. With \*\*Rounded for quoting\*\* you see fewer digits than the report prints. That is rounding, and nothing else. | Sidetallene viser til den engelske utgaven av rapporten. Med \*\*Avrundet for sitering\*\* ser du færre siffer enn rapporten. Det er avrunding, og ikke noe annet. |
| `guide.ex.common.title` | Print, change, print again | Skriv ut, endre, skriv ut igjen |
| `guide.ex.common.method` | INDECO tells you how to analyse a measure with the NBM spreadsheet, in three steps. This is how they put it themselves, on [indeco.no/archive/samgrep3.htm](https://indeco.no/archive/samgrep3.htm): | INDECO forteller hvordan du analyserer et tiltak med NBM-regnearket, i tre trinn. Slik sier de det selv, på [indeco.no/archive/samgrep3.htm](https://indeco.no/archive/samgrep3.htm): |
| `guide.ex.common.now` | Now do the same in the app. The measure is INDECO’s own: the return on capital up from 6 to 6.88 %, and 48.193 billion kroner more private investment, which is what it takes for unemployment to be exactly 1.50 %. | Gjør nå det samme i appen. Tiltaket er INDECOs eget: avkastningsraten opp fra 6 til 6,88 %, og 48,193 milliarder kroner mer i private investeringer, som er det som skal til for at arbeidsledigheten blir nøyaktig 1,50 %. |
| `guide.ex.common.step1` | First printout. Open \*\*Comparison\*\*. Under \*\*Columns\*\*, untick everything and tick \*\*Norway 1990, 1985 prices\*\*. Open \*\*Study\*\*, tick \*\*Full sheet\*\* and press \*\*Print or save as PDF\*\*. First you get the summary, and then the sheet itself, on A4 landscape: every input and every result, in the workbook’s order, under the workbook’s own labels. | Første utskrift. Åpne \*\*Sammenligning\*\*. Under \*\*Kolonner\*\* fjerner du alle hakene og haker av \*\*Norge 1990, 1985-priser\*\*. Åpne \*\*Studie\*\*, hak av \*\*Hele arket\*\* og trykk \*\*Skriv ut eller lagre som PDF\*\*. Først får du sammendraget, og så selve arket, på liggende A4: hver variabel og hvert resultat, i arbeidsbokens rekkefølge, under arbeidsbokens egne ledetekster. |
| `guide.ex.common.step2` | The measure. Open \*\*Scenario\*\*, choose \*\*Norway 1990, 1985 prices\*\* and press \*\*New Scenario\*\*. Change two of the inputs that have an arrow in the workbook, and nothing else: in \*\*Nominal annual return on capital\*\*, replace 6 with `6.88`, and in \*\*Private gross fixed investment\*\*, replace 107.108 with `155.300892`. | Tiltaket. Åpne \*\*Scenario\*\*, velg \*\*Norge 1990, 1985-priser\*\* og trykk \*\*Nytt scenario\*\*. Endre to av variablene som er merket med pil i regnearket, og ingenting annet: I \*\*RENTE/AVKASTNINGSRATE PÅ REALKAPITAL\*\* bytter du 6 med `6,88`, og i \*\*PRIVAT BRUTTO REALINVESTERING - FAST KAPITAL\*\* bytter du 107,108 med `155,300892`. |
| `guide.ex.common.step3` | Second printout. Open \*\*Comparison\*\*, untick \*\*Norway 1990, 1985 prices\*\* and tick your new Scenario. Open \*\*Study\*\* and press \*\*Print or save as PDF\*\* again. Look at A27 in the sheet: the input as it was, an arrow, and the input as it is now. With \*\*Exact\*\* digits it says `6.0000 → 6.8800`. So nobody has to take your word for what you changed. | Andre utskrift. Åpne \*\*Sammenligning\*\*, fjern haken ved \*\*Norge 1990, 1985-priser\*\* og hak av det nye scenarioet ditt. Åpne \*\*Studie\*\* og trykk \*\*Skriv ut eller lagre som PDF\*\* en gang til. Se på A27 i arket: variabelen slik den var, en pil, og variabelen slik den er nå. Med \*\*Nøyaktige\*\* sifre står det `6,0000 → 6,8800`. Så ingen trenger å ta ditt ord for hva du endret. |
| `guide.ex.common.step4` | Compare. Lay the two printouts side by side. This is what they should say, with the \*\*Digits\*\* you have chosen: | Sammenlign. Legg de to utskriftene ved siden av hverandre. Dette skal de vise, med de sifrene du har valgt under \*\*Sifre\*\*: |
| `guide.ex.common.result` | Those are the consequences of the measure: 209,952 more work-years (p. 7), unemployment down from 11.3 to 1.5 %, and a price level 0.97 % higher (p. 5). | Det er konsekvensene av tiltaket: 209 952 flere årsverk (s. 7), arbeidsledigheten ned fra 11,3 til 1,5 %, og et prisnivå som er 0,97 % høyere (s. 5). |
| `guide.ex.common.step5` | You can let the app lay them side by side too. Open \*\*Comparison\*\*, tick \*\*Norway 1990, 1985 prices\*\* again, so that both are ticked, and open \*\*Study\*\*. Your Scenario’s sheet now has one column more: the difference from \*\*Norway 1990, 1985 prices\*\*, cell by cell. Go down to C44, employment. With \*\*Exact\*\* digits it says `+209,951.995`. Then follow the rest of the column, and see for yourself how far two changed inputs reach! | Du kan la appen legge dem ved siden av hverandre også. Åpne \*\*Sammenligning\*\*, hak av \*\*Norge 1990, 1985-priser\*\* igjen, så begge er haket av, og åpne \*\*Studie\*\*. Arket til scenarioet ditt har nå én kolonne til: differansen fra \*\*Norge 1990, 1985-priser\*\*, celle for celle. Gå ned til C44, sysselsettingen. Med \*\*Nøyaktige\*\* sifre står det `+209 951,995`. Følg så resten av kolonnen, og se selv hvor langt to endrede variabler rekker! |
| `guide.ex.common.nb` | NB! INDECO’s page gives the investment as 48.23 billion. Type `155.338` instead and you get 1.4882 % unemployment, which the report prints too (p. 7). 48.193 is the amount that gives exactly 1.50 %. | NB! På INDECOs side står det 48,23 milliarder. Skriver du `155,338` i stedet, får du 1,4882 % arbeidsledighet, og det står også i rapporten (s. 7). 48,193 er beløpet som gir nøyaktig 1,50 %. |
| `guide.ex.goal.title` | Let goal seek find the investment | La målsøkingen finne investeringen |
| `guide.ex.goal.ask` | The report says it takes 48.193 billion. Does the app find that by itself? | Rapporten sier at det skal 48,193 milliarder til. Finner appen det på egen hånd? |
| `guide.ex.goal.step1` | Under \*\*Digits\*\*, choose \*\*Exact\*\*. Open \*\*Scenario\*\*, choose \*\*Norway 1990, 1985 prices\*\* and the Scenario \*\*Higher rate\*\*. Only the return on capital has changed, to 6.88 %, and unemployment has gone up. | Under \*\*Sifre\*\* velger du \*\*Nøyaktige\*\*. Åpne \*\*Scenario\*\*, velg \*\*Norge 1990, 1985-priser\*\* og scenarioet \*\*Høyere rente\*\*. Bare avkastningsraten er endret, til 6,88 %, og arbeidsledigheten har gått opp. |
| `guide.ex.goal.step2` | Open \*\*Goal seek\*\*. Under \*\*To\*\* you want `1.5`, and under \*\*By changing\*\* you want \*\*Private gross fixed investment\*\*. | Åpne \*\*Målsøking\*\*. Under \*\*Til\*\* skal det stå `1,5`, og under \*\*Ved å endre\*\* velger du \*\*PRIVAT BRUTTO REALINVESTERING - FAST KAPITAL\*\*. |
| `guide.ex.goal.step3` | Read \*\*Required\*\*, \*\*Forward run, as a check\*\* and \*\*Before and after\*\*, and compare with the report: | Les \*\*Nødvendig\*\*, \*\*Beregning forover, som kontroll\*\* og \*\*Før og etter\*\*, og sammenlign med rapporten: |
| `guide.ex.margin.title` | One point off the margin, with the equations | Ett poeng av marginen, med ligningene |
| `guide.ex.margin.ask` | What does one percentage point less profit margin do to employment? You can get the answer with a pocket calculator, and then see whether the app agrees with you. | Hva gjør ett prosentpoeng lavere profittmargin med sysselsettingen? Svaret kan du regne ut med en lommekalkulator, og så se om appen er enig med deg. |
| `guide.ex.margin.step1` | Under \*\*Digits\*\*, choose \*\*Exact\*\*, and under \*\*Show\*\*, tick \*\*Equations\*\*. Open \*\*Scenario\*\*, choose \*\*Norway 1990, 1985 prices\*\* and press \*\*New Scenario\*\*. | Under \*\*Sifre\*\* velger du \*\*Nøyaktige\*\*, og under \*\*Vis\*\* haker du av \*\*Ligninger\*\*. Åpne \*\*Scenario\*\*, velg \*\*Norge 1990, 1985-priser\*\* og trykk \*\*Nytt scenario\*\*. |
| `guide.ex.margin.step2` | In \*\*Aggregate profit margin\*\* (A28), replace 8.74576 with `7.74576` and press Enter. | I \*\*PROFITTMARGIN = MARKEDSMAKT + SKALAKOEFFISIENT\*\* (A28) bytter du 8,74576 med `7,74576` og trykker Enter. |
| `guide.ex.margin.step3` | Now work it through. You don’t have to take the equations from us: in the \*\*Results\*\*, under \*\*Employment\*\*, open \*\*Equation\*\*. At the top is the equation, with the page of the report it is from. Under it is the workbook’s own formula, with its cells under the workbook’s own labels. Open the others the same way. Here is the whole chain, with the numbers for 1990 in it. Amounts are in kroner, and bn is billions. | Regn det nå igjennom. Ligningene trenger du ikke ta fra oss: Under \*\*Sysselsetting\*\* i \*\*Resultater\*\* åpner du \*\*Ligning\*\*. Øverst står ligningen, med siden i rapporten den er fra. Under den står arbeidsbokens egen formel, med cellene under arbeidsbokens egne ledetekster. De andre åpner du på samme måte. Her er hele kjeden, med tallene for 1990 satt inn. Beløpene er i kroner, og mrd. er milliarder. |
| `guide.ex.margin.notice` | Notice where A28 is, and where it is not. It is not in the first line, so the nominal net product cannot move. It is in the second, so employment must. | Se hvor A28 står, og hvor den ikke står. Den er ikke i første linje, så det nominelle nettoproduktet kan ikke røre seg. Den er i andre linje, så sysselsettingen må. |
| `guide.ex.margin.step4` | Compare your answers with the \*\*Results\*\*, and with the report, p. 15: | Sammenlign svarene dine med \*\*Resultater\*\*, og med rapporten, s. 15: |
| `guide.ex.margin.share` | The \*\*Labour share\*\* (C63) is not among the results of a Scenario, so that one you check against your own calculation. Its equation is on \*\*Paradigm\*\*, under \*\*Income and shares\*\*. The report has 65.093 %. | \*\*Arbeidsinntekt/kost i %\*\* (C63) står ikke blant resultatene for et scenario, så den kontrollerer du mot din egen utregning. Ligningen står på \*\*Paradigme\*\*, under \*\*Inntekt og andeler\*\*. Rapporten har 65,093 %. |
| `guide.ex.walk.title` | The walkthrough | Gjennomgangen |
| `guide.ex.walk.ask` | If profit takes a thinner slice, do more people get work? Guess before you look! | Hvis profitten tar et tynnere stykke, får flere arbeid da? Gjett før du ser etter! |
| `guide.ex.walk.step1` | Under \*\*Digits\*\*, choose \*\*Exact\*\*. Open \*\*Learn\*\* and press \*\*Next\*\*. | Under \*\*Sifre\*\* velger du \*\*Nøyaktige\*\*. Åpne \*\*Lær\*\* og trykk \*\*Neste\*\*. |
| `guide.ex.walk.step2` | \*\*Make a prediction\*\*. Choose what you think happens to unemployment, and press \*\*Next\*\*. | \*\*Gjett først\*\*. Velg hva du tror skjer med arbeidsledigheten, og trykk \*\*Neste\*\*. |
| `guide.ex.walk.step3` | \*\*Run the test\*\*. Press \*\*Lower it by one percentage point\*\*. Compare \*\*Before and after\*\* with the table below, and press \*\*Next\*\*. | \*\*Kjør testen\*\*. Trykk \*\*Senk den med ett prosentpoeng\*\*. Sammenlign \*\*Før og etter\*\* med tabellen under, og trykk \*\*Neste\*\*. |
| `guide.ex.walk.step4` | \*\*What stayed the same?\*\* Choose the result you think did not move, and press \*\*Next\*\*. | \*\*Hva forble uendret?\*\* Velg resultatet du tror ikke rørte seg, og trykk \*\*Neste\*\*. |
| `guide.ex.walk.step5` | \*\*Where did the jobs come from?\*\* Read it. Can you say it in your own words? Press \*\*Next\*\*, and then \*\*Finish\*\*. | \*\*Hvor kom arbeidsplassene fra?\*\* Les det. Kan du si det med dine egne ord? Trykk \*\*Neste\*\*, og så \*\*Fullfør\*\*. |
| `guide.ex.walk.result` | The nominal net product is the one that stayed the same. The cake is as big as before, profit takes a thinner slice of it, and what that frees pays for 29,643 more work-years. | Det nominelle nettoproduktet er det som forble uendret. Kaken er like stor som før, profitten tar et tynnere stykke av den, og det som blir frigjort, betaler for 29 643 flere årsverk. |
| `guide.ex.billion.title` | One billion more, with and without the tax | Én milliard mer, med og uten skatten |
| `guide.ex.billion.ask` | The public sector spends one billion kroner more. How many get work? And what if it takes the billion back in taxes? | Det offentlige bruker én milliard kroner mer. Hvor mange får arbeid? Og hva om det tar milliarden tilbake i skatt? |
| `guide.ex.billion.step1` | Under \*\*Digits\*\*, choose \*\*Rounded for quoting\*\*. Open \*\*Scenario\*\*, choose \*\*Norway 1990, 1985 prices\*\* and press \*\*New Scenario\*\*. | Under \*\*Sifre\*\* velger du \*\*Avrundet for sitering\*\*. Åpne \*\*Scenario\*\*, velg \*\*Norge 1990, 1985-priser\*\* og trykk \*\*Nytt scenario\*\*. |
| `guide.ex.billion.step2` | In \*\*Public consumption\*\*, replace 139.291 with `140.291` and press Enter. Read the \*\*Results\*\*: the billion is spent, and nobody has been taxed for it. | I \*\*OFFENTLIG KONSUM\*\* bytter du 139,291 med `140,291` og trykker Enter. Les \*\*Resultater\*\*: Milliarden er brukt, og ingen er skattlagt for den. |
| `guide.ex.billion.step3` | Now send the bill. In \*\*Public disposable income (T)\*\*, replace 168.272 with `169.272` and press Enter. Read the \*\*Results\*\* again, and compare both with the report, p. 15: | Send så regningen. I \*\*OFF.DISP.INNTEKT (T=skatt&avgift-overføringer&subsidier o.a)\*\* bytter du 168,272 med `169,272` og trykker Enter. Les \*\*Resultater\*\* en gang til, og sammenlign begge med rapporten, s. 15: |
| `guide.ex.billion.result` | So, according to the model, the billion gives about 7,000 work-years when nobody is taxed for it, and about 2,000 when it is paid for to the last krone. NB! The model does not say what the billion buys, or who pays the tax. | Så ifølge modellen gir milliarden rundt 7 000 årsverk når ingen er skattlagt for den, og rundt 2 000 når den er betalt til siste krone. NB! Modellen sier ikke hva milliarden kjøper, eller hvem som betaler skatten. |
| `guide.ex.table.report` | Report | Rapporten |
| `guide.ex.table.app` | In the app | I appen |
| `guide.ex.table.cell` | Cell | Celle |
| `guide.ex.table.first` | First printout | Første utskrift |
| `guide.ex.table.second` | Second printout | Andre utskrift |
| `guide.ex.table.before` | Before | Før |
| `guide.ex.table.after` | After | Etter |
| `guide.ex.table.atRate` | At 6.88 %, before goal seek | Ved 6,88 %, før målsøking |
| `guide.ex.table.required` | What goal seek requires, on top of the investment there is | Det målsøkingen krever, på toppen av investeringene som er der |
| `guide.ex.table.atTarget` | At 1.50 %, after goal seek | Ved 1,50 %, etter målsøking |
| `guide.ex.table.more` | One billion more | Én milliard mer |
| `guide.ex.table.tax` | With the tax | Med skatten |
| `guide.ex.table.change` | Change in employment | Endring i sysselsettingen |
| `guide.ex.table.changeProduct` | Change in nominal net product | Endring i nettoprodukt (verdi) |
| `guide.made.title` | How this was made | Slik ble dette laget |
| `guide.made.built` | αναρχία.ελ produced this app, indeco.no’s Cogrips-NBM, in dialogue with AI. | αναρχία.ελ har produsert denne appen, Cogrips-NBM fra indeco.no, i dialog med KI. |
| `guide.made.ai` | \*\*What the AI did.\*\* Claude Code (Anthropic, model Claude Sonnet 5.5) wrote the program code, the automated tests and the documentation, and drafted the explanations and the Norwegian text. Claude on claude.ai helped plan the work, wrote the instructions for Claude Code, reviewed every change before it was merged, and proposed corrections to αναρχία.ελ’s reports. | \*\*Hva KI-en gjorde.\*\* Claude Code (Anthropic, modell Claude Sonnet 5.5) skrev programkoden, de automatiske testene og dokumentasjonen, og laget utkast til forklaringene og den norske teksten. Claude på claude.ai hjalp til med å planlegge arbeidet, skrev instruksjonene til Claude Code, gikk gjennom hver endring før den ble flettet inn, og foreslo rettelser til rapportene fra αναρχία.ελ. |
| `guide.made.pf` | \*\*What PF did.\*\* PF set the goals, the design and the wording, decided every question of content, and changed or rejected AI proposals where needed. For example, PF dropped the word “[…]” in favour of Østmoe’s own “price level”, after consulting J. H. Østmoe, and chose INDECO’s current NBM2025 workbook over an older copy. PF reviewed and merged every single change; the AI was not allowed to merge. | \*\*Hva PF gjorde.\*\* PF satte målene, utformingen og ordlyden, avgjorde alle spørsmål om innholdet, og endret eller avviste forslag fra KI-en der det trengtes. For eksempel droppet PF ordet «[…]» til fordel for Østmoes eget «prisnivå», etter å ha rådført seg med J. H. Østmoe, og valgte INDECOs gjeldende NBM2025-regneark framfor en eldre kopi. PF gikk gjennom og flettet inn hver eneste endring; KI-en hadde ikke lov til å flette inn. |
| `guide.made.checked` | \*\*How it was checked.\*\* The model core reproduces all 45 results of each of Østmoe’s three NBM workbooks exactly, and more than 4,700 automated tests run on every change. PF repeated INDECO’s own method by hand in a spreadsheet and ran the tester guide, including with a screen reader. Every political-economic claim is a paraphrase checked against the page it cites, and approved by PF. | \*\*Hvordan det ble kontrollert.\*\* Modellkjernen gjengir alle 45 resultatene i hvert av Østmoes tre NBM-regneark nøyaktig, og over 4 700 automatiske tester kjøres ved hver endring. PF gjentok INDECOs egen metode for hånd i et regneark og gikk gjennom veiledningen for testere, også med skjermleser. Hver politisk-økonomisk påstand er en omskriving som er kontrollert mot siden den viser til, og godkjent av PF. |
| `guide.made.unchecked` | \*\*What is not yet checked.\*\* The Norwegian text is an AI draft awaiting PF’s review, and is marked as such in the app. | \*\*Hva som ikke er kontrollert ennå.\*\* Den norske teksten er et utkast fra KI-en som venter på gjennomgang av PF, og er merket slik i appen. |
| `guide.made.responsibility` | \*\*Responsibility.\*\* αναρχία.ελ and PF take full responsibility for this app, its numbers and its texts. If you find an error, please use “Report a problem”. | \*\*Ansvar.\*\* αναρχία.ελ og PF tar det fulle ansvaret for denne appen, tallene og tekstene i den. Finner du en feil, så bruk «Meld fra om et problem». |
| `link.pdf` | (PDF, opens in a new tab) | (PDF, åpnes i ny fane) |
| `link.pdfMark` | PDF | PDF |
| `cite.noSeminarPage` | No page in the seminar note. | Ingen tilsvarende side i seminarnotatet. |
| `study.version` | Cogrips-NBM {version}, {date}. Sources: tab 8, or sources/README.md in the repository. | Cogrips-NBM {version}, {date}. Kilder: fane 8, eller sources/README.md i kodelageret. |
| `sources.title` | Where it all comes from, so you can check it | Hvor alt kommer fra, så du kan sjekke det |
| `sources.intro` | Don’t take our word for it: go to the sources! “Our copy” comes with the app. Everything on other sites needs a connection. | Ikke ta vårt ord for det: gå til kildene! «Vår kopi» følger med appen. Alt på andre nettsteder krever internettforbindelse. |
| `sources.model.heading` | The model (J. H. Østmoe, NØI-INDECO) | Modellen (J. H. Østmoe, NØI-INDECO) |
| `sources.reports.heading` | Reports that use the model | Rapporter som bruker modellen |
| `sources.anarchia.heading` | αναρχία.ελ | αναρχία.ελ |
| `sources.software.heading` | This software | Denne programvaren |
| `sources.samgrep.title` | The Cogrips/Samgrep page | Cogrips/Samgrep-siden |
| `sources.samgrep3.title` | Summary of the Cogrips-model & policy | Summary of the Cogrips-model & policy |
| `sources.samgrep3.note` | This is where INDECO says how to use the NBM workbooks. | Her forklarer INDECO hvordan NBM-regnearkene brukes. |
| `sources.NBM2025.copy` | Our copy is identical to INDECO’s file, downloaded on 18 December 2026. | Vår kopi er identisk med INDECOs fil, lastet ned 18. desember 2026. |
| `sources.seminar.title` | Samgripingsmodell for analyse og løsning av bl.a. resesjonsproblemet – Cogripsmodel (Cogripsmodel-Notatet, versjon 3.4) | Samgripingsmodell for analyse og løsning av bl.a. resesjonsproblemet – Cogripsmodel (Cogripsmodel-Notatet, versjon 3.4) |
| `sources.seminar.note` | Page numbers in this app refer to this PDF, generated from the original Word document. Opened in Word or LibreOffice, the original may paginate slightly differently. | Sidetallene i denne appen viser til denne PDF-en, som er laget av det opprinnelige Word-dokumentet. Åpnet i Word eller LibreOffice kan originalen få litt andre sideskift. |
| `sources.budget.title` | Statsbudsjettet for 2027: Dialog med en KI | Statsbudsjettet for 2027: Dialog med en KI |
| `sources.rate.title` | Can the Federal Reserve’s December 2026 Rate Hike Lower Inflation? | Can the Federal Reserve’s December 2026 Rate Hike Lower Inflation? |
| `sources.greek.title` | The Greek State Budget 2027 versus the COGRIPS Model and Policy | The Greek State Budget 2027 versus the COGRIPS Model and Policy |
| `sources.report.title` | The National Budgeting Model (NBM Economic Report) | The National Budgeting Model (NBM Economic Report) |
| `sources.seminarReport.title` | The Cogrips Model and Policy (Cogrips Seminar Report) | The Cogrips Model and Policy (Cogrips Seminar Report) |
| `sources.plutarchy.title` | On “middle-class capitalism” | Om «middelklassekapitalisme» |
| `sources.centre.title` | The Progressive Centre | Det progressive sentrum |
| `sources.pcpi.title` | The People’s Consumer Price Index | Folkets konsumprisindeks |
| `sources.epmap.title` | Interactive Economic-Political Map | Det interaktive økonomisk-politiske kartet |
| `sources.ssb.title` | Riv ruskende galt fra Statistisk Sentralbyrå om verdiskapningen by (Oslo) kontra land | Riv ruskende galt fra Statistisk Sentralbyrå om verdiskapningen by (Oslo) kontra land |
| `sources.ssb.note` | On how SSB measures value creation and GDP in fixed prices. A source for later extensions and new Paradigms. | Om hvordan SSB måler verdiskapning og BNP i faste priser. En kilde for senere utvidelser og nye paradigmer. |
| `sources.guide.title` | User guide | Brukerveiledning |
| `sources.tester.title` | Tester guide | Veiledning for testere |
| `sources.glossary.title` | Glossary of the Norwegian terms | Ordliste for de norske begrepene |
| `sources.spec.title` | Model specification | Modellspesifikasjon |
| `sources.docs.title` | Software documentation | Programvaredokumentasjon |
| `sources.licence.title` | Licence: GNU Affero General Public License, version 3 | Lisens: GNU Affero General Public License, versjon 3 |
| `sources.notice.title` | NOTICE: whose work is what | NOTICE: hvem som har laget hva |
| `sources.citation.title` | CITATION.cff: how to cite | CITATION.cff: slik siterer du |
| `sources.by.ostmoe` | J. H. Østmoe, NØI-INDECO | J. H. Østmoe, NØI-INDECO |
| `sources.by.indeco` | NØI-INDECO | NØI-INDECO |
| `sources.by.indecoOse` | NØI-INDECO-OSE | NØI-INDECO-OSE |
| `sources.by.seminar` | J. H. Østmoe. A note to the Ragnar Frisch seminar. Oslo: NØI–INDECO–OSE | J. H. Østmoe. Notat til Ragnar Frisch Seminaret. Oslo: NØI–INDECO–OSE |
| `sources.by.budget` | Folkerådet – Skyggekabinettet – NACO (AQ and TS, eds.), Oslo | Folkerådet – Skyggekabinettet – NACO (AQ og TS, red.), Oslo |
| `sources.by.anarchia` | αναρχία.ελ | αναρχία.ελ |
| `sources.by.edited` | Edited by αναρχία.ελ | Redigert av αναρχία.ελ |
| `sources.by.iifor` | IIFOR, Oslo | IIFOR, Oslo |
| `sources.by.fsf` | Free Software Foundation | Free Software Foundation |
| `sources.date.live` | kept up to date, last changed 13 December 2026 | holdes oppdatert, sist endret 13. desember 2026 |
| `sources.date.saved2021` | last saved 2 June 2021 | sist lagret 2. juni 2021 |
| `sources.date.saved2026` | last saved 30 November 2026 | sist lagret 30. november 2026 |
| `sources.date.seminar` | dated entries up to 30 January 2023 | daterte innlegg til og med 30. januar 2023 |
| `sources.date.corrected18` | 30 November 2026, corrected 18 December 2026 | 30. november 2026, korrigert 18. desember 2026 |
| `sources.date.december9` | 9 December 2026 | 9. desember 2026 |
| `sources.date.december10` | 10 December 2026 | 10. desember 2026 |
| `sources.date.december11` | 11 December 2026 | 11. desember 2026 |
| `sources.date.ssb` | no publication date given, latest entry 9 October 2026 | ingen publiseringsdato oppgitt, siste innlegg 9. oktober 2026 |
| `sources.date.licence` | 19 November 2007 | 19. november 2007 |
| `sources.date.none` | no date on the page | ingen dato på siden |
| `sources.lang.nb` | Norwegian | norsk |
| `sources.lang.en` | English | engelsk |
| `sources.lang.both` | English and Norwegian | engelsk og norsk |
| `sources.lang.nbMostly` | Norwegian, with parts in English | norsk, med deler på engelsk |
| `sources.lang.nbSummary` | Norwegian, with an English summary | norsk, med sammendrag på engelsk |
| `sources.lang.enPartNb` | English, with parts in Norwegian | engelsk, med deler på norsk |
| `sources.link.page` | The page | Siden |
| `sources.link.ours` | Our copy | Vår kopi |
| `sources.link.indeco` | INDECO’s original | INDECOs original |
| `sources.link.word` | The Word original at INDECO | Word-originalen hos INDECO |
| `sources.link.en` | In English | På engelsk |
| `sources.link.nb` | In Norwegian | På norsk |
| `sources.link.anarchy` | The copy on anarchy.no | Kopien på anarchy.no |
| `sources.link.github` | On GitHub | På GitHub |
| `sources.does.web` | opens a web page in a new tab | åpner en nettside i ny fane |
| `sources.does.pdf` | opens a PDF in a new tab | åpner en PDF i ny fane |
| `sources.does.doc` | downloads a Word document | laster ned et Word-dokument |
| `sources.does.xls` | downloads a workbook | laster ned et regneark |
