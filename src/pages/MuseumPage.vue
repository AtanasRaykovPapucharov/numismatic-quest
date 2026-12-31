<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { symOutlinedArrowBack, symOutlinedArrowForward, symOutlinedFullscreen } from '@quasar/extras/material-symbols-outlined'
import PlateImage from '@/components/common/PlateImage.vue'
import CoinLamp from '@/components/coins/CoinLamp.vue'
import CoinFace from '@/components/coins/CoinFace.vue'
import CoinPlateItem from '@/components/coins/CoinPlateItem.vue'
import SectionHead from '@/components/common/SectionHead.vue'
import { CIVS } from '@/data/coins'
import { useCoinsStore } from '@/stores/coins'
import { useText } from '@/composables/useText'
const store = useCoinsStore(); const { t, tx, coin, year } = useText(); const hall = ref('greece'); const i = ref(0); const room = ref(null)
const list = computed(() => store.visible.filter((c) => c.civ === hall.value)); const c = computed(() => list.value[Math.min(i.value, list.value.length - 1)])
const enter = (h) => { hall.value = h; i.value = 0 }
function go (d) { const n = i.value + d; if (n < 0 || n >= list.value.length) { const k = CIVS.indexOf(hall.value); hall.value = CIVS[(k + d + CIVS.length) % CIVS.length]; i.value = d > 0 ? 0 : list.value.length - 1 } else i.value = n }
const full = () => (document.fullscreenElement ? document.exitFullscreen() : room.value.requestFullscreen?.())?.catch?.(() => {})
const canFull = document.fullscreenEnabled
const key = (e) => { if (e.target.closest('input,textarea,canvas')) return; if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1) }
onMounted(() => window.addEventListener('keydown', key)); onBeforeUnmount(() => window.removeEventListener('keydown', key))
</script>
<template>
  <q-page><section ref="room" class="room"><PlateImage name="museum" light ratio="auto" class="bg" /><div class="in">
    <nav class="halls" :aria-label="t('mus.halls')"><button v-for="h in CIVS" :key="h" type="button" :class="{ on: h === hall }" @click="enter(h)">{{ t(`civ.${h}`) }}</button><button v-if="canFull" type="button" class="fs" :aria-label="t('mus.full')" @click="full"><q-icon :name="symOutlinedFullscreen" size="24px" /></button></nav>
    <transition name="turn" mode="out-in"><div v-if="c" :key="c.id" class="ex"><div class="ped"><CoinLamp :id="c.id" /></div><div class="lb"><h1>{{ coin(c.id).name }}</h1><p class="d">{{ coin(c.id).date }}, {{ t(`metal.${c.metal}`).toLowerCase() }}</p><p class="w">{{ coin(c.id).why }}</p><router-link class="link" :to="`/catalogue/${c.id}`">{{ t('mus.card') }}</router-link></div></div></transition>
    <div class="nav"><button type="button" class="icon-btn" :aria-label="t('common.prev')" @click="go(-1)"><q-icon :name="symOutlinedArrowBack" /></button><div class="th"><button v-for="(k, n) in list" :key="k.id" type="button" :class="{ on: k === c }" :aria-label="coin(k.id).name" @click="i = n"><CoinFace :id="k.id" alt=" " /></button></div><button type="button" class="icon-btn" :aria-label="t('common.next')" @click="go(1)"><q-icon :name="symOutlinedArrowForward" /></button></div></div></section>
    <section class="shell section"><SectionHead :title="t('mus.cabinet')" to="/hunts" :more="t('nav.hunts')" /><p class="lead">{{ t('mus.cabinetT') }}</p><div class="cab"><CoinPlateItem v-for="k in store.secret" :id="k.id" :key="k.id" single /></div></section></q-page>
</template>
<style scoped>
.room { position: relative; background: #0a101d; color: #ece2c9; overflow: hidden; --line: rgba(207, 166, 83, .3); --gold: #d3ab5b; } .bg { position: absolute; inset: 0; color: #cfa653; opacity: .13; } .bg :deep(.ink) { height: 100%; } .in { position: relative; min-height: min(860px, calc(100dvh - 68px)); display: flex; flex-direction: column; width: min(1240px, 100% - 40px); margin-inline: auto; padding: 22px 0 28px; }
.halls { display: flex; gap: 4px 20px; flex-wrap: wrap; border-bottom: 1px solid var(--line); padding-bottom: 10px; align-items: center; } .halls button { background: none; border: 0; color: inherit; font: 400 17px/1 var(--ui); padding: 11px 0; cursor: pointer; opacity: .75; white-space: nowrap; } .halls button:hover, .halls .on { color: #d3ab5b; opacity: 1; } .fs { margin-left: auto; }
.ex { flex: 1; display: grid; grid-template-columns: minmax(0, 7fr) minmax(0, 5fr); gap: clamp(24px, 5vw, 80px); align-items: center; padding: 28px 0; } .ped { width: min(500px, 100%); justify-self: center; position: relative; } .ped::before { content: ''; position: absolute; inset: -16% -16% 6%; background: radial-gradient(ellipse at 38% 24%, rgba(255, 236, 190, .19), transparent 62%); pointer-events: none; } .ped > * { position: relative; } .ped :deep(.btn) { color: inherit; } h1 { font-size: clamp(32px, 4vw, 50px); } .d { color: #d3ab5b; font: 400 20px/1.4 var(--display); margin: 10px 0 16px; } .w { font: 400 18px/1.62 var(--read); margin-bottom: 18px; } .link { font-size: 17px; }
.nav { display: flex; align-items: center; justify-content: center; gap: 14px; } .th { display: flex; gap: 8px; min-width: 0; overflow-x: auto; scrollbar-width: none; } .th button { width: 62px; flex: none; background: none; border: 0; border-bottom: 2px solid transparent; padding: 0 0 5px; cursor: pointer; opacity: .5; transition: opacity .2s; } .th button:hover, .th .on { opacity: 1; } .th .on { border-color: #d3ab5b; } .cab { display: grid; grid-template-columns: repeat(5, 1fr); gap: 34px; margin-top: 30px; }
@media (max-width: 900px) { .ex { grid-template-columns: 1fr; } .ped { width: min(360px, 90%); } .cab { grid-template-columns: 1fr 1fr; gap: 24px 18px; } .halls { flex-wrap: nowrap; overflow-x: auto; scrollbar-width: none; } }
</style>
