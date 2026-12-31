<script setup>
import { ref, computed } from 'vue'
import { symOutlinedSearch, symOutlinedCheck } from '@quasar/extras/material-symbols-outlined'
import PlateImage from '@/components/common/PlateImage.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import { ARTICLES, ARTICLE_GROUPS } from '@/data/encyclopedia'
import { useJournalStore } from '@/stores/journal'
import { useText } from '@/composables/useText'
const j = useJournalStore(); const { t, tx, tag } = useText(); const q = ref('')
const hit = computed(() => { const s = q.value?.trim().toLocaleLowerCase(tag.value); return ARTICLES.filter((a) => !s || JSON.stringify(tx(`articles.${a.id}`)).toLocaleLowerCase(tag.value).includes(s)) })
</script>
<template>
  <q-page class="shell section"><div class="hd"><div><h1>{{ t('nav.encyclopedia') }}</h1><p class="lead">{{ t('enc.lead') }}</p></div><div><q-input v-model="q" outlined dense clearable type="search" :label="t('enc.search')"><template #prepend><q-icon :name="symOutlinedSearch" /></template></q-input><p class="dim">{{ t('enc.read', { a: j.read.length, b: ARTICLES.length }) }} <router-link class="link" to="/dictionary">{{ t('nav.dictionary') }}</router-link></p></div></div>
    <template v-for="g in ARTICLE_GROUPS" :key="g"><section v-if="hit.some((a) => a.g === g)"><h2>{{ t(`enc.g.${g}`) }}</h2><div class="grid"><router-link v-for="a in hit.filter((k) => k.g === g)" :key="a.id" :to="`/encyclopedia/${a.id}`"><PlateImage :name="a.plate" ratio="5 / 2" /><h3>{{ tx(`articles.${a.id}.title`) }}<q-icon v-if="j.read.includes(a.id)" :name="symOutlinedCheck" size="20px" class="gold" :aria-label="t('enc.seen')" /></h3><p>{{ tx(`articles.${a.id}.lead`) }}</p></router-link></div></section></template>
    <EmptyState v-if="!hit.length" :title="t('cat.none')" :text="t('enc.none')" /></q-page>
</template>
<style scoped>
.hd { display: grid; grid-template-columns: 1fr 340px; gap: 40px; align-items: end; } .hd .lead { margin-top: 12px; } .hd p.dim { margin-top: 8px; font-size: 16px; } section { margin-top: 52px; } h2 { padding-bottom: 10px; border-bottom: 1px solid var(--line); margin-bottom: 26px; } .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(300px, 100%), 1fr)); gap: 34px 32px; } a:not(.link) { transition: color .2s; } a:not(.link):hover h3 { color: var(--gold); } a :deep(.ink) { opacity: .82; transition: opacity .25s; } a:hover :deep(.ink) { opacity: 1; color: var(--gold); } h3 { margin: 12px 0 4px; } .grid p { font: 400 17px/1.45 var(--read); color: var(--dim); }
@media (max-width: 800px) { .hd { grid-template-columns: 1fr; gap: 20px; } }
</style>
