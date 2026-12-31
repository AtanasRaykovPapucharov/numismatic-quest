<script setup>
/** One engine for the book and the treasure hunts. `text` carries q, o, hint, ok; `puzzle` carries the rules. */
import { ref, computed, watch } from 'vue'
import { useQuasar } from 'quasar'
import CoinFace from '@/components/coins/CoinFace.vue'
import PuzzleOrder from './PuzzleOrder.vue'
import PuzzleMatch from './PuzzleMatch.vue'
import PuzzleScale from './PuzzleScale.vue'
import RichText from '@/components/common/RichText.vue'
import { useText, shuffle } from '@/composables/useText'
const props = defineProps({ puzzle: { type: Object, required: true }, text: { type: Object, required: true } })
const emit = defineEmits(['solved'])
const $q = useQuasar(); const { t } = useText()
const input = ref(''); const wrong = ref([]); const tries = ref(0); const solved = ref(false); const showHint = ref(false); const order = ref([])
watch(() => props.puzzle, () => { input.value = ''; wrong.value = []; tries.value = 0; solved.value = false; showHint.value = false; order.value = shuffle(props.puzzle.options || []) }, { immediate: true })
const norm = (s) => s.toLocaleLowerCase('bg').normalize('NFC').replace(/[„“"'.!·]/g, '').replace(/\s+/g, ' ').trim()
const msg = computed(() => (solved.value ? props.text.ok : tries.value ? t('puzzle.wrong') : ''))
function ok () { solved.value = true }
function miss () { tries.value++; $q.platform.has.touch && navigator.vibrate?.(30) }
function pick (o) { if (solved.value || wrong.value.includes(o)) return; if (o === props.puzzle.answer) ok(); else { wrong.value.push(o); miss() } }
function submit () { if (!input.value.trim()) return; if (props.puzzle.answers.some((a) => norm(a) === norm(input.value))) ok(); else miss() }
</script>
<template>
  <div class="puzzle" :class="{ solved }">
    <div v-if="puzzle.coin && puzzle.type !== 'scale'" class="coin"><CoinFace :id="puzzle.coin" :side="puzzle.side || 'obv'" /></div>
    <div class="body">
      <h3><RichText :text="text.q" /></h3>
      <div v-if="puzzle.type === 'choice'" class="opts"><button v-for="o in order" :key="o" type="button" class="opt" :class="{ no: wrong.includes(o), yes: solved && o === puzzle.answer }" :disabled="solved || wrong.includes(o)" @click="pick(o)">{{ text.o[o] }}</button></div>
      <form v-else-if="puzzle.type === 'text'" class="line" @submit.prevent="submit"><input id="puzzle-answer" v-model="input" :inputmode="puzzle.numeric ? 'numeric' : 'text'" :aria-label="text.q" :placeholder="t('puzzle.type')" :disabled="solved" autocomplete="off"><button class="btn" :disabled="solved || !input.trim()">{{ t('puzzle.check') }}</button></form>
      <PuzzleOrder v-else-if="puzzle.type === 'order'" :items="puzzle.items" :labels="text.o" :done="solved" @ok="ok" @miss="miss" />
      <PuzzleMatch v-else-if="puzzle.type === 'match'" :pairs="puzzle.pairs" :labels="text.o" :done="solved" @ok="ok" @miss="miss" />
      <PuzzleScale v-else-if="puzzle.type === 'scale'" :puzzle="puzzle" :done="solved" @ok="ok" @miss="miss" />
      <p v-if="msg" class="msg" role="status">{{ msg }}</p>
      <div class="foot"><button v-if="!solved && text.hint" type="button" class="hintbtn" @click="showHint = !showHint">{{ t('puzzle.hint') }}</button><span v-if="showHint && !solved">{{ text.hint }}</span><button v-if="solved" type="button" class="btn" @click="emit('solved')">{{ t('puzzle.go') }}</button></div>
    </div>
  </div>
</template>
<style scoped>
.puzzle { display: flex; flex-wrap: wrap; gap: 26px; padding: 26px 0; border-block: 1px solid var(--paper-line, var(--line)); font-family: var(--ui); }
.coin { flex: 0 0 clamp(150px, 26%, 210px); margin-inline: auto; } .body { flex: 1 1 320px; min-width: 0; } h3 { margin-bottom: 16px; }
.opts { display: grid; gap: 9px; } .opt { text-align: left; padding: 12px 16px; min-height: 48px; border: 1px solid var(--paper-line, var(--line)); background: transparent; color: inherit; font: 400 17px/1.35 var(--ui); cursor: pointer; border-radius: 2px; transition: background .2s, border-color .2s; }
.opt:hover:not(:disabled) { border-color: #b48a3c; background: rgba(180, 138, 60, .13); } .opt.no { opacity: .5; text-decoration: line-through; cursor: default; } .opt.yes { border-color: #4f7f68; background: rgba(79, 127, 104, .22); }
.line { display: flex; gap: 10px; flex-wrap: wrap; } input { flex: 1 1 180px; min-width: 0; min-height: 46px; padding: 8px 14px; font: 400 20px/1 var(--read); border: 1px solid var(--paper-line, var(--line)); background: rgba(255, 255, 255, .25); color: inherit; border-radius: 2px; } input::placeholder { color: inherit; opacity: .55; }
.msg { margin-top: 14px; font: 400 18px/1.45 var(--read); } .foot { display: flex; flex-wrap: wrap; gap: 12px 16px; align-items: center; margin-top: 14px; font-size: 17px; } .hintbtn { background: none; border: 0; border-bottom: 1px solid currentColor; color: inherit; font: 700 16px/1.4 var(--ui); padding: 0; cursor: pointer; }
</style>
