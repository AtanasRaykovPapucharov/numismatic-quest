<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import CoinFace from '@/components/coins/CoinFace.vue'
import { TERMS } from '@/data/explore'
import { useCoinsStore } from '@/stores/coins'
import { useTrainerStore } from '@/stores/trainer'
import { useText, shuffle } from '@/composables/useText'
const store = useTrainerStore(); const coins = useCoinsStore(); const { t, tx, coin, num } = useText()
const deck = ref('all'); const queue = ref([]); const total = ref(0); const right = ref(0); const open = ref(false); const ended = ref(false)
const ids = computed(() => [...(deck.value === 'terms' ? [] : coins.visible.map((c) => `c:${c.id}`)), ...(deck.value === 'coins' ? [] : TERMS.map((k) => `t:${k}`))])
const due = computed(() => store.due(ids.value)); const fresh = computed(() => store.fresh(ids.value)); const boxes = computed(() => store.boxes(ids.value)); const top = computed(() => Math.max(1, ...boxes.value))
const card = computed(() => { const id = queue.value[0]; if (!id) return null; const k = id.slice(2); return id[0] === 'c' ? { id, coin: k, name: coin(k).name, sub: `${coin(k).date}, ${coin(k).mint}`, text: coin(k).why } : { id, name: tx(`terms.${k}`)[0], text: tx(`terms.${k}`)[1] } })
function start (extra) { const l = [...shuffle(due.value).slice(0, 20), ...(extra || due.value.length < 12 ? shuffle(fresh.value).slice(0, 8) : [])]; queue.value = l; total.value = l.length; right.value = 0; open.value = false; ended.value = false }
/** A missed card comes back at the end of the same session, but only its first answer counts. */
const missed = new Set()
function grade (ok) { const id = queue.value.shift(); if (!missed.has(id)) { store.grade(id, ok); if (ok) right.value++ } if (ok) missed.delete(id); else { missed.add(id); queue.value.push(id) } open.value = false; if (!queue.value.length) { ended.value = true; missed.clear() } }
function key (e) { if (!card.value || e.target.closest?.('input,textarea,a')) return; if (e.key === ' ' && !open.value) { e.preventDefault(); open.value = true } else if (open.value && e.key === '1') grade(false); else if (open.value && e.key === '2') grade(true) }
const quit = () => { queue.value = []; missed.clear() }
onMounted(() => window.addEventListener('keydown', key)); onBeforeUnmount(() => window.removeEventListener('keydown', key))
</script>
<template>
  <q-page class="section shell-narrow w">
    <template v-if="card"><header><span>{{ t('train.left', { n: queue.length }) }}</span><button type="button" class="link" @click="quit">{{ t('train.stop') }}</button></header>
      <transition name="turn" mode="out-in"><article :key="card.id + queue.length" class="card panel"><div v-if="card.coin" class="pics tray"><CoinFace v-for="s in ['obv', 'rev']" :id="card.coin" :key="s" :side="s" :alt="t('quiz.pic')" sizes="(max-width: 760px) 40vw, 300px" /></div>
        <p class="ask">{{ t(card.coin ? 'train.askCoin' : 'train.askTerm') }}</p><h2 v-if="!card.coin || open">{{ card.name }}</h2>
        <div v-if="open" class="ans" role="status"><p v-if="card.sub" class="gold">{{ card.sub }}</p><p class="read">{{ card.text }}</p></div>
        <div class="go"><button v-if="!open" type="button" class="btn" @click="open = true">{{ t('train.show') }}</button><template v-else><button type="button" class="btn ghost" @click="grade(false)">{{ t('train.no') }}</button><button type="button" class="btn" @click="grade(true)">{{ t('train.yes') }}</button></template></div></article></transition><p class="dim ks">{{ t('train.keys') }}</p></template>
    <template v-else><h1>{{ t('nav.trainer') }}</h1><p class="lead">{{ t('train.lead') }}</p>
      <div v-if="ended" class="tray end" role="status"><h2>{{ t('train.end') }}</h2><p>{{ t('train.endT', { a: right, b: total }) }}</p></div>
      <div class="segs dk"><button v-for="d in ['all', 'coins', 'terms']" :key="d" type="button" class="seg" :class="{ on: deck === d }" :aria-pressed="deck === d" @click="deck = d">{{ t(`train.deck.${d}`) }}</button></div>
      <dl><div><dt>{{ t('train.due') }}</dt><dd>{{ num(due.length) }}</dd></div><div><dt>{{ t('train.fresh') }}</dt><dd>{{ num(fresh.length) }}</dd></div><div><dt>{{ t('train.known') }}</dt><dd>{{ num(boxes[3] + boxes[4]) }}</dd></div></dl>
      <button v-if="due.length || fresh.length" type="button" class="btn st" @click="start(!due.length)">{{ t(ended && !due.length ? 'train.more' : 'train.start') }}</button><p v-else class="dim">{{ t('train.doneToday') }}</p>
      <ul class="bx"><li v-for="(n, i) in boxes" :key="i"><span>{{ t('train.box', { n: i + 1 }) }}</span><i><em :style="{ width: `${(n / top) * 100}%` }" /></i><b>{{ n }}</b></li></ul></template></q-page>
</template>
<style scoped>
header { display: flex; justify-content: space-between; font-size: 17px; margin-bottom: 16px; } .card { padding: clamp(18px, 4vw, 40px); text-align: center; display: grid; gap: 16px; justify-items: center; } .pics { display: grid; grid-template-columns: 1fr 1fr; gap: 8%; width: 100%; padding: 6% 10%; } .ask { font-size: 17px; color: var(--dim); } .ans { display: grid; gap: 8px; justify-items: center; } .ans .read { max-width: 56ch; } .go { display: flex; flex-wrap: wrap; gap: 12px; justify-content: center; margin-top: 6px; } .ks { text-align: center; margin-top: 14px; font-size: 15px; }
.lead { margin: 14px 0 26px; } .end { padding: 26px 28px; margin-bottom: 26px; font-size: 17px; } .end p { margin-top: 8px; } dl { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; margin: 26px 0; } dt { color: var(--dim); font-size: 17px; } dd { margin: 0; font: 400 44px/1.1 var(--display); } .st { min-height: 54px; padding-inline: 34px; font-size: 18px; }
.bx { margin-top: 44px; border-top: 1px solid var(--line); padding-top: 18px; } .bx li { display: grid; grid-template-columns: 6em 1fr 2.5em; gap: 14px; align-items: center; padding: 5px 0; font-size: 16px; } .bx i { height: 8px; background: var(--line-soft); display: block; } .bx em { display: block; height: 100%; background: var(--gold-fill); transition: width .4s; } .bx b { text-align: right; font-variant-numeric: tabular-nums; } @media (hover: none) { .ks { display: none; } }
</style>
