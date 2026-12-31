/** Question builder shared by the quizzes and the daily challenge. With a seeded `rnd` the set is the same for everyone. */
import { QUESTIONS } from '@/data/quizzes'
import { CIVS } from '@/data/coins'
import { shuffle } from './useText'
export function pictures ({ kind, pool, n, lvl, rnd = Math.random }) {
  return shuffle(pool, rnd).slice(0, n).map((c) => {
    const side = lvl === 1 || rnd() < 0.5 ? 'obv' : 'rev'
    if (kind === 'period') return { kind, id: c.id, coin: c.id, side, options: shuffle([c.civ, ...shuffle(CIVS.filter((x) => x !== c.civ), rnd).slice(0, lvl + 1)], rnd), answer: c.civ }
    const near = pool.filter((x) => x.id !== c.id && (lvl === 1 || x.civ === c.civ || x.metal === c.metal)); const rest = pool.filter((x) => x.id !== c.id && !near.includes(x))
    return { kind: 'identify', id: c.id, coin: c.id, side, options: shuffle([c.id, ...[...shuffle(near, rnd), ...shuffle(rest, rnd)].slice(0, 3).map((x) => x.id)], rnd), answer: c.id }
  })
}
const written = (q, tx, rnd) => ({ ...q, kind: 'text', options: shuffle(tx(`quizzes.${q.id}`)[1].map((_, k) => k), rnd), answer: 0 })
export function authored ({ cat, lvl, n, tx, rnd = Math.random }) {
  const all = QUESTIONS.filter((q) => q.cat === cat); const main = shuffle(all.filter((q) => q.lvl <= lvl), rnd); const extra = shuffle(all.filter((q) => q.lvl > lvl), rnd).sort((a, b) => a.lvl - b.lvl)
  return [...main, ...extra].slice(0, n).sort((a, b) => a.lvl - b.lvl).map((q) => written(q, tx, rnd))
}
export function dailySet ({ pool, tx, rnd }) {
  const [a, b, c] = shuffle(QUESTIONS, rnd); const [p, i] = [pictures({ kind: 'identify', pool, n: 1, lvl: 1, rnd })[0], pictures({ kind: 'period', pool, n: 1, lvl: 2, rnd })[0]]
  return [p, written(a, tx, rnd), i, written(b, tx, rnd), written(c, tx, rnd)]
}
