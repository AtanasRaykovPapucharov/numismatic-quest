<script setup>
import { computed } from 'vue'
const props = defineProps({ title: { type: String, required: true }, rows: { type: Array, required: true }, label: { type: Function, required: true } })
const max = computed(() => Math.max(1, ...props.rows.map((r) => r.n)))
</script>
<template>
  <section><h3>{{ title }}</h3><ul><li v-for="r in rows.slice(0, 7)" :key="r.k"><span>{{ label(r.k) }}</span><div><i :style="{ width: `${(r.n / max) * 100}%` }" /></div><b>{{ r.n }}</b></li></ul></section>
</template>
<style scoped>
h3 { margin-bottom: 12px; } li { display: grid; grid-template-columns: minmax(0, 9.5em) 1fr 1.6em; gap: 10px; align-items: center; padding: 4px 0; font-size: 16px; } span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } div { height: 12px; background: var(--line-soft); } i { display: block; height: 100%; background: var(--gold-fill); transition: width .5s; } b { text-align: right; font-variant-numeric: tabular-nums; }
</style>
