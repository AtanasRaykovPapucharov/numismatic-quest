import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { COIN_BY_ID } from '@/data/coins'

const walk = (o, path) => path.split('.').reduce((x, k) => (x == null ? x : x[k]), o)

/** t() for interface strings, tx() for raw content trees, plus locale-aware formatters. */
export function useText () {
  const { t, locale, getLocaleMessage } = useI18n({ useScope: 'global' })
  const tx = (path) => walk(getLocaleMessage(locale.value), path) ?? walk(getLocaleMessage('bg'), path)
  const coin = (id) => tx(`coins.${id}`) || {}
  const tag = computed(() => (locale.value === 'bg' ? 'bg-BG' : 'en-GB'))
  const num = (n, o) => (n == null || n === '' ? '—' : new Intl.NumberFormat(tag.value, o).format(n))
  const eur = (n) => num(n || 0, { style: 'currency', currency: 'EUR', maximumFractionDigits: 2, minimumFractionDigits: 0 })
  const year = (y) => (y == null ? '—' : y < 0 ? t('era.bc', { y: -y }) : y < 1000 ? t('era.ad', { y }) : t('era.plain', { y }))
  const date = (d, o = { day: 'numeric', month: 'long', year: 'numeric' }) => {
    if (!d) return '—'
    const x = typeof d === 'string' ? new Date(...d.split('-').map((v, i) => (i === 1 ? v - 1 : +v))) : new Date(d)
    return new Intl.DateTimeFormat(tag.value, o).format(x)
  }
  const country = (c) => { if (!c || c === 'other') return t('metal.other'); try { return new Intl.DisplayNames([tag.value], { type: 'region' }).of(c) } catch { return c } }
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1)
  const roman = (n) => ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'][n]
  /** Coin texts indexed for search: name, denomination, mint, legends. */
  const haystack = (id) => { const c = coin(id); return [c.name, c.denom, c.mint, c.date, c.obv, c.rev, t(`civ.${COIN_BY_ID[id].civ}`), t(`metal.${COIN_BY_ID[id].metal}`)].join(' ').toLocaleLowerCase(tag.value) }
  return { t, tx, coin, num, eur, year, date, country, cap, roman, haystack, locale, tag }
}
export const asset = (p) => `${import.meta.env.BASE_URL}${p}`.replace(/^\.\/\//, './')
export const shuffle = (a, rnd = Math.random) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]] } return b }
