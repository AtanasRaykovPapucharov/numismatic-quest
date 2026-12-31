import { defineBoot } from '#q-app'
import { createI18n } from 'vue-i18n'
import { LOCALES, loadMessages } from '@/i18n'
import { readKey } from '@/stores/persist'

export const i18n = createI18n({ legacy: false, locale: 'bg', fallbackLocale: 'bg', messages: {}, missingWarn: false, fallbackWarn: false })

/** Loads the messages first and switches second, so the interface never flashes raw keys. */
export async function setLanguage (l) {
  if (!i18n.global.availableLocales.includes(l)) i18n.global.setLocaleMessage(l, await loadMessages(l))
  i18n.global.locale.value = l
  document.documentElement.lang = l
}

export default defineBoot(async ({ app }) => {
  const saved = readKey('app')?.locale
  await setLanguage(LOCALES.includes(saved) ? saved : 'bg')
  app.use(i18n)
})
