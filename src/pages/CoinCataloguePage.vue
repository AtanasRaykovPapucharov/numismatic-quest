<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { symOutlinedSearch, symOutlinedTune } from '@quasar/extras/material-symbols-outlined'
import CoinPlateItem from '@/components/coins/CoinPlateItem.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import { COINS, CIVS, METALS } from '@/data/coins'
import { useCoinsStore } from '@/stores/coins'
import { useText } from '@/composables/useText'
const store = useCoinsStore(); const route = useRoute(); const router = useRouter(); const { t, coin, year, haystack, tag, country } = useText()
const q = ref(''); const civ = ref(route.query.civ || null); const metal = ref(null); const land = ref(null); const span = ref({ min: -600, max: 2026 }); const only = ref(null); const sort = ref('y'); const scale = ref(false); const more = ref(false)
const number = Object.fromEntries([...COINS].sort((a, b) => a.y - b.y).map((c, i) => [c.id, i + 1]))
const lands = computed(() => [...new Set(COINS.map((c) => c.country))].map((c) => ({ value: c, label: country(c) })).sort((a, b) => a.label.localeCompare(b.label, tag.value)))
const list = computed(() => {
  const s = q.value.trim().toLocaleLowerCase(tag.value)
  const r = COINS.filter((c) => (!civ.value || c.civ === civ.value) && (!metal.value || c.metal === metal.value) && (!land.value || c.country === land.value) && c.y >= span.value.min && c.y <= span.value.max &&
    (!only.value || (only.value === 'found' ? store.isFound(c.id) : store.favourites.includes(c.id))) && (!s || (!store.isLocked(c.id) && s.split(/\s+/).every((w) => haystack(c.id).includes(w)))))
  const by = { y: (a, b) => a.y - b.y, yd: (a, b) => b.y - a.y, w: (a, b) => (b.w ?? -1) - (a.w ?? -1), d: (a, b) => (b.d ?? -1) - (a.d ?? -1), n: (a, b) => coin(a.id).name.localeCompare(coin(b.id).name, tag.value) }
  return r.sort(by[sort.value])
})
const active = computed(() => !!(q.value || civ.value || metal.value || land.value || only.value || span.value.min > -600 || span.value.max < 2026))
function reset () { q.value = ''; civ.value = metal.value = land.value = only.value = null; span.value = { min: -600, max: 2026 } }
watch(civ, (v) => router.replace({ query: v ? { civ: v } : {} }))
</script>
<template>
  <q-page class="shell section"><h1>{{ t('nav.catalogue') }}</h1><p class="lead top">{{ t('cat.lead') }}</p>
    <div class="ctl"><q-input v-model="q" outlined dense debounce="120" :label="t('cat.search')" type="search" clearable><template #prepend><q-icon :name="symOutlinedSearch" /></template></q-input><q-select v-model="sort" outlined dense emit-value map-options :label="t('cat.sort')" :options="['y', 'yd', 'n', 'w', 'd'].map((v) => ({ value: v, label: t(`cat.by.${v}`) }))" /><button type="button" class="seg" :class="{ on: more }" :aria-expanded="more" @click="more = !more"><q-icon :name="symOutlinedTune" size="19px" /> {{ t('cat.filters') }}</button><button type="button" class="seg" :class="{ on: scale }" :aria-pressed="scale" @click="scale = !scale">{{ t('cat.scale') }}</button></div>
    <div class="segs civ"><button type="button" class="seg" :class="{ on: !civ }" @click="civ = null">{{ t('common.all') }}</button><button v-for="c in CIVS" :key="c" type="button" class="seg" :class="{ on: civ === c }" @click="civ = civ === c ? null : c">{{ t(`civ.${c}`) }}</button></div>
    <q-slide-transition><div v-show="more" class="adv panel"><q-select v-model="metal" outlined dense clearable emit-value map-options :label="t('field.metal')" :options="METALS.filter((m) => COINS.some((c) => c.metal === m)).map((v) => ({ value: v, label: t(`metal.${v}`) }))" /><q-select v-model="land" outlined dense clearable emit-value map-options :label="t('field.country')" :options="lands" /><div class="rg"><span>{{ t('cat.years', { a: year(span.min), b: year(span.max) }) }}</span><q-range v-model="span" :min="-600" :max="2026" :step="1" color="primary" :left-thumb-props="{ 'aria-label': t('cat.from') }" :right-thumb-props="{ 'aria-label': t('cat.to') }" /></div><div class="segs"><button v-for="o in ['found', 'fav']" :key="o" type="button" class="seg" :class="{ on: only === o }" @click="only = only === o ? null : o">{{ t(`cat.only.${o}`) }}</button></div></div></q-slide-transition>
    <p class="cnt" role="status">{{ t('cat.count', { n: list.length }, list.length) }}<button v-if="active" type="button" class="link" @click="reset">{{ t('cat.reset') }}</button><span v-if="scale" class="dim">{{ t('cat.scaleNote') }}</span></p>
    <div v-if="list.length" class="grid" :class="{ scale }"><CoinPlateItem v-for="c in list" :id="c.id" :key="c.id" :n="number[c.id]" :scale="scale" /></div>
    <EmptyState v-else :title="t('cat.none')" :text="t('cat.noneText')"><button type="button" class="btn" @click="reset">{{ t('cat.reset') }}</button></EmptyState>
    <p class="art dim">{{ t('art.note') }}</p></q-page>
</template>
<style scoped>
.top { margin: 14px 0 28px; } .ctl { display: grid; grid-template-columns: minmax(0, 1fr) 220px auto auto; gap: 10px; } .civ { margin-top: 14px; } .adv { margin-top: 14px; padding: 18px; display: grid; grid-template-columns: 1fr 1fr 1.6fr auto; gap: 20px; align-items: center; } .rg { font-size: 16px; padding-inline: 10px; }
.cnt { margin: 22px 0 28px; display: flex; flex-wrap: wrap; gap: 6px 20px; font-size: 17px; } .grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 44px 34px; } .grid.scale { grid-template-columns: repeat(3, minmax(0, 1fr)); } .art { margin-top: 48px; padding-top: 16px; border-top: 1px solid var(--line); font-size: 16px; max-width: 82ch; }
@media (max-width: 960px) { .grid, .grid.scale { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 32px 20px; } .ctl { grid-template-columns: 1fr 1fr; } .ctl > :first-child { grid-column: 1 / -1; } .ctl > :nth-child(2) { grid-column: 1 / -1; } .adv { grid-template-columns: 1fr; } }
@media (max-width: 760px) { .civ { flex-wrap: nowrap; overflow-x: auto; margin-inline: -16px; padding-inline: 16px; scrollbar-width: none; } .civ .seg { flex: none; } }
</style>
