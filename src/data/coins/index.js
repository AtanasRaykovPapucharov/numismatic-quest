/**
 * Language-neutral coin facts. Texts live in src/i18n/{bg,en}/coins.js under the same id.
 * y: sort year (negative = BC) · w: weight in grams · d: diameter in mm
 * approx: value is typical for the type, not of one specimen · null: not stated in the sources consulted
 * art: 'recon' = artistic reconstruction of a real type, 'scheme' = simplified scheme of a modern design
 */
export const COINS = [
  { id: 'lydia-lion', y: -580, w: 4.7, d: 13, approx: true, metal: 'electrum', civ: 'greece', country: 'TR', mint: 'sardis', refs: ['herodotus', 'bm', 'kraay'] },
  { id: 'aegina-tortoise', y: -440, w: 12.3, d: 21, approx: true, metal: 'silver', civ: 'greece', country: 'GR', mint: 'aegina', refs: ['kraay', 'bm'] },
  { id: 'athens-owl', y: -430, w: 17.2, d: 24, approx: true, metal: 'silver', civ: 'greece', country: 'GR', mint: 'athens', refs: ['kraay', 'aristophanes', 'ans'] },
  { id: 'corinth-pegasus', y: -330, w: 8.6, d: 21, approx: true, metal: 'silver', civ: 'greece', country: 'GR', mint: 'corinth', refs: ['kraay', 'bm'] },
  { id: 'ephesus-bee', y: -360, w: 15.1, d: 24, approx: true, metal: 'silver', civ: 'greece', country: 'TR', mint: 'ephesus', refs: ['kraay', 'bm'] },
  { id: 'alexander-herakles', y: -325, w: 17.2, d: 26, approx: true, metal: 'silver', civ: 'greece', country: 'GR', mint: 'amphipolis', refs: ['price', 'pella'] },
  { id: 'olbia-dolphin', y: -450, w: 2.5, d: 35, approx: true, metal: 'bronze', civ: 'greece', country: 'UA', mint: 'olbia', shape: 'dolphin', secret: true, refs: ['kraay', 'bm'] },
  { id: 'aes-grave-janus', y: -221, w: 268, d: 65, approx: true, metal: 'bronze', civ: 'rome', country: 'IT', mint: 'rome', refs: ['crawford', 'crro'] },
  { id: 'ides-of-march', y: -42, w: 3.8, d: 19, approx: true, metal: 'silver', civ: 'rome', country: 'GR', mint: 'philippi', secret: true, refs: ['crawford', 'dio', 'eidmarReturn'] },
  { id: 'caesar-comet', y: -18, w: 3.8, d: 19, approx: true, metal: 'silver', civ: 'rome', country: 'ES', mint: 'caesaraugusta', refs: ['ric', 'ocre', 'suetonius'] },
  { id: 'constantine-vota', y: 321, w: 3.2, d: 19, approx: true, metal: 'bronze', civ: 'rome', country: 'HR', mint: 'siscia', refs: ['ric', 'ocre'] },
  { id: 'arrowhead-money', y: -550, w: 5, d: 40, approx: true, metal: 'bronze', civ: 'thrace', country: 'BG', mint: 'apollonia', shape: 'arrow', secret: true, refs: ['hgc', 'yurukovaThr'] },
  { id: 'derrones-oxcart', y: -480, w: 40.1, d: 36, approx: true, metal: 'silver', civ: 'thrace', country: 'GR', mint: 'pangaion', refs: ['harvardDerrones', 'berlinDerrones', 'yurukovaThr'] },
  { id: 'apollonia-anchor', y: -400, w: 3.3, d: 15, approx: true, metal: 'silver', civ: 'thrace', country: 'BG', mint: 'apollonia', refs: ['berlinApollonia', 'hgc'] },
  { id: 'mesembria-helmet', y: -350, w: 1.25, d: 11, approx: true, metal: 'silver', civ: 'thrace', country: 'BG', mint: 'mesembria', refs: ['cnMesembria', 'hgc'] },
  { id: 'seuthes-rider', y: -305, w: 5.1, d: 19, approx: true, metal: 'bronze', civ: 'thrace', country: 'BG', mint: 'seuthopolis', refs: ['cnSeuthes', 'silverSeuthes', 'dimitrovPenchev'] },
  { id: 'anastasius-follis', y: 514, w: 17.5, d: 35, approx: true, metal: 'bronze', civ: 'byzantium', country: 'TR', mint: 'constantinople', refs: ['grierson', 'doaks'] },
  { id: 'justinian-christ', y: 693, w: 4.4, d: 19, approx: true, metal: 'gold', civ: 'byzantium', country: 'TR', mint: 'constantinople', refs: ['grierson', 'doaks'] },
  { id: 'anonymous-follis', y: 1000, w: 12, d: 29, approx: true, metal: 'bronze', civ: 'byzantium', country: 'TR', mint: 'constantinople', refs: ['grierson', 'doaks'] },
  { id: 'alexios-hyperpyron', y: 1092, w: 4.4, d: 30, approx: true, metal: 'gold', civ: 'byzantium', country: 'TR', mint: 'constantinople', refs: ['hendy', 'grierson'] },
  { id: 'asen-perpera', y: 1230, w: null, d: null, metal: 'gold', civ: 'bulgaria', country: 'BG', mint: 'thessalonica', secret: true, refs: ['asenReplica', 'mintAsen', 'yurukovaPenchev'] },
  { id: 'svetoslav-grosh', y: 1310, w: 1.5, d: 20.5, approx: true, metal: 'silver', civ: 'bulgaria', country: 'BG', mint: 'tarnovo', refs: ['mintSvetoslav', 'berlinSvetoslav', 'yurukovaPenchev'] },
  { id: 'alexander-grosh', y: 1345, w: 1.5, d: 20, approx: true, metal: 'silver', civ: 'bulgaria', country: 'BG', mint: 'tarnovo', refs: ['fitzGrosh', 'yurukovaPenchev'] },
  { id: 'charlemagne-denier', y: 800, w: 1.7, d: 20, approx: true, metal: 'silver', civ: 'medieval', country: 'FR', mint: 'melle', refs: ['mec', 'spufford'] },
  { id: 'venice-grosso', y: 1200, w: 2.18, d: 20, approx: true, metal: 'silver', civ: 'medieval', country: 'IT', mint: 'venice', refs: ['spufford', 'grierson75'] },
  { id: 'gros-tournois', y: 1266, w: 4.2, d: 26, approx: true, metal: 'silver', civ: 'medieval', country: 'FR', mint: 'tours', refs: ['spufford', 'grierson75'] },
  { id: 'florence-florin', y: 1252, w: 3.53, d: 20, approx: true, metal: 'gold', civ: 'medieval', country: 'IT', mint: 'florence', refs: ['spufford', 'grierson75'] },
  { id: 'venice-ducat', y: 1285, w: 3.5, d: 20, approx: true, metal: 'gold', civ: 'medieval', country: 'IT', mint: 'venice', refs: ['bundesbankDucat', 'berlinDucat', 'spufford'] },
  { id: 'orhan-akce', y: 1327, w: 1.15, d: 18, approx: true, metal: 'silver', civ: 'ottoman', country: 'TR', mint: 'bursa', refs: ['pamuk', 'princetonAkce', 'nummusAkce'] },
  { id: 'mehmed-sultani', y: 1477, w: 3.5, d: 20, approx: true, metal: 'gold', civ: 'ottoman', country: 'TR', mint: 'constantinople', refs: ['pamuk'] },
  { id: 'mecidiye-kurus', y: 1844, w: 24.05, d: 37, metal: 'silver', civ: 'revival', country: 'TR', mint: 'constantinople', refs: ['pamuk'] },
  { id: 'bg-10-stotinki-1881', y: 1881, w: 10, d: 30, n: 15000000, reg: '1881-10s', metal: 'copper', civ: 'modernbg', country: 'BG', mint: 'birmingham', refs: ['bnbCat1', 'btaLev', 'btaKits'] },
  { id: 'bg-1-lev-1882', y: 1882, w: 5, d: 23, n: 4500015, reg: '1882-1l', metal: 'silver', civ: 'modernbg', country: 'BG', mint: 'petersburg', refs: ['bnbCat1', 'btaLev'] },
  { id: 'bg-5-leva-1885', y: 1885, w: 25, d: 37, n: 1426000, reg: '1885-5l', metal: 'silver', civ: 'modernbg', country: 'BG', mint: 'petersburg', refs: ['bnbCat1'] },
  { id: 'bg-100-leva-1894', y: 1894, w: 32.26, d: 35, n: 2500, reg: '1894-100l', metal: 'gold', civ: 'modernbg', country: 'BG', mint: 'kremnica', refs: ['bnbCat1'] },
  { id: 'bg-1-lev-2002', y: 2002, w: 7, d: 24.5, metal: 'bimetal', civ: 'modernbg', country: 'BG', mint: 'sofia', art: 'scheme', refs: ['bnbCoins'] },
  { id: 'bg-euro-2026', y: 2026, w: 7.5, d: 23.25, metal: 'bimetal', civ: 'modernbg', country: 'BG', mint: 'sofia', art: 'scheme', refs: ['bnbEuro', 'btaKits', 'ecbBg'] },
  { id: 'kaiyuan-tongbao', y: 621, w: 4, d: 24.5, approx: true, metal: 'bronze', civ: 'world', country: 'CN', mint: 'changan', shape: 'holed', refs: ['hartill', 'bm'] },
  { id: 'umayyad-dinar', y: 697, w: 4.25, d: 19, approx: true, metal: 'gold', civ: 'world', country: 'SY', mint: 'damascus', refs: ['walker', 'bm'] },
  { id: 'pillar-dollar', y: 1732, w: 27.07, d: 39, metal: 'silver', civ: 'world', country: 'MX', mint: 'mexico', refs: ['grierson75', 'ans'] },
  { id: 'double-eagle-1933', y: 1933, w: 33.44, d: 34, metal: 'gold', civ: 'world', country: 'US', mint: 'philadelphia', secret: true, refs: ['smithsonian33', 'pcgs33'] }
]
export const COIN_BY_ID = Object.fromEntries(COINS.map((c) => [c.id, c]))
export const CIVS = ['greece', 'rome', 'thrace', 'byzantium', 'bulgaria', 'medieval', 'ottoman', 'revival', 'modernbg', 'world']
export const METALS = ['electrum', 'gold', 'silver', 'bronze', 'copper', 'nickel', 'bimetal', 'other']
export const CIV_PLATE = { greece: 'athens', rome: 'rome', thrace: 'thrace', byzantium: 'constantinople', bulgaria: 'tarnovo', medieval: 'medieval', ottoman: 'ottoman', revival: 'revival', modernbg: 'modern', world: 'museum' }
