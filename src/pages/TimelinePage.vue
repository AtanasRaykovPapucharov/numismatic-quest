<script setup>
import { ref, computed } from 'vue'
import CoinFace from '@/components/coins/CoinFace.vue'
import { COINS, CIVS } from '@/data/coins'
import { EVENTS } from '@/data/explore'
import { useCoinsStore } from '@/stores/coins'
import { useText } from '@/composables/useText'
const store = useCoinsStore(); const { t, tx, coin, year } = useText(); const civ = ref(null)
const cent = (y) => (y < 0 ? Math.floor(y / 100) : Math.floor((y - 1) / 100) + 1)
const groups = computed(() => { const all = [...COINS.filter((c) => !civ.value || c.civ === civ.value).map((c) => ({ y: c.y, coin: c })), ...(civ.value ? [] : EVENTS.map((e) => ({ y: e.y, ev: e })))].sort((a, b) => a.y - b.y); const m = new Map(); for (const x of all) { const k = cent(x.y); if (!m.has(k)) m.set(k, []); m.get(k).push(x) } return [...m] })
const ord = (n) => n + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th')
const R = (n) => { let s = ''; for (const [v, r] of [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]) while (n >= v) { s += r; n -= v } return s }
</script>
<template>
  <q-page class="shell section"><h1>{{ t('nav.timeline') }}</h1><p class="lead">{{ t('tl.lead') }}</p><div class="segs"><button type="button" class="seg" :class="{ on: !civ }" @click="civ = null">{{ t('common.all') }}</button><button v-for="c in CIVS" :key="c" type="button" class="seg" :class="{ on: civ === c }" @click="civ = c">{{ t(`civ.${c}`) }}</button></div>
    <ol><li v-for="[c, items] in groups" :key="c"><h2>{{ t(c < 0 ? 'tl.centBC' : 'tl.cent', { c: t('tl.fmt', { r: R(Math.abs(c)), n: ord(Math.abs(c)) }) }) }}</h2><div class="its"><template v-for="x in items" :key="x.coin?.id || x.ev.id"><p v-if="x.ev" class="ev"><b>{{ year(x.y) }}</b>{{ tx(`explore.events.${x.ev.id}`) }}</p><component :is="store.isLocked(x.coin.id) ? 'div' : 'router-link'" v-else class="cn" :to="store.isLocked(x.coin.id) ? undefined : `/catalogue/${x.coin.id}`"><CoinFace :id="x.coin.id" :locked="store.isLocked(x.coin.id)" alt=" " /><span><b>{{ year(x.y) }}</b>{{ store.isLocked(x.coin.id) ? t('coin.lockedName') : coin(x.coin.id).name }}</span></component></template></div></li></ol></q-page>
</template>
<style scoped>
.lead { margin: 14px 0 24px; } ol { list-style: none; padding: 0; margin: 40px 0 0; } li { display: grid; grid-template-columns: 200px 1fr; gap: 34px; } h2 { font-size: 28px; color: var(--gold); position: sticky; top: 90px; align-self: start; padding-top: 14px; } .its { border-left: 1px solid var(--gold-fill); padding: 14px 0 40px 34px; display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 18px 34px; } .ev { grid-column: 1 / -1; } .cn, .ev { position: relative; } .cn::before, .ev::before { content: ''; position: absolute; left: -39px; top: 50%; width: 9px; height: 9px; background: var(--bg); border: 1px solid var(--gold-fill); border-radius: 50%; } .ev::before { background: var(--gold-fill); } .cn { display: grid; grid-template-columns: 92px 1fr; gap: 20px; align-items: center; font: 400 19px/1.3 var(--read); } a.cn:hover span { color: var(--gold); } .its b { display: block; font: 400 16px/1.3 var(--ui); color: var(--dim); } .ev { font: 400 22px/1.25 var(--display); padding: 8px 0; }
.cn:nth-child(even)::before { display: none; } @media (max-width: 700px) { .its { grid-template-columns: 1fr; } .cn:nth-child(even)::before { display: block; } li { grid-template-columns: 1fr; gap: 0; } h2 { position: static; } .its { padding-left: 24px; } .cn::before, .ev::before { left: -29px; } .cn { grid-template-columns: 70px 1fr; } }
</style>
