// d: MM-DD · y: year (negative = BC) · c: related coin · os: date given in Old Style (Julian)
export const DAYS = [
  { id: 'euro26', d: '01-01', y: 2026, c: 'bg-euro-2026' }, { id: 'euro02', d: '01-01', y: 2002 },
  { id: 'levEnd', d: '02-01', y: 2026, c: 'bg-1-lev-2002' }, { id: 'decimal', d: '02-15', y: 1971, c: 'charlemagne-denier' },
  { id: 'klokotnitsa', d: '03-09', y: 1230, c: 'asen-perpera' }, { id: 'ides', d: '03-15', y: -44, c: 'ides-of-march' },
  { id: 'eidback', d: '03-21', y: 2023, c: 'ides-of-march' }, { id: 'usmint', d: '04-02', y: 1792, c: 'pillar-dollar' },
  { id: 'eo6102', d: '04-05', y: 1933, c: 'double-eagle-1933' }, { id: 'constantinople', d: '05-11', y: 330, c: 'anastasius-follis' },
  { id: 'stotinka', d: '05-27', y: 1880, c: 'bg-10-stotinki-1881', os: true }, { id: 'fall', d: '05-29', y: 1453, c: 'mehmed-sultani' },
  { id: 'levLaw', d: '06-04', y: 1880, c: 'bg-1-lev-1882', os: true }, { id: 'eagle21', d: '06-08', y: 2021, c: 'double-eagle-1933' },
  { id: 'denom', d: '07-05', y: 1999, c: 'bg-1-lev-2002' }, { id: 'eagle02', d: '07-30', y: 2002, c: 'double-eagle-1933' },
  { id: 'nixon', d: '08-15', y: 1971 }, { id: 'black', d: '09-16', y: 1992 },
  { id: 'eidsale', d: '10-29', y: 2020, c: 'ides-of-march' }, { id: 'ducat', d: '10-31', y: 1284, c: 'venice-grosso' },
  { id: 'panagyurishte', d: '12-08', y: 1949, c: 'apollonia-anchor' }, { id: 'lmu', d: '12-23', y: 1865, c: 'bg-1-lev-1882' },
  { id: 'coronation', d: '12-25', y: 800, c: 'charlemagne-denier' }, { id: 'lastlev', d: '12-31', y: 2025, c: 'bg-1-lev-2002' },
  { id: 'rates', d: '12-31', y: 1998 }
]
export const EVENTS = [
  { id: 'denarius', y: -211 }, { id: 'prices', y: 301 }, { id: 'solidus', y: 310 }, { id: 'reform498', y: 498 }, { id: 'penny', y: 794 },
  { id: 'hyper', y: 1092 }, { id: 'klok', y: 1230 }, { id: 'ducat', y: 1284 }, { id: 'conq', y: 1453 }, { id: 'steam', y: 1788 },
  { id: 'tashih', y: 1844 }, { id: 'law', y: 1880 }, { id: 'nixon', y: 1971 }, { id: 'denom', y: 1999 }, { id: 'euro', y: 2002 }, { id: 'bgeuro', y: 2026 }
]
export const FACT_COUNT = 16
export const TERMS = ['obverse', 'reverse', 'edge', 'field', 'exergue', 'legend', 'flan', 'die', 'hoard', 'patina', 'overstrike', 'fourree', 'mintmark', 'denomination', 'electrum', 'billon', 'scyphate', 'tughra', 'monogram', 'incuse', 'axis', 'grade', 'provenance', 'mintage', 'seigniorage', 'debasement', 'collar', 'bimetal', 'countermark', 'hijri', 'relief', 'nimbus', 'module', 'votive']
