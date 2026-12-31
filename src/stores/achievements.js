import { defineStore } from 'pinia'
import { ACHIEVEMENTS, LEVELS } from '@/data/achievements'
import { today } from '@/composables/useDates'
import { useBookStore } from './book'
import { useCoinsStore } from './coins'
import { useQuizStore } from './quiz'
import { useHuntStore } from './hunts'
import { useJournalStore } from './journal'
import { useCollectionStore } from './collection'
import { useUserStore } from './user'
import { useRegisterStore } from './register'
import { useMintStore } from './mint'
import { useTrainerStore } from './trainer'

export const useAchievementStore = defineStore('achievements', {
  state: () => ({ ledger: {}, unlocked: {}, queue: [] }),
  getters: {
    xp: (s) => Object.values(s.ledger).reduce((a, b) => a + b, 0),
    level () { let l = 0; while (l + 1 < LEVELS.length && this.xp >= LEVELS[l + 1]) l++; return l },
    levelShare () { const a = LEVELS[this.level]; const b = LEVELS[this.level + 1]; return b ? (this.xp - a) / (b - a) : 1 },
    nextAt () { return LEVELS[this.level + 1] ?? null },
    metrics () {
      const book = useBookStore(); const coins = useCoinsStore(); const quiz = useQuizStore(); const hunts = useHuntStore(); const j = useJournalStore(); const col = useCollectionStore(); const u = useUserStore(); const mint = useMintStore(); const reg = useRegisterStore(); const tr = useTrainerStore()
      const own = col.items.filter((i) => !i.sample)
      return {
        discovered: coins.discovered.length, secret: coins.secret.filter((c) => coins.isFound(c.id)).length,
        chapters: Object.keys(book.progress).filter((k) => book.progress[k].done), endings: book.endings.length, notes: book.notes.length,
        articles: j.read.length, entries: j.entries.length, quizRuns: quiz.runs.length, perfect: quiz.perfect, quizCats: quiz.categories.length,
        hunts: hunts.done.length, cases: hunts.cases, owned: own.length, photos: own.filter((i) => i.obv?.startsWith('data:') || i.rev?.startsWith('data:')).length, streak: u.streak.best,
        struck: mint.struck, bestStrike: mint.best, dailyDays: tr.daily.days, dailyBest: tr.daily.best, cards: tr.known, register: reg.count, duel: Math.max(reg.duel.n, reg.duel.w)
      }
    },
    list () { return ACHIEVEMENTS.map((a) => ({ ...a, at: this.unlocked[a.id] || null, now: Math.min(a.value(this.metrics), a.goal) })) },
    recent () { return this.list.filter((a) => a.at).sort((a, b) => b.at.localeCompare(a.at)) }
  },
  actions: {
    /** Each key pays once, so XP cannot be farmed by repeating a step. */
    award (key, amount) { if (!(key in this.ledger)) this.ledger[key] = amount },
    evaluate () {
      const m = this.metrics
      for (const a of ACHIEVEMENTS) if (!this.unlocked[a.id] && a.test(m)) { this.unlocked[a.id] = today(); this.award(`ach:${a.id}`, a.xp); this.queue.push(a.id) }
    }
  },
  persist: ['ledger', 'unlocked']
})
