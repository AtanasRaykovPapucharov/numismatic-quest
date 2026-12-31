import { defineConfig } from '#q-app'

export default defineConfig(() => ({
  boot: ['i18n', 'persistence', 'achievements'],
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
  animations: []
}))
