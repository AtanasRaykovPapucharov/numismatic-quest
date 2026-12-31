/** Bulgarian coins 1881–1990 from the BNB catalogue. Data and texts are separate chunks, fetched on first use. */
import { shallowRef, shallowReactive, computed, watch } from 'vue'
import { useText } from './useText'
const rows = shallowRef([]); const texts = shallowReactive({})
const load = { bg: () => import('@/i18n/bg/register.js'), en: () => import('@/i18n/en/register.js') }
const APP_METAL = { ag: 'silver', au: 'gold', cuni: 'nickel', bronze: 'bronze', cusnzn: 'copper', cual: 'copper', cu900: 'copper' }
function parse ([id, m, w, d, edge, n, mints, by, q, title, note, piefort]) {
  const [, y, v, u] = id.match(/^(\d+)-([\d_]+)([sl])/); const fine = m.match(/^(ag|au)(\d+)$/); const value = +v.replace('_', '.')
  return { id, y: +y, v: value, u, cents: u === 's' ? value : value * 100, m, base: fine?.[1] || m, fine: fine ? +fine[2] : null, metal: APP_METAL[fine?.[1] || m] || 'other', w, d, edge, n, mints: mints.split(' '), by, q, title, note, piefort: !!piefort, period: +y <= 1906 ? 'princ' : +y <= 1943 ? 'king' : 'rep', spec: `${v}${u}|${m}|${w}|${d}` }
}
export async function loadRegister () { if (!rows.value.length) { const all = (await import('@/data/register.js')).ROWS.map(parse); if (!rows.value.length) rows.value = all } return rows.value }
export function useRegister () {
  const { t, locale, num } = useText()
  loadRegister().catch(() => {}); watch(locale, async (l) => { if (!texts[l]) { try { texts[l] = (await load[l]()).default } catch { /* titles stay empty until the next visit */ } } }, { immediate: true })
  const x = computed(() => texts[locale.value]); const ready = computed(() => rows.value.length > 0 && !!x.value)
  const denom = (r) => t(`reg.u.${r.u}`, { n: r.v === 2.5 ? '2½' : num(r.v, { useGrouping: false }) }, r.v === 1 ? 1 : 2)
  const theme = (r) => (r.title < 0 ? '' : x.value?.titles[r.title] || '')
  const variant = (r) => [r.note && x.value?.notes[r.note], r.piefort && t('reg.piefort'), r.q && t(`reg.qk.${r.q}`)].filter(Boolean).join(', ')
  return {
    rows, ready, denom, theme, variant,
    name: (r) => `${denom(r)} ${t('era.plain', { y: r.y }).replace(' ', '\u00a0')}`,
    metalName: (r) => t(`reg.m.${r.base}`, { f: r.fine }),
    mintName: (r) => r.mints.map((m) => t(`reg.mints.${m}`)).join(', '),
    designer: (r) => (r.by < 0 ? t('reg.byNo') : x.value?.people[r.by] || ''),
    edgeName: (r) => (r.edge[0] === 't' ? t('reg.ek.t', { t: x.value?.edges[+r.edge.slice(1)] || '' }) : t(`reg.ek.${r.edge}`))
  }
}
/** Fields for the collection form. */
export const toItem = (r, { name, denom, theme }) => ({ name: `${name(r)}${theme(r) ? `, ${theme(r)}` : ''}`.slice(0, 120), denom: denom(r), country: 'BG', civ: 'modernbg', year: r.y, metal: r.metal, weight: r.w, diameter: r.d, reg: r.id })
