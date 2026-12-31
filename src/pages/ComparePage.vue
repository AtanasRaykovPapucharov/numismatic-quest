<script setup>
import { computed, ref } from 'vue'
import CoinFace from '@/components/coins/CoinFace.vue'
import { COIN_BY_ID } from '@/data/coins'
import { useCoinsStore } from '@/stores/coins'
import { useText } from '@/composables/useText'
const store = useCoinsStore(); const { t, coin, num, year, tag } = useText(); const side = ref('obv'); const real = ref(true)
const ids = computed(() => store.compare.map((i) => (store.isLocked(i) ? 'athens-owl' : i))); const c = computed(() => ids.value.map((i) => COIN_BY_ID[i]))
const options = computed(() => store.visible.map((k) => ({ value: k.id, label: coin(k.id).name })).sort((a, b) => a.label.localeCompare(b.label, tag.value)))
const big = computed(() => Math.max(...c.value.map((k) => k.d || 24))); const size = (k) => (real.value ? `${((k.d || 24) / big.value) * 100}%` : '100%')
const rows = computed(() => [['date', (k) => coin(k.id).date], ['civ', (k) => t(`civ.${k.civ}`)], ['denom', (k) => coin(k.id).denom], ['metal', (k) => t(`metal.${k.metal}`)], ['weight', (k) => (k.w ? t('unit.g', { n: num(k.w) }) : t('coin.unknown'))], ['diameter', (k) => (k.d ? t('unit.mm', { n: num(k.d) }) : t('coin.unknown'))], ['mint', (k) => coin(k.id).mint], ['obv', (k) => coin(k.id).obv], ['rev', (k) => coin(k.id).rev], ['significance', (k) => coin(k.id).why]])
const verdict = computed(() => { const [a, b] = c.value; const gap = Math.abs(a.y - b.y) - (a.y * b.y < 0 ? 1 : 0); /* there is no year zero */ const o = [t('cmp.gap', { n: num(gap), a: year(Math.min(a.y, b.y)), b: year(Math.max(a.y, b.y)) })]; if (a.w && b.w) { const r = Math.max(a.w, b.w) / Math.min(a.w, b.w); o.push(r < 1.05 ? t('cmp.same') : t('cmp.times', { n: num(r, { maximumFractionDigits: 1 }), h: coin(a.w > b.w ? a.id : b.id).name })) } return o.join(' ') })
</script>
<template>
  <q-page class="shell section"><h1>{{ t('nav.compare') }}</h1><p class="lead">{{ t('cmp.lead') }}</p><div class="pick"><q-select v-for="n in [0, 1]" :key="n" outlined emit-value map-options :model-value="ids[n]" :options="options" :label="t(n ? 'cmp.b' : 'cmp.a')" @update:model-value="(v) => store.setCompare(n, v)" /></div>
    <div class="st tray"><div v-for="k in c" :key="k.id" class="sl"><span :style="{ width: size(k) }"><CoinFace :id="k.id" :side="side" /></span></div></div><div class="ctl"><div class="segs"><button v-for="s in ['obv', 'rev']" :key="s" type="button" class="seg" :class="{ on: side === s }" @click="side = s">{{ t(`coin.${s}`) }}</button></div><button type="button" class="seg" :class="{ on: real }" :aria-pressed="real" @click="real = !real">{{ t('cmp.real') }}</button></div>
    <p class="read vd">{{ verdict }}</p><table><thead><tr><th /><th v-for="k in c" :key="k.id"><router-link class="link" :to="`/catalogue/${k.id}`">{{ coin(k.id).name }}</router-link></th></tr></thead><tbody><tr v-for="[k, f] in rows" :key="k"><th>{{ t(`field.${k}`) }}</th><td v-for="x in c" :key="x.id">{{ f(x) }}</td></tr></tbody></table></q-page>
</template>
<style scoped>
.lead { margin: 14px 0 28px; } .pick { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; } .st { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); border: 1px solid var(--line); margin-top: 20px; } .sl { min-width: 0; padding: clamp(18px, 5vw, 56px); display: grid; place-items: center; min-height: clamp(190px, 36vw, 480px); } .sl + .sl { border-left: 1px solid rgba(207, 166, 83, .22); } .sl span { transition: width .5s cubic-bezier(.2, .7, .2, 1); display: block; max-width: 420px; } .ctl { display: flex; justify-content: center; gap: 24px; margin: 16px 0 30px; flex-wrap: wrap; } .vd { text-align: center; font-size: 20px; max-width: 60ch; margin: 0 auto 34px; } table { width: 100%; border-collapse: collapse; table-layout: fixed; font-size: 17px; line-height: 1.45; } th, td { text-align: left; vertical-align: top; padding: 12px 14px 12px 0; border-bottom: 1px solid var(--line-soft); font-weight: 400; } thead th { font: 400 20px/1.25 var(--display); } tr > :first-child { width: 150px; color: var(--dim); }
@media (max-width: 640px) { tr { display: grid; grid-template-columns: 1fr 1fr; border-bottom: 1px solid var(--line-soft); } tr > :first-child { grid-column: 1 / -1; width: auto; padding-bottom: 0; } thead tr > :first-child { display: none; } th, td { border: 0; font-size: 16px; overflow-wrap: anywhere; } .pick { grid-template-columns: 1fr; gap: 12px; } }
</style>
