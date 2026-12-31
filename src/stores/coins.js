import { defineStore } from 'pinia'
import { COINS, COIN_BY_ID } from '@/data/coins'
import { today } from '@/composables/useDates'
import { useAchievementStore } from './achievements'

export const useCoinsStore = defineStore('coins', {
  state: () => ({ discovered: [], favourites: [], compare: ['athens-owl', 'anastasius-follis'], fresh: [] }),
  getters: {
    all: () => COINS,
    byId: () => (id) => COIN_BY_ID[id],
    isFound: (s) => (id) => s.discovered.some((d) => d.id === id),
    isLocked () { return (id) => !!COIN_BY_ID[id]?.secret && !this.isFound(id) },
    visible () { return COINS.filter((c) => !this.isLocked(c.id)) },
    secret: () => COINS.filter((c) => c.secret),
    latest: (s) => [...s.discovered].reverse()
  },
  actions: {
    /** @returns {boolean} true when the coin is new to the player */
    discover (id, via) {
      if (!COIN_BY_ID[id] || this.isFound(id)) return false
      this.discovered.push({ id, via, at: today() })
      this.fresh.push(id)
      useAchievementStore().award(`coin:${id}`, COIN_BY_ID[id].secret ? 60 : 30)
      return true
    },
    toggleFavourite (id) { const i = this.favourites.indexOf(id); if (i < 0) this.favourites.push(id); else this.favourites.splice(i, 1) },
    setCompare (slot, id) { this.compare.splice(slot, 1, id) }
  },
  persist: ['discovered', 'favourites', 'compare']
})
