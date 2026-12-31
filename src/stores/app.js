import { defineStore } from 'pinia'

export const useAppStore = defineStore('app', {
  state: () => ({ locale: 'bg', theme: 'dark', lampUsed: false }),
  actions: {
    setLocale (l) { this.locale = l },
    toggleLocale () { this.locale = this.locale === 'bg' ? 'en' : 'bg' },
    setTheme (t) { this.theme = t }
  },
  persist: true
})
