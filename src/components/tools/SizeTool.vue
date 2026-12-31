<script setup>
import { ref, computed } from 'vue'
import CoinFace from '@/components/coins/CoinFace.vue'
import { useCoinsStore } from '@/stores/coins'
import { useAppStore } from '@/stores/app'
import { useText } from '@/composables/useText'
const store = useCoinsStore(); const app = useAppStore(); const { t, coin, num } = useText()
const CARD = 85.6; const CSS = 96 / 25.4; const setting = ref(app.pxPerMm == null); const draft = ref(app.pxPerMm || CSS); const scale = computed(() => (setting.value ? draft.value : app.pxPerMm || CSS))
const sized = computed(() => store.visible.filter((c) => c.d)); const picked = ref(['athens-owl', 'mesembria-helmet', 'bg-5-leva-1885']); const options = computed(() => sized.value.map((c) => ({ value: c.id, label: coin(c.id).name })))
function ok () { app.pxPerMm = draft.value; setting.value = false }
</script>
<template>
  <div class="sz"><section v-if="setting"><h2>{{ t('tool.cal') }}</h2><p class="read">{{ t('tool.calT') }}</p><div class="cd"><div class="card" :style="{ width: `${CARD * draft}px`, height: `${53.98 * draft}px` }"><span>85,6 mm</span></div></div><input v-model.number="draft" type="range" min="2.4" max="9" step="0.01" :aria-label="t('tool.cal')"><button type="button" class="btn" @click="ok">{{ t('tool.calOk') }}</button><p class="dim">{{ t('tool.calNo') }}</p></section>
    <button v-else type="button" class="link" @click="setting = true">{{ t('tool.calRe') }}</button>
    <section><q-select v-model="picked" outlined multiple use-chips emit-value map-options :options="options" :label="t('tool.pick')" max-values="6" /><p class="read">{{ t('tool.sizeT') }}</p><div class="row2 tray"><figure v-for="id in picked" :key="id"><span :style="{ width: `${store.byId(id).d * scale}px` }"><CoinFace :id="id" sizes="260px" /></span><figcaption>{{ coin(id).name }}<small>{{ t('unit.mm', { n: num(store.byId(id).d) }) }}</small></figcaption></figure></div></section></div>
</template>
<style scoped>
.sz { display: grid; gap: 34px; justify-items: start; } section { width: 100%; display: grid; gap: 14px; justify-items: start; } .q-field { width: min(720px, 100%); } input { width: min(560px, 100%); accent-color: #b48a3c; height: 34px; } .cd { width: 100%; overflow-x: auto; padding: 2px; } .card { border: 2px solid var(--gold-fill); border-radius: 12px; display: grid; place-items: center; background: linear-gradient(135deg, rgba(199, 156, 73, .22), rgba(199, 156, 73, .06)); font-size: 17px; } .row2 { width: 100%; display: flex; flex-wrap: wrap; gap: 34px; align-items: flex-end; padding: 34px; border: 1px solid var(--line); } figure { display: grid; gap: 12px; justify-items: center; } figure > span { display: block; } figcaption { font-size: 16px; line-height: 1.3; text-align: center; max-width: 180px; } small { display: block; opacity: .8; font-size: 15px; }
</style>
