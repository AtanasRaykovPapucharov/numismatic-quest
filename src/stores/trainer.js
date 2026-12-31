import { defineStore } from 'pinia'
import { today, daysBetween, parseDay } from '@/composables/useDates'
/** Leitner boxes: a right answer moves the card up, a wrong one sends it back to the first box. */
export const GAPS = [0, 1, 3, 7, 16]
const later = (n) => { const d = parseDay(today()); d.setDate(d.getDate() + n); return today(d) }
export const useTrainerStore = defineStore('trainer', {
  state: () => ({ cards: {}, reviews: 0, daily: { last: null, streak: 0, best: 0, days: 0, marks: [] } }),
  getters: {
    known: (s) => Object.values(s.cards).filter((c) => c.b >= 3).length,
    seen: (s) => Object.keys(s.cards).length,
    dailyDone: (s) => s.daily.last === today(),
    /** A streak survives only until the end of the next day. */
    dailyStreak: (s) => (s.daily.last && daysBetween(s.daily.last, today()) <= 1 ? s.daily.streak : 0)
  },
  actions: {
    due (ids) { const t = today(); return ids.filter((id) => this.cards[id] && this.cards[id].d <= t) },
    fresh (ids) { return ids.filter((id) => !this.cards[id]) },
    boxes (ids) { const n = GAPS.map(() => 0); for (const id of ids) if (this.cards[id]) n[this.cards[id].b]++; return n },
    grade (id, ok) { const b = ok ? Math.min(GAPS.length - 1, (this.cards[id]?.b ?? 0) + 1) : 0; this.cards[id] = { b, d: later(GAPS[b]) }; this.reviews++ },
    finishDaily (marks) {
      if (this.dailyDone) return
      const streak = this.dailyStreak + 1
      this.daily = { last: today(), streak, best: Math.max(this.daily.best, streak), days: this.daily.days + 1, marks }
    }
  },
  persist: true
})
