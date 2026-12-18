# NBM model specification

The National Budgeting Model (NBM) by J. H. Østmoe, as implemented in sheet `NBM` of the three workbooks in [`data/workbooks/`](../data/workbooks/). This is the reference for the engine in `app/engine/`.

**Status:** package 1, awaiting the maintainer's approval.

## Contents

1. [Sources and method](#sources-and-method)
2. [How to read this document](#how-to-read-this-document)
3. [Summary](#summary)
4. [Inputs](#inputs)
5. [Formulas and calculated results](#formulas-and-calculated-results)
6. [Equations, one section per formula](#equations-one-section-per-formula)
7. [Evaluation](#evaluation)
8. [Differences between the three workbooks](#differences-between-the-three-workbooks)
9. [Findings for review](#findings-for-review)
10. [Norwegian terms and what could not be sourced](#norwegian-terms-and-what-could-not-be-sourced)

## Sources and method

| Short form | Source |
|---|---|
| NBM1 | [`NBM1.xls`](../data/workbooks/NBM1.xls): Norway 1990, 1985 prices |
| NBM2 | [`NBM2.xls`](../data/workbooks/NBM2.xls): Norway, preliminary 2026, 2025 prices |
| NBM2025 | [`NBM2025.xls`](../data/workbooks/NBM2025.xls): Norway 2025, 2025 prices |
| R p. N | [`NBM_Economic_Report.pdf`](../sources/NBM_Economic_Report.pdf), page N. The variable table is on p. 16. |
| Seminar p. N | Østmoe, Cogripsmodel-Notatet v. 3.4, p. N ([533-page PDF edition](../sources/Cogrips_Seminar_Source.pdf) of [`samgrip2.doc`](https://www.indeco.no/archive/samgrip2.doc); see [`sources/README.md`](../sources/README.md)) |

Cell contents, formulas, defined names and stored results were read directly from the BIFF8 records of the `.xls` files. As a check, all 45 numeric formulas were re-evaluated in JavaScript from the non-formula cells alone: **all 135 results (45 × 3 workbooks) are bit-for-bit identical to the values Excel stored in the files.**

## How to read this document

- **Norwegian labels** are copied character for character from the workbook cell named next to them, including capitals, spacing and typos.
- **Name in file** is the defined name that the workbooks themselves give the cell (the same 33 cell names in all three files). Not every cell has one.
- **English names** carry their source (`R p. N`). Names marked ⚑ are not in any source and were written for this spec.
- **Values** are the stored IEEE 754 doubles, printed with enough digits to round-trip. They are not rounded.
- **Money** is in NOK (`Kr`), not thousands or billions. **Base-year NOK** (`BasisårKr`) means 1985 kroner in NBM1 and 2025 kroner in NBM2 and NBM2025. **Work-years** are `Årsverk`.
- **Rates and margins** are stored as fractions (0.06 = 6%). Cells whose label says `%` (C43, C46, C63) are stored as percentages (11.3 = 11.3%).
- In equations, **c** is the marginal propensity to consume (A29) and **b** the marginal propensity to import (A30).
- **Report equation** is an equation that the NBM report gives for the cell, written in cell addresses, with its page. The report prints its equations with names for the variables. *In words* means that the report states it in a sentence and does not set it out as an equation. Some have other terms than the workbook formula and come to the same number.

## Summary

| | NBM1 | NBM2 | NBM2025 |
|---|---:|---:|---:|
| Cells marked `<--` | 20 | 19 | 20 |
| … of which economic inputs | 19 | 19 | 19 |
| Formulas | 48 | 48 | 48 |
| … numeric results | 45 | 45 | 45 |
| … text results (B3, B14, C59) | 3 | 3 | 3 |
| Formulas that differ from NBM1 | – | 0 | 0 |

The twentieth `<--` cell is the year in A5, which no formula reads. NBM2 does not mark it.

## Inputs

| Cell | Name in file | Norwegian label, as written | English name | Name source | Unit, as written | Unit, English | NBM1 | NBM2 | NBM2025 |
|---|---|---|---|---|---|---|---:|---:|---:|
| A5 |  | `<-- PERIODE (Basisår 1985)` (B5; NBM2: `Basisår`, no `<--`) | Accounting year | R p. 14 | – | year ⚑ | 1990 | 2026 | 2025 |
| A6 | `N_POP` | `<-- POPULASJONEN (Antall innbyggere)` (B6) | Population | R p. 14 | `Antall innbyggere` | residents | 4249817 | 5650000 | 5627400 |
| A7 | `N_FULL` | `<-- ARBEIDSSTYRKEN (Årsverk)` (B7) | Labour force | R p. 14 | `Årsverk` | work-years | 2142000 | 2802000 | 2760000 |
| A8 | `A_LITEN` | `<-- ARBEIDSPRODUKTIVITET (NETTO) (BasisårKr/årsverk)` (B8) | Net labour productivity | R p. 14 | `BasisårKr/årsverk` | base-year NOK per work-year | 235450 | 1713880 | 1696911 |
| A9 | `WAGES` | `<-- ARBEIDSGODTGJØRELSE (L¢nnskost i Kr/årsverk)` (B9) | Annual labour cost | R p. 14 | `L¢nnskost i Kr/årsverk` | NOK per work-year | 191519 | 936308 | 896847 |
| A10 | `R_V` | `<-- NETTO EKSTERNE OVERFØRINGER, RENTER O.L. (Kr)` (B10) | Net external transfers, interest and similar flows | R p. 14 | `Kr` | NOK | -25432000000 | 175000000000 | 154000000000 |
| A11 | `T_NETTO` | `<-- OFF.DISP.INNTEKT (T=skatt&avgift-overføringer&subsidier o.a)(Kr)` (B11) | Public disposable income (T) | R p. 14 | `Kr` | NOK | 168272000000 | 1985000000000 | 1918753000000 |
| A12 | `C_OFF` | `<-- (1) OFFENTLIG KONSUM (Kr)` (B12) | Public consumption | R p. 14 | `Kr` | NOK | 139291000000 | 1315000000000 | 1254975000000 |
| A14 | `C_NULLPRIVAT` | `<-- (3) FAST PRIVAT KONSUM (kr)` (B14) | Fixed private consumption | R p. 14 | `kr` | NOK | 75792400000.00009 | 427401600000 | 445500500000 |
| A17 | `I_OFF` | `<-- (1) OFFENTLIG BRUTTO REALINVESTERING - FAST KAPITAL (Kr)` (B17) | Public gross fixed investment | R p. 14 | `Kr` | NOK | 21506000000 | 315000000000 | 305000000000 |
| A18 | `I_PRIV` | `<-- (2) PRIVAT BRUTTO REALINVESTERING - FAST KAPITAL (Kr)` (B18) | Private gross fixed investment | R p. 14 | `Kr` | NOK | 107108000000 | 1015000000000 | 979386000000 |
| A19 | `I_LAGER` | `<-- (3) LAGERENDRING - INVESTERING I FLYTENDE REALKAPITAL (Kr)` (B19) | Inventory accumulation | R p. 14 | `Kr` | NOK | 16004000000 | 45820000000 | -19026000000 |
| A20 | `D_SLIT` | `<-- (4) KAPITALSLIT/DEPRESIERING (Kr)` (B20) | Depreciation | R p. 14 | `Kr` | NOK | 99802000000 | 1085000000000 | 1039296000000 |
| A22 | `K_REAL` | `<-- REALKAPITAL [Tomter, anlegg, byggverk, utstyr o.l] (Kr)` (B22) | Real capital stock, at money value | R p. 14 | `Kr` | NOK | 2570000000000 | 18796618000000 | 18112092000000 |
| A23 | `A_STOR` | `<-- EKSPORT (Kr)` (B23) | Exports | R p. 14 | `Kr` | NOK | 291401000000 | 2599762000000 | 2511847000000 |
| A25 | `B_FAST` | `<-- (2) FAST IMPORT (Kr)` (B25) | Fixed imports | R p. 14 | `Kr` | NOK | 28475000000 | 3336200000 | 11032800000 |
| A27 | `RENTE` | `<-- RENTE/AVKASTNINGSRATE PÅ REALKAPITAL (Nominelt i % p.a/100)` (B27) | Nominal annual return on capital | R p. 14 | `Nominelt i % p.a/100` | fraction per year (0.06 = 6%) | 0.06 | 0.0423 | 0.0429 |
| A28 | `M_PROFIT` | `<-- PROFITTMARGIN = MARKEDSMAKT + SKALAKOEFFISIENT (Ubenevnt)` (B28) | Aggregate profit margin | R p. 14 | `Ubenevnt` | fraction | 0.0874576 | 0.2977 | 0.2977343506 |
| A29 | `C_MARG` | `<-- (c) MARGINAL KONSUMTILBØYELIGHET (Ubenevnt)` (B29) | Marginal propensity to consume (c) | R p. 14 | `Ubenevnt` | NOK per NOK | 0.7 | 0.7 | 0.7 |
| A30 | `B_MARG` | `<-- (b) MARGINAL IMPORTTILBØYELIGHET (Ubenevnt)` (B30) | Marginal propensity to import (b) | R p. 14 | `Ubenevnt` | NOK per NOK | 0.4 | 0.4 | 0.4 |

One further constant belongs to the period heading and is not marked as an input:

| Cell | Label | English name | Name source | NBM1 | NBM2 | NBM2025 |
|---|---|---|---|---:|---:|---:|
| C5 | none of its own (see B5) | Price base year | R p. 9 | – | 2025 | 2025 |

No formula reads A5 or C5. They describe the data set and do not affect any result.

## Formulas and calculated results

All 48 formula cells in sheet order. For A-column cells the label is in column B of the same row; for C-column cells the label is in column A and the unit in column D; the cells in rows 71 and 75 are labelled by a heading row above and a unit row below.

| Cell | Name in file | Norwegian label, as written | English name | Name source | Unit, as written | Unit, English | NBM1 | NBM2 | NBM2025 |
|---|---|---|---|---|---|---|---:|---:|---:|
| [B3](#b3) |  | – | Separator line | ⚑ | – | text | text | text | text |
| [A13](#a13) |  | `    (2) T's REDUKSJON AV PRIVAT KONSUM (Kr)` (B13) | Reduction of private consumption from public disposable income | ⚑ | `Kr` | NOK | 117790400000 | 1389500000000 | 1343127100000 |
| [B14](#b14) |  | – | Label of input A14 | ⚑ | – | text | text | text | text |
| [A15](#a15) |  | `    (4) EFFEKT PÅ PRIVAT KONSUM AV EKSTERNE OVERFØRINGER, RENTER O.L. (Kr)` (B15) | Effect of external flows on private consumption | ⚑ | `Kr` | NOK | -17802400000 | 122499999999.99998 | 107800000000 |
| [A16](#a16) | `C_NULL` | `    SAMLET INNTEKTSUAVHENGIG KONSUM (1-2+3+4) (Kr)` (B16) | Income-independent consumption | R p. 2 | `Kr` | NOK | 79490600000.00009 | 475401600000 | 465148400000 |
| [A21](#a21) | `I_REAL` | `    NETTOREALINVESTERING I ALT (1+2+3-4) (Kr)` (B21) | Net real investment | R p. 2 | `Kr` | NOK | 44816000000 | 290820000000 | 226064000000 |
| [A24](#a24) |  | `    (1) EFFEKT PÅ IMPORTEN AV EKSTERNE OVERFØRINGER, RENTER O.L. (Kr)` (B24) | Effect of external flows on imports | R p. 2 | `Kr` | NOK | -10172800000 | 70000000000 | 61600000000 |
| [A26](#a26) | `B_NULL` | `    SAMLET INNTEKTSUAVHENGIG IMPORT (1+2) (Kr)` (B26) | Income-independent imports | R p. 2 | `Kr` | NOK | 18302200000 | 73336200000 | 72632800000 |
| [A31](#a31) | `C_IMARG` | `    (c-b) MARGINAL NETTO INTERN INNKJØPSTILBØYELIGHET (Ubenevnt)` (B31) | Marginal net domestic purchasing propensity | ⚑ | `Ubenevnt` | NOK per NOK | 0.29999999999999993 | 0.29999999999999993 | 0.29999999999999993 |
| [C35](#c35) | `K_LITEN` | `Kapitalintensivitet; K/N:` (A35) | Capital intensity (K/N) | R p. 16 | `Kr/årsverk` | NOK per work-year | 1352689.9545892416 | 7016281.37781346 | 6872617.8419274585 |
| [C36](#c36) |  | `Realkapital neste periode:` (A36) | Capital stock next period | R p. 5 | `Kr` | NOK | 2614816000000 | 19087438000000 | 18338156000000 |
| [C37](#c37) |  | `Multiplikator:` (A37) | Demand multiplier | R p. 15 | `Ubenevnt forholdstall` | ratio | 1.4285714285714284 | 1.4285714285714284 | 1.4285714285714284 |
| [C38](#c38) |  | `Avansesats:` (A38) | Price-to-average-cost ratio | R p. 3 | `Ubenevnt forholdstall` | ratio | 1.0958394919512782 | 1.4238929232521715 | 1.423962571506064 |
| [C39](#c39) |  | `Sysselsettingseffekt:` (A39) | Employment effect | ⚑ | `Årsverk/BasisårKr direkte endring` | as labelled: work-years per base-year NOK; see finding 1 | 4.780805708903172e-06 | 8.136310091734146e-07 | 8.418658542114718e-07 |
| [C40](#c40) |  | `Omregnet pr million:` (A40) | Employment effect per million | ⚑ | `Årsverk/Mill.BasisårKr` | as labelled: work-years per million base-year NOK; see finding 1 | 4.780805708903172 | 0.8136310091734146 | 0.8418658542114718 |
| [C42](#c42) |  | `Antall tærende:` (A42) | Residents not counted in employment | ⚑ | `Antall personer` | persons | 2349898.9949310506 | 2970999.97308578 | 2992000.736344686 |
| [C43](#c43) |  | `Tærende i %:` (A43) | Residents not counted in employment, % of population | ⚑ | `% av befolkningen` | % of population | 55.29412195704075 | 52.584070320102306 | 53.168439001042856 |
| [C44](#c44) | `N_SYS` | `Sysselsetting:` (A44) | Employment | R p. 4 | `Årsverk` | work-years | 1899918.0050689494 | 2679000.02691422 | 2635399.263655314 |
| [C45](#c45) |  | `Arbeidsledighet:` (A45) | Unemployment | R p. 4 | `Årsverk` | work-years | 242081.99493105058 | 122999.97308578016 | 124600.73634468578 |
| [C46](#c46) |  | `Arbeidsledighet i %:` (A46) | Unemployment rate | R p. 4 | `% av arbeidsstyrken` | % of labour force | 11.301680435623275 | 4.389720666872954 | 4.51451943277847 |
| [C47](#c47) | `R_FULL` | `Produksjonskapasitet (volum):` (A47) | Production capacity (volume) | ⚑ | `BasisårKr (cet. par)` | base-year NOK | 504333900000 | 4802291760000 | 4683474360000 |
| [C48](#c48) | `R_LEDIG` | `Ledig kapasitet (volum):` (A48) | Unused capacity (volume) | R p. 4 | `BasisårKr ` | base-year NOK | 56998205706.51587 | 210807193872.25684 | 211436360111.39746 |
| [C49](#c49) |  | `Produksjonskapasitet (verdi):` (A49) | Production capacity (value) | ⚑ | `Kr ` | NOK | 640059476648.7666 | 4919745065915.976 | 4683474360116.664 |
| [C50](#c50) | `R_REAL` | `Nettoprodukt (verdi):` (A50) | Nominal net product | R p. 4 | `Kr ` | NOK | 567722000000.0001 | 4703782000000 | 4472038000000 |
| [C51](#c51) | `R_VOL` | `Nettoprodukt (volum):` (A51) | Real net product | R p. 4 | `BasisårKr` | base-year NOK | 447335694293.48413 | 4591484566127.743 | 4472037999888.603 |
| [C52](#c52) |  | `Arbeidsledighetens kostnad:` (A52) | Value of unused capacity | R p. 4 | `Kr (Etterspørselssvikt, cet.par)` | NOK | 72337476648.76648 | 215963065915.97656 | 211436360116.66504 |
| [C53](#c53) | `PRIS` | `Prisnivå for nettoproduktet:` (A53) | Price level of the net product | R p. 5 | `Kr/BasisårKr` | NOK per base-year NOK | 1.2691184880666688 | 1.0244577613743269 | 1.0000000000249099 |
| [C54](#c54) | `B_STOR` | `Import:` (A54) | Imports | R p. 4 | `Kr` | NOK | 245391000000.00006 | 1954849000000 | 1861448000000 |
| [C55](#c55) |  | `Handelsbalanse:` (A55) | Trade balance | R p. 4 | `Kr` | NOK | 46009999999.99994 | 644913000000 | 650399000000 |
| [C56](#c56) |  | `Netto finansinvestering:` (A56) | Net financial investment abroad | R p. 4 | `Kr` | NOK | 20577999999.99994 | 819913000000 | 804399000000 |
| [C57](#c57) |  | `Direkte etterspørselssvikt:` (A57) | Direct demand needed for full employment | R p. 8 | `Kr (Aktivitetskorrigert)` | NOK | 35564715799.5506 | 114788695941.90538 | 111387275853.23038 |
| [C58](#c58) | `C_TOTAL` | `Totalt konsum:` (A58) | Private and public consumption | R p. 4 | `Kr` | NOK | 476896000000.0002 | 3768049000000 | 3595575000000 |
| [C59](#c59) |  | – | Separator line | ⚑ | – | text | text | text | text |
| [C60](#c60) |  | `Realinntekt pr capita:` (A60) | Income per resident (labelled “real”, computed nominal) | ⚑ | `Kr/person ` | NOK per resident | 133587.3991750704 | 832527.7876106194 | 794689.9100828092 |
| [C61](#c61) |  | `Nettoprodukt, vol. pr capita:` (A61) | Real net product per resident | R p. 5 | `BasisårKr/person` | base-year NOK per resident | 105259.98985214754 | 812652.1355978305 | 794689.9100630134 |
| [C62](#c62) |  | `Arbeidsinntekt/kost:` (A62) | Labour costs | R p. 3 | `Kr ` | NOK | 363870396412.8001 | 2508369157199.9995 | 2363549923411.4775 |
| [C63](#c63) |  | `Arbeidsinntekt/kost i %: ` (A63) | Labour share | R p. 3 | `% av NNP i Kr` | % of nominal net product | 64.09305899943986 | 53.32664560559991 | 52.85174060263972 |
| [C64](#c64) |  | `Disponibel inntekt:` (A64) | National disposable income | R p. 2 | `Kr ` | NOK | 542290000000.0001 | 4878782000000 | 4626038000000 |
| [C65](#c65) |  | `Privatdisponibel inntekt:` (A65) | Private disposable income | R p. 2 | `Kr ` | NOK | 374018000000.0001 | 2893782000000 | 2707285000000 |
| [C66](#c66) | `C_PRIV` | `Privat konsum:` (A66) | Private consumption | R p. 4 | `Kr` | NOK | 337605000000.0002 | 2453049000000 | 2340600000000 |
| [C67](#c67) |  | `Privat konsum pr capita:` (A67) | Nominal private consumption per resident | R p. 5 | `Kr/person` | NOK per resident | 79439.8911764907 | 434167.9646017699 | 415929.203539823 |
| [A71](#a71) |  | `(*)      SYSSELSETTING =                            TOTAL ETTERSPØRSEL/PRISNIVÅ*PRODUKTIVITET` (A70) | Employment (identity display) | R p. 4 | `Årsverk` | work-years | 1899918.0050689494 | 2679000.02691422 | 2635399.263655314 |
| [C71](#c71) |  | `(*)      SYSSELSETTING =                            TOTAL ETTERSPØRSEL/PRISNIVÅ*PRODUKTIVITET` (A70) | Nominal net product (identity display) | R p. 4 | `Kr i alt` | NOK | 567722000000.0001 | 4703782000000 | 4472038000000 |
| [D71](#d71) |  | `(*)      SYSSELSETTING =                            TOTAL ETTERSPØRSEL/PRISNIVÅ*PRODUKTIVITET` (A70) | Price level of the net product (identity display) | R p. 5 | `Kr/BasisårKr` | NOK per base-year NOK | 1.2691184880666688 | 1.0244577613743269 | 1.0000000000249099 |
| [E71](#e71) |  | `(*)      SYSSELSETTING =                            TOTAL ETTERSPØRSEL/PRISNIVÅ*PRODUKTIVITET` (A70) | Net labour productivity (identity display) | R p. 14 | `BasisårKr/Sysselsatt` | base-year NOK per work-year | 235450 | 1713880 | 1696911 |
| [A75](#a75) |  | `(**)     ARBEIDSLEDIGHETEN =                               ARBEIDSSTYRKEN - SYSSELSETTINGEN` (A74) | Unemployment (identity display) | R p. 4 | `Årsverk` | work-years | 242081.99493105058 | 122999.97308578016 | 124600.73634468578 |
| [C75](#c75) |  | `(**)     ARBEIDSLEDIGHETEN =                               ARBEIDSSTYRKEN - SYSSELSETTINGEN` (A74) | Labour force (identity display) | R p. 14 | `Årsverk` | work-years | 2142000 | 2802000 | 2760000 |
| [E75](#e75) |  | `(**)     ARBEIDSLEDIGHETEN =                               ARBEIDSSTYRKEN - SYSSELSETTINGEN` (A74) | Employment (identity display) | R p. 4 | `Årsverk` | work-years | 1899918.0050689494 | 2679000.02691422 | 2635399.263655314 |

## Equations, one section per formula

Each section gives the equation in words, the same equation in cell addresses, and the formula exactly as stored. “Seminar” says where the relation or its terms appear in the seminar note; most accounting formulas are specific to the workbook and have no counterpart there.

The equations that the app shows when **Equations** is on are read from this section: the formulas from the `As stored` lines, the report's equations from the `Report equation` lines, and the workbook's labels from the two tables above. After changing any of them, run `node tests/helpers/equations.js`. `tests/equations.test.js` fails until you have, and it also fails if a formula here does not give the value stored in the workbooks, or if a report equation does not come to the same number.

### B3

**Separator line** ⚑

A fixed row of `=` characters.

- As stored: `="==================================================================================================================="`
- Seminar: No counterpart found.
- Report: –
- Note: Layout only. Not a model result.

### A13

**Reduction of private consumption from public disposable income** ⚑

> Reduction of private consumption from public disposable income = c × Public disposable income

- Cells: `A13 = A29 × A11`
- As stored: `=$A$29*$A$11`
- Unit: NOK
- Seminar: No counterpart found.
- Report: R p. 2

### B14

**Label of input A14** ⚑

The fixed text `<-- (3) FAST PRIVAT KONSUM (kr)`.

- As stored: `="<-- (3) FAST PRIVAT KONSUM (kr)"`
- Seminar: No counterpart found.
- Report: –
- Note: The label of A14 is stored as a formula that returns a string. Not a model result.

### A15

**Effect of external flows on private consumption** ⚑

> Effect of external flows on private consumption = c × Net external flows

- Cells: `A15 = A29 × A10`
- As stored: `=$A$29*$A$10`
- Unit: NOK
- Seminar: No counterpart found.
- Report: R p. 2

### A16

**Income-independent consumption**

> Income-independent consumption = Public consumption − c × Public disposable income + Fixed private consumption + c × Net external flows

- Cells: `A16 = A12 − (A29 × A11) + A14 + (A29 × A10)`
- As stored: `=$A$12-($A$29*$A$11)+$A$14+($A$29*$A$10)`
- Unit: NOK
- Seminar: No counterpart found.
- Report: R p. 2
- Note: Equals A12 − A13 + A14 + A15, but the formula recomputes the two products and does not reference A13 or A15.

### A21

**Net real investment**

> Net real investment = Public gross fixed investment + Private gross fixed investment + Inventory accumulation − Depreciation

- Cells: `A21 = A17 + A18 + A19 − A20`
- As stored: `=$A$17+$A$18+$A$19-$A$20`
- Unit: NOK
- Seminar: p. 96, eq. (3), has public and private *gross* real investment; p. 115 uses the term `nettorealinvestering`.
- Report: R p. 2
- Report equation, p. 2, in words: `A21 = A17 + A18 + A19 − A20`

### A24

**Effect of external flows on imports**

> Effect of external flows on imports = b × Net external flows

- Cells: `A24 = A30 × A10`
- As stored: `=$A$30*$A$10`
- Unit: NOK
- Seminar: No counterpart found.
- Report: R p. 2

### A26

**Income-independent imports**

> Income-independent imports = b × Net external flows + Fixed imports

- Cells: `A26 = (A30 × A10) + A25`
- As stored: `=($A$30*$A$10)+$A$25`
- Unit: NOK
- Seminar: No counterpart found.
- Report: R p. 2
- Report equation, p. 2, in words: `A26 = A25 + A24`
- Note: Equals A24 + A25, but the formula does not reference A24.

### A31

**Marginal net domestic purchasing propensity** ⚑

> Marginal net domestic purchasing propensity = c − b

- Cells: `A31 = A29 − A30`
- As stored: `=$A$29-$A$30`
- Unit: NOK per NOK
- Seminar: No counterpart found.
- Report: R p. 2

### C35

**Capital intensity (K/N)**

> Capital intensity (K/N) = Real capital / Employment

- Cells: `C35 = A22 / C44`
- As stored: `=$A$22/$C$44`
- Unit: NOK per work-year
- Seminar: p. 101: capital intensity is real capital per employed person (`Kapitalintensiviteten er realkapital … per sysselsatt`).
- Report: R pp. 3, 10, 16
- Report equation, p. 3, in words: `C35 = A22 / C44`

### C36

**Capital stock next period**

> Capital stock next period = Net real investment + Real capital

- Cells: `C36 = (A21 + A22)`
- As stored: `=($A$21+$A$22)`
- Unit: NOK
- Seminar: p. 115: net real investment equals the increase in real capital, subject to revaluations.
- Report: R p. 5
- Note: See [finding 3](#3-c36-adds-inventory-accumulation-to-the-fixed-capital-stock).

### C37

**Demand multiplier**

> Demand multiplier = 1 / (1 − (c − b))

- Cells: `C37 = 1 / (1 − A31)`
- As stored: `=1/(1-$A$31)`
- Unit: ratio
- Seminar: p. 96 discusses the multiplier (`multiplikator`) in general and argues for a value near 1 for Norway. The formula itself is not in the seminar.
- Report: R pp. 2, 15

### C38

**Price-to-average-cost ratio**

> Price-to-average-cost ratio = 1 / (1 − Profit margin)

- Cells: `C38 = (1 / (1 − A28))`
- As stored: `=(1/(1-$A$28))`
- Unit: ratio
- Seminar: p. 101, eq. (7), contains this factor; p. 114 uses the term `avansesatser`.
- Report: R p. 3

### C39

**Employment effect** ⚑

> Employment effect = 1 / (Net labour productivity × (1 − (c − b))) / Price level of the net product

- Cells: `C39 = ((1 / (A8 × (1 − A31))) / C53)`
- As stored: `=((1/($A$8*(1-$A$31)))/$C$53)`
- Unit: as labelled: work-years per base-year NOK; see finding 1
- Seminar: No direct counterpart. Related to eq. (1), p. 95.
- Report: –
- Note: See [finding 1](#1-c39-is-not-the-employment-effect-that-the-model-itself-produces).

### C40

**Employment effect per million** ⚑

> Employment effect per million = 1,000,000 × Employment effect

- Cells: `C40 = 1000000 × C39`
- As stored: `=1000000.0*C39`
- Unit: as labelled: work-years per million base-year NOK; see finding 1
- Seminar: No counterpart found.
- Report: –
- Note: Inherits finding 1.

### C42

**Residents not counted in employment** ⚑

> Residents not counted in employment = Population − Employment

- Cells: `C42 = (A6 − C44)`
- As stored: `=($A$6-$C$44)`
- Unit: persons
- Seminar: No counterpart found.
- Report: –
- Note: Subtracts work-years from persons, so it counts one work-year as one person. `tærende` has no sourced English equivalent.

### C43

**Residents not counted in employment, % of population** ⚑

> Residents not counted in employment, % of population = 100 × (Population − Employment) / Population

- Cells: `C43 = 100 × (A6 − C44) / A6`
- As stored: `=100*($A$6-$C$44)/$A$6`
- Unit: % of population
- Seminar: No counterpart found.
- Report: –
- Note: Same caveat as C42.

### C44

**Employment**

> Employment = (Nominal net product × (1 − Profit margin) − Return on capital × Real capital) / Annual labour cost

- Cells: `C44 = ((C50 × (1 − A28)) − (A27 × A22)) / A9`
- As stored: `=(($C$50*(1-$A$28))-($A$27*$A$22))/$A$9`
- Unit: work-years
- Seminar: p. 103, the employment relation in workplace form, obtained by inserting eq. (7) (p. 101) into eq. (1) (p. 95). The workbook has the same relation with capital cost as `rate × total real capital`.
- Report: R p. 3
- Report equation, p. 3: `C44 = ((1 − A28) × C50 − A27 × A22) / A9`

### C45

**Unemployment**

> Unemployment = Labour force − Employment

- Cells: `C45 = A7 − C44`
- As stored: `=$A$7-$C$44`
- Unit: work-years
- Seminar: p. 95: `Arbeidsledigheten = Arbeidsstyrken – sysselsettingen`.
- Report: R pp. 4, 16
- Report equation, p. 16, in words: `C45 = A7 − C44`

### C46

**Unemployment rate**

> Unemployment rate = 100 × (Labour force − Employment) / Labour force

- Cells: `C46 = 100 × (A7 − C44) / A7`
- As stored: `=100*($A$7-$C$44)/$A$7`
- Unit: % of labour force
- Seminar: p. 95, unemployment as a percentage of the labour force.
- Report: R p. 4

### C47

**Production capacity (volume)** ⚑

> Production capacity (volume) = Net labour productivity × Labour force

- Cells: `C47 = A8 × A7`
- As stored: `=$A$8*$A$7`
- Unit: base-year NOK
- Seminar: Related to eq. (2), p. 95, which is the nominal, GDP version.
- Report: R p. 4

### C48

**Unused capacity (volume)**

> Unused capacity (volume) = Production capacity (volume) − Nominal net product / Price level of the net product

- Cells: `C48 = C47 − (C50 / C53)`
- As stored: `=$C$47-($C$50/$C$53)`
- Unit: base-year NOK
- Seminar: The term `ledig kapasitet` is used on pp. 104, 115, 119. No equation is given.
- Report: R pp. 4, 8
- Report equation, p. 4, in words: `C48 = C47 − C51`

### C49

**Production capacity (value)** ⚑

> Production capacity (value) = Price level of the net product × Net labour productivity × Labour force

- Cells: `C49 = C53 × A8 × A7`
- As stored: `=$C$53*$A$8*$A$7`
- Unit: NOK
- Seminar: p. 95, eq. (2): demand for full employment = price level × productivity × labour force. The workbook applies it to net product, at the current price level.
- Report: R p. 4

### C50

**Nominal net product**

> Nominal net product = (Income-independent consumption + Net real investment + Exports − Income-independent imports) / (1 − (c − b))

- Cells: `C50 = (A16 + A21 + A23 − A26) / (1 − A31)`
- As stored: `=($A$16+$A$21+$A$23-$A$26)/(1-$A$31)`
- Unit: NOK
- Seminar: p. 96, eq. (3), is the expenditure identity for GDP. The workbook solves it for net product (after depreciation), with consumption and imports depending on income.
- Report: R p. 2
- Report equation, p. 2: `C50 = (A16 + A21 + A23 − A26) / (1 − A29 + A30)`
- Report equation, p. 2: `C50 = C66 + A12 + A21 + A23 − C54`

### C51

**Real net product**

> Real net product = Net labour productivity × Employment

- Cells: `C51 = A8 × C44`
- As stored: `=$A$8*$C$44`
- Unit: base-year NOK
- Seminar: Related to eq. (1), p. 95 (productivity × employment).
- Report: R p. 3
- Report equation, p. 3, in words: `C51 = A8 × C44`

### C52

**Value of unused capacity**

> Value of unused capacity = Production capacity (volume) × Price level of the net product − Nominal net product

- Cells: `C52 = (C47 × C53) − C50`
- As stored: `=($C$47*$C$53)-$C$50`
- Unit: NOK
- Seminar: Related to eq. (2), p. 95: full-employment demand at the current price level, less actual.
- Report: R p. 4
- Report equation, p. 4, in words: `C52 = C48 × C53`
- Note: Measured at the current price level. It is a different quantity from C57, which lets the price level adjust.

### C53

**Price level of the net product**

> Price level of the net product = Nominal net product / (Net labour productivity × Employment)

- Cells: `C53 = C50 / (A8 × C44)`
- As stored: `=$C$50/($A$8*$C$44)`
- Unit: NOK per base-year NOK
- Seminar: p. 95, eq. (1), solved for the price level. Because of C44, it also satisfies the price equation (7), p. 101: (wage + rate × capital intensity) / (productivity × (1 − profit margin)).
- Report: R p. 3
- Report equation, p. 3: `C53 = (A9 + A27 × C35) / (A8 × (1 − A28))`
- Report equation, p. 3, in words: `C53 = C50 / C51`

### C54

**Imports**

> Imports = Income-independent imports + b × Nominal net product

- Cells: `C54 = A26 + A30 × C50`
- As stored: `=$A$26+$A$30*$C$50`
- Unit: NOK
- Seminar: `Import` appears in eq. (3), p. 96. The import function is not in the seminar.
- Report: R p. 2
- Report equation, p. 2: `C54 = A25 + A30 × C64`

### C55

**Trade balance**

> Trade balance = Exports − Imports

- Cells: `C55 = A23 − C54`
- As stored: `=$A$23-$C$54`
- Unit: NOK
- Seminar: `Eksport` and `Import` appear in eq. (3), p. 96. No balance equation is given.
- Report: R p. 4

### C56

**Net financial investment abroad**

> Net financial investment abroad = Exports − Imports + Net external flows

- Cells: `C56 = A23 − C54 + A10`
- As stored: `=$A$23-$C$54+$A$10`
- Unit: NOK
- Seminar: No counterpart found.
- Report: R p. 4
- Report equation, p. 4, in words: `C56 = C55 + A10`

### C57

**Direct demand needed for full employment**

> Direct demand needed for full employment = (1 − c + b) × ( ((Annual labour cost + Return on capital × (Real capital / Labour force)) × Labour force) / (1 − Profit margin) − Nominal net product )

- Cells: `C57 = (1 − A29 + A30) × ((((A9 + (A27 × (A22 / A7))) × A7) / (1 − A28)) − C50)`
- As stored: `=(1-$A$29+$A$30)*(((($A$9+($A$27*($A$22/$A$7)))*$A$7)/(1-$A$28))-$C$50)`
- Unit: NOK
- Seminar: Related to eq. (2), p. 95, combined with the price equation (7), p. 101, evaluated at full employment. The formula itself is not in the seminar.
- Report: R pp. 4, 8, 15
- Report equation, p. 8, in words: `C57 = C45 × A9 / (C37 × (1 − A28))`
- Note: The bracket is the gap in nominal net product; multiplying by (1 − c + b) divides it by the multiplier. Adding C57 to A12 brings C45 to zero (checked in all three workbooks, to rounding error).

### C58

**Private and public consumption**

> Private and public consumption = Nominal net product − Net real investment − Exports + Imports

- Cells: `C58 = C50 − A21 − A23 + C54`
- As stored: `=$C$50-$A$21-$A$23+$C$54`
- Unit: NOK
- Seminar: p. 96, eq. (3), rearranged for consumption, with net in place of gross investment.
- Report: R p. 4

### C59

**Separator line** ⚑

A fixed row of `-` characters.

- As stored: `="------------------------------------------------------------------------------"`
- Seminar: No counterpart found.
- Report: –
- Note: Layout only. Not a model result.

### C60

**Income per resident (labelled “real”, computed nominal)** ⚑

> Income per resident (labelled “real”, computed nominal) = Nominal net product / Population

- Cells: `C60 = (C50 / A6)`
- As stored: `=($C$50/$A$6)`
- Unit: NOK per resident
- Seminar: No counterpart found.
- Report: –
- Note: See [finding 2](#2-c60-is-labelled-real-income-per-capita-but-is-nominal).

### C61

**Real net product per resident**

> Real net product per resident = Nominal net product / (Price level of the net product × Population)

- Cells: `C61 = (C50) / (C53 × A6)`
- As stored: `=($C$50)/($C$53*$A$6)`
- Unit: base-year NOK per resident
- Seminar: No counterpart found.
- Report: R pp. 5, 8

### C62

**Labour costs**

> Labour costs = Annual labour cost × Employment

- Cells: `C62 = A9 × C44`
- As stored: `=$A$9*$C$44`
- Unit: NOK
- Seminar: The wage term of eq. (7), p. 101; `gjennomsnittslønn*sysselsetting` in the profit definition on p. 111.
- Report: R p. 3

### C63

**Labour share**

> Labour share = 100 × (Annual labour cost × Employment) / Nominal net product

- Cells: `C63 = 100 × (A9 × C44) / (C50)`
- As stored: `=100*($A$9*$C$44)/($C$50)`
- Unit: % of nominal net product
- Seminar: No counterpart found.
- Report: R pp. 3, 15

### C64

**National disposable income**

> National disposable income = Nominal net product + Net external flows

- Cells: `C64 = C50 + A10`
- As stored: `=$C$50+$A$10`
- Unit: NOK
- Seminar: No counterpart found.
- Report: R p. 2
- Report equation, p. 2, in words: `C64 = C50 + A10`

### C65

**Private disposable income**

> Private disposable income = Nominal net product + Net external flows − Public disposable income

- Cells: `C65 = C50 + A10 − A11`
- As stored: `=$C$50+$A$10-$A$11`
- Unit: NOK
- Seminar: No counterpart found.
- Report: R p. 2
- Report equation, p. 2, in words: `C65 = C64 − A11`

### C66

**Private consumption**

> Private consumption = Private and public consumption − Public consumption

- Cells: `C66 = C58 − A12`
- As stored: `=$C$58-$A$12`
- Unit: NOK
- Seminar: No counterpart found.
- Report: R pp. 2, 4
- Report equation, p. 2: `C66 = A14 + A29 × C65`
- Note: Computed as a residual. It agrees with the consumption function on report p. 2 (A14 + c × C65) algebraically.

### C67

**Nominal private consumption per resident**

> Nominal private consumption per resident = Private consumption / Population

- Cells: `C67 = C66 / A6`
- As stored: `=$C$66/$A$6`
- Unit: NOK per resident
- Seminar: No counterpart found.
- Report: R p. 5

### A71

**Employment (identity display)**

> Employment = Employment

- Cells: `A71 = C44`
- As stored: `=$C$44`
- Unit: work-years
- Seminar: p. 95, eq. (1): left-hand side of the solved form.
- Report: –
- Note: First of four cells that display eq. (1) with the model's numbers.

### C71

**Nominal net product (identity display)**

> Nominal net product = Nominal net product

- Cells: `C71 = C50`
- As stored: `=$C$50`
- Unit: NOK
- Seminar: p. 95, eq. (1): total nominal demand. The seminar's demand is for GDP; the cell holds net product.
- Report: R p. 2

### D71

**Price level of the net product (identity display)**

> Price level of the net product = Price level of the net product

- Cells: `D71 = C53`
- As stored: `=$C$53`
- Unit: NOK per base-year NOK
- Seminar: p. 95, eq. (1): price level.
- Report: –

### E71

**Net labour productivity (identity display)**

> Net labour productivity = Net labour productivity

- Cells: `E71 = A8`
- As stored: `=$A$8`
- Unit: base-year NOK per work-year
- Seminar: p. 95, eq. (1): labour productivity. The seminar's is gross (p. 96); the cell holds net.
- Report: R p. 16

### A75

**Unemployment (identity display)**

> Unemployment = Unemployment

- Cells: `A75 = C45`
- As stored: `=C45`
- Unit: work-years
- Seminar: p. 95, unemployment definition.
- Report: –

### C75

**Labour force (identity display)**

> Labour force = Labour force

- Cells: `C75 = A7`
- As stored: `=A7`
- Unit: work-years
- Seminar: p. 95, unemployment definition.
- Report: –

### E75

**Employment (identity display)**

> Employment = Employment

- Cells: `E75 = C44`
- As stored: `=$C$44`
- Unit: work-years
- Seminar: p. 95, unemployment definition.
- Report: –

## Evaluation

There are no circular references. (Iterative calculation is switched on in all three files, but nothing needs it.) Sheet order is not evaluation order: for example C35 reads C44. One valid order for the 45 numeric formulas is:

1. From inputs only: A13, A15, A16, A21, A24, A26, A31
2. C36, C37, C38, C47
3. **C50** (nominal net product)
4. From C50 and inputs: C54, C55, C56, C57, C58, C60, C64, C65, C66, C67, C71
5. **C44** (employment)
6. From C44: C45, C46, C51, **C53**, C35, C42, C43, C62, C63, A71, E75
7. From C53: C39, C40, C48, C49, C52, C61, D71
8. Remaining displays: E71, C75, A75

To reproduce the stored results bit for bit, evaluate each formula with the operations and parentheses shown under “As stored”. Algebraically equal rewrites can change the last digits.

### Divisors

The workbook does no input validation. These expressions must be non-zero for the results to be defined; the engine has to handle each case.

| Divisor | Used in |
|---|---|
| `1 − (A29 − A30)` | C37, C39, C50, and everything downstream of C50 |
| `1 − A28` | C38, C57 |
| `A6` (population) | C43, C60, C61, C67 |
| `A7` (labour force) | C46, C57 |
| `A8` (productivity) | C39, C53 |
| `A9` (labour cost) | C44, and everything downstream of C44 |
| `C44` (employment) | C35, C53 |
| `C50` (nominal net product) | C63 |
| `C53` (price level) | C39, C48, C61 |

## Differences between the three workbooks

**No formula differs.** All 48 formulas are identical, cell for cell, including absolute and relative references. The 33 defined cell names are identical too.

Outside the input values listed under [Inputs](#inputs), the files differ in three cells:

| Cell | NBM1 | NBM2 | NBM2025 | Effect on results |
|---|---|---|---|---|
| B5 | `<-- PERIODE (Basisår 1985)` | `Basisår` | `<-- PERIODE (Basisår 1985)` | None. NBM2025 still says base year 1985, while its C5 is 2025 (see finding 5). |
| C5 | empty | 2025 | 2025 | None. No formula reads it. |
| D9 | empty | a single space | empty | None. |

Of the 19 economic inputs, 17 differ between NBM2 and NBM2025. The two that are equal are A29 and A30. The profit margin A28 is 0.2977 in NBM2 and 0.2977343506 in NBM2025. R p. 9 prints 29.77 % for both years and says that the margin is held fixed; its 2025 figures were computed with 0.2977.

## Findings for review

These are places where a workbook looks wrong or could mislead. **Nothing has been corrected**: the core reproduces the workbooks as they are, and the fixtures contain the workbook values. They are listed for the maintainer, and for Østmoe if possible.

### 1. C39 is not the employment effect that the model itself produces

C39 `Sysselsettingseffekt:` computes `multiplier / (productivity × price level)`. But in this model employment is set by C44, so the effect of one more krone of autonomous demand is `multiplier × (1 − profit margin) / labour cost`. Raising public consumption (A12) by NOK 1 billion and recalculating each workbook gives:

| | NBM1 | NBM2 | NBM2025 |
|---|---:|---:|---:|
| Work-years predicted by C39 | 4,781 | 814 | 842 |
| Change in C44 when the sheet is recalculated | 6,807 | 1,072 | 1,119 |
| C39 as a share of the actual change | 70% | 76% | 75% |

The recalculated NBM1 figure is the one published on R p. 15 (1,899,918 → 1,906,725). C39 divides by output per work-year (which includes capital costs and profit) where the model's employment equation divides by labour cost. It may be intended as an average rather than a marginal measure, but the label and D39 `Årsverk/BasisårKr direkte endring` read as marginal. Separately, the dimension of the expression is work-years per *current* krone, while D39 says per base-year krone.

*Question for Østmoe:* what is C39 meant to measure? Until that is answered, the UI should not present it as “jobs per krone”.

### 2. C60 is labelled real income per capita but is nominal

A60 reads `Realinntekt pr capita:`. The formula is `C50 / A6`, nominal net product per resident, not divided by the price level of the net product (D60: `Kr/person `). The figure divided by the price level of the net product (C53) is C61, and `C60 / C53 = C61`. In NBM1: C60 = 133,587 and C61 = 105,260.

### 3. C36 adds inventory accumulation to the fixed capital stock

C36 `Realkapital neste periode:` is `A21 + A22`. A21 includes inventory accumulation (A19, labelled `INVESTERING I FLYTENDE REALKAPITAL`), while A22 is labelled `REALKAPITAL [Tomter, anlegg, byggverk, utstyr o.l]`, that is, land, plant, buildings and equipment. If A22 excludes inventories, next period's figure mixes the two. In NBM1, inventories are 36% of the computed increase. If A22 is meant to include inventories, there is no problem.

### 4. The data test in C33 tests nothing

A33 reads `DATATEST:` and C33 reads `KONSISTENTE DATA` (“consistent data”). C33 is typed text, not a formula. It shows the same message whatever the inputs are. The simulator should not display it as the result of a check.

### 5. Labels that do not match their file or are garbled

- NBM2025 B5 says `Basisår 1985`; C5 says 2025, and the authors identify 2025 as the base year (R p. 8).
- B9 in all three files contains `L¢nnskost`. This looks like `Lønnskost` with the `ø` lost in a DOS code-page conversion. It is quoted as stored in this spec; the Norwegian language file will need a decision.
- A70 writes eq. (1) as `TOTAL ETTERSPØRSEL/PRISNIVÅ*PRODUKTIVITET`, without brackets. Read left to right that multiplies by productivity. The seminar has the brackets (p. 95). This is display text only; no formula is affected.

## Norwegian terms and what could not be sourced

Every Norwegian label in this document is quoted from a workbook cell. The table shows which of the model's main concepts can *also* be sourced to the seminar, for the Norwegian language file (package 8).

| English | Workbook wording (cell) | Seminar wording | Seminar page |
|---|---|---|---:|
| Employment | `Sysselsetting:` (A44) | `Sysselsettingen` | 95 |
| Labour force | `ARBEIDSSTYRKEN` (B7) | `Arbeidsstyrken` | 95 |
| Unemployment | `Arbeidsledighet:` (A45) | `Arbeidsledigheten` | 95 |
| Unemployment, % of labour force | `Arbeidsledighet i %:` (A46) | `Arbeidsledigheten regnet i prosent av arbeidsstyrken` | 95 |
| Labour productivity | `ARBEIDSPRODUKTIVITET (NETTO)` (B8) | `Arbeidsproduktiviteten` (gross, see p. 96) | 95 |
| Price level | `Prisnivå for nettoproduktet:` (A53) | `Prisnivået` (of GDP) | 95 |
| Public and private consumption | `OFFENTLIG KONSUM` (B12), `Privat konsum:` (A66) | `Offentlig og privat konsum` | 96 |
| Gross real investment | `OFFENTLIG BRUTTO REALINVESTERING` (B17), `PRIVAT BRUTTO REALINVESTERING` (B18) | `Offentlig og privat bruttorealinvestering` | 96 |
| Net real investment | `NETTOREALINVESTERING I ALT` (B21) | `nettorealinvestering` | 115 |
| Exports / imports | `EKSPORT` (B23), `Import:` (A54) | `Eksport`, `Import` | 96 |
| Multiplier | `Multiplikator:` (A37) | `multiplikator` | 96 |
| Labour cost | `ARBEIDSGODTGJØRELSE (L¢nnskost i Kr/årsverk)` (B9) | `lønn`, `lønnskostnader` | 101 |
| Interest rate / return on capital | `RENTE/AVKASTNINGSRATE PÅ REALKAPITAL` (B27) | `renten` | 101 |
| Real capital | `REALKAPITAL` (B22) | `realkapital` | 101 |
| Capital intensity | `Kapitalintensivitet; K/N:` (A35) | `Kapitalintensiviteten` | 101 |
| Profit margin | `PROFITTMARGIN` (B28) | `profittmarginen` | 101–103 |
| Market power | `MARKEDSMAKT` (B28) | `markedsmaktkoeffisient` | 102 |
| Scale coefficient | `SKALAKOEFFISIENT` (B28) | `skalakoeffisient`; also printed as `skala koeffisient` | 102 |
| Propensity to consume | `MARGINAL KONSUMTILBØYELIGHET` (B29) | `konsumtilbøyelighet` (without `marginal`) | 99 |
| Markup factor | `Avansesats:` (A38) | `avansesatser` (plural) | 114 |
| Unused capacity | `Ledig kapasitet (volum):` (A48) | `ledig kapasitet` | 104 |
| Depreciation | `KAPITALSLIT/DEPRESIERING` (B20) | `depresiering` (`kapitalslit` not found) | 116 |

### Flag: Norwegian terms sourced to the workbooks only

These were searched for in the seminar and not found. They are sourced to a workbook cell and nothing else:

- `ARBEIDSGODTGJØRELSE` (B9)
- `LAGERENDRING` (B19)
- `KAPITALSLIT` (B20; `DEPRESIERING` in the same label is in the seminar)
- `NETTO EKSTERNE OVERFØRINGER, RENTER O.L.` (B10)
- `OFF.DISP.INNTEKT` (B11)
- `FAST PRIVAT KONSUM` (B14), `FAST IMPORT` (B25)
- `INNTEKTSUAVHENGIG KONSUM` (B16), `INNTEKTSUAVHENGIG IMPORT` (B26)
- `AVKASTNINGSRATE` (B27)
- `MARGINAL IMPORTTILBØYELIGHET` (B30)
- `MARGINAL NETTO INTERN INNKJØPSTILBØYELIGHET` (B31)
- `Sysselsettingseffekt` (A39)
- `Antall tærende`, `Tærende i %` (A42, A43)
- `Produksjonskapasitet` (A47, A49)
- `Nettoprodukt` (A50, A51)
- `Arbeidsledighetens kostnad` (A52), as a named quantity
- `Handelsbalanse` (A55)
- `Netto finansinvestering` (A56)
- `Direkte etterspørselssvikt` (A57)
- `Totalt konsum` (A58)
- `Realinntekt pr capita` (A60), as a model quantity
- `Arbeidsinntekt/kost` (A62, A63)
- `Privatdisponibel inntekt` (A65); `Disponibel inntekt` (A64) occurs in the seminar only in a household sense (p. 511)
- `Basisår`, `BasisårKr`, `årsverk` (various)

### Flag: English names with no source

Marked ⚑ in the tables. They need the maintainer's approval before they appear in the UI:


- A13: Reduction of private consumption from public disposable income
- A15: Effect of external flows on private consumption
- A31: Marginal net domestic purchasing propensity
- C39: Employment effect
- C40: Employment effect per million
- C42: Residents not counted in employment
- C43: Residents not counted in employment, % of population
- C47: Production capacity (volume)
- C49: Production capacity (value)
- C60: Income per resident (labelled “real”, computed nominal)

(B3, B14 and C59 are text cells described for completeness. The unit “year” for A5 is also unsourced.)

### Flag: no seminar page reference

The seminar states equations (1)–(8) for GDP, employment, prices and market power. It does not contain the NBM worksheet, its consumption and import functions, or most of its accounting lines. Where a formula section says “Seminar: No counterpart found”, there is deliberately no page number. The source for those formulas is the workbook itself and, where given, the report.
