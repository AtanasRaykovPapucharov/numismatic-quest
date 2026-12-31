import { defineStore } from 'pinia'
import { today } from '@/composables/useDates'
export const LIMIT = 12
export const blankDesign = () => ({ name: '', metal: 'silver', border: 'dots', obv: { motif: 'owl', top: '', bottom: '', strokes: [] }, rev: { motif: 'wheat', top: '', bottom: '', strokes: [] } })
/** Coins of the reader's own invention. `best` is the best hammer blow, 0–100. */
export const useMintStore = defineStore('mint', {
  state: () => ({ items: [], best: 0, struck: 0 }),
  actions: {
    record (q) { this.struck++; this.best = Math.max(this.best, q) },
    save (item) { if (this.items.length >= LIMIT) return false; this.items.unshift({ ...JSON.parse(JSON.stringify(item)), id: `m${Date.now().toString(36)}`, at: today() }); return true },
    remove (id) { this.items = this.items.filter((i) => i.id !== id) }
  },
  persist: true
})
