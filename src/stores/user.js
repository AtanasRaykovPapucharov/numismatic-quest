import { defineStore } from 'pinia'
import { today, daysBetween } from '@/composables/useDates'

export const useUserStore = defineStore('user', {
  state: () => ({
    name: '', avatar: 'athens-owl', since: null,
    streak: { last: null, count: 0, best: 0 },
    reading: { size: 19, width: 'normal', paper: 'parchment' }
  }),
  actions: {
    checkIn () {
      const t = today()
      if (!this.since) this.since = t
      if (this.streak.last === t) return
      const gap = this.streak.last ? daysBetween(this.streak.last, t) : 0
      if (gap < 0) return // the device clock went backwards: keep the streak as it is
      const count = gap === 1 ? this.streak.count + 1 : 1
      this.streak = { last: t, count, best: Math.max(this.streak.best, count) }
    }
  },
  persist: true
})
