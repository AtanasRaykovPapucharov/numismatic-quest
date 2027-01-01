<script setup>
/** Coin viewer: the lamp follows the pointer or the arrow keys. Falls back to the pre-lit image without WebGL. */
import { ref, watch, onMounted, onBeforeUnmount, computed } from 'vue'
import { symOutlinedFlip, symOutlinedLightbulb, symOutlinedMusicNote } from '@quasar/extras/material-symbols-outlined'
import CoinFace from './CoinFace.vue'
import { PHOTOS } from '@/data/photos'
import { COIN_BY_ID } from '@/data/coins'
import { asset, useText } from '@/composables/useText'
import { createRelief, loadImage, ARROWS } from '@/composables/useRelief'
import { useSound } from '@/composables/useSound'
import { useAppStore } from '@/stores/app'
const props = defineProps({ id: { type: String, required: true }, startSide: { type: String, default: 'obv' }, controls: { type: Boolean, default: true } })
const { t, coin } = useText(); const app = useAppStore(); const { ring } = useSound()
const side = ref(props.startSide); const canvas = ref(null); const ready = ref(false); const turning = ref(false); const broken = ref(false)
const BI = { 'bg-1-lev-2002': [0.33, -1], 'bg-euro-2026': [0.34, -1] } // radius of the core, −1 = yellow ring
const photo = computed(() => PHOTOS[props.id]?.[side.value]); const lampOn = ref(false); const real = computed(() => !!photo.value && !lampOn.value); const half = computed(() => !photo.value && !!PHOTOS[props.id]) // photograph first, the lamp needs the reconstruction
let relief; let token = 0; let dead = false; const cache = new Map()
const label = computed(() => `${coin(props.id).name}. ${t(`coin.${side.value}`)}. ${t('coin.lampHint')}`)
const maps = (id, s) => { const k = `${id}-${s}`; if (!cache.has(k)) cache.set(k, Promise.all([loadImage(asset(`coins/${k}-n.jpg`)), loadImage(asset(`coins/${k}.webp`))])); return cache.get(k) }
async function load () {
  if (broken.value) return
  const my = ++token
  try {
    const [normal, face] = await maps(props.id, side.value); if (dead || my !== token) return
    relief.show({ normal, face, metal: COIN_BY_ID[props.id].metal, bi: BI[props.id] }); ready.value = true
    maps(props.id, side.value === 'obv' ? 'rev' : 'obv').catch(() => {}) // the other side, ready before it is asked for
  } catch { if (!dead) broken.value = true }
}
function key (e) { const d = ARROWS[e.key]; if (d) { e.preventDefault(); relief.nudge(...d) } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip() } }
function flip () { if (turning.value) return; turning.value = true; setTimeout(() => { side.value = side.value === 'obv' ? 'rev' : 'obv' }, 190); setTimeout(() => { turning.value = false }, 400) }
const sing = () => { const c = COIN_BY_ID[props.id]; ring({ metal: c.metal, d: c.d }) }
watch(() => [props.id, side.value], load); watch(() => props.startSide, (s) => { side.value = s })
onMounted(() => { try { relief = createRelief(canvas.value, { onAim: () => { app.lampUsed = true } }); load() } catch { broken.value = true } })
onBeforeUnmount(() => { dead = true; relief?.destroy() })
</script>
<template>
  <div class="lamp">
    <div class="stage" :class="{ turning }">
      <CoinFace v-if="real || broken || !ready" :id="id" :recon="!real" :side="side" sizes="400px" eager />
      <canvas v-show="ready && !broken && !real" ref="canvas" width="840" height="840" tabindex="0" role="img" :aria-label="label" @pointermove="relief.pointer" @pointerdown="relief.pointer" @keydown="key" />
    </div>
    <p v-if="photo && real" class="by">{{ t('photos.credit') }}: <a :href="photo.src" target="_blank" rel="noopener">{{ photo.holder ? `${photo.holder}, ` : '' }}{{ photo.by }}</a>, <a v-if="photo.licUrl" :href="photo.licUrl" target="_blank" rel="noopener">{{ photo.lic }}</a><template v-else>{{ photo.lic }}</template>. {{ t('photos.cut') }}</p>
    <p v-if="half" class="by">{{ t('photos.side') }}</p>
    <div v-if="photo && !broken" class="segs vw"><button v-for="v in [false, true]" :key="v" type="button" class="seg" :class="{ on: lampOn === v }" :aria-pressed="lampOn === v" @click="lampOn = v">{{ t(v ? 'photos.lamp' : 'photos.real') }}</button></div>
    <div v-if="controls" class="bar">
      <button type="button" class="btn ghost small" @click="flip"><q-icon :name="symOutlinedFlip" size="20px" />{{ t(side === 'obv' ? 'coin.showRev' : 'coin.showObv') }}</button>
      <button v-if="app.sound" type="button" class="btn ghost small" @click="sing"><q-icon :name="symOutlinedMusicNote" size="20px" />{{ t('coin.ring') }}<q-tooltip max-width="260px">{{ t('coin.ringT') }}</q-tooltip></button>
      <span v-if="!broken && !real" class="hint"><q-icon :name="symOutlinedLightbulb" size="19px" />{{ t('coin.lampHint') }}</span>
    </div>
  </div>
</template>
<style scoped>
.stage { position: relative; aspect-ratio: 1; transition: transform .19s ease-in; }
.stage.turning { transform: scaleX(.02); }
canvas { width: 100%; height: 100%; display: block; touch-action: pan-y; cursor: crosshair; filter: var(--coin-shadow); border-radius: 50%; }
.bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 10px 14px; margin-top: 16px; }
.by { font-size: 14.5px; line-height: 1.4; text-align: center; margin-top: 14px; opacity: .85; } .by a { border-bottom: 1px solid currentColor; } .vw { justify-content: center; margin-top: 12px; } .vw .seg:not(.on) { color: inherit; } .hint { display: inline-flex; gap: 7px; align-items: center; font-size: 15px; opacity: .85; flex-basis: 100%; justify-content: center; }
</style>
