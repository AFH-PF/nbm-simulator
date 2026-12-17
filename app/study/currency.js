// The currencies a Paradigm can be in, as ISO 4217 codes. The model does not
// know about them: a currency says what the amounts of a Paradigm are amounts
// of, and nothing is ever converted.
//
// The list is fixed here rather than asked of the browser, so that the same
// Study file is valid everywhere. It has the codes for money in use in a
// country or a currency union, and for currencies that have been replaced but
// that an older economy is counted in, like DEM for Germany in 1990. Funds,
// metals and test codes are left out.

export const CURRENCIES = Object.freeze(`
  AED AFN ALL AMD ANG AOA ARS ATS AUD AWG AZN
  BAM BBD BDT BEF BGN BHD BIF BMD BND BOB BRL BSD BTN BWP BYN BZD
  CAD CDF CHF CLP CNY COP CRC CUC CUP CVE CYP CZK
  DEM DJF DKK DOP DZD
  EEK EGP ERN ESP ETB EUR
  FIM FJD FKP FRF
  GBP GEL GHS GIP GMD GNF GRD GTQ GYD
  HKD HNL HRK HTG HUF
  IDR IEP ILS INR IQD IRR ISK ITL
  JMD JOD JPY
  KES KGS KHR KMF KPW KRW KWD KYD KZT
  LAK LBP LKR LRD LSL LTL LUF LVL LYD
  MAD MDL MGA MKD MMK MNT MOP MRU MTL MUR MVR MWK MXN MYR MZN
  NAD NGN NIO NLG NOK NPR NZD
  OMR
  PAB PEN PGK PHP PKR PLN PTE PYG
  QAR
  RON RSD RUB RWF
  SAR SBD SCR SDG SEK SGD SHP SIT SKK SLE SLL SOS SRD SSP STN SVC SYP SZL
  THB TJS TMT TND TOP TRY TTD TWD TZS
  UAH UGX USD UYU UZS
  VED VES VND VUV
  WST
  XAF XCD XCG XOF XPF
  YER
  ZAR ZMW ZWG ZWL
`.trim().split(/\s+/));

/** The currency of the workbooks, and of every Paradigm saved before Paradigms had a currency. */
export const WORKBOOK_CURRENCY = 'NOK';

export function isCurrency(value) {
  return typeof value === 'string' && CURRENCIES.includes(value);
}
