# Glossary

Where the Norwegian in the app comes from: each Norwegian model term, its English name, and its source as a workbook cell or a page of `samgrip2.doc`. Words that have no source are in their own section at the end, with the reason for each translation: [Unsourced terms](#unsourced-terms).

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
| `field.C53` | `Prisnivå for nettoproduktet` | Price level of the net product | A53 | p. 95 *Prisnivået* (of GDP there) |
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
| `arbeidsledighetsrate` | rate of unemployment | `samgrip2.doc`, p. 103 | `claim.S06`, `fact.paradigm.insider`, `fact.scenario.insider` |
| `arbeidsplass` | job, workplace | `samgrip2.doc`, p. 103 | `claim.S03`, `walk.meet.text`, `walk.why.title`, `walk.done.text` |
| `arbeidsproduktivitet` | labour productivity | `samgrip2.doc`, p. 95 | `claim.S02`, `claim.R02` |
| `arbeidsstyrke` | labour force | `samgrip2.doc`, p. 95 | `warning.unemployment-below-zero.text`, `claim.S02`, `fact.overCapacity`, `fact.paradigm.academic` |
| `autonomi` | autonomy | `samgrip2.doc`, p. 30 | `claim.A07` |
| `basis-samgripingsmodellen` | the basic Cogrips model | `samgrip2.doc`, p. 105 | `claim.S01` |
| `bruttorealinvestering` | gross real investment | `samgrip2.doc`, p. 96 | `warning.negative-investment.text` |
| `eksogene` | exogenous (variables) | `samgrip2.doc`, p. 104 | `claim.S14` |
| `eksogent og endogent` | exogenous and endogenous | `samgrip2.doc`, p. 104 | `claim.S12` |
| `etterspørselen` | demand | `samgrip2.doc`, p. 98 | `claim.S08`, `claim.R02` |
| `etterspørselssiden` | the demand side | `samgrip2.doc`, p. 104 | `claim.S18` |
| `faste priser` | constant prices | `samgrip2.doc`, p. 183 | `xp.compare.academic.own` |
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
| `lønn` | wage | `samgrip2.doc`, p. 101 | `warning.negative-wage.title`, `claim.S03` |
| `markedsmakt` | market power | `samgrip2.doc`, p. 102 | `claim.S04`, `claim.S06`, `claim.S16`, `claim.R01`, `claim.A02` |
| `markedsmaktkoeffisient` | market-power coefficient | `samgrip2.doc`, p. 102 | `claim.S04` |
| `monopoler` | monopolies | `samgrip2.doc`, p. 194 | `claim.A04` |
| `multiplikator` | multiplier | `samgrip2.doc`, p. 96 | `error.near-zero-multiplier-divisor`, `warning.propensities-above-one.text`, `claim.S10`, `fact.paradigm.insider` |
| `oligopoler` | oligopolies | `samgrip2.doc`, p. 194 | `claim.A04` |
| `omsetningen` | turnover | `samgrip2.doc`, p. 103 | `claim.S03` |
| `overbygningene` | the extensions built on the basic model | `samgrip2.doc`, p. 94 | `claim.S01` |
| `overveltes` | be passed on in prices | `samgrip2.doc`, p. 101 | `claim.R03` |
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
| `scenarier` | scenarios | `samgrip2.doc`, p. 97 | `compare.title`, `scenario.none`, `paradigm.delete.noScenarios`, `claim.S14`, `claim.S15` |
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
Words the app needs that are not word for word in a workbook or in the seminar note. Each is translated from the terminology of the subject: Frisch's and Østmoe's usage first, then Statistics Norway's and other standard Norwegian usage, and the etymology where that is what decides. They appear in draft text, with a dotted underline until that text is approved.

References for the choices:
- Petter Jakob Bjerve, [The influence of Ragnar Frisch on macroeconomic planning and policy in Norway](https://www.ssb.no/histstat/doc/doc_199510.pdf), Statistics Norway, Documents 95/10
- [Ragnar Frisch](https://snl.no/Ragnar_Frisch), Store norske leksikon
- [Begreper i nasjonalregnskapet](https://www.ssb.no/nasjonalregnskap-og-konjunkturer/metoder-og-dokumentasjon/begreper-i-nasjonalregnskapet), Statistics Norway
- [Bruk Målsøking](https://support.microsoft.com/nb-no/excel/use-goal-seek-to-find-the-result-you-want-by-adjusting-an-input-value), Microsoft Excel help in Norwegian
- [Eksport av tekstfiler](https://help.libreoffice.org/latest/nb/text/shared/00/00000207.html), LibreOffice help in Norwegian

### Model and economic terms
| Norwegian in the app | English | Why this word | For example in |
|---|---|---|---|
| `nominelle nettoproduktet` | nominal net product | The workbook's `Nettoprodukt (verdi)` (A50), as it is said in a sentence. Østmoe: *nominelt* means *i løpende priser*, at current prices (p. 96). | `xp.paradigm.academic.own` |
| `arbeidsgodtgjørelsen` | the labour cost | The workbook's term (B9), with the article. Østmoe writes *lønn* and *lønnskostnader* (p. 101). | `fact.paradigm.academic` |
| `lønnskostnaden per årsverk` | the annual labour cost | The maintainer's wording for the workbook's term (B9) in a sentence. Østmoe has *lønnskostnader* (p. 101), and *per årsverk* says that it is the cost of one work-year. | `claim.R02` |
| `avkastningsraten på realkapital` | the return on real capital | The workbook's term (B27), with the article. Østmoe writes *renten* (p. 101). | `claim.R01` |
| `marginale konsumtilbøyeligheten` | the marginal propensity to consume | The workbook's term (B29), inflected. Østmoe has *konsumtilbøyelighet* (p. 99). *Tilbøyelighet* is a leaning towards something, the same image as Latin *propensio*. | `warning.propensities-above-one.text` |
| `marginale importtilbøyeligheten` | the marginal propensity to import | The workbook's term (B30), inflected, and formed like the one above. | `warning.propensities-above-one.text` |
| `faste importen` | fixed imports | The workbook's term (B25), inflected. Keynesian texts also say *autonom import*. | `warning.negative-imports.text` |
| `virkemiddel` | instrument | Frisch's own word: *Prinsipiell diskusjon om makroøkonomiske virkemidler* (1962, listed in Bjerve). Østmoe has it too (p. 94). | `goalError.no-effect` |
| `målvariabelen` | the target variable | The counterpart of *virkemiddel* in the theory of economic policy. Frisch wrote of *målsettingsfunksjoner*, objective functions. | `goalError.target-undefined` |
| `inndatavariabel` | input variable | *Inndata* is input, as in Excel's Norwegian. An *inndatavariabel* is the quantity that can vary; an *inndataverdi* is one value of it. | `sweep.title` |
| `definisjonssammenhenger` | identities | Statistics Norway's word for relations that are true by definition. Østmoe: *definisjons- og regnskapsmessige sammenhenger*. Frisch's *økosirk* system is built of them. | `fields.note` |
| `atferdsrelasjon` | behavioural relation | The econometric counterpart of an identity: how people or firms react, which has to be estimated and can be wrong. Standard in Norwegian macro modelling. | `claim.R01` |
| `anvendelse` | expenditure | The national-accounts word for what the product is used on, as in BNP *fra anvendelsessiden*. *Utgifter* would read as somebody's expenses. | `checks.expenditure` |
| `basisåret for prisene` | the price base year | The workbook's `Basisår` (NBM2, B5), with *for prisene* to say what it is the base of. | `file.error.csv-base-year` |
| `kapasitetsgrense` | capacity ceiling | The standard word for a level that production cannot pass. | `warning.unemployment-below-zero.text` |
| `økt direkte etterspørsel` | additional direct demand | What closes the workbook's `Direkte etterspørselssvikt` (A57), the direct demand shortfall. | `checks.fullEmploymentNote` |
| `husholdningenes konsum` | household spending | National accounts say *konsum i husholdninger*. *Forbruk* is the everyday word. | `claim.R01` |
| `konkurransetiltak` | competition measure | *Tiltak*, an intervention, because that is what the NBM report means. *Mål* would be a measurement. | `claim.R03` |
| `sysselsettingsformelen` | the employment formula | The formula in the workbook’s cell for `Sysselsetting` (C44). *Formel*, because that is what a reader finds in the cell; *relasjon* is the same thing as a relation in the theory. | `claim.R02` |
| `sektorvekter` | sector weights | Index-number terminology: the weight each sector has in the total. | `claim.R03` |
| `kostnadsdata` | cost data | Standard compound. | `claim.R03` |
| `kapitalkonsentrasjon` | concentration of capital | Standard in Norwegian political economy. | `claim.A02` |
| `markedsreguleringer` | market regulations | Standard compound. | `claim.A05` |
| `nødvendighetsvarer` | necessities | Consumer theory's term for goods that take a smaller share of income as income rises, as opposed to luxury goods. | `claim.A06` |
| `økonomisk plutarki` | economic plutarchy | Greek *ploutos*, wealth, and *-archia*, rule. Østmoe has *plutarki* (p. 29). *Plutokrati*, from *kratos*, is more common, but the source says plutarchy. | `claim.A01` |
| `politisk-administrativ autonomi` | political-administrative autonomy | Greek *autonomia*, self-rule. Østmoe has *autonomi* (p. 30). | `claim.A07` |

### Words of the app
| Norwegian in the app | English | Why this word | For example in |
|---|---|---|---|
| `paradigme` | Paradigm | Greek *paradeigma*, a pattern or model case. Østmoe has *paradigme-skifte* (p. 25). | `screen.paradigm` |
| `scenario` | Scenario | Italian, from Latin *scaena*, stage. The plural is *scenarier*, as Østmoe writes it. | `screen.scenario` |
| `sammenligning` | Comparison | *Sammen* and *ligne*, to liken together. Built like Latin *comparatio*, from *com-* and *par*, equal. | `screen.compare` |
| `studie` | Study | Latin *studium*. In Norwegian, an investigation that is written up. | `screen.study` |
| `målsøking` | Goal seek | What Microsoft Excel calls the same function in Norwegian. | `screen.goal` |
| `følsomhetsanalyse` | Sweep, sensitivity analysis | The term for varying one assumption and reading off how the results respond. Norwegian has no word for *sweep* in this sense. | `screen.sweep` |
| `invers beregning` | inverse run | The inverse problem: from the result back to the input. | `goal.inverse` |
| `beregning forover` | forward run | The forward problem: from the input to the result. | `goal.forward` |
| `ligningsløser` | solver | *Ligning*, equation, in Østmoe's spelling, and *løser*, solver. | `xp.goal.insider.title` |
| `balansekontroller` | Balance checks | Checks that the two sides of an account balance. | `checks.title` |
| `inndata` | inputs | Standard, and Excel's Norwegian. | `group.inputs` |
| `valuta` | currency | The standard word for the money of a country, from Italian *valuta*, value. *Myntenhet* is the unit that coins and notes are counted in. | `currency.label` |
| `feltliste` | field list | Standard compound. | `fields.title` |
| `mrd. kr` | NOK bn | The usual abbreviation. Østmoe writes *milliarder kr* (p. 106). | `unit.money` |
| `{year}-kr` | {year} NOK | Kroner at that year's prices. The workbooks write `BasisårKr`. | `unit.baseMoney` |
| `som oppgitt, se funn 1 i spesifikasjonen` | as labelled, see spec finding 1 | *Som oppgitt*, as stated: the workbook's own unit, which may itself be wrong. | `unit.effect` |
| `konkurransetesten` | the competition test | From the NBM report's *competition experiment*. | `walk.title` |
| `Lagre celleinnholdet som vist` | Save cell content as shown | Not ours to translate: the name of the option in LibreOffice's Norwegian export dialog, so that a reader can find it. | `paradigm.importHint` |
| `KI-assistent` | AI assistant | *KI* is *kunstig intelligens*, artificial intelligence, and is what Norwegian writes where English writes *AI*. | `guide.made.built` |
| `ligning` | Equation | In Østmoe's spelling, as in *ligningsløser*. | `eqn.summary` |
| `ledetekst` | label, in a spreadsheet | The text that says what the field beside it is: *lede*, to lead, and *tekst*. The usual word for a field label in Norwegian software. | `eqn.cells` |
| `identitetsrad` | identity row | *Identitet*, an equation that holds by definition, and *rad*, a row of a spreadsheet. The workbooks have two: rows 71 and 75. | `eqn.group` |
| `parentes slutt` | close bracket | How brackets are read aloud in Norwegian: *parentes … parentes slutt*. Only heard, by someone who has an equation read to them. | `eqn.say.brackets` |
| `hele arket` | Full sheet | *Ark*, the sheet of a spreadsheet and a sheet of paper, which is both things the printout is. INDECO's *regnearket som det er*, the spreadsheet as it is. | `study.fullSheet` |
| `modellkjernen` | the model core | *Kjerne*, kernel or core, in a compound with *modell*: the part that is exactly the workbook formulas. | `guide.made.core` |
| `flettet inn` | merged | *Å flette inn*, to braid in, is the usual Norwegian for merging a change into code. | `guide.made.review` |

### Where the two languages name a result differently
The Norwegian is the workbook's label and the English is from the NBM report or the model spec.

C52 is one quantity said two ways: `Arbeidsledighetens kostnad`, the cost of unemployment, and *Value of unused capacity*. The maintainer confirmed this on 16 December 2026, and both names stay.

The others have not been discussed:

| Cell | Norwegian label | Literally | English name in the app |
|---|---|---|---|
| C57 | `Direkte etterspørselssvikt` | Direct demand shortfall | Direct demand needed for full employment (report p. 8) |
| C58 | `Totalt konsum` | Total consumption | Private and public consumption (report p. 4) |
| C60 | `Realinntekt pr capita` | Real income per capita | Income per resident (labelled “real”, computed nominal) ⚑. See finding 2 in [`model-spec.md`](model-spec.md#findings-for-review). |
