import { defineBoot } from '#q-app'
import { createI18n } from 'vue-i18n'
import messages from '@/i18n'

export const i18n = createI18n({ legacy: false, locale: 'bg', fallbackLocale: 'bg', messages, missingWarn: false, fallbackWarn: false })

export default defineBoot(({ app }) => { app.use(i18n) })
