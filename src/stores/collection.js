import { defineStore } from 'pinia'
import { COIN_BY_ID } from '@/data/coins'
import { SAMPLE_ITEMS } from '@/data/sampleCollection'
import { today } from '@/composables/useDates'

const uid = () => `c${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
const tally = (items, key) => Object.entries(items.reduce((o, i) => { const k = i[key] || 'other'; o[k] = (o[k] || 0) + 1; return o }, {})).map(([k, n]) => ({ k, n })).sort((a, b) => b.n - a.n)

export const useCollectionStore = defineStore('collection', {
  state: () => ({ items: [], seeded: false, view: 'grid' }),
  getters: {
    byId: (s) => (id) => s.items.find((i) => i.id === id),
    hasSamples: (s) => s.items.some((i) => i.sample),
    totalValue: (s) => s.items.reduce((n, i) => n + (Number(i.value) || 0), 0),
    totalPaid: (s) => s.items.reduce((n, i) => n + (Number(i.price) || 0), 0),
    byCountry: (s) => tally(s.items, 'country'), byPeriod: (s) => tally(s.items, 'civ'), byMetal: (s) => tally(s.items, 'metal'),
    timeline: (s) => s.items.filter((i) => Number.isFinite(i.year)).sort((a, b) => a.year - b.year)
  },
  actions: {
    seed () { if (this.seeded) return; this.items = SAMPLE_ITEMS.map((i) => ({ ...i, id: `sample-${i.obv.slice(4)}`, sample: true })); this.seeded = true },
    blank: () => ({ name: '', denom: '', country: 'BG', civ: 'modernbg', year: null, metal: 'silver', weight: null, diameter: null, grade: 'VF', value: null, price: null, acquired: today(), notes: '', provenance: '', fav: false, obv: '', rev: '' }),
    /** Prefill for "add to my collection" from a catalogue page. */
    draftFrom (coinId, text) {
      const c = COIN_BY_ID[coinId]
      return { name: text?.name || '', denom: text?.denom || '', country: c.country, civ: c.civ, year: c.y, metal: c.metal, weight: c.w, diameter: c.d, grade: 'VF', value: null, price: null, acquired: today(), notes: '', provenance: '', fav: false, obv: `ref:${coinId}`, rev: `ref:${coinId}`, ...(c.reg ? { reg: c.reg } : {}) }
    },
    save (item) {
      const i = this.items.findIndex((x) => x.id === item.id)
      if (i >= 0) { this.items.splice(i, 1, { ...item, sample: false }); return item.id }
      const id = uid(); this.items.push({ ...item, id, sample: false }); return id
    },
    duplicate (id) { const i = this.byId(id); if (!i) return null; const n = uid(); this.items.push({ ...i, id: n, sample: false }); return n },
    addMany (list) { for (const i of list) this.items.push({ ...i, id: uid(), sample: false }) },
    restore (item, index) { this.items.splice(index, 0, item) },
    remove (id) { const i = this.items.findIndex((x) => x.id === id); return i < 0 ? null : { item: this.items.splice(i, 1)[0], index: i } },
    clearSamples () { this.items = this.items.filter((i) => !i.sample) },
    toggleFav (id) { const i = this.byId(id); if (i) i.fav = !i.fav }
  },
  persist: true
})
