<script setup>
/**
 * Tiny inline markup for story and articles. Everything is rendered as text nodes, never as HTML.
 *   *emphasis*   [[label|term]] → dictionary popup   ((label|note)) → hidden note
 */
import { computed } from 'vue'
import { useText } from '@/composables/useText'
const props = defineProps({ text: { type: String, required: true }, found: { type: Array, default: () => [] }, prefix: { type: String, default: '' } })
defineEmits(['note'])
const { t, tx } = useText()
const parts = computed(() => {
  const out = []; const re = /\*([^*]+)\*|\[\[([^|\]]+)\|([^\]]+)\]\]|\(\(([^|)]+)\|([^)]+)\)\)/g; let i = 0; let m
  while ((m = re.exec(props.text))) {
    if (m.index > i) out.push({ k: 'text', v: props.text.slice(i, m.index) })
    if (m[1]) out.push({ k: 'em', v: m[1] }); else if (m[2]) out.push({ k: 'term', v: m[2], id: m[3] }); else out.push({ k: 'note', v: m[4], id: m[5] })
    i = re.lastIndex
  }
  if (i < props.text.length) out.push({ k: 'text', v: props.text.slice(i) })
  return out
})
</script>
<template>
  <span><template v-for="(p, i) in parts" :key="i"><template v-if="p.k === 'text'">{{ p.v }}</template><em v-else-if="p.k === 'em'">{{ p.v }}</em><button v-else-if="p.k === 'term'" type="button" class="term">{{ p.v }}<q-menu anchor="bottom middle" self="top middle" :offset="[0, 6]" max-width="320px"><div class="pop"><b>{{ tx(`terms.${p.id}`)[0] }}</b><p>{{ tx(`terms.${p.id}`)[1] }}</p></div></q-menu></button><button v-else type="button" class="note" :class="{ on: found.includes(prefix + p.id) }" :aria-label="`${p.v} — ${t('book.hiddenNote')}`" @click="$emit('note', p.id)">{{ p.v }}</button></template></span>
</template>
<style scoped>
button { font: inherit; color: inherit; background: none; border: 0; padding: 0; cursor: pointer; display: inline; text-align: inherit; }
.term { border-bottom: 1px dotted currentColor; }
.note { background: linear-gradient(currentColor, currentColor) 0 96% / 0 1px no-repeat; transition: background-size .35s, text-shadow .3s; text-shadow: 0 0 14px rgba(180, 138, 60, .75); }
.note:hover, .note:focus-visible { background-size: 100% 1px; }
.note.on { text-shadow: none; background-size: 100% 1px; }
.pop { padding: 14px 16px; font: 400 16px/1.45 var(--ui); } .pop b { font: 400 20px/1.2 var(--display); color: var(--gold); } .pop p { margin-top: 5px; }
</style>
