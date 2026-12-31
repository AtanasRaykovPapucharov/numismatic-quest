import { defineBoot } from '#q-app'
import { watch } from 'vue'
import { Dark } from 'quasar'
import { i18n } from './i18n'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { useCollectionStore } from '@/stores/collection'

/** Restores language and theme, counts the visit and seeds the sample collection on first launch. */
export default defineBoot(({ store }) => {
  const app = useAppStore(store)
  watch(() => app.locale, (l) => { i18n.global.locale.value = l; document.documentElement.lang = l }, { immediate: true })
  watch(() => app.theme, (t) => Dark.set(t === 'auto' ? 'auto' : t === 'dark'), { immediate: true })
  useUserStore(store).checkIn()
  useCollectionStore(store).seed()
})
