<script setup>
import { ref, computed } from 'vue'
import { symOutlinedArrowUpward, symOutlinedArrowDownward } from '@quasar/extras/material-symbols-outlined'
import { useText, shuffle } from '@/composables/useText'
const props = defineProps({ items: { type: Array, required: true }, labels: { type: Object, required: true }, done: Boolean })
const emit = defineEmits(['ok', 'miss']); const { t } = useText()
const mix = () => { let a = shuffle(props.items); while (a.join() === props.items.join()) a = shuffle(props.items); return a }
const list = ref(mix()); const drag = ref(null)
const right = computed(() => list.value.join() === props.items.join())
function move (i, d) { const j = i + d; if (j < 0 || j >= list.value.length) return; const a = [...list.value]; [a[i], a[j]] = [a[j], a[i]]; list.value = a }
function over (i) { if (drag.value == null || drag.value === i) return; const a = [...list.value]; a.splice(i, 0, a.splice(drag.value, 1)[0]); list.value = a; drag.value = i }
</script>
<template>
  <transition-group name="ord" tag="ol" class="ord"><li v-for="(k, i) in list" :key="k" :draggable="!done" @dragstart="drag = i" @dragover.prevent="over(i)" @dragend="drag = null"><b>{{ i + 1 }}</b><span>{{ labels[k] }}</span><template v-if="!done"><button type="button" class="icon-btn" :disabled="!i" :aria-label="`${t('puzzle.up')}: ${labels[k]}`" @click="move(i, -1)"><q-icon :name="symOutlinedArrowUpward" /></button><button type="button" class="icon-btn" :disabled="i === list.length - 1" :aria-label="`${t('puzzle.down')}: ${labels[k]}`" @click="move(i, 1)"><q-icon :name="symOutlinedArrowDownward" /></button></template></li></transition-group>
  <button v-if="!done" type="button" class="btn" @click="right ? emit('ok') : emit('miss')">{{ t('puzzle.check') }}</button>
</template>
<style scoped>
.ord { padding: 0; list-style: none; margin: 0 0 16px; } li { display: flex; align-items: center; gap: 12px; padding: 5px 0 5px 4px; border-bottom: 1px solid var(--paper-line, var(--line)); font-size: 17px; cursor: grab; } b { font: 400 22px/1 var(--display); width: 24px; color: #a37a2d; } span { flex: 1; min-width: 0; } .icon-btn:disabled { opacity: .25; cursor: default; } .ord-move { transition: transform .25s; }
</style>
