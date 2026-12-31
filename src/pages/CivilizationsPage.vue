<script setup>
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import PlateImage from '@/components/common/PlateImage.vue'
import CoinPlateItem from '@/components/coins/CoinPlateItem.vue'
import { CIVS, CIV_PLATE, COINS } from '@/data/coins'
import { ARTICLES } from '@/data/encyclopedia'
import { CHAPTERS } from '@/data/chapters'
import { useBookStore } from '@/stores/book'
import { useText } from '@/composables/useText'
const book = useBookStore(); const route = useRoute(); const { t, tx } = useText(); const id = ref(CIVS.includes(route.query.c) ? route.query.c : 'thrace'); const x = computed(() => tx(`explore.civs.${id.value}`)); const list = computed(() => COINS.filter((c) => c.civ === id.value))
const ch = computed(() => CHAPTERS.find((c) => c.civ === id.value)); const art = computed(() => ({ greece: 'greek', rome: 'roman', thrace: 'thracian', byzantium: 'byzantine', bulgaria: 'bulgarian', medieval: 'medieval', ottoman: 'metals', revival: 'bulgarian', modernbg: 'bulgarian', world: 'modern' }[id.value]))
</script>
<template>
  <q-page class="shell section"><h1>{{ t('nav.civs') }}</h1><p class="lead">{{ t('civs.lead') }}</p><div class="g"><nav :aria-label="t('nav.civs')"><button v-for="c in CIVS" :key="c" type="button" :class="{ on: c === id }" :aria-pressed="c === id" @click="id = c">{{ t(`civ.${c}`) }}</button></nav>
    <transition name="turn" mode="out-in"><article :key="id"><PlateImage :name="CIV_PLATE[id]" class="gold" ratio="3 / 1" /><h2>{{ x.n }}</h2><p class="gold sp">{{ x.span }}</p><div class="tx"><p class="read">{{ x.t }}</p><section><h3>{{ t('civs.units') }}</h3><ul><li v-for="u in x.u" :key="u">{{ u }}</li></ul></section></div><p class="lk"><router-link class="link" :to="`/encyclopedia/${art}`">{{ tx(`articles.${art}.title`) }}</router-link><router-link v-if="book.isUnlocked(ch.id)" class="link" :to="`/book/${ch.id}`">{{ t('civs.chapter', { n: tx(`story.${ch.id}.title`) }) }}</router-link></p><div class="rs"><CoinPlateItem v-for="c in list" :id="c.id" :key="c.id" /></div></article></transition></div></q-page>
</template>
<style scoped>
.lead { margin: 14px 0 34px; } .g { display: grid; grid-template-columns: 230px 1fr; gap: 54px; } nav { display: grid; align-content: start; } nav button { text-align: left; background: none; border: 0; border-bottom: 1px solid var(--line-soft); color: inherit; font: 400 20px/1.2 var(--display); padding: 13px 0; cursor: pointer; transition: padding .2s, color .2s; } nav button:hover { color: var(--gold); } nav .on { color: var(--gold); padding-left: 14px; border-left: 2px solid var(--gold-fill); } h2 { margin-top: 20px; } .sp { font: 400 20px/1.4 var(--display); } .tx { display: grid; grid-template-columns: 3fr 2fr; gap: 40px; margin-top: 16px; } li { padding: 8px 0; border-bottom: 1px solid var(--line-soft); font-size: 17px; } .lk { display: flex; flex-wrap: wrap; gap: 10px 28px; margin: 24px 0 34px; font-size: 17px; } .rs { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(210px, 100%), 1fr)); gap: 34px 28px; }
@media (max-width: 860px) { .g { grid-template-columns: minmax(0, 1fr); gap: 24px; } nav { display: flex; overflow-x: auto; gap: 20px; scrollbar-width: none; } nav button { white-space: nowrap; } nav .on { padding-left: 0; border-left: 0; border-bottom: 2px solid var(--gold-fill); } .tx { grid-template-columns: 1fr; } }
</style>
