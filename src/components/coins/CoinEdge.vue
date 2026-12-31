<script setup>
import { computed } from 'vue'
import { EDGES } from '@/data/coins/edges'
import { COIN_BY_ID } from '@/data/coins'
import { useText } from '@/composables/useText'
const props = defineProps({ id: { type: String, required: true } })
const { t } = useText()
const e = computed(() => EDGES[props.id] || { kind: 'unknown' })
const tone = computed(() => ({ gold: '#c99f45', silver: '#b9b7b2', bronze: '#77704a', copper: '#a56a47', electrum: '#cdb473', bimetal: '#b5b2aa', nickel: '#b5b2aa' }[COIN_BY_ID[props.id].metal]))
const reeds = computed(() => { const o = []; for (let x = 4; x < 600; x += 5) if (e.value.kind === 'reeded' || Math.floor(x / 100) % 2 === 0) o.push(x); return o })
const wave = computed(() => { let d = 'M0 8'; for (let x = 0; x <= 600; x += 12) d += ` L${x} ${(6 + 3.2 * Math.sin(x * 0.05) + 2 * Math.sin(x * 0.17)).toFixed(1)}`; for (let x = 600; x >= 0; x -= 12) d += ` L${x} ${(38 + 2.6 * Math.sin(x * 0.043) + 1.8 * Math.sin(x * 0.2)).toFixed(1)}`; return `${d}Z` })
</script>
<template>
  <figure>
    <svg v-if="e.kind !== 'unknown'" viewBox="0 0 600 44" role="img" :aria-label="t(`edge.${e.kind}`)">
      <defs><linearGradient :id="`eg-${id}`" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".5" /><stop offset=".25" stop-color="#fff" stop-opacity=".45" /><stop offset=".5" stop-color="#fff" stop-opacity=".05" /><stop offset="1" stop-color="#000" stop-opacity=".55" /></linearGradient></defs>
      <path v-if="e.kind === 'irregular'" :d="wave" :fill="tone" /><rect v-else y="4" width="600" height="36" :fill="tone" />
      <g v-if="e.kind === 'segmented' || e.kind === 'reeded'"><rect v-for="x in reeds" :key="x" :x="x" y="4" width="2" height="36" fill="#000" opacity=".42" /></g>
      <g v-if="e.kind === 'ornament'"><path v-for="i in 25" :key="i" :d="`M${i * 24 - 20} 22 q10 -14 20 0 q-10 14 -20 0`" fill="none" stroke="#000" stroke-opacity=".5" stroke-width="2" /></g>
      <text v-if="e.kind === 'lettered'" x="300" y="29" text-anchor="middle" textLength="520" font-family="Forum, serif" font-size="21" fill="#000" fill-opacity=".62">{{ e.text }}</text>
      <path v-if="e.kind === 'irregular'" :d="wave" :fill="`url(#eg-${id})`" /><rect v-else y="4" width="600" height="36" :fill="`url(#eg-${id})`" />
    </svg>
    <figcaption>{{ t(`edge.${e.kind}`) }}<template v-if="e.text">: „{{ e.text }}“</template></figcaption>
  </figure>
</template>
<style scoped>svg { width: 100%; display: block; } figcaption { font-size: 16px; color: var(--dim); margin-top: 7px; }</style>
