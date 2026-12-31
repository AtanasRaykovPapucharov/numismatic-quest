/** Content integrity: BG/EN parity, every t() key, every id, reachable scenes, solvable puzzles. Run: npm run test:content */
import fs from 'node:fs'
import path from 'node:path'
const root = path.resolve(import.meta.dirname, '../src'); const load = async (p) => import(path.join(root, p)); const errs = []; const bad = (m) => errs.push(m)
const files = ['ui', 'coins', 'story', 'encyclopedia', 'quizzes', 'hunts', 'achievements', 'dictionary', 'explore']; const L = { bg: {}, en: {} }
for (const l of ['bg', 'en']) for (const f of files) L[l][f] = (await load(`i18n/${l}/${f}.js`)).default
const same = (a, b, p) => { if (typeof a !== typeof b || Array.isArray(a) !== Array.isArray(b)) return bad(`type ${p}`); if (a && typeof a === 'object') for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) (k in a && k in b) ? same(a[k], b[k], `${p}.${k}`) : bad(`missing ${p}.${k}`); else if (typeof a === 'string') { if (!a.trim() || !b.trim()) bad(`empty ${p}`); const v = (s) => (s.match(/\{\w+\}/g) || []).sort().join(); if (p.startsWith('ui') && p !== 'ui.tl.fmt' && v(a) !== v(b)) bad(`params ${p}`) } }
for (const f of files) same(L.bg[f], L.en[f], f)
const get = (o, k) => k.split('.').reduce((x, y) => x?.[y], o)
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]))
for (const f of walk(root).filter((x) => /\.(vue|js)$/.test(x) && !x.includes('i18n/'))) for (const m of fs.readFileSync(f, 'utf8').matchAll(/(?<![\w.])t\(\s*'([\w.]+)'/g)) if (typeof get(L.bg.ui, m[1]) !== 'string') bad(`key ${m[1]} in ${path.basename(f)}`)
const { COINS, COIN_BY_ID, CIVS, METALS } = await load('data/coins/index.js'); const { SOURCES } = await load('data/sources.js'); const { CHAPTERS } = await load('data/chapters/index.js'); const { ARTICLES } = await load('data/encyclopedia.js'); const { QUESTIONS } = await load('data/quizzes/index.js'); const { HUNTS } = await load('data/hunts.js'); const { DAYS, EVENTS, TERMS, FACT_COUNT } = await load('data/explore.js'); const { MINTS } = await load('data/geo.js'); const { ACHIEVEMENTS } = await load('data/achievements/index.js')
const ref = (r, w) => SOURCES[r] || bad(`source ${r} in ${w}`); const isCoin = (c, w) => COIN_BY_ID[c] || bad(`coin ${c} in ${w}`)
for (const c of COINS) { if (!L.bg.coins[c.id]) bad(`text ${c.id}`); if (!MINTS[c.mint] || !L.bg.ui.mint[c.mint]) bad(`mint ${c.mint}`); if (!CIVS.includes(c.civ) || !METALS.includes(c.metal)) bad(`civ/metal ${c.id}`); c.refs.forEach((r) => ref(r, c.id)); for (const s of ['obv', 'rev']) for (const x of ['.webp', '-s.webp', '-n.jpg']) if (!fs.existsSync(path.join(root, `../public/coins/${c.id}-${s}${x}`))) bad(`image ${c.id}-${s}${x}`) }
const puzzle = (p, x, w) => { if (!x?.q || !x.ok) bad(`puzzle text ${w}`); for (const k of p.options || p.items || p.pairs || []) if (!x.o?.[k]) bad(`option ${w}.${k}`); if (p.coin) isCoin(p.coin, w); if (p.type === 'choice' && !p.options.includes(p.answer)) bad(`answer ${w}`) }
let scenes = 0; const noteKeys = new Set(); const flags = new Set(CHAPTERS.flatMap((c) => Object.values(c.scenes).flatMap((s) => [s.flag, ...(s.choices || []).map((x) => x.flag)])))
for (const c of CHAPTERS) {
  const T = L.bg.story[c.id]; isCoin(c.coin, c.id); const seen = new Set(); const go = (k) => { if (seen.has(k)) return; seen.add(k); const s = c.scenes[k]; if (!s) return bad(`scene ${c.id}.${k}`); (s.choices || []).forEach((x) => go(x.to)); if (s.puzzle) go(s.puzzle.to) }; go(c.start)
  for (const [k, s] of Object.entries(c.scenes)) {
    scenes++; const x = T[k]; const w = `${c.id}.${k}`; if (!x) { bad(`text ${w}`); continue } if (!seen.has(k)) bad(`unreachable ${w}`); if (!s.end && !s.choices && !s.puzzle) bad(`dead end ${w}`); if (!!s.fact !== !!x.f) bad(`fact ${w}`); if (s.src) ref(s.src, w); if (s.reward) isCoin(s.reward, w)
    for (const o of s.choices || []) { if (!x.c?.[o.id]) bad(`choice ${w}.${o.id}`); for (const f of o.need?.flags || []) if (!flags.has(f)) bad(`flag ${f}`); if (o.gives) isCoin(o.gives, w) }
    if (s.puzzle) puzzle(s.puzzle, x, w); for (const f of s.if || []) { if (!x.if?.[f]) bad(`if ${w}.${f}`); if (!flags.has(f)) bad(`flag ${f} ${w}`) } for (const f of Object.keys(x.if || {})) if (!s.if?.includes(f)) bad(`unused if ${w}.${f}`)
    for (const l of ['bg', 'en']) { const all = JSON.stringify(L[l].story[c.id][k]); for (const m of all.matchAll(/\(\([^|)]+\|([^)]+)\)\)/g)) { if (!x.n?.[m[1]]) bad(`note ${w}.${m[1]}`); noteKeys.add(`${c.id}.${m[1]}`) } for (const m of all.matchAll(/\[\[[^|\]]+\|([^\]]+)\]\]/g)) if (!TERMS.includes(m[1])) bad(`term ${m[1]} ${w}`) }
  }
}
for (const a of ARTICLES) { if (!L.bg.encyclopedia[a.id]) bad(`article ${a.id}`); a.refs.forEach((r) => ref(r, a.id)); a.coins.forEach((c) => isCoin(c, a.id)) }
for (const q of QUESTIONS) { const x = L.bg.quizzes[q.id]; if (!x || x[1].length < 2 || new Set(x[1]).size !== x[1].length) bad(`question ${q.id}`); if (q.coin) isCoin(q.coin, q.id) }
for (const h of HUNTS) { h.rewards.forEach((c) => isCoin(c, h.id)); h.steps.forEach((s, i) => puzzle(s, L.bg.hunts[h.id].steps[i], `${h.id}.${i}`)) }
for (const d of DAYS) { if (!L.bg.explore.days[d.id]) bad(`day ${d.id}`); if (d.c) isCoin(d.c, d.id) } for (const e of EVENTS) if (!L.bg.explore.events[e.id]) bad(`event ${e.id}`); for (const t of TERMS) if (!L.bg.dictionary[t]) bad(`term ${t}`); if (L.bg.explore.facts.length !== FACT_COUNT) bad('facts'); for (const a of ACHIEVEMENTS) { if (!L.bg.achievements[a.id]) bad(`achievement ${a.id}`); isCoin(a.coin, a.id) }
const { MOTIFS } = await load('data/motifs.js'); for (const k of Object.keys(MOTIFS)) if (!L.bg.ui.mintp.motifs[k]) bad(`motif ${k}`); const { SCRIPTS, hasScript } = await load('data/scripts.js'); for (const c of COINS) if (!SCRIPTS.some((s) => hasScript(c.id, s))) bad(`script ${c.id}`)
console.log(`${COINS.length} coins, ${CHAPTERS.length} chapters, ${scenes} scenes, ${noteKeys.size} hidden notes, ${ARTICLES.length} articles, ${QUESTIONS.length} questions, ${TERMS.length} terms`)
if (errs.length) { console.error([...new Set(errs)].join('\n')); process.exit(1) } console.log('Content OK')
