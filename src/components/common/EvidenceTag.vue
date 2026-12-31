<script setup>
import { useText } from '@/composables/useText'
defineProps({ kind: { type: String, required: true } })
const { t } = useText()
const MARK = { verified: '●', scholarly: '◐', legend: '○', fiction: '✎' }
</script>
<template>
  <span class="ev" :class="kind"><i aria-hidden="true">{{ MARK[kind] }}</i>{{ t(`evidence.${kind}`) }}<q-tooltip max-width="280px">{{ t(`evidence.${kind}T`) }}</q-tooltip></span>
</template>
<style scoped>
.ev { display: inline-flex; align-items: center; gap: 7px; font: 700 15px/1.3 var(--ui); }
.ev i { font-style: normal; font-size: 13px; }
.verified { color: var(--ev-ok, var(--verd)); } .scholarly { color: var(--ev-gold, var(--gold)); } .legend { color: var(--ev-dim, var(--dim)); } .fiction { color: var(--ev-seal, var(--seal)); }
</style>
