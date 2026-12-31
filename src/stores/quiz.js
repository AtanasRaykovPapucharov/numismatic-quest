import { defineStore } from 'pinia'
import { useAchievementStore } from './achievements'

export const useQuizStore = defineStore('quiz', {
  state: () => ({ best: {}, runs: [] }),
  getters: {
    bestOf: (s) => (cat, lvl) => s.best[`${cat}:${lvl}`] ?? null,
    /** Level n+1 opens at 60 % on level n. */
    unlockedLevel: (s) => (cat) => ((s.best[`${cat}:2`] ?? 0) >= 60 ? 3 : (s.best[`${cat}:1`] ?? 0) >= 60 ? 2 : 1),
    categories: (s) => [...new Set(s.runs.map((r) => r.cat))],
    perfect: (s) => s.runs.filter((r) => r.pct === 100).length
  },
  actions: {
    finish ({ cat, lvl, right, total, points }) {
      const pct = Math.round((right / total) * 100); const k = `${cat}:${lvl}`; const record = pct > (this.best[k] ?? -1)
      if (record) this.best[k] = pct
      this.runs.push({ cat, lvl, pct, points, at: Date.now() }); if (this.runs.length > 60) this.runs.shift()
      useAchievementStore().award(`quiz:${k}:${Math.floor(pct / 20)}`, Math.round(pct / 5) * lvl)
      return { pct, record }
    }
  },
  persist: true
})
