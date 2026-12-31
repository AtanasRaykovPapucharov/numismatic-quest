<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import { symOutlinedSearch } from '@quasar/extras/material-symbols-outlined'
import EmptyState from '@/components/common/EmptyState.vue'
import { TERMS } from '@/data/explore'
import { useText } from '@/composables/useText'
const { t, tx, tag, locale } = useText(); const route = useRoute(); const q = ref(route.query.q || ''); watch(() => route.query.q, (v) => { if (v) q.value = v })
const pair = ref({}); const other = (id) => pair.value[id]?.[0] || '' // the same term in the other language, loaded on demand
watch(locale, async (l) => { pair.value = (await (l === 'bg' ? import('@/i18n/en/dictionary.js') : import('@/i18n/bg/dictionary.js'))).default }, { immediate: true })
const groups = computed(() => { const s = (q.value || '').trim().toLocaleLowerCase(tag.value); const l = TERMS.map((id) => ({ id, n: tx(`terms.${id}`)[0], d: tx(`terms.${id}`)[1], o: other(id) })).filter((x) => !s || `${x.n} ${x.d} ${x.o}`.toLocaleLowerCase(tag.value).includes(s)).sort((a, b) => a.n.localeCompare(b.n, tag.value)); const m = new Map(); for (const x of l) { const k = x.n[0].toLocaleUpperCase(tag.value); if (!m.has(k)) m.set(k, []); m.get(k).push(x) } return [...m] })
</script>
<template>
  <q-page class="shell section"><h1>{{ t('nav.dictionary') }}</h1><p class="lead">{{ t('dic.lead') }}</p><q-input v-model="q" outlined clearable type="search" class="s" :label="t('dic.search')"><template #prepend><q-icon :name="symOutlinedSearch" /></template></q-input>
    <section v-for="[k, l] in groups" :key="k"><h2>{{ k }}</h2><dl><div v-for="x in l" :key="x.id"><dt>{{ x.n }} <small>{{ x.o }}</small></dt><dd class="read">{{ x.d }}</dd></div></dl></section><EmptyState v-if="!groups.length" :title="t('cat.none')" :text="t('dic.none')" /></q-page>
</template>
<style scoped>.lead { margin: 14px 0 24px; } .s { max-width: 520px; } section { display: grid; grid-template-columns: 90px 1fr; gap: 20px; border-top: 1px solid var(--line); margin-top: 30px; padding-top: 20px; } h2 { font-size: 54px; color: var(--gold); line-height: .9; } dl { margin: 0; columns: 2; column-gap: 54px; } dl div { break-inside: avoid; padding-bottom: 20px; } dt { font: 400 22px/1.25 var(--display); } small { font: 400 15px/1 var(--ui); color: var(--dim); margin-left: 6px; } dd { margin: 3px 0 0; font-size: 17px; } @media (max-width: 800px) { dl { columns: 1; } section { grid-template-columns: 46px 1fr; } h2 { font-size: 36px; } }</style>
