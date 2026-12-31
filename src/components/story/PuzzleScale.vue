<script setup>
/** A working balance: the beam tilts with the difference between the specimen and the mint standard. */
import { ref, computed } from 'vue'
import { symOutlinedMusicNote } from '@quasar/extras/material-symbols-outlined'
import { COIN_BY_ID } from '@/data/coins'
import { asset, useText } from '@/composables/useText'
import { useSound } from '@/composables/useSound'
const props = defineProps({ puzzle: { type: Object, required: true }, done: Boolean })
const emit = defineEmits(['ok', 'miss']); const { t, num } = useText(); const { ring } = useSound()
const listen = () => { const c = COIN_BY_ID[props.puzzle.coin]; ring({ metal: c.metal, d: c.d, dull: on.value === props.puzzle.answer }) } // a plated copper core does not ring like silver
const on = ref(null); const seen = ref([]); const out = ref([])
const diff = computed(() => (on.value == null ? 0 : props.puzzle.weights[on.value] - props.puzzle.standard))
const tilt = computed(() => (on.value == null ? 7 : Math.max(-12, Math.min(12, -diff.value * 16))))
const src = computed(() => asset(`coins/${props.puzzle.coin}-obv.webp`))
const g = (w) => num(w, { minimumFractionDigits: 2 })
function weigh (i) { on.value = i; if (!seen.value.includes(i)) seen.value.push(i) }
function accuse () { if (on.value === props.puzzle.answer) emit('ok'); else { out.value.push(on.value); emit('miss') } }
</script>
<template>
  <svg class="bal" viewBox="0 0 420 210" role="img" :aria-label="on == null ? t('puzzle.scaleEmpty') : t('puzzle.scaleRead', { g: g(puzzle.weights[on]), s: g(puzzle.standard) })">
    <path d="M205 40h10v150h-10z M150 190h120v9H150z" fill="currentColor" /><circle cx="210" cy="38" r="9" fill="#b48a3c" />
    <g class="beam" :style="{ transform: `rotate(${tilt}deg)` }"><path d="M70 36 L350 36 L350 41 L70 41Z" fill="#b48a3c" /><path d="M208 41 L212 41 L210 92Z" fill="#a8412f" />
      <g v-for="s in [0, 1]" :key="s" class="pan" :style="{ transform: `rotate(${-tilt}deg)`, transformOrigin: `${s ? 350 : 70}px 38px` }"><g :transform="`translate(${s ? 350 : 70} 38)`"><path d="M0 0 L-42 84 M0 0 L42 84" stroke="currentColor" stroke-width="1.4" fill="none" /><path d="M-48 84 H48 Q36 104 0 104 Q-36 104 -48 84Z" fill="#b48a3c" /><path v-if="!s" d="M-14 84 V62 H-7 V54 H7 V62 H14 V84Z" fill="currentColor" /><image v-if="s && on != null" :href="src" x="-27" y="33" width="54" height="54" /></g></g></g>
  </svg>
  <div class="row"><button v-for="(w, i) in puzzle.weights" :key="i" type="button" :class="{ on: on === i, out: out.includes(i) }" :aria-label="t('puzzle.specimen', { n: i + 1 })" @click="weigh(i)"><img :src="src" alt=""><span>{{ seen.includes(i) ? t('unit.g', { n: g(w) }) : '?' }}</span></button></div>
  <p class="std">{{ t('puzzle.standard', { s: g(puzzle.standard) }) }}</p>
  <button v-if="on != null" type="button" class="btn ghost ls" @click="listen"><q-icon :name="symOutlinedMusicNote" size="20px" />{{ t('snd.listen') }}</button>
  <button v-if="!done" type="button" class="btn" :disabled="on == null || out.includes(on)" @click="accuse">{{ t('puzzle.accuse') }}</button>
</template>
<style scoped>
.bal { width: 100%; max-width: 420px; display: block; margin: 0 auto 6px; overflow: visible; } .beam { transform-origin: 210px 38px; transition: transform .9s cubic-bezier(.3, 1.7, .5, 1); } .pan { transition: transform .9s cubic-bezier(.3, 1.7, .5, 1); }
.row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; } .row button { background: none; border: 1px solid var(--paper-line, var(--line)); color: inherit; padding: 8px; font: 700 17px/1 var(--ui); cursor: pointer; display: grid; justify-items: center; gap: 7px; border-radius: 2px; } .row button.on { border-color: #b48a3c; background: rgba(180, 138, 60, .16); } .row .out { opacity: .5; } img { width: 58px; } .ls { color: inherit; border-color: var(--paper-line, var(--line)); margin: 0 10px 10px 0; } .std { font-size: 16px; margin: 10px 0 14px; opacity: .85; }
</style>
