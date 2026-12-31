<script setup>
/** Scene graph of one chapter: columns by distance from the start, walked links in gold. Walked scenes can be reopened. */
import { computed } from 'vue'
import { CHAPTER_BY_ID } from '@/data/chapters'
import { useBookStore } from '@/stores/book'
import { useText } from '@/composables/useText'
const props = defineProps({ id: { type: String, required: true } }); const emit = defineEmits(['open'])
const book = useBookStore(); const { t, tx } = useText()
const CW = 172; const RH = 96
const net = computed(() => {
  const S = CHAPTER_BY_ID[props.id].scenes; const start = CHAPTER_BY_ID[props.id].start; const links = []; const depth = { [start]: 0 }
  for (const [k, s] of Object.entries(S)) { for (const c of s.choices || []) if (!links.some((l) => l.a === k && l.b === c.to)) links.push({ a: k, b: c.to }); if (s.puzzle) links.push({ a: k, b: s.puzzle.to }) }
  // Longest distance, so every link points to the right. The graph has no cycles; the bound guards against a content mistake.
  for (let i = 0; i < Object.keys(S).length; i++) for (const l of links) if (l.a in depth && depth[l.a] + 1 > (depth[l.b] ?? -1)) depth[l.b] = depth[l.a] + 1
  const cols = []; for (const [k, d] of Object.entries(depth)) (cols[d] ||= []).push(k)
  const rows = Math.max(...cols.map((c) => c.length)); const pos = {}; cols.forEach((c, x) => c.forEach((k, i) => { pos[k] = { x: x * CW + CW / 2, y: (rows * RH) / (c.length + 1) * (i + 1) } }))
  return { S, links, pos, w: cols.length * CW, h: rows * RH }
})
const p = computed(() => book.progress[props.id]); const walked = computed(() => [...(p.value?.log || []).map((e) => e.s), ...(p.value ? [p.value.scene] : [])])
const seen = (k) => !!p.value?.seen.includes(k); const here = (k) => p.value?.scene === k
const hot = (l) => { const i = walked.value.indexOf(l.a); return i >= 0 && walked.value[i + 1] === l.b }
const path = ({ a, b }) => { const [m, n] = [net.value.pos[a], net.value.pos[b]]; const c = (n.x - m.x) / 2; return `M${m.x} ${m.y}C${m.x + c} ${m.y} ${n.x - c} ${n.y} ${n.x} ${n.y}` }
const nodes = computed(() => Object.keys(net.value.pos).map((k) => ({ k, ...net.value.pos[k], seen: seen(k), here: here(k), back: walked.value.includes(k), end: !!net.value.S[k].end, name: seen(k) ? tx(`story.${props.id}.${k}`).h : t('path.unseen') })))
</script>
<template>
  <div class="mp"><div class="in" :style="{ width: `${net.w}px`, height: `${net.h}px` }">
    <svg :viewBox="`0 0 ${net.w} ${net.h}`" :width="net.w" :height="net.h" aria-hidden="true"><path v-for="(l, i) in net.links" :key="i" :d="path(l)" :class="{ hot: hot(l) }" /></svg>
    <component :is="n.back ? 'button' : 'span'" v-for="n in nodes" :key="n.k" :type="n.back ? 'button' : undefined" class="nd" :class="{ seen: n.seen, here: n.here, end: n.end, back: n.back }" :style="{ left: `${n.x}px`, top: `${n.y}px` }" :aria-current="n.here || undefined" @click="n.back && emit('open', n.k, n.name, n.here)"><i /><b>{{ n.name }}</b><small v-if="n.here">{{ t('path.here') }}</small></component>
  </div></div>
</template>
<style scoped>
.mp { overflow-x: auto; padding-bottom: 8px; } .in { position: relative; margin-inline: auto; } svg { position: absolute; inset: 0; } path { fill: none; stroke: var(--line); stroke-width: 1.5; stroke-dasharray: 3 5; } path.hot { stroke: var(--gold-fill); stroke-width: 2.5; stroke-dasharray: none; }
.nd { position: absolute; transform: translate(-50%, -11px); width: 156px; display: grid; justify-items: center; gap: 5px; text-align: center; background: none; border: 0; color: var(--dim); font: 400 15px/1.2 var(--ui); padding: 0; } i { width: 22px; height: 22px; border-radius: 50%; border: 2px solid var(--dim); background: var(--bg); } b { font-weight: 400; background: var(--bg); padding-inline: 4px; } .seen { color: var(--ink); } .seen i { border-color: var(--gold-fill); background: var(--gold-fill); } .end i { border-radius: 3px; rotate: 45deg; scale: .86; } .here i { outline: 2px solid var(--gold-fill); outline-offset: 4px; } small { color: var(--gold); font-size: 14.5px; } button.nd { cursor: pointer; } button.nd:hover b { color: var(--gold); }
</style>
