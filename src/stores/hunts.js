import { defineStore } from 'pinia'
import { HUNTS, HUNT_BY_ID } from '@/data/hunts'
import { useCoinsStore } from './coins'
import { useAchievementStore } from './achievements'

export const useHuntStore = defineStore('hunts', {
  state: () => ({ step: {}, done: [], cases: 0, caseScore: 0 }),
  getters: {
    isDone: (s) => (id) => s.done.includes(id),
    isUnlocked () { return (id) => { const i = HUNTS.findIndex((h) => h.id === id); return i === 0 || this.isDone(HUNTS[i - 1].id) } }
  },
  actions: {
    advance (id) {
      const n = (this.step[id] || 0) + 1; useAchievementStore().award(`hunt:${id}:${n}`, 20)
      if (n < HUNT_BY_ID[id].steps.length) { this.step[id] = n; return }
      this.step[id] = 0
      if (!this.done.includes(id)) this.done.push(id)
      HUNT_BY_ID[id].rewards.forEach((c) => useCoinsStore().discover(c, `hunt:${id}`))
      useAchievementStore().award(`hunt:${id}`, 120)
    },
    solveCase (points, coin) { this.cases++; this.caseScore = Math.max(this.caseScore, points); useAchievementStore().award(`case:${this.cases}`, Math.max(5, Math.round(points / 5))); useCoinsStore().discover(coin, 'detective') }
  },
  persist: true
})
