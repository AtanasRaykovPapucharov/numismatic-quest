import { defineBoot } from '#q-app'
import { watch } from 'vue'
import { useAchievementStore } from '@/stores/achievements'

/** Any change in the live metrics re-evaluates every achievement automatically. */
export default defineBoot(({ store }) => {
  const a = useAchievementStore(store)
  watch(() => a.metrics, () => a.evaluate(), { deep: true, immediate: true })
})
