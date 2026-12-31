import { defineStore } from 'pinia'
import { useCollectionStore } from './collection'
/** Which coins of the BNB register the reader owns: ticked by hand or present in the collection. */
export const useRegisterStore = defineStore('register', {
  state: () => ({ own: [], duel: { n: 0, w: 0 } }),
  getters: {
    owned: (s) => new Set([...s.own, ...useCollectionStore().items.filter((i) => i.reg && !i.sample).map((i) => i.reg)]),
    count () { return this.owned.size }
  },
  actions: {
    toggle (id) { const i = this.own.indexOf(id); if (i < 0) this.own.push(id); else this.own.splice(i, 1) },
    score (mode, n) { if (n <= this.duel[mode]) return false; this.duel[mode] = n; return true }
  },
  persist: true
})
