<script setup>
import { ref, computed, nextTick } from 'vue'
import PlateImage from '@/components/common/PlateImage.vue'
import PuzzleBox from '@/components/story/PuzzleBox.vue'
import CoinFace from '@/components/coins/CoinFace.vue'
import { HUNTS, HUNT_BY_ID } from '@/data/hunts'
import { useHuntStore } from '@/stores/hunts'
import { useCoinsStore } from '@/stores/coins'
import { useText } from '@/composables/useText'
const store = useHuntStore(); const coins = useCoinsStore(); const { t, tx, coin } = useText()
const id = ref(null); const ended = ref(false); const top = ref(null)
const h = computed(() => HUNT_BY_ID[id.value]); const x = computed(() => tx(`hunts.${id.value}`)); const i = computed(() => store.step[id.value] || 0); const s = computed(() => x.value.steps[i.value])
const up = () => nextTick(() => window.scrollTo({ top: 0 }))
function open (k) { id.value = k; ended.value = false; up() }
function solved () { const last = i.value === h.value.steps.length - 1; store.advance(id.value); if (last) ended.value = true; up() }
const label = (k) => (store.isDone(k) ? 'hunt.again' : store.step[k] ? 'hunt.continue' : 'hunt.start')
</script>
<template>
  <q-page ref="top"><template v-if="!id"><section class="shell section"><h1>{{ t('nav.hunts') }}</h1><p class="lead">{{ t('hunt.lead') }}</p>
    <div class="grid"><article v-for="k in HUNTS" :key="k.id" :class="{ off: !store.isUnlocked(k.id) }"><PlateImage :name="k.plate" ratio="5 / 2" class="gold" /><h2>{{ tx(`hunts.${k.id}.title`) }}</h2><p class="read">{{ tx(`hunts.${k.id}.lead`) }}</p>
      <div class="rw"><span v-for="c in k.rewards" :key="c"><CoinFace :id="c" :locked="!coins.isFound(c)" /><q-tooltip>{{ coins.isFound(c) ? coin(c).name : t('hunt.reward') }}</q-tooltip></span><div class="dots" role="img" :aria-label="t('hunt.step', { a: store.isDone(k.id) ? 4 : store.step[k.id] || 0, b: 4 })"><i v-for="n in 4" :key="n" :class="{ on: store.isDone(k.id) || n <= (store.step[k.id] || 0) }" /></div>
        <button type="button" class="btn small" :disabled="!store.isUnlocked(k.id)" @click="open(k.id)">{{ t(store.isUnlocked(k.id) ? label(k.id) : 'book.locked') }}</button></div></article></div></section></template>
    <section v-else class="shell-narrow section run"><button type="button" class="link" @click="id = null">{{ t('hunt.all') }}</button><PlateImage :name="h.plate" class="gold pl" ratio="3 / 1" />
      <div v-if="ended" class="end"><h1>{{ x.title }}</h1><p class="lead">{{ x.end }}</p><div class="won"><router-link v-for="c in h.rewards" :key="c" :to="`/catalogue/${c}`"><CoinFace :id="c" /><b>{{ coin(c).name }}</b></router-link></div><button type="button" class="btn" @click="id = null">{{ t('hunt.all') }}</button></div>
      <transition v-else name="turn" mode="out-in"><div :key="i"><p class="gold st">{{ x.title }}. {{ t('hunt.step', { a: i + 1, b: h.steps.length }) }}</p><h1>{{ s.h }}</h1><p class="read tx">{{ s.t }}</p><PuzzleBox :puzzle="h.steps[i]" :text="s" @solved="solved" /></div></transition></section></q-page>
</template>
<style scoped>
.lead { margin: 14px 0 34px; } .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 54px 48px; } h2 { margin: 16px 0 6px; } .off :deep(.plate), .off .rw > span { opacity: .45; } .off h2, .off .read { color: var(--dim); } .rw { display: flex; align-items: center; gap: 12px; margin-top: 18px; } .rw > span { width: 62px; } .dots { display: flex; gap: 6px; margin-inline: auto 6px; } .dots i { width: 9px; height: 9px; border: 1px solid var(--gold-fill); border-radius: 50%; } .dots .on { background: var(--gold-fill); }
.pl { margin: 18px 0 26px; } .st { font: 400 20px/1.3 var(--display); } .run h1 { margin: 6px 0 14px; font-size: clamp(32px, 4.5vw, 48px); } .tx { font-size: 20px; margin-bottom: 28px; } .end { text-align: center; display: grid; justify-items: center; } .won { display: flex; gap: 40px; margin-bottom: 30px; justify-content: center; } .won a { width: min(210px, 42vw); } .won b { display: block; font: 400 18px/1.3 var(--read); margin-top: 10px; }
@media (max-width: 760px) { .grid { grid-template-columns: 1fr; gap: 40px; } }
</style>
