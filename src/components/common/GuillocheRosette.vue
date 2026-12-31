<script setup>
// Banknote guilloche drawn from two superposed sine families.
import { computed } from 'vue'
const props = defineProps({ petals: { type: Number, default: 24 }, rings: { type: Number, default: 7 }, inner: { type: Number, default: 0.52 } })
const paths = computed(() => {
  const out = []
  for (let r = 0; r < props.rings; r++) {
    const ph = (r / props.rings) * Math.PI * 2; let d = ''
    for (let i = 0; i <= 720; i++) {
      const a = (i / 720) * Math.PI * 2
      const mid = (1 + props.inner) / 2; const amp = (1 - props.inner) / 2
      const q = (mid + amp * Math.sin(a * props.petals + ph) * (0.72 + 0.28 * Math.cos(a * props.petals / 4))) * 100
      d += `${i ? 'L' : 'M'}${(q * Math.cos(a)).toFixed(2)} ${(q * Math.sin(a)).toFixed(2)}`
    }
    out.push(`${d}Z`)
  }
  return out
})
</script>
<template>
  <svg viewBox="-102 -102 204 204" aria-hidden="true"><path v-for="(d, i) in paths" :key="i" :d="d" fill="none" stroke="currentColor" stroke-width=".32" /></svg>
</template>
