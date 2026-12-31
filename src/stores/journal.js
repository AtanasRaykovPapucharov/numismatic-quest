import { defineStore } from 'pinia'

export const useJournalStore = defineStore('journal', {
  state: () => ({ entries: [], read: [] }),
  getters: { sorted: (s) => [...s.entries].sort((a, b) => b.at - a.at), readCount: (s) => s.read.length },
  actions: {
    save (e) {
      const i = this.entries.findIndex((x) => x.id === e.id)
      if (i >= 0) this.entries.splice(i, 1, { ...this.entries[i], ...e, edited: Date.now() })
      else this.entries.push({ ...e, id: `j${Date.now()}`, at: Date.now() })
    },
    remove (id) { this.entries = this.entries.filter((e) => e.id !== id) },
    markRead (id) { if (!this.read.includes(id)) this.read.push(id) }
  },
  persist: true
})
