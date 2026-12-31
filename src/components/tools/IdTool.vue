<script setup>
import { reactive, computed } from 'vue'
import CoinFace from '@/components/coins/CoinFace.vue'
import { METALS } from '@/data/coins'
import { SCRIPTS, hasScript } from '@/data/scripts'
import { fit } from '@/composables/useNumismath'
import { useCoinsStore } from '@/stores/coins'
import { useRegister } from '@/composables/useRegister'
import MetalDisc from '@/components/register/MetalDisc.vue'
import { useText } from '@/composables/useText'
const store = useCoinsStore(); const { t, coin, num } = useText(); const f = reactive({ w: null, d: null, metal: null, script: null, y: null })
const reg = useRegister()
/** Identical coins of different years are one line: weight and size alone cannot tell them apart. */
const lev = computed(() => { if (!reg.ready.value || !(+f.w > 0 || +f.d > 0 || +f.y > 0) || !['cyrillic', null].includes(f.script)) return []; const m = new Map(); for (const r of reg.rows.value) { if (+f.y > 0 && r.y !== +f.y) continue; const s = +f.w > 0 || +f.d > 0 || f.metal ? fit(r, { w: +f.w, d: +f.d, metal: f.metal === 'copper' && r.metal === 'bronze' ? 'bronze' : f.metal }, hasScript) : 1; if (s < 0.7) continue; const g = m.get(r.spec) || { r, s, ys: [] }; if (!g.ys.includes(r.y)) g.ys.push(r.y); m.set(r.spec, g) } return [...m.values()].sort((a, b) => b.s - a.s).slice(0, 8) })
const asked = computed(() => +f.w > 0 || +f.d > 0 || f.metal || f.script)
const hits = computed(() => (asked.value ? store.visible.map((c) => ({ c, s: fit(c, { ...f, w: +f.w, d: +f.d }, hasScript) })).filter((x) => x.s > 0.55).sort((a, b) => b.s - a.s).slice(0, 6) : []))
const LINKS = [['Numista', 'https://en.numista.com/'], ['Corpus Nummorum', 'https://www.corpus-nummorum.eu/'], ['OCRE', 'https://numismatics.org/ocre/'], ['PELLA', 'https://numismatics.org/pella/']]
</script>
<template>
  <div class="tg"><section><p class="read">{{ t('tool.idT', { n: store.visible.length, r: reg.rows.value.length || 283 }) }}</p><div class="f"><q-input v-model="f.w" outlined type="number" min="0" step="0.01" :label="t('tool.w')" /><q-input v-model="f.d" outlined type="number" min="0" step="0.1" :label="t('tool.d')" /><q-select v-model="f.metal" outlined clearable emit-value map-options :label="t('field.metal')" :options="METALS.filter((m) => m !== 'other').map((v) => ({ value: v, label: t(`metal.${v}`) }))" /><q-select v-model="f.script" outlined clearable emit-value map-options :label="t('tool.script')" :options="SCRIPTS.map((v) => ({ value: v, label: t(`tool.sc.${v}`) }))" /><q-input v-model="f.y" outlined type="number" min="1" class="full" :label="t('tool.y')" /></div><p class="dim">{{ t('tool.idMore') }} <template v-for="([n, u], i) in LINKS" :key="n"><a class="link" :href="u" target="_blank" rel="noopener">{{ n }}</a>{{ i < LINKS.length - 1 ? ', ' : '' }}</template></p></section>
  <section role="status"><h2 v-if="lev.length">{{ t('tool.bnb') }}</h2><ul v-if="lev.length" class="hits"><li v-for="g in lev" :key="g.r.id"><router-link :to="{ path: '/register', query: { id: g.r.id } }"><span class="dc"><MetalDisc :metal="g.r.base" :size="g.r.d * 1.6" /></span><span><b>{{ reg.denom(g.r) }}</b><small>{{ g.ys.join(', ') }}</small><small>{{ reg.metalName(g.r) }}, {{ t('unit.g', { n: num(g.r.w) }) }}, {{ t('unit.mm', { n: num(g.r.d) }) }}</small></span><em>{{ t('tool.match', { n: Math.round(g.s * 100) }) }}</em></router-link></li></ul><h2 v-if="hits.length">{{ t('tool.own') }}</h2><ul v-if="hits.length" class="hits"><li v-for="x in hits" :key="x.c.id"><router-link :to="`/catalogue/${x.c.id}`"><CoinFace :id="x.c.id" alt=" " sizes="70px" /><span><b>{{ coin(x.c.id).name }}</b><small>{{ [x.c.w && t('unit.g', { n: num(x.c.w) }), x.c.d && t('unit.mm', { n: num(x.c.d) })].filter(Boolean).join(', ') }}</small></span><em>{{ t('tool.match', { n: Math.round(x.s * 100) }) }}</em></router-link></li></ul><p v-if="!hits.length && !lev.length" class="dim">{{ t(asked || +f.y > 0 ? 'tool.idNone' : 'tool.idEmpty') }}</p></section></div>
</template>
<style scoped>.hits a { display: grid; grid-template-columns: 70px 1fr auto; gap: 16px; align-items: center; padding: 10px 0; border-bottom: 1px solid var(--line-soft); } b { font: 400 20px/1.2 var(--display); display: block; } a:hover b { color: var(--gold); } small { display: block; } .dc { display: grid; place-items: center; } small { font-size: 15px; color: var(--dim); } em { font: 400 17px/1 var(--ui); color: var(--gold); }</style>
