import { defineConfig } from '#q-app'

export default defineConfig(() => ({
  boot: ['i18n', 'persistence', 'achievements', 'errors'],
  css: ['fonts.css', 'app.scss'],
  extras: [], // icons are imported one by one as SVG, fonts come from @fontsource
  build: {
    vueRouterMode: 'hash',
    publicPath: './',
    // SINGLE=1 packs all code into one script and one stylesheet, handy for static hosts with a file limit
    extendViteConf (conf) {
      if (process.env.SINGLE) {
        conf.build.cssCodeSplit = false
        conf.build.rolldownOptions = { ...conf.build.rolldownOptions, output: { ...conf.build.rolldownOptions?.output, codeSplitting: false } }
      }
    }
  },
  devServer: { open: true },
  framework: {
    iconSet: 'svg-material-symbols-outlined',
    config: { notify: { position: 'bottom-left', timeout: 3600 } },
    plugins: ['Notify', 'Dialog', 'Dark', 'Meta']
  },
  animations: [],
  /* npm run build:pwa → installable and usable offline: the code and small pictures at once, the large ones as they are seen */
  pwa: {
    workboxMode: 'GenerateSW',
    injectPwaMetaTags: { statusBarStyle: 'black-translucent' },
    extendPWAGenerateSWOptions (o) {
      o.globPatterns = ['**/*.{js,css,html,woff2}', 'coins/*-s.webp', 'icons/icon-192x192.png']
      o.skipWaiting = o.clientsClaim = true
      o.cleanupOutdatedCaches = true
      o.runtimeCaching = [{ urlPattern: ({ url, sameOrigin }) => sameOrigin && /\/(coins|photos|plates|icons)\//.test(url.pathname), handler: 'CacheFirst', options: { cacheName: 'pictures', expiration: { maxEntries: 400 } } }]
    }
  }
}))
