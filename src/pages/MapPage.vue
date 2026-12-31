<script setup>
import { ref, computed } from 'vue'
import CoinFace from '@/components/coins/CoinFace.vue'
import CoinPlateItem from '@/components/coins/CoinPlateItem.vue'
import { WORLD, MED, MINTS } from '@/data/geo'
import { COINS } from '@/data/coins'
import { useCoinsStore } from '@/stores/coins'
import { useText } from '@/composables/useText'
const store = useCoinsStore(); const { t, year } = useText(); const view = ref('med'); const until = ref(2026); const sel = ref('apollonia')
const spots = computed(() => { const m = {}; for (const c of COINS) if (c.y <= until.value) (m[c.mint] ||= []).push(c); return Object.entries(m).map(([k, coins]) => ({ k, coins, p: MINTS[k][view.value] })).filter((s) => s.p) })
const cur = computed(() => COINS.filter((c) => c.mint === sel.value && c.y <= until.value)); const off = computed(() => new Set(COINS.filter((c) => c.y <= until.value && !MINTS[c.mint].med).map((c) => c.mint)).size)
/** Hand-placed labels [dx, dy, anchor] for the crowded Aegean and Thracian mints. */
const E = 'end'; const M = 'middle'
const PLACE = { amphipolis: [-4, 27, M], thessalonica: [-11, 13, E], pangaion: [-9, -6, E], philippi: [10, -7], corinth: [-11, -2, E], aegina: [-8, 16, E], athens: [11, 0], sofia: [-11, 0, E], seuthopolis: [0, 21, M], tarnovo: [0, -12, M], ephesus: [-2, 21, M], sardis: [11, 0], bursa: [10, 15], florence: [-11, 4, E], constantinople: [16, 1] }
const at = (k) => (view.value === 'med' && PLACE[k]) || [11, 4]
</script>
<template>
  <q-page class="shell section"><div class="hd"><div><h1>{{ t('nav.map') }}</h1><p class="lead">{{ t('map.lead') }}</p></div><div class="segs"><button v-for="v in ['med', 'world']" :key="v" type="button" class="seg" :class="{ on: view === v }" @click="view = v">{{ t(`map.${v}`) }}</button></div></div>
    <div class="mp tray"><svg :viewBox="view === 'med' ? '0 0 1000 560' : '0 0 1000 500'" role="group" :aria-label="t('nav.map')"><defs><pattern id="ht" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 2.5H5" stroke="#cfa653" stroke-opacity=".2" stroke-width=".7" /></pattern></defs><path :d="view === 'med' ? MED : WORLD" fill="#22355a" /><path :d="view === 'med' ? MED : WORLD" fill="url(#ht)" stroke="#cfa653" stroke-opacity=".6" stroke-width=".7" />
      <g v-for="s in spots" :key="s.k" class="sp" :class="{ on: sel === s.k }" :transform="`translate(${s.p[0]} ${s.p[1]})`" tabindex="0" role="button" :aria-label="`${t(`mint.${s.k}`)}, ${s.coins.length}`" :aria-pressed="sel === s.k" @click="sel = s.k" @keydown.enter.prevent="sel = s.k" @keydown.space.prevent="sel = s.k"><circle r="17" fill="transparent" /><circle class="dot" :r="4 + s.coins.length * 1.1" /><text :x="at(s.k)[0]" :y="at(s.k)[1] + (PLACE[s.k] ? 4 : 0)" :text-anchor="at(s.k)[2] || 'start'" :class="{ hid: view === 'world' && MINTS[s.k].med && s.k !== sel && s.k !== 'rome' }">{{ t(`mint.${s.k}`) }}</text></g></svg></div>
    <div class="sl"><label for="until">{{ t('map.until', { y: year(until) }) }}</label><input id="until" v-model.number="until" type="range" min="-600" max="2026"><p class="dim">{{ t('map.shown', { n: spots.reduce((n, s) => n + s.coins.length, 0) }) }}<template v-if="view === 'med' && off"> <button type="button" class="link" @click="view = 'world'">{{ t('map.outside', { n: off }, off) }}</button></template></p></div>
    <section aria-live="polite"><h2>{{ t(`mint.${sel}`) }}</h2><p v-if="!cur.length" class="read dim">{{ t('map.notYet') }}</p><div class="rs"><CoinPlateItem v-for="c in cur" :id="c.id" :key="c.id" /></div></section></q-page>
</template>
<style scoped>
.hd { display: flex; justify-content: space-between; align-items: end; gap: 24px; flex-wrap: wrap; margin-bottom: 24px; } .lead { margin-top: 12px; } .mp { border: 1px solid var(--line); overflow-x: auto; } svg { display: block; width: 100%; min-width: 660px; } .sp { cursor: pointer; outline: none; } .dot { fill: #d3ab5b; stroke: #101a2d; stroke-width: 1.5; transition: fill .2s; } text { font: 400 13.5px var(--ui); fill: #ece2c9; paint-order: stroke; stroke: #18263f; stroke-width: 3.5px; } .sp:hover text, .sp.on text { fill: #f0cf86; font-weight: 700; } .sp.on .dot { fill: #d2705c; } .sp:focus-visible .dot { stroke: #fff; stroke-width: 2.5; } .hid { opacity: 0; } .sp:hover .hid { opacity: 1; }
.sl { display: grid; grid-template-columns: auto 1fr auto; gap: 20px; align-items: center; margin: 18px 0 40px; font-size: 17px; } .sl label { min-width: 12em; } input { accent-color: #b48a3c; width: 100%; height: 34px; } h2 { padding-bottom: 10px; border-bottom: 1px solid var(--line); margin-bottom: 24px; } .rs { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(250px, 100%), 290px)); gap: 34px; } @media (max-width: 760px) { .sl { grid-template-columns: 1fr; gap: 6px; } }
</style>
