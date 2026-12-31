<script setup>
import { ref, computed } from 'vue'
import { density, fineness, nearestMetals, TROY } from '@/composables/useNumismath'
import { useText } from '@/composables/useText'
const { t, num, eur } = useText(); const air = ref(null); const water = ref(null); const gross = ref(null); const fine = ref(900); const price = ref(null)
const rho = computed(() => density(+air.value, +water.value)); const bad = computed(() => air.value && water.value && !rho.value)
const pairs = computed(() => (rho.value ? [['gold', 'copper'], ['gold', 'silver'], ['silver', 'copper']].map(([a, b]) => ({ a, b, x: fineness(rho.value, a, b) })) : []))
const pure = computed(() => (+gross.value > 0 && +fine.value > 0 && +fine.value <= 1000 ? (gross.value * fine.value) / 1000 : null))
const two = { maximumFractionDigits: 2 }
</script>
<template>
  <div class="tg"><section><div class="f"><q-input v-model="air" outlined type="number" min="0" step="0.01" :label="t('tool.air')" /><q-input v-model="water" outlined type="number" min="0" step="0.01" :label="t('tool.water')" :error="!!bad" :error-message="t('tool.dBad')" /></div>
    <div v-if="rho" class="out" role="status"><p>{{ t('tool.rho') }}</p><strong>{{ t('tool.rhoU', { n: num(rho, two) }) }}</strong><h3>{{ t('tool.near') }}</h3><ul><li v-for="m in nearestMetals(rho)" :key="m.k"><span>{{ t(`tool.m.${m.k}`) }}</span><b>{{ t('tool.rhoU', { n: num(m.v) }) }}</b></li></ul><p v-for="p in pairs.filter((x) => x.x !== null && x.x > 0.05)" :key="p.a + p.b">{{ t('tool.alloy', { a: t(`tool.m.${p.a}`), b: t(`tool.m.${p.b}`), n: num(Math.round(p.x * 100) * 10) }) }}</p></div>
    <p class="read">{{ t('tool.dHow') }}</p><p class="dim">{{ t('tool.dLimit') }}</p></section>
  <section><h2>{{ t('tool.noble') }}</h2><div class="f"><q-input v-model="gross" outlined type="number" min="0" step="0.01" :label="t('tool.gross')" /><q-input v-model="fine" outlined type="number" min="1" max="1000" :label="t('tool.fine')" /><q-input v-model="price" outlined type="number" min="0" step="0.01" class="full" :label="t('tool.price')" /></div><div v-if="pure" class="out" role="status"><strong class="mid">{{ t('tool.pure', { g: num(pure, { maximumFractionDigits: 3 }), o: num(pure / TROY, { maximumFractionDigits: 4 }) }) }}</strong><p v-if="+price > 0">{{ t('tool.worth', { n: eur(pure * price) }) }}</p></div></section></div>
</template>
