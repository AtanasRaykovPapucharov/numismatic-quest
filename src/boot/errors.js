import { defineBoot } from '#q-app'
import { Notify } from 'quasar'
import { i18n } from './i18n'

/** Last line of defence: a failed chunk or an unexpected error ends in a message, not in a blank page. */
export default defineBoot(({ app, router }) => {
  const t = i18n.global.t; let shown = 0
  const say = (key, reload) => { if (Date.now() - shown < 4000) return; shown = Date.now(); Notify.create({ message: t(key), color: 'negative', timeout: reload ? 0 : 5000, actions: reload ? [{ label: t('error.reload'), color: 'white', handler: () => location.reload() }] : [] }) }
  app.config.errorHandler = (e, _, info) => { console.error(`[${info}]`, e); say('error.unexpected') }
  router.onError((e) => { console.error(e); say('error.chunk', true) })
  // Fetch the most used pages in idle time, so the first click on them is instant.
  const idle = window.requestIdleCallback || ((f) => setTimeout(f, 1500))
  if (!navigator.connection?.saveData) idle(() => { import('@/pages/ChapterPage.vue'); import('@/pages/CoinDetailsPage.vue'); import('@/pages/CoinCataloguePage.vue') })
})
