<script setup>
import { computed, ref, onMounted, onBeforeUnmount } from 'vue'
import PlateImage from '@/components/common/PlateImage.vue'
import RichText from '@/components/common/RichText.vue'
import SourceList from '@/components/common/SourceList.vue'
import CoinPlateItem from '@/components/coins/CoinPlateItem.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import { ARTICLES, ARTICLE_BY_ID } from '@/data/encyclopedia'
import { useJournalStore } from '@/stores/journal'
import { useAchievementStore } from '@/stores/achievements'
import { useText } from '@/composables/useText'
const props = defineProps({ id: { type: String, required: true } })
const j = useJournalStore(); const ach = useAchievementStore(); const { t, tx } = useText()
const a = computed(() => ARTICLE_BY_ID[props.id]); const x = computed(() => tx(`articles.${props.id}`)); const end = ref(null); let io
const next = computed(() => ARTICLES[(ARTICLES.indexOf(a.value) + 1) % ARTICLES.length])
// An article counts as read when its end has actually been on screen.
onMounted(() => { if (!a.value) return; io = new IntersectionObserver((e) => { if (e[0].isIntersecting) { j.markRead(props.id); ach.award(`article:${props.id}`, 15); io.disconnect() } }); io.observe(end.value) })
onBeforeUnmount(() => io?.disconnect())
</script>
<template>
  <q-page v-if="a"><div class="top"><div class="shell"><PlateImage :name="a.plate" caption ratio="3 / 1" class="gold" /></div></div>
    <article class="shell g"><div class="main"><p class="gold gp">{{ t(`enc.g.${a.g}`) }}</p><h1>{{ x.title }}</h1><p class="lead">{{ x.lead }}</p>
      <section v-for="[h, p] in x.body" :key="h"><h2>{{ h }}</h2><p class="read"><RichText :text="p" /></p></section>
      <div ref="end" /><SourceList :refs="a.refs" class="sr2" /></div>
      <aside><section class="tray fx"><h3>{{ t('enc.facts') }}</h3><ul><li v-for="f in x.facts" :key="f">{{ f }}</li></ul></section><section><h3>{{ t('enc.people') }}</h3><ul class="pe"><li v-for="[n, d] in x.people" :key="n"><b>{{ n }}</b>{{ d }}</li></ul></section><section><h3>{{ t('enc.coins') }}</h3><div class="cs"><CoinPlateItem v-for="c in a.coins" :id="c" :key="c" single /></div></section></aside></article>
    <nav class="shell nx"><router-link class="link" to="/encyclopedia">{{ t('enc.all') }}</router-link><router-link class="link" :to="`/encyclopedia/${next.id}`">{{ t('enc.next', { n: tx(`articles.${next.id}.title`) }) }}</router-link></nav></q-page>
  <q-page v-else class="shell section"><EmptyState :title="t('lost.title')" :text="t('lost.text')"><router-link class="btn" to="/encyclopedia">{{ t('enc.all') }}</router-link></EmptyState></q-page>
</template>
<style scoped>
.top { padding-top: 26px; } .g { display: grid; grid-template-columns: minmax(0, 7fr) minmax(0, 4fr); gap: clamp(34px, 6vw, 90px); padding-block: 36px 20px; } .gp { font: 400 20px/1.3 var(--display); } h1 { margin: 6px 0 14px; } .main section { margin-top: 32px; max-width: 66ch; } h2 { font-size: 27px; margin-bottom: 8px; } .sr2 { margin-top: 42px; padding-top: 20px; border-top: 1px solid var(--line); }
aside { display: grid; gap: 36px; align-content: start; } .fx { padding: 24px 26px; border: 1px solid var(--line); } .fx li { font: 400 17px/1.5 var(--read); padding: 10px 0; border-top: 1px solid rgba(207, 166, 83, .25); } .fx h3 { margin-bottom: 10px; } .pe li { padding: 9px 0; font-size: 17px; line-height: 1.4; } .pe b { display: block; font: 400 20px/1.2 var(--display); color: var(--gold); } .cs { display: grid; grid-template-columns: 1fr 1fr; gap: 22px; margin-top: 14px; } .nx { display: flex; justify-content: space-between; gap: 20px; padding: 30px 0 60px; font-size: 18px; }
@media (max-width: 860px) { .g { grid-template-columns: 1fr; } }
</style>
