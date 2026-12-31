import { defineStore } from 'pinia'

export const useAppStore = defineStore('app', {
  // pxPerMm: measured by the reader against a bank card, null until then
  state: () => ({ locale: 'bg', theme: 'dark', lampUsed: false, sound: true, pxPerMm: null }),
  actions: {
    setLocale (l) { this.locale = l },
    toggleLocale () { this.locale = this.locale === 'bg' ? 'en' : 'bg' },
    setTheme (t) { this.theme = t }
  },
  persist: true
})
