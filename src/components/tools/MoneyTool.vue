<script setup>
import { ref, computed } from 'vue'
import { EURO, LEVA } from '@/composables/useNumismath'
import { useText } from '@/composables/useText'
const { t, num } = useText(); const amount = ref(100); const from = ref('l1999'); const KEYS = ['l1999', 'l1962', 'l1952', 'eur']
const leva = computed(() => (Number(amount.value) || 0) * (from.value === 'eur' ? EURO : LEVA[from.value])); const to = (k) => (k === 'eur' ? leva.value / EURO : leva.value / LEVA[k])
</script>
<template>
  <div class="tg"><section><q-input v-model="amount" outlined type="number" min="0" step="0.01" :label="t('tool.amount')" /><div class="segs"><button v-for="k in KEYS" :key="k" type="button" class="seg" :class="{ on: from === k }" :aria-pressed="from === k" @click="from = k">{{ t(`tool.${k}`) }}</button></div><p class="read">{{ t('tool.rate') }}</p><p class="dim">{{ t('tool.rateT') }}</p></section>
  <section class="out" role="status"><ul><li v-for="k in KEYS.filter((x) => x !== from)" :key="k"><span>{{ t(`tool.${k}`) }}</span><b class="v">{{ num(to(k), { maximumFractionDigits: 2 }) }}</b></li></ul></section></div>
</template>
<style scoped>.v { font: 400 30px/1.2 var(--display); }</style>
