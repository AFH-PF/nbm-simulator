# Glossary

Where the Norwegian in the app comes from: each Norwegian model term, its English name, and its source as a workbook cell or a page of `samgrip2.doc`. Words that have no source are in their own section at the end: [Unsourced terms](#unsourced-terms).

Sentences, buttons and explanations are draft Norwegian, even where they contain terms from this list. They are listed for review in [`norwegian-review.md`](norwegian-review.md).

## Sources
- **Workbook cell**: a cell of sheet `NBM` in the workbooks in [`data/workbooks/`](../data/workbooks/). All three workbooks have the words in the cell named. The labels are also recorded in [`model-spec.md`](model-spec.md).
- **`samgrip2.doc`, p. N**: Østmoe, Cogripsmodel-Notatet v. 3.4. The page is the page in the 533-page PDF edition, as everywhere else in this repository. The file is private and is not in the repository: see [`sources/README.md`](../sources/README.md).

## How this list is checked
`tests/glossary.test.js` reads the tables below. It runs in CI and needs neither `samgrip2.doc` nor the PDF. It fails if

- a term that `app/i18n/no.json` takes from a workbook is missing here, or is not word for word in `model-spec.md`,
- a term that `no.json` takes from `samgrip2.doc` is not in the seminar table with the same page,
- the Norwegian or the English name in a table is not what the app shows,
- a text listed under *Used in* no longer contains the term.

It cannot open the seminar note, so it cannot check a page number. Every row of the seminar table was checked against its page, and against `samgrip2.doc`, on 16 December 2026. Check a new row the same way before adding it.

## Fields of the model

The name of every input and result on screen. Norwegian is the workbook's label without its `<--` marker, numbering, unit and final colon. English names marked ⚑ are not approved yet.

| Key | Norwegian | English | Workbook cell | Also in `samgrip2.doc` |
|---|---|---|---|---|
| `field.A6` | `POPULASJONEN` | Population | B6 | – |
| `field.A7` | `ARBEIDSSTYRKEN` | Labour force | B7 | p. 95 *Arbeidsstyrken* |
| `field.A8` | `ARBEIDSPRODUKTIVITET (NETTO)` | Net labour productivity | B8 | p. 95 *Arbeidsproduktiviteten* (gross there) |
| `field.A9` | `ARBEIDSGODTGJØRELSE` | Annual labour cost | B9 | – (the note says *lønn* and *lønnskostnader*, p. 101) |
| `field.A10` | `NETTO EKSTERNE OVERFØRINGER, RENTER O.L.` | Net external transfers, interest and similar flows | B10 | – |
| `field.A11` | `OFF.DISP.INNTEKT (T=skatt&avgift-overføringer&subsidier o.a)` | Public disposable income (T) | B11 | – |
| `field.A12` | `OFFENTLIG KONSUM` | Public consumption | B12 | p. 96 *Offentlig og privat konsum* |
| `field.A14` | `FAST PRIVAT KONSUM` | Fixed private consumption | B14 | – |
| `field.A17` | `OFFENTLIG BRUTTO REALINVESTERING - FAST KAPITAL` | Public gross fixed investment | B17 | p. 96 *Offentlig og privat bruttorealinvestering* |
| `field.A18` | `PRIVAT BRUTTO REALINVESTERING - FAST KAPITAL` | Private gross fixed investment | B18 | p. 96 *Offentlig og privat bruttorealinvestering* |
| `field.A19` | `LAGERENDRING - INVESTERING I FLYTENDE REALKAPITAL` | Inventory accumulation | B19 | – |
| `field.A20` | `KAPITALSLIT/DEPRESIERING` | Depreciation | B20 | p. 116 *depresiering* (not *kapitalslit*) |
| `field.A22` | `REALKAPITAL [Tomter, anlegg, byggverk, utstyr o.l]` | Real capital stock, at money value | B22 | p. 101 *realkapital* |
| `field.A23` | `EKSPORT` | Exports | B23 | p. 96 *Eksport* |
| `field.A25` | `FAST IMPORT` | Fixed imports | B25 | – |
| `field.A27` | `RENTE/AVKASTNINGSRATE PÅ REALKAPITAL` | Nominal annual return on capital | B27 | p. 101 *renten* (not *avkastningsrate*) |
| `field.A28` | `PROFITTMARGIN = MARKEDSMAKT + SKALAKOEFFISIENT` | Aggregate profit margin | B28 | p. 101 *profittmarginen*; p. 102 *markedsmaktkoeffisient*, *skalakoeffisienten* |
| `field.A29` | `(c) MARGINAL KONSUMTILBØYELIGHET` | Marginal propensity to consume (c) | B29 | p. 99 *konsumtilbøyelighet* (without *marginal*) |
| `field.A30` | `(b) MARGINAL IMPORTTILBØYELIGHET` | Marginal propensity to import (b) | B30 | – |
| `field.A13` | `T's REDUKSJON AV PRIVAT KONSUM` | Reduction of private consumption from public disposable income ⚑ | B13 | – |
| `field.A15` | `EFFEKT PÅ PRIVAT KONSUM AV EKSTERNE OVERFØRINGER, RENTER O.L.` | Effect of external flows on private consumption ⚑ | B15 | – |
| `field.A16` | `SAMLET INNTEKTSUAVHENGIG KONSUM` | Income-independent consumption | B16 | – |
| `field.A21` | `NETTOREALINVESTERING I ALT` | Net real investment | B21 | p. 115 *nettorealinvestering* |
| `field.A24` | `EFFEKT PÅ IMPORTEN AV EKSTERNE OVERFØRINGER, RENTER O.L.` | Effect of external flows on imports | B24 | – |
| `field.A26` | `SAMLET INNTEKTSUAVHENGIG IMPORT` | Income-independent imports | B26 | – |
| `field.A31` | `(c-b) MARGINAL NETTO INTERN INNKJØPSTILBØYELIGHET` | Marginal net domestic purchasing propensity ⚑ | B31 | – |
| `field.C44` | `Sysselsetting` | Employment | A44 | p. 95 *Sysselsettingen* |
| `field.C45` | `Arbeidsledighet` | Unemployment | A45 | p. 95 *Arbeidsledigheten* |
| `field.C46` | `Arbeidsledighet i %` | Unemployment rate | A46 | p. 95 *Arbeidsledigheten regnet i prosent av arbeidsstyrken* |
| `field.C42` | `Antall tærende` | Residents not counted in employment ⚑ | A42 | – |
| `field.C43` | `Tærende i %` | Residents not counted in employment, % of population ⚑ | A43 | – |
| `field.C39` | `Sysselsettingseffekt` | Employment effect ⚑ | A39 | – |
| `field.C40` | `Omregnet pr million` | Employment effect per million ⚑ | A40 | – |
| `field.C35` | `Kapitalintensivitet; K/N` | Capital intensity (K/N) | A35 | p. 101 *Kapitalintensiviteten* |
| `field.C47` | `Produksjonskapasitet (volum)` | Production capacity (volume) ⚑ | A47 | – |
| `field.C48` | `Ledig kapasitet (volum)` | Unused capacity (volume) | A48 | p. 104 *ledig kapasitet* |
| `field.C49` | `Produksjonskapasitet (verdi)` | Production capacity (value) ⚑ | A49 | – |
| `field.C52` | `Arbeidsledighetens kostnad` | Value of unused capacity | A52 | – |
| `field.C57` | `Direkte etterspørselssvikt` | Direct demand needed for full employment | A57 | – |
| `field.C50` | `Nettoprodukt (verdi)` | Nominal net product | A50 | – |
| `field.C51` | `Nettoprodukt (volum)` | Real net product | A51 | – |
| `field.C53` | `Prisnivå for nettoproduktet` | Net product deflator | A53 | p. 95 *Prisnivået* (of GDP there) |
| `field.C54` | `Import` | Imports | A54 | p. 96 *Import* |
| `field.C55` | `Handelsbalanse` | Trade balance | A55 | – |
| `field.C56` | `Netto finansinvestering` | Net financial investment abroad | A56 | – |
| `field.C58` | `Totalt konsum` | Private and public consumption | A58 | – |
| `field.C36` | `Realkapital neste periode` | Capital stock next period | A36 | – |
| `field.C37` | `Multiplikator` | Demand multiplier | A37 | p. 96 *multiplikator* |
| `field.C38` | `Avansesats` | Price-to-average-cost ratio | A38 | p. 114 *avansesatser* (plural there) |
| `field.C60` | `Realinntekt pr capita` | Income per resident (labelled “real”, computed nominal) ⚑ | A60 | – |
| `field.C61` | `Nettoprodukt, vol. pr capita` | Real net product per resident | A61 | – |
| `field.C62` | `Arbeidsinntekt/kost` | Labour costs | A62 | – |
| `field.C63` | `Arbeidsinntekt/kost i %` | Labour share | A63 | – |
| `field.C64` | `Disponibel inntekt` | National disposable income | A64 | – |
| `field.C65` | `Privatdisponibel inntekt` | Private disposable income | A65 | – |
| `field.C66` | `Privat konsum` | Private consumption | A66 | p. 96 *Offentlig og privat konsum* |
| `field.C67` | `Privat konsum pr capita` | Nominal private consumption per resident | A67 | – |

## Headings and units
Other text that is word for word from a workbook. The one heading taken from the seminar note, `group.budget`, is in the next table.

| Key | Norwegian | English | Workbook cell | The cell reads |
|---|---|---|---|---|
| `group.employment` | `Sysselsetting` | Employment | A44 | `Sysselsetting:` |
| `unit.persons` | `personer` | persons | D42 | `Antall personer` |
| `unit.workYears` | `årsverk` | work-years | B8 | `<-- ARBEIDSPRODUKTIVITET (NETTO) (BasisårKr/årsverk)` |
| `unit.nokPerWorkYear` | `Kr/årsverk` | NOK / work-year | D35 | `Kr/årsverk` |
| `unit.nokPerResident` | `Kr/person` | NOK / resident | D67 | `Kr/person` |

## Terms from the seminar note
Model and economic terms, most of them used inside draft sentences. Norwegian inflects, so the note may have the term with another ending or a capital letter: `skalakoeffisient` is `skalakoeffisienten` on p. 102. The English is what the app says for it.

| Norwegian | English | Source | Used in |
|---|---|---|---|
| `Nasjonalbudsjett` | National budget | `samgrip2.doc`, p. 358 | `group.budget` |
| `arbeidshypotese` | working hypothesis | `samgrip2.doc`, p. 96 | `claim.S10` |
| `arbeidskraft` | labour | `samgrip2.doc`, p. 100 | `fact.paradigm.public`, `walk.meet.fact` |
| `arbeidsledigheten` | unemployment | `samgrip2.doc`, p. 95 | `fact.paradigm.public`, `fact.scenario.up`, `fact.scenario.down`, `fact.scenario.same`, `fact.goal.other`, `fact.compare.range`, `xp.goal.public.own`, `walk.meet.fact`, `walk.predict.question`, `walk.run.down`, `walk.run.same`, `walk.run.up` |
| `arbeidsledighetsraten` | the rate of unemployment | `samgrip2.doc`, p. 103 | `claim.S06` |
| `arbeidsplass` | job, workplace | `samgrip2.doc`, p. 103 | `claim.S03`, `walk.meet.text`, `walk.why.title`, `walk.done.text` |
| `arbeidsproduktivitet` | labour productivity | `samgrip2.doc`, p. 95 | `claim.S02`, `claim.R02` |
| `arbeidsstyrke` | labour force | `samgrip2.doc`, p. 95 | `warning.unemployment-below-zero.text`, `claim.S02`, `fact.overCapacity`, `fact.paradigm.academic` |
| `autonomi` | autonomy | `samgrip2.doc`, p. 30 | `claim.A07` |
| `basis-samgripingsmodellen` | the basic Cogrips model | `samgrip2.doc`, p. 105 | `claim.S01` |
| `eksogene` | exogenous (variables) | `samgrip2.doc`, p. 104 | `claim.S14` |
| `eksogent og endogent` | exogenous and endogenous | `samgrip2.doc`, p. 104 | `claim.S12` |
| `etterspørselen` | demand | `samgrip2.doc`, p. 98 | `claim.S08`, `claim.R02` |
| `etterspørselssiden` | the demand side | `samgrip2.doc`, p. 104 | `claim.S18` |
| `finans- og pengepolitikk` | fiscal and monetary policy | `samgrip2.doc`, p. 94 | `claim.S18` |
| `fortjeneste` | profits | `samgrip2.doc`, p. 194 | `claim.A04` |
| `fortrenge` | crowd out | `samgrip2.doc`, p. 96 | `claim.S10` |
| `frikonkurranse` | free competition | `samgrip2.doc`, p. 194 | `claim.A04` |
| `full sysselsetting` | full employment | `samgrip2.doc`, p. 95 | `checks.fullEmployment`, `group.capacity`, `claim.S02`, `claim.S16`, `claim.S17` |
| `gjennomsnittskostnad` | average cost | `samgrip2.doc`, p. 111 | `walk.meet.term` |
| `grasrota` | the grassroots | `samgrip2.doc`, p. 105 | `claim.S17`, `claim.A03`, `claim.A07` |
| `høyrentepolitikk` | high-interest-rate policy | `samgrip2.doc`, p. 104 | `claim.S09` |
| `inflasjonen` | inflation | `samgrip2.doc`, p. 101 | `claim.S07`, `claim.A06` |
| `inntektsfordelingen` | the distribution of income | `samgrip2.doc`, p. 105 | `claim.S16` |
| `inntektsoverføringer` | income transfers | `samgrip2.doc`, p. 105 | `claim.S17` |
| `inntektspolitikk` | incomes policy | `samgrip2.doc`, p. 103 | `claim.S06` |
| `investeringer` | investment | `samgrip2.doc`, p. 98 | `claim.R01` |
| `kapitalintensiviteten` | capital intensity | `samgrip2.doc`, p. 101 | `claim.S07` |
| `kapitalkostnadene` | capital costs | `samgrip2.doc`, p. 104 | `claim.S08`, `claim.R02` |
| `kjøpekraft` | purchasing power | `samgrip2.doc`, p. 44 | `claim.A03` |
| `knivseggsproblemet` | the knife-edge problem | `samgrip2.doc`, p. 95 | `claim.S02` |
| `konsumprisindeks` | consumer price index | `samgrip2.doc`, p. 101 | `claim.A06` |
| `konsumtilbøyelighet` | propensity to consume | `samgrip2.doc`, p. 99 | `warning.propensities-above-one.text`, `claim.S17` |
| `ledig kapasitet` | idle capacity | `samgrip2.doc`, p. 104 | `claim.S17` |
| `lønn` | wage | `samgrip2.doc`, p. 101 | `warning.negative-wage.title`, `claim.S03`, `claim.R02` |
| `markedsmakt` | market power | `samgrip2.doc`, p. 102 | `claim.S04`, `claim.S06`, `claim.S16`, `claim.R01`, `claim.A02` |
| `markedsmaktkoeffisient` | market-power coefficient | `samgrip2.doc`, p. 102 | `claim.S04` |
| `monopoler` | monopolies | `samgrip2.doc`, p. 194 | `claim.A04` |
| `multiplikator` | multiplier | `samgrip2.doc`, p. 96 | `error.near-zero-multiplier-divisor`, `warning.propensities-above-one.text`, `claim.S10`, `fact.paradigm.insider` |
| `oligopoler` | oligopolies | `samgrip2.doc`, p. 194 | `claim.A04` |
| `omsetningen` | turnover | `samgrip2.doc`, p. 103 | `claim.S03` |
| `overbygningene` | the extensions built on the basic model | `samgrip2.doc`, p. 94 | `claim.S01` |
| `plutarki` | plutarchy | `samgrip2.doc`, p. 29 | `claim.A01` |
| `prisnivået` | the price level | `samgrip2.doc`, p. 95 | `claim.S02`, `claim.S07` |
| `profitt` | profit | `samgrip2.doc`, p. 103 | `claim.S03`, `walk.why.less`, `walk.why.more` |
| `profittmarginen` | the profit margin | `samgrip2.doc`, p. 101 | `claim.S04`, `claim.S05`, `claim.R02`, `claim.R03`, `fact.paradigm.academic`, `xp.paradigm.academic.own`, `walk.meet.fact`, `walk.meet.term`, `walk.predict.question`, `walk.same.right` |
| `prosentpoeng` | percentage point | `samgrip2.doc`, p. 106 | `walk.predict.question`, `walk.run.lower` |
| `realkapital` | real capital | `samgrip2.doc`, p. 101 | `claim.R01`, `fact.paradigm.academic`, `xp.paradigm.academic.own` |
| `reallønnen` | the real wage | `samgrip2.doc`, p. 103 | `claim.S11` |
| `realrente` | real interest rate | `samgrip2.doc`, p. 103 | `claim.S11` |
| `regnskapsmessige sammenhenger` | accounting relations | `samgrip2.doc`, p. 104 | `claim.S01` |
| `rente` | interest rate | `samgrip2.doc`, p. 101 | `scenario.higherRate`, `scenario.higherRateInvestment`, `study.default`, `claim.S03`, `claim.S07` |
| `resesjonsproblemet` | the recession problem | `samgrip2.doc`, p. 94 | `claim.S18` |
| `ringvirkningene` | ripple effects | `samgrip2.doc`, p. 96 | `claim.S10` |
| `skalakoeffisient` | scale coefficient | `samgrip2.doc`, p. 102 | `claim.S04` |
| `stordriftsfordeler` | economies of scale | `samgrip2.doc`, p. 103 | `claim.S05` |
| `styringsrente` | policy rate | `samgrip2.doc`, p. 104 | `claim.S08` |
| `svekket konkurranse` | weaker competition | `samgrip2.doc`, p. 103 | `claim.S05` |
| `sysselsettingen` | employment | `samgrip2.doc`, p. 95 | `warning.unemployment-below-zero.text`, `claim.S03`, `claim.R02`, `xp.paradigm.academic.own` |
| `sysselsettings-relasjonen` | the employment relation | `samgrip2.doc`, p. 103 | `xp.paradigm.academic.title` |
| `tilbudssiden` | the supply side | `samgrip2.doc`, p. 129 | `claim.S18` |
| `toppen av pyramiden` | the top of the pyramid | `samgrip2.doc`, p. 105 | `claim.S17` |
| `total etterspørsel nominelt` | total nominal demand | `samgrip2.doc`, p. 95 | `claim.S02` |
| `virkemidler` | measures, instruments | `samgrip2.doc`, p. 94 | `claim.S18`, `xp.goal.academic.title` |
| `økonomisk demokrati` | economic democracy | `samgrip2.doc`, p. 93 | `claim.A07` |

## Unsourced terms
For the maintainer. These are words the app needs that are not word for word in either source. None of them is marked as sourced: each is part of a draft in `no.json` and shows with a dotted underline. Where a word is wrong, say what it should be.

### Model terms in another form than the source
| Norwegian in the app | English | Nearest source wording | For example in |
|---|---|---|---|
| `nettoproduktet (verdi)` | nominal net product | `Nettoprodukt (verdi):` (cell A50) and `nettoproduktet` (cell A53). Neither source has a word for *nominal* here. Not in the note. | `xp.paradigm.academic.own` |
| `arbeidsgodtgjørelsen` | the labour cost | `ARBEIDSGODTGJØRELSE` (cell B9), in capitals and without the article. Not in the note, which says *lønn* and *lønnskostnader* (p. 101). | `fact.paradigm.academic` |
| `avkastningsraten på realkapital` | the return on real capital | `AVKASTNINGSRATE PÅ REALKAPITAL` (cell B27), in capitals and without the article. Not in the note, which says *renten* (p. 101). | `claim.R01` |
| `marginal konsumtilbøyelighet` | marginal propensity to consume | `MARGINAL KONSUMTILBØYELIGHET` (cell B29), in capitals. The note has *konsumtilbøyelighet* without *marginal* (p. 99). | `warning.propensities-above-one.text` |
| `marginal importtilbøyelighet` | marginal propensity to import | `MARGINAL IMPORTTILBØYELIGHET` (cell B30), in capitals. Not in the note. | `warning.propensities-above-one.text` |
| `tilbøyelighetene` | the propensities | The note has *tilbøyelighet*, singular (p. 105). | `warning.propensities-above-one.title` |
| `fast import` | fixed imports | `FAST IMPORT` (cell B25), in capitals. Not in the note. | `warning.negative-imports.text` |
| `årsverk` | work-year | In the workbooks (cell B7 and others). Not in the note. Sourced as a unit; listed here because it also appears in draft sentences. | `xp.paradigm.public.own` |
| `basisår for priser` | price base year | `Basisår` (cell B5 in NBM2). *for priser* is added. Not in the note. | `xp.compare.academic.own` |
| `virkemiddel` | instrument | The note has the plural *virkemidler* (p. 94), for policy measures. The app also uses it for the input that goal seek may change. | `goalError.no-effect` |

### Words with no source
| Norwegian in the app | English | Used for | What the sources have | For example in |
|---|---|---|---|---|
| `paradigme` | Paradigm | The app's word for a baseline economy | The note has it only in *paradigme-skifte* (p. 25). | `screen.paradigm` |
| `scenario` | Scenario | The app's word for a set of changes | The note has *scenario* (p. 105), for a possible course of events rather than a set of changes. | `screen.scenario` |
| `sammenligning` | Comparison | The app's word for a side-by-side view | The note has it as an ordinary word (p. 321), not as this. | `screen.compare` |
| `studie` | Study | The app's word for a saved bundle | Not found. | `screen.study` |
| `målsøking` | Goal seek | Screen name | Not found. | `screen.goal` |
| `følsomhet`, `følsomhetsanalyse` | Sweep, sensitivity | Screen name and explanations | Not found. | `screen.sweep` |
| `balansekontroller` | Balance checks | Heading | Not found. | `checks.title` |
| `inndata`, `inndataverdi` | inputs, input value | Headings and sentences | Not found. The note says *eksogene* (p. 104) of variables given from outside. The workbooks mark inputs with `<--` and have no word for them. | `group.inputs` |
| `feltliste` | field list | Heading | Not found. | `fields.title` |
| `identitetscellene` | identity-display cells | Note under the field list | Not found. | `fields.note` |
| `invers kjøring`, `kjøring forover` | inverse run, forward run | Goal seek | Not found. | `goal.inverse` |
| `mrd. kr` | NOK bn | Unit of money on screen | The abbreviation is not found. The note writes *milliarder kr* (p. 106), the workbooks `Kr`. | `unit.money` |
| `{year}-kr` | {year} NOK | Unit of amounts in base-year prices | The workbooks write `BasisårKr`. | `unit.baseMoney` |
| `som merket, se funn 1 i spesifikasjonen` | as labelled, see spec finding 1 | Unit of C39 and C40, whose workbook units are in question | The workbooks write `Årsverk/BasisårKr direkte endring` (D39) and `Årsverk/Mill.BasisårKr` (D40). | `unit.effect` |
| `økt direkte etterspørsel` | additional direct demand | Balance check 3 | The workbooks have the shortfall, `Direkte etterspørselssvikt` (cell A57). Not in the note. | `checks.fullEmploymentNote` |
| `tak for sysselsettingen` | capacity ceiling | A warning | Neither source names this. | `warning.unemployment-below-zero.text` |
| `reelle beløp` | real amounts | An explanation | The phrase is not found. | `xp.compare.academic.own` |
| `konkurransetesten` | the competition test | The app's name for the walkthrough | Not found. | `walk.title` |
| `konkurransetiltak`, `sektorvekter`, `kostnadsdata` | competition measure, sector weights, cost data | A claim from the NBM report | Not found. | `claim.R03` |
| `husholdningenes forbruk` | household spending | A claim from the NBM report | The phrase is not found. | `claim.R01` |
| `økonomisk plutarki` | economic plutarchy | A term of αναρχία.ελ | The note has *plutarki* (p. 29), not the phrase. | `claim.A01` |
| `kapitalkonsentrasjon` | concentration of capital | A term of αναρχία.ελ | Not found. | `claim.A02` |
| `markedsreguleringer` | market regulations | A term of αναρχία.ελ | Not found. | `claim.A05` |
| `politisk-administrativ autonomi` | political-administrative autonomy | A term of αναρχία.ελ | The note has *autonomi* (p. 30), not the phrase. | `claim.A07` |

### Where the two languages name a result differently
The Norwegian is the workbook's label and the English is from the NBM report or the model spec, so neither has been changed here. You may want to look at them together.

| Cell | Norwegian label | Literally | English name in the app |
|---|---|---|---|
| C52 | `Arbeidsledighetens kostnad` | The cost of unemployment | Value of unused capacity (report p. 4) |
| C57 | `Direkte etterspørselssvikt` | Direct demand shortfall | Direct demand needed for full employment (report p. 8) |
| C58 | `Totalt konsum` | Total consumption | Private and public consumption (report p. 4) |
| C60 | `Realinntekt pr capita` | Real income per capita | Income per resident (labelled “real”, computed nominal) ⚑. See finding 2 in [`model-spec.md`](model-spec.md#findings-for-review). |
