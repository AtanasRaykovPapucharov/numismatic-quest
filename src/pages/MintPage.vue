<script setup>
/** Workshop: cut a die, strike a coin, keep it. The coin is computed in the browser (composables/useStriker.js). */
import { ref, reactive, computed, watch, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { useQuasar } from 'quasar'
import { symOutlinedUndo, symOutlinedDelete, symOutlinedFlip } from '@quasar/extras/material-symbols-outlined'
import EmptyState from '@/components/common/EmptyState.vue'
import EvidenceTag from '@/components/common/EvidenceTag.vue'
import SectionHead from '@/components/common/SectionHead.vue'
import { MOTIFS } from '@/data/motifs'
import { useMintStore, blankDesign, LIMIT } from '@/stores/mint'
import { useText } from '@/composables/useText'
import { useSound } from '@/composables/useSound'
import { createRelief, ARROWS } from '@/composables/useRelief'
import { strike, quality, fontsFor, SIZE } from '@/composables/useStriker'
import { embedded } from '@/composables/useBackup'
const store = useMintStore(); const $q = useQuasar(); const { t, date } = useText(); const { hammer: bang, ring } = useSound()
const METALS = ['silver', 'gold', 'electrum', 'bronze', 'copper', 'nickel']; const BORDERS = ['dots', 'line', 'rays', 'none']
const d = reactive(blankDesign()); d.obv.top = t('app.name'); d.rev.bottom = String(new Date().getFullYear())
const side = ref('obv'); const stage = ref('design') // design → power → centre → done
const canvas = ref(null); const noGl = ref(false); const gauge = ref(0); const blow = ref(null); const score = ref(0); const busy = ref(false); const method = ref('hammer'); const kept = ref(false)
let relief; let timer = 0; let raf = 0; let coins = {}; let dead = false
const PRESS = { method: 'press', seed: 3 }

function compute (s = side.value) { return strike(d[s], d.border, stage.value === 'done' ? blow.value : PRESS) }
async function render () { if (!relief) return; await fontsFor(d); if (dead) return; const k = `${side.value}`; coins[k] ||= compute(); relief.show({ ...coins[k], metal: d.metal }) }
const fresh = () => { coins = {}; clearTimeout(timer); timer = setTimeout(render, 130) }
watch(() => [d.obv, d.rev, d.border], () => { if (stage.value === 'design') fresh() }, { deep: true }); watch(() => [side.value, d.metal], render)

/* striking: two pointers to stop, first the force, then the centring */
function run (kind) { const t0 = performance.now(); const speed = kind === 'power' ? 1150 : 900; const step = (now) => { const x = (((now - t0) / speed) % 2 + 2) % 2; gauge.value = x < 1 ? x : 2 - x; raf = requestAnimationFrame(step) }; raf = requestAnimationFrame(step) }
let power = 0
function begin () { if (busy.value) return; kept.value = false; side.value = 'obv'; if (method.value === 'press') { blow.value = PRESS; score.value = 100; ring({ metal: d.metal, d: 30 }); land() } else { stage.value = 'power'; run('power'); nextTick(() => document.getElementById('stop')?.focus()) } }
function stop () {
  cancelAnimationFrame(raf)
  if (stage.value === 'power') { power = gauge.value; stage.value = 'centre'; run('centre'); return }
  const dx = (gauge.value - 0.5) * 2; const seed = Math.floor(Math.random() * 1e9); blow.value = { method: 'hammer', power, dx, dy: dx * 0.45 * (seed % 2 ? 1 : -1), seed }; score.value = quality(blow.value); store.record(score.value); bang(power); land()
}
function land () { if (blow.value.method === 'press') store.record(0); stage.value = 'done'; coins = {}; busy.value = true; setTimeout(() => { render().then(() => { busy.value = false }) }, 30) }
function back () { cancelAnimationFrame(raf); stage.value = 'design'; coins = {}; render() }
const verdict = computed(() => { const b = blow.value; if (!b) return ''; if (b.method === 'press') return 'press'; if (score.value >= 95) return 'perfect'; if (b.power > 0.93) return 'crack'; if (b.power < 0.45) return 'weak'; if (Math.abs(b.dx) > 0.38) return 'off'; return 'good' })

async function shot (s, px, type, q) { await fontsFor(d); coins[s] ||= compute(s); relief.show({ ...coins[s], metal: d.metal }); const c = document.createElement('canvas'); c.width = c.height = px; const i = new Image(); i.src = relief.picture(); await i.decode(); c.getContext('2d').drawImage(i, 0, 0, px, px); return c.toDataURL(type, q) }
async function save () {
  const obv = await shot('obv', 200, 'image/webp', 0.86); const rev = await shot('rev', 200, 'image/webp', 0.86); render()
  if (store.save({ name: d.name.trim(), design: d, blow: blow.value, score: score.value, obv, rev })) { kept.value = true; $q.notify({ message: t('mintp.saved'), color: 'positive' }) } else $q.notify({ message: t('mintp.full', { n: LIMIT }), color: 'negative' })
}
async function image () { const c = document.createElement('canvas'); c.width = 1320; c.height = 680; const g = c.getContext('2d'); g.fillStyle = '#101a2d'; g.fillRect(0, 0, 1320, 680); for (const [k, s] of ['obv', 'rev'].entries()) { const i = new Image(); i.src = await shot(s, 600, 'image/png'); await i.decode(); g.drawImage(i, 40 + k * 640, 40) } render(); const a = document.createElement('a'); a.href = c.toDataURL('image/png'); a.download = 'coin.png'; a.click() }
function load (item) { const x = JSON.parse(JSON.stringify(item.design)); Object.assign(d, blankDesign(), x); side.value = 'obv'; back(); window.scrollTo({ top: 0, behavior: 'smooth' }) }
function remove (id) { $q.dialog({ title: t('mintp.delQ'), cancel: { label: t('common.cancel'), flat: true, color: 'primary' }, ok: { label: t('common.delete'), color: 'negative', unelevated: true } }).onOk(() => store.remove(id)) }

/* freehand die */
const pad = ref(null); const brush = ref(5); let line = null
const at = (e) => { const b = pad.value.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top].map((v, i) => Math.max(0, Math.min(100, Math.round((v / (i ? b.height : b.width)) * 1000) / 10))) }
const points = computed(() => d[side.value].strokes.reduce((n, l) => n + l.length, 0))
function down (e) { if (points.value > 5000) return; pad.value.setPointerCapture(e.pointerId); const p = at(e); d[side.value].strokes.push([brush.value, ...p, ...p]); line = d[side.value].strokes[d[side.value].strokes.length - 1] }
function drag (e) { if (!line || line.length > 1200) return; const [x, y] = at(e); const n = line.length; if (Math.hypot(x - line[n - 2], y - line[n - 1]) > 0.8) line.push(x, y) }
const poly = (l) => { const o = []; for (let i = 1; i < l.length; i += 2) o.push(`${l[i]},${l[i + 1]}`); return o.join(' ') }
function key (e) { const v = ARROWS[e.key]; if (v) { e.preventDefault(); relief?.nudge(...v) } }
onMounted(() => { try { relief = createRelief(canvas.value); render() } catch { noGl.value = true } }); onBeforeUnmount(() => { dead = true; clearTimeout(timer); cancelAnimationFrame(raf); relief?.destroy() })
</script>
<template>
  <q-page>
    <section class="stage tray"><div class="shell g">
      <div class="view"><EmptyState v-if="noGl" :title="t('nav.mint')" :text="t('mintp.noGl')" />
        <canvas v-show="!noGl" ref="canvas" :width="SIZE * 1.5" :height="SIZE * 1.5" tabindex="0" role="img" :class="{ busy, hit: stage === 'done' }" :aria-label="`${d.name || t('mintp.untitled')}. ${t(`coin.${side}`)}. ${t('coin.lampHint')}`" @pointermove="relief?.pointer" @pointerdown="relief?.pointer" @keydown="key" />
        <div class="flip"><button type="button" class="btn ghost small" @click="side = side === 'obv' ? 'rev' : 'obv'"><q-icon :name="symOutlinedFlip" size="20px" />{{ t(side === 'obv' ? 'coin.showRev' : 'coin.showObv') }}</button></div></div>
      <div class="pan">
        <template v-if="stage === 'design'"><h1>{{ t('nav.mint') }}</h1><p class="ld">{{ t('mintp.lead') }}</p>
          <div class="two" role="radiogroup" :aria-label="t('mintp.strike')"><button v-for="m in ['hammer', 'press']" :key="m" type="button" role="radio" :aria-checked="method === m" :class="{ on: method === m }" @click="method = m"><b>{{ t(`mintp.${m}`) }}</b>{{ t(`mintp.${m}T`) }}</button></div>
          <button type="button" class="btn big" :disabled="noGl" @click="begin">{{ t('mintp.strike') }}</button><p v-if="store.best" class="bst">{{ t('mintp.best', { n: store.best }) }}</p></template>
        <template v-else-if="stage !== 'done'"><h2>{{ t(`mintp.${stage}`) }}</h2><p class="ld">{{ t(`mintp.${stage}T`) }}</p>
          <div class="ga" :class="stage" aria-hidden="true"><i class="zone" /><i class="pt" :style="{ left: `${gauge * 100}%` }" /></div><button id="stop" type="button" class="btn big" @click="stop">{{ t(stage === 'power' ? 'mintp.stop' : 'mintp.hit') }}</button><button type="button" class="link" @click="back">{{ t('common.cancel') }}</button></template>
        <template v-else><div role="status"><h2 v-if="verdict !== 'press'">{{ t('mintp.quality', { n: score }) }}</h2><p class="ld">{{ t(`mintp.q.${verdict}`) }}</p></div>
          <label class="nm">{{ t('mintp.name') }}<input v-model="d.name" maxlength="50" autocomplete="off"></label>
          <div class="acts"><button type="button" class="btn" :disabled="kept" @click="save">{{ t('mintp.save') }}</button><button type="button" class="btn ghost" @click="begin">{{ t('mintp.again') }}</button><button type="button" class="btn ghost" @click="back">{{ t('mintp.back') }}</button><button v-if="!embedded" type="button" class="btn ghost" @click="image">{{ t('mintp.image') }}</button></div></template>
      </div></div></section>
    <section v-show="stage === 'design'" class="shell section ed">
      <div class="segs sd" role="radiogroup" :aria-label="t('mintp.side')"><button v-for="s in ['obv', 'rev']" :key="s" type="button" role="radio" :aria-checked="side === s" class="seg" :class="{ on: side === s }" @click="side = s">{{ t(`coin.${s}`) }}</button></div>
      <div class="cols"><div><h3>{{ t('mintp.motif') }}</h3><div class="mo"><button v-for="(p, k) in MOTIFS" :key="k" type="button" :class="{ on: d[side].motif === k }" :aria-pressed="d[side].motif === k" :aria-label="t(`mintp.motifs.${k}`)" @click="d[side].motif = k"><svg viewBox="0 0 512 512" aria-hidden="true"><path :d="p" fill="currentColor" /></svg><q-tooltip>{{ t(`mintp.motifs.${k}`) }}</q-tooltip></button><button type="button" class="dr" :class="{ on: d[side].motif === 'draw' }" :aria-pressed="d[side].motif === 'draw'" @click="d[side].motif = 'draw'">{{ t('mintp.draw') }}</button></div>
        <div v-if="d[side].motif === 'draw'" class="pd"><svg ref="pad" viewBox="0 0 100 100" role="img" :aria-label="t('mintp.pad')" @pointerdown="down" @pointermove="drag" @pointerup="line = null" @pointercancel="line = null"><circle cx="50" cy="50" r="49.5" /><text v-if="!d[side].strokes.length" x="50" y="51" text-anchor="middle">{{ t('mintp.pad') }}</text><polyline v-for="(l, i) in d[side].strokes" :key="i" :points="poly(l)" :stroke-width="l[0]" /></svg><div><label>{{ t('mintp.brush') }}<input v-model.number="brush" type="range" min="2" max="14"></label><button type="button" class="btn ghost small" :disabled="!d[side].strokes.length" @click="d[side].strokes.pop()"><q-icon :name="symOutlinedUndo" size="20px" />{{ t('mintp.undo') }}</button><button type="button" class="btn ghost small" :disabled="!d[side].strokes.length" @click="d[side].strokes = []"><q-icon :name="symOutlinedDelete" size="20px" />{{ t('mintp.clear') }}</button></div></div></div>
        <div class="fm"><q-input v-model="d[side].top" outlined maxlength="34" :label="t('mintp.top')" /><q-input v-model="d[side].bottom" outlined maxlength="22" :label="t('mintp.bottom')" />
          <div><h3>{{ t('mintp.metal') }}</h3><div class="segs"><button v-for="m in METALS" :key="m" type="button" class="seg" :class="{ on: d.metal === m }" :aria-pressed="d.metal === m" @click="d.metal = m">{{ t(`metal.${m}`) }}</button></div></div>
          <div><h3>{{ t('mintp.border') }}</h3><div class="segs"><button v-for="b in BORDERS" :key="b" type="button" class="seg" :class="{ on: d.border === b }" :aria-pressed="d.border === b" @click="d.border = b">{{ t(`mintp.b.${b}`) }}</button></div></div></div></div></section>
    <section class="shell cab"><SectionHead :title="t('mintp.cabinet')" /><EvidenceTag kind="fiction" /><p class="dim fx">{{ t('mintp.fiction') }}</p>
      <ul v-if="store.items.length"><li v-for="i in store.items" :key="i.id"><div class="pr tray"><img :src="i.obv" :alt="`${i.name || t('mintp.untitled')}, ${t('coin.obv')}`" width="200" height="200"><img :src="i.rev" :alt="t('coin.rev')" width="200" height="200"></div><b>{{ i.name || t('mintp.untitled') }}</b><small>{{ t(`metal.${i.design.metal}`) }}, {{ date(i.at) }}</small><span><button type="button" class="link" @click="load(i)">{{ t('mintp.load') }}</button><button type="button" class="link" @click="remove(i.id)">{{ t('common.delete') }}</button></span></li></ul><EmptyState v-else :title="t('mintp.empty')" :text="t('mintp.emptyT')" /></section>
  </q-page>
</template>
<style scoped>
.stage { border-bottom: 1px solid var(--line); } .g { display: grid; grid-template-columns: minmax(0, 6fr) minmax(0, 6fr); gap: clamp(24px, 5vw, 76px); align-items: center; padding-block: clamp(24px, 3.4vw, 46px); } .view { max-width: 470px; width: 100%; justify-self: center; } canvas { width: 100%; aspect-ratio: 1; display: block; filter: var(--coin-shadow); touch-action: pan-y; cursor: crosshair; border-radius: 50%; transition: opacity .15s; } canvas.busy { opacity: 0; transition: none; } canvas.hit:not(.busy) { animation: land .28s cubic-bezier(.2, 1.4, .4, 1); } @keyframes land { from { transform: scale(1.12); } } .flip { text-align: center; margin-top: 12px; } .stage :deep(.btn.ghost) { color: var(--on-tray); border-color: rgba(207, 166, 83, .4); }
.pan { display: grid; gap: 16px; align-content: center; justify-items: start; } .ld { font: 400 19px/1.55 var(--read); max-width: 54ch; } .two { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; width: 100%; } .two button { text-align: left; padding: 14px 16px; border: 1px solid rgba(207, 166, 83, .3); background: none; color: inherit; font: 400 16px/1.35 var(--ui); cursor: pointer; border-radius: 2px; } .two b { display: block; font: 400 21px/1.2 var(--display); margin-bottom: 3px; } .two .on { border-color: #c79c49; background: rgba(199, 156, 73, .16); } .big { min-height: 56px; padding-inline: 40px; font-size: 19px; } .bst { font-size: 16px; opacity: .85; } .pan .link { color: #d3ab5b; font-size: 17px; }
.ga { position: relative; width: 100%; height: 40px; border: 1px solid rgba(207, 166, 83, .45); background: rgba(0, 0, 0, .28); } .zone { position: absolute; inset-block: 0; left: 72%; width: 16%; background: rgba(199, 156, 73, .55); } .centre .zone { left: 45%; width: 10%; } .pt { position: absolute; inset-block: -6px; width: 4px; margin-left: -2px; background: #f5ecd6; } .nm { display: grid; gap: 4px; width: 100%; font-size: 16px; } .nm input { background: none; border: 0; border-bottom: 1px solid rgba(207, 166, 83, .5); color: inherit; font: 400 26px/1.3 var(--display); padding: 4px 0; } .acts { display: flex; flex-wrap: wrap; gap: 10px; }
.ed { padding-bottom: 20px; } .sd { margin-bottom: 22px; } .cols { display: grid; grid-template-columns: minmax(0, 7fr) minmax(0, 5fr); gap: clamp(28px, 5vw, 70px); } h3 { margin-bottom: 10px; } .mo { display: grid; grid-template-columns: repeat(auto-fill, minmax(62px, 1fr)); gap: 7px; } .mo button { aspect-ratio: 1; padding: 11px; border: 1px solid var(--line); background: none; color: var(--ink); cursor: pointer; border-radius: 2px; transition: background .2s, color .2s; } .mo button:hover { border-color: var(--gold-fill); } .mo .on { background: var(--gold-fill); color: #16202f; } .mo .dr { grid-column: span 2; aspect-ratio: auto; font: 400 16px/1.2 var(--ui); }
.pd { display: grid; grid-template-columns: minmax(0, 300px) 1fr; gap: 20px; margin-top: 18px; } .pd svg:not(.q-icon) { width: 100%; touch-action: none; cursor: crosshair; } .pd circle { fill: var(--bg-2); stroke: var(--line); stroke-width: .5; } .pd text { font: 400 4.4px var(--ui); fill: var(--dim); } polyline { fill: none; stroke: var(--ink); stroke-linecap: round; stroke-linejoin: round; } .pd > div { display: grid; gap: 10px; align-content: center; justify-items: start; font-size: 16px; } .pd label { display: grid; gap: 4px; width: 100%; } input[type=range] { accent-color: #b48a3c; width: 100%; height: 30px; } .fm { display: grid; gap: 20px; align-content: start; }
.cab { padding-block: 30px 70px; } .fx { margin: 6px 0 22px; font-size: 16px; } .cab ul { display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 26px; } .cab li { display: grid; gap: 4px; } .pr { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; padding: 16px; margin-bottom: 6px; } .pr img { width: 100%; height: auto; } .cab b { font: 400 21px/1.2 var(--display); } .cab small { color: var(--dim); font-size: 15px; } .cab span { display: flex; gap: 18px; font-size: 16px; }
@media (max-width: 860px) { .g, .cols { grid-template-columns: 1fr; } .view { max-width: 320px; } } @media (max-width: 480px) { .pd { grid-template-columns: 1fr; } .two { grid-template-columns: 1fr; } }
</style>
