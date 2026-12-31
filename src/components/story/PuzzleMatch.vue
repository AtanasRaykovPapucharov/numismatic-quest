<script setup>
import { ref, computed } from 'vue'
import { useText, shuffle } from '@/composables/useText'
const props = defineProps({ pairs: { type: Array, required: true }, labels: { type: Object, required: true }, done: Boolean })
const emit = defineEmits(['ok', 'miss']); const { t } = useText()
const right = ref(shuffle(props.pairs)); const sel = ref(null); const links = ref([]); const bad = ref(null)
const status = computed(() => (sel.value ? t('puzzle.matchB') : t('puzzle.matchA')))
function pick (k) { if (!sel.value) return; if (sel.value === k) { links.value.push(k); sel.value = null; if (links.value.length === props.pairs.length) emit('ok') } else { bad.value = k; setTimeout(() => { bad.value = null }, 500); emit('miss') } }
</script>
<template>
  <p v-if="!done" class="st">{{ status }}</p>
  <div class="cols"><div><button v-for="k in pairs" :key="k" type="button" :class="{ sel: sel === k, ok: links.includes(k) }" :disabled="links.includes(k)" :aria-pressed="sel === k" @click="sel = k">{{ labels[k][0] }}<i v-if="links.includes(k)">{{ links.indexOf(k) + 1 }}</i></button></div>
    <div><button v-for="k in right" :key="k" type="button" :class="{ ok: links.includes(k), bad: bad === k }" :disabled="links.includes(k) || !sel" @click="pick(k)">{{ labels[k][1] }}<i v-if="links.includes(k)">{{ links.indexOf(k) + 1 }}</i></button></div></div>
</template>
<style scoped>
.st { font-size: 16px; opacity: .8; margin-bottom: 10px; } .cols { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; } .cols > div { display: grid; gap: 8px; grid-auto-rows: 1fr; min-width: 0; }
button { display: flex; justify-content: space-between; align-items: center; gap: 8px; text-align: left; min-height: 52px; padding: 8px 12px; border: 1px solid var(--paper-line, var(--line)); background: transparent; color: inherit; font: 400 16px/1.3 var(--ui); cursor: pointer; border-radius: 2px; transition: background .2s, border-color .2s; }
button:hover:not(:disabled) { border-color: #b48a3c; } button:disabled { cursor: default; } .sel { background: #c79c49; color: #16202f; border-color: #c79c49; } .ok { border-color: #4f7f68; background: rgba(79, 127, 104, .2); } .bad { border-color: #a8412f; background: rgba(168, 65, 47, .22); } i { font: 400 20px/1 var(--display); }
</style>
