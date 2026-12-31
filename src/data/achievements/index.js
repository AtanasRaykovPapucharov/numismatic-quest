/** `test` receives live metrics (see stores/achievements.js). `goal` drives the progress bar. */
const n = (key, goal) => ({ goal, value: (m) => m[key], test: (m) => m[key] >= goal })
const has = (key, id) => ({ goal: 1, value: (m) => (m[key].includes(id) ? 1 : 0), test: (m) => m[key].includes(id) })
export const ACHIEVEMENTS = [
  { id: 'first', xp: 50, coin: 'athens-owl', ...n('discovered', 1) }, { id: 'greece', xp: 80, coin: 'corinth-pegasus', ...has('chapters', 'ch1') }, { id: 'rome', xp: 80, coin: 'caesar-comet', ...has('chapters', 'ch2') },
  { id: 'thrace', xp: 80, coin: 'seuthes-rider', ...has('chapters', 'ch3') }, { id: 'heritage', xp: 150, coin: 'alexander-grosh', ...has('chapters', 'ch5') }, { id: 'keeper', xp: 200, coin: 'mecidiye-kurus', ...has('chapters', 'ch8') },
  { id: 'finale', xp: 300, coin: 'bg-euro-2026', ...n('endings', 1) }, { id: 'allends', xp: 400, coin: 'double-eagle-1933', ...n('endings', 4) }, { id: 'marginalia', xp: 120, coin: 'charlemagne-denier', ...n('notes', 5) },
  { id: 'cabinet', xp: 200, coin: 'olbia-dolphin', ...n('secret', 5) }, { id: 'ten', xp: 120, coin: 'florence-florin', ...n('discovered', 10) }, { id: 'historian', xp: 200, coin: 'umayyad-dinar', ...n('articles', 17) }, { id: 'reader', xp: 60, coin: 'anonymous-follis', ...n('articles', 4) },
  { id: 'quiz1', xp: 50, coin: 'constantine-vota', ...n('quizRuns', 1) }, { id: 'perfect', xp: 150, coin: 'justinian-christ', ...n('perfect', 1) }, { id: 'scholar', xp: 200, coin: 'gros-tournois', ...n('quizCats', 7) },
  { id: 'hunter', xp: 100, coin: 'arrowhead-money', ...n('hunts', 1) }, { id: 'huntmaster', xp: 300, coin: 'asen-perpera', ...n('hunts', 4) }, { id: 'detective', xp: 120, coin: 'ides-of-march', ...n('cases', 5) },
  { id: 'collector', xp: 60, coin: 'bg-1-lev-1882', ...n('owned', 1) }, { id: 'master', xp: 200, coin: 'bg-100-leva-1894', ...n('owned', 25) }, { id: 'photographer', xp: 60, coin: 'pillar-dollar', ...n('photos', 1) },
  { id: 'diarist', xp: 60, coin: 'ephesus-bee', ...n('entries', 3) }, { id: 'moneyer', xp: 60, coin: 'venice-grosso', ...n('struck', 1) }, { id: 'master_hand', xp: 150, coin: 'derrones-oxcart', ...n('bestStrike', 95) },
  { id: 'daily1', xp: 40, coin: 'mesembria-helmet', ...n('dailyDays', 1) }, { id: 'daily7', xp: 200, coin: 'venice-ducat', ...n('dailyBest', 7) }, { id: 'memory', xp: 150, coin: 'kaiyuan-tongbao', ...n('cards', 20) }, { id: 'ledger', xp: 150, coin: 'bg-5-leva-1885', ...n('register', 25) }, { id: 'duel10', xp: 120, coin: 'bg-10-stotinki-1881', ...n('duel', 10) }, { id: 'streak3', xp: 80, coin: 'aegina-tortoise', ...n('streak', 3) }, { id: 'streak7', xp: 200, coin: 'lydia-lion', ...n('streak', 7) }
]
export const LEVELS = [0, 150, 400, 800, 1400, 2200, 3200, 4500]
