<script setup>
import { reactive, computed } from 'vue'
import CoinFace from '@/components/coins/CoinFace.vue'
import { METALS } from '@/data/coins'
import { SCRIPTS, hasScript } from '@/data/scripts'
import { fit } from '@/composables/useNumismath'
import { useCoinsStore } from '@/stores/coins'
import { useText } from '@/composables/useText'
const store = useCoinsStore(); const { t, coin, num } = useText(); const f = reactive({ w: null, d: null, metal: null, script: null })
const asked = computed(() => +f.w > 0 || +f.d > 0 || f.metal || f.script)
const hits = computed(() => (asked.value ? store.visible.map((c) => ({ c, s: fit(c, { ...f, w: +f.w, d: +f.d }, hasScript) })).filter((x) => x.s > 0.55).sort((a, b) => b.s - a.s).slice(0, 6) : []))
const LINKS = [['Numista', 'https://en.numista.com/'], ['Corpus Nummorum', 'https://www.corpus-nummorum.eu/'], ['OCRE', 'https://numismatics.org/ocre/'], ['PELLA', 'https://numismatics.org/pella/']]
</script>
<template>
  <div class="tg"><section><p class="read">{{ t('tool.idT', { n: store.visible.length }) }}</p><div class="f"><q-input v-model="f.w" outlined type="number" min="0" step="0.01" :label="t('tool.w')" /><q-input v-model="f.d" outlined type="number" min="0" step="0.1" :label="t('tool.d')" /><q-select v-model="f.metal" outlined clearable emit-value map-options :label="t('field.metal')" :options="METALS.filter((m) => m !== 'other').map((v) => ({ value: v, label: t(`metal.${v}`) }))" /><q-select v-model="f.script" outlined clearable emit-value map-options :label="t('tool.script')" :options="SCRIPTS.map((v) => ({ value: v, label: t(`tool.sc.${v}`) }))" /></div><p class="dim">{{ t('tool.idMore') }} <template v-for="([n, u], i) in LINKS" :key="n"><a class="link" :href="u" target="_blank" rel="noopener">{{ n }}</a>{{ i < LINKS.length - 1 ? ', ' : '' }}</template></p></section>
  <section role="status"><ul v-if="hits.length" class="hits"><li v-for="x in hits" :key="x.c.id"><router-link :to="`/catalogue/${x.c.id}`"><CoinFace :id="x.c.id" alt=" " sizes="70px" /><span><b>{{ coin(x.c.id).name }}</b><small>{{ [x.c.w && t('unit.g', { n: num(x.c.w) }), x.c.d && t('unit.mm', { n: num(x.c.d) })].filter(Boolean).join(', ') }}</small></span><em>{{ t('tool.match', { n: Math.round(x.s * 100) }) }}</em></router-link></li></ul><p v-else class="dim">{{ t(asked ? 'tool.idNone' : 'tool.idEmpty') }}</p></section></div>
</template>
<style scoped>.hits a { display: grid; grid-template-columns: 70px 1fr auto; gap: 16px; align-items: center; padding: 10px 0; border-bottom: 1px solid var(--line-soft); } b { font: 400 20px/1.2 var(--display); display: block; } a:hover b { color: var(--gold); } small { font-size: 15px; color: var(--dim); } em { font: 400 17px/1 var(--ui); color: var(--gold); }</style>
