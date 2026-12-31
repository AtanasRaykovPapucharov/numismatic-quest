/**
 * Story graph. Text lives in src/i18n/{bg,en}/story.js under story.<chapter>.<scene>.
 *
 * chapter.requires — any of the listed chapters unlocks it (non-linear route)
 * scene.choices[] — { id, to, fx:{insight,trust,shadow}, flag, need:{flag|stat}, lose }
 * scene.puzzle — { type: choice|text|order|match|scale, ... }, on success → scene.puzzle.to
 * scene.if[] — extra paragraphs shown when a flag is set (text key: scene.if.<flag>)
 * scene.fact — evidence status: verified | scholarly | legend | fiction
 * scene.end — closes the chapter; scene.ending — id of a final ending
 */
export const CHAPTERS = [
  {
    id: 'ch1', n: 1, civ: 'greece', plate: 'athens', coin: 'athens-owl', requires: [],
    start: 'letter',
    scenes: {
      letter: { plate: 'desk', choices: [{ id: 'lamp', to: 'codex', fx: { insight: 1 }, flag: 'lamp' }, { id: 'boyan', to: 'boyan', fx: { trust: 1 }, flag: 'boyanCalled' }] },
      codex: { choices: [{ id: 'press', to: 'mint', fx: { insight: 1 } }] },
      boyan: { choices: [{ id: 'show', to: 'mint', fx: { trust: 1 }, flag: 'boyanSaw' }, { id: 'hide', to: 'mint', fx: { shadow: 1 }, flag: 'boyanLied' }] },
      mint: { plate: 'mint', fact: 'verified', src: 'aristophanes', puzzle: { type: 'choice', options: ['a', 'b', 'c'], answer: 'a', coin: 'athens-owl', side: 'rev', to: 'lysis' } },
      lysis: { fact: 'scholarly', src: 'kraay', choices: [{ id: 'silent', to: 'found', fx: { trust: 1 }, flag: 'mark' }, { id: 'tell', to: 'foundTold', fx: { insight: 1 }, flag: 'told' }] },
      found: { reward: 'athens-owl', end: true },
      foundTold: { reward: 'athens-owl', end: true }
    }
  },
  {
    id: 'ch2', n: 2, civ: 'rome', plate: 'rome', coin: 'ides-of-march', requires: ['ch1'],
    start: 'card',
    scenes: {
      card: { plate: 'museum', if: ['boyanSaw', 'boyanLied'], choices: [{ id: 'listen', to: 'lozan', fx: { insight: 1 } }, { id: 'refuse', to: 'camp', fx: { trust: 1 } }] },
      lozan: { fact: 'verified', src: 'eidmarReturn', choices: [{ id: 'keepcard', to: 'camp', fx: { shadow: 1 }, flag: 'lozanCard' }, { id: 'return', to: 'camp', fx: { insight: 1 } }] },
      camp: { plate: 'mint', fact: 'verified', src: 'dio', puzzle: { type: 'order', items: ['a', 'b', 'c', 'd'], to: 'courier' } },
      courier: { choices: [{ id: 'carry', to: 'crossed', fx: { trust: 1 }, flag: 'carried' }, { id: 'bury', to: 'buried', fx: { insight: 1 }, flag: 'buried' }] },
      crossed: { reward: 'ides-of-march', end: true },
      buried: { reward: 'ides-of-march', end: true }
    }
  },
  {
    id: 'ch3', n: 3, civ: 'thrace', plate: 'thrace', coin: 'seuthes-rider', requires: ['ch1'],
    start: 'mound',
    scenes: {
      mound: { fact: 'verified', src: 'unesco70', choices: [{ id: 'report', to: 'police', fx: { trust: 1 }, flag: 'reported' }, { id: 'follow', to: 'pit', fx: { insight: 1, shadow: 1 }, flag: 'followed' }] },
      police: { choices: [{ id: 'on', to: 'overstrike' }] },
      pit: { choices: [{ id: 'take', to: 'overstrike', fx: { shadow: 2 }, flag: 'tookArrow', gives: 'arrowhead-money' }, { id: 'photo', to: 'overstrike', fx: { insight: 2 }, flag: 'photo' }] },
      overstrike: { fact: 'verified', src: 'silverSeuthes', puzzle: { type: 'choice', options: ['a', 'b', 'c'], answer: 'b', coin: 'seuthes-rider', side: 'rev', to: 'king' } },
      king: { fact: 'scholarly', src: 'dimitrovPenchev', choices: [{ id: 'portrait', to: 'city', fx: { insight: 1 }, flag: 'portrait' }, { id: 'god', to: 'city', fx: { insight: 1 }, flag: 'god' }] },
      city: { if: ['portrait', 'god'], reward: 'seuthes-rider', end: true }
    }
  },
  {
    id: 'ch4', n: 4, civ: 'byzantium', plate: 'constantinople', coin: 'justinian-christ', requires: ['ch2', 'ch3'],
    start: 'ink',
    scenes: {
      ink: { plate: 'desk', if: ['reported', 'followed'], choices: [{ id: 'write', to: 'numbers', fx: { insight: 1 }, flag: 'inkSeen' }, { id: 'ignore', to: 'numbers', fx: { trust: 1 } }] },
      numbers: { fact: 'verified', src: 'grierson', puzzle: { type: 'text', answers: ['75'], numeric: true, coin: 'anastasius-follis', side: 'rev', to: 'palace' } },
      palace: { plate: 'mint', fact: 'verified', src: 'grierson', choices: [{ id: 'face', to: 'words', fx: { trust: 1 }, flag: 'face' }, { id: 'word', to: 'words', fx: { insight: 1 }, flag: 'word' }] },
      words: { fact: 'scholarly', src: 'walker', if: ['face', 'word'], reward: 'justinian-christ', end: true }
    }
  },
  {
    id: 'ch5', n: 5, civ: 'bulgaria', plate: 'tarnovo', coin: 'alexander-grosh', requires: ['ch4'],
    start: 'hill',
    scenes: {
      hill: { fact: 'verified', src: 'yurukovaPenchev', choices: [{ id: 'gold', to: 'gold', flag: 'wayGold', fx: { insight: 1 } }, { id: 'silver', to: 'silver', flag: 'waySilver', fx: { trust: 1 } }] },
      gold: { plate: 'constantinople', fact: 'verified', src: 'asenReplica', choices: [{ id: 'demetrius', to: 'tsars', flag: 'demetrius', fx: { insight: 1 }, gives: 'asen-perpera' }] },
      silver: { fact: 'verified', src: 'fitzGrosh', choices: [{ id: 'monogram', to: 'tsars', flag: 'monogram', fx: { insight: 1 }, gives: 'alexander-grosh' }] },
      tsars: { puzzle: { type: 'order', items: ['a', 'b', 'c', 'd'], to: 'seal' } },
      seal: { if: ['wayGold', 'waySilver'], fact: 'scholarly', src: 'yurukovaPenchev', choices: [{ id: 'ask', to: 'close', fx: { trust: 1 }, flag: 'askedBoyan' }, { id: 'alone', to: 'close', fx: { shadow: 1 } }] },
      close: { if: ['askedBoyan'], end: true }
    }
  },
  {
    id: 'ch6', n: 6, civ: 'medieval', plate: 'medieval', coin: 'venice-grosso', requires: ['ch4'],
    start: 'rialto',
    scenes: {
      rialto: { fact: 'verified', src: 'spufford', choices: [{ id: 'weigh', to: 'scale', fx: { insight: 1 } }, { id: 'trustword', to: 'cheated', fx: { trust: 1 } }] },
      cheated: { choices: [{ id: 'back', to: 'scale' }] },
      scale: { plate: 'mint', puzzle: { type: 'scale', coin: 'venice-grosso', standard: 2.18, weights: [2.17, 1.74, 2.19], answer: 1, to: 'verdict' } },
      verdict: { choices: [{ id: 'honest', to: 'ledger', fx: { trust: 1, insight: 1 }, flag: 'honestScale' }, { id: 'pocket', to: 'ledger', fx: { shadow: 2 }, flag: 'pocketed' }] },
      ledger: { plate: 'desk', if: ['honestScale', 'pocketed'], fact: 'fiction', reward: 'venice-grosso', end: true }
    }
  },
  {
    id: 'ch7', n: 7, civ: 'ottoman', plate: 'ottoman', coin: 'mehmed-sultani', requires: ['ch5', 'ch6'],
    start: 'sarraf',
    scenes: {
      sarraf: { fact: 'verified', src: 'pamuk', choices: [{ id: 'accept', to: 'clipped', fx: { trust: 1 }, flag: 'clipped' }, { id: 'argue', to: 'date', fx: { insight: 1 }, flag: 'argued' }] },
      clipped: { fact: 'verified', src: 'nummusAkce', choices: [{ id: 'on', to: 'date' }] },
      date: { fact: 'verified', src: 'pamuk', puzzle: { type: 'text', answers: ['1477', '1478'], numeric: true, coin: 'mehmed-sultani', side: 'obv', to: 'keepers' } },
      keepers: { plate: 'desk', fact: 'fiction', if: ['inkSeen'], choices: [{ id: 'names', to: 'note', fx: { insight: 2 }, flag: 'keepers' }, { id: 'warn', to: 'note', fx: { trust: 2 }, flag: 'warned' }] },
      note: { if: ['keepers', 'warned', 'lozanCard'], reward: 'mehmed-sultani', end: true }
    }
  },
  {
    id: 'ch8', n: 8, civ: 'revival', plate: 'revival', coin: 'mecidiye-kurus', requires: ['ch7'],
    start: 'school',
    scenes: {
      school: { fact: 'fiction', choices: [{ id: 'teach', to: 'necklace', fx: { trust: 1 }, flag: 'school' }, { id: 'committee', to: 'necklace', fx: { insight: 1 }, flag: 'committee' }] },
      necklace: { fact: 'scholarly', src: 'pamuk', puzzle: { type: 'match', pairs: ['a', 'b', 'c', 'd'], to: 'fire' } },
      fire: { if: ['school', 'committee'], choices: [{ id: 'melt', to: 'dawn', fx: { shadow: 1 }, flag: 'melted' }, { id: 'save', to: 'dawn', fx: { insight: 1, trust: 1 }, flag: 'saved' }] },
      dawn: { plate: 'desk', if: ['melted', 'saved'], reward: 'mecidiye-kurus', end: true }
    }
  },
  {
    id: 'ch9', n: 9, civ: 'modernbg', plate: 'modern', coin: 'bg-10-stotinki-1881', requires: ['ch8'],
    start: 'assembly',
    scenes: {
      assembly: { fact: 'verified', src: 'capitalLev', choices: [{ id: 'lev', to: 'edge', fx: { insight: 1 }, flag: 'votedLev' }, { id: 'frank', to: 'edge', fx: { insight: 1 }, flag: 'votedFrank' }] },
      edge: { if: ['votedLev', 'votedFrank'], fact: 'verified', src: 'bnbCoins', puzzle: { type: 'text', answers: ['боже пази българия', 'боже, пази българия', 'god save bulgaria', 'god protect bulgaria'], coin: 'bg-1-lev-1882', side: 'rev', to: 'hand' } },
      hand: { plate: 'desk', if: ['inkSeen', 'keepers'], choices: [{ id: 'check', to: 'forged', fx: { insight: 1 } }, { id: 'call', to: 'forgedLate', fx: { trust: 1 } }] },
      forged: { puzzle: { type: 'choice', options: ['a', 'b', 'c', 'd'], answer: 'c', to: 'boyanTalk' } },
      forgedLate: { choices: [{ id: 'on', to: 'forged' }] },
      boyanTalk: { if: ['boyanCalled', 'boyanLied', 'askedBoyan', 'warned'], choices: [{ id: 'forgive', to: 'last', fx: { trust: 2 }, flag: 'boyanSafe' }, { id: 'accuse', to: 'last', fx: { shadow: 1 }, flag: 'boyanGone' }] },
      last: { if: ['boyanSafe', 'boyanGone'], reward: 'bg-10-stotinki-1881', flag: 'forgery', end: true }
    }
  },
  {
    id: 'ch10', n: 10, civ: 'world', plate: 'modern', coin: 'bg-euro-2026', requires: ['ch9'],
    start: 'eve',
    scenes: {
      eve: { fact: 'verified', src: 'ecbBg', choices: [{ id: 'museum', to: 'hall' }, { id: 'atelier', to: 'eleventh', need: { notes: 5 } }] },
      eleventh: { plate: 'desk', choices: [{ id: 'on', to: 'hall', fx: { insight: 2 }, flag: 'ledgerFound' }] },
      hall: { plate: 'museum', if: ['reported', 'photo', 'tookArrow', 'ledgerFound'], choices: [
        { id: 'together', to: 'endEleventh', need: { flags: ['boyanSafe', 'ledgerFound'] } },
        { id: 'give', to: 'endGuardian', need: { stat: ['insight', 8] } },
        { id: 'quiet', to: 'endQuiet' },
        { id: 'sell', to: 'endDeal' }
      ] },
      endEleventh: { plate: 'modern', reward: 'bg-euro-2026', end: true, ending: 'eleventh' },
      endGuardian: { plate: 'museum', reward: 'bg-euro-2026', end: true, ending: 'guardian' },
      endQuiet: { plate: 'desk', reward: 'bg-euro-2026', end: true, ending: 'quiet' },
      endDeal: { plate: 'museum', reward: 'bg-euro-2026', end: true, ending: 'deal' }
    }
  }
]
export const CHAPTER_BY_ID = Object.fromEntries(CHAPTERS.map((c) => [c.id, c]))
export const ENDINGS = ['eleventh', 'guardian', 'quiet', 'deal']
