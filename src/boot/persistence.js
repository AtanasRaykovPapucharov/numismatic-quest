import { defineBoot } from '#q-app'
import { watch } from 'vue'
import { Dark } from 'quasar'
import { setLanguage } from './i18n'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { useCollectionStore } from '@/stores/collection'

/** Restores language and theme, counts the visit and seeds the sample collection on first launch. */
export default defineBoot(({ store }) => {
  const app = useAppStore(store); const user = useUserStore(store)
  watch(() => app.locale, async (l, old) => { try { await setLanguage(l) } catch { app.locale = old || 'bg' } }, { immediate: true })
  watch(() => app.theme, (t) => Dark.set(t === 'auto' ? 'auto' : t === 'dark'), { immediate: true })
  user.checkIn()
  // A tab left open past midnight still counts the new day.
  document.addEventListener('visibilitychange', () => { if (!document.hidden) user.checkIn() })
  useCollectionStore(store).seed()
})
