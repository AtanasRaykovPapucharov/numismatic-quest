<script setup>
/** One search over everything the reader can open. Secret coins and locked chapters stay out. */
import { ref, computed, watch, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { symOutlinedSearch } from '@quasar/extras/material-symbols-outlined'
import CoinFace from '@/components/coins/CoinFace.vue'
import { ARTICLES } from '@/data/encyclopedia'
import { TERMS } from '@/data/explore'
import { CHAPTERS } from '@/data/chapters'
import { useCoinsStore } from '@/stores/coins'
import { useBookStore } from '@/stores/book'
import { useJournalStore } from '@/stores/journal'
import { useCollectionStore } from '@/stores/collection'
import { useText } from '@/composables/useText'
import { useRegister } from '@/composables/useRegister'
import { useItemText } from '@/composables/useItemText'
const props = defineProps({ modelValue: Boolean, pages: { type: Array, required: true } })
const emit = defineEmits(['update:modelValue'])
const coins = useCoinsStore(); const book = useBookStore(); const j = useJournalStore(); const col = useCollectionStore(); const router = useRouter(); const { t, tx, tag, coin, roman, haystack, year } = useText(); const { title } = useItemText()
const q = ref(''); const at = ref(0); const box = ref(null); const list = ref(null)
const reg = useRegister(); const strip = (s) => s.replace(/\[\[([^|\]]+)\|[^\]]+\]\]/g, '$1').replace(/\*/g, '')
const low = (s) => String(s || '').toLocaleLowerCase(tag.value)
// Built when the dialog opens, not on every key press.
const index = computed(() => (!props.modelValue ? [] : [
  ...props.pages.map(([k, to]) => ({ g: 'page', n: t(`nav.${k}`), to })),
  ...coins.visible.map((c) => ({ g: 'coin', n: coin(c.id).name, s: `${coin(c.id).mint}, ${year(c.y)}`, body: haystack(c.id), to: `/catalogue/${c.id}`, coin: c.id })),
  ...CHAPTERS.filter((c) => book.isUnlocked(c.id)).map((c) => ({ g: 'chapter', n: `${roman(c.n)}. ${tx(`story.${c.id}.title`)}`, s: tx(`story.${c.id}.era`), body: low(tx(`story.${c.id}.lead`)), to: `/book/${c.id}` })),
  ...ARTICLES.map((a) => ({ g: 'article', n: tx(`articles.${a.id}.title`), body: low(strip(JSON.stringify(tx(`articles.${a.id}`)))), to: `/encyclopedia/${a.id}` })),
  ...TERMS.map((id) => ({ g: 'term', n: tx(`terms.${id}`)[0], s: tx(`terms.${id}`)[1], body: low(tx(`terms.${id}`)[1]), to: { path: '/dictionary', query: { q: tx(`terms.${id}`)[0] } } })),
  ...(reg.ready.value ? reg.rows.value : []).map((r) => ({ g: 'reg', n: reg.name(r), s: reg.theme(r) || reg.metalName(r), body: low(`${reg.theme(r)} ${reg.designer(r)} ${reg.variant(r)}`), to: { path: '/register', query: { id: r.id } } })),
  ...col.items.map((i) => ({ g: 'item', n: title(i), s: i.year ? year(i.year) : '', body: low([i.notes, i.provenance, i.denom].join(' ')), to: `/collection/${i.id}` })),
  ...j.entries.map((e) => ({ g: 'entry', n: e.title || e.text.slice(0, 60), body: low(e.text), to: '/journal' }))
].map((x) => ({ ...x, l: low(x.n) }))))
const hits = computed(() => {
  const words = low(q.value).trim().split(/\s+/).filter(Boolean); if (!words.length) return []
  const score = (x) => { let s = 0; for (const w of words) { const i = x.l.indexOf(w); if (i === 0) s += 6; else if (i > 0) s += /[\s(„“"-]/.test(x.l[i - 1]) ? 4 : 2; else if (x.body?.includes(w)) s += /[\s(„“"-]/.test(x.body[x.body.indexOf(w) - 1] || ' ') ? 3 : 1; else return 0 } return s }
  return index.value.map((x) => ({ x, s: score(x) })).filter((r) => r.s).sort((a, b) => b.s - a.s).slice(0, 24).map((r) => r.x)
})
watch(q, () => { at.value = 0 }); watch(() => props.modelValue, (v) => { if (v) { q.value = ''; at.value = 0 } })
const close = () => emit('update:modelValue', false)
function open (x) { close(); if (x) router.push(x.to) }
function move (d) { if (!hits.value.length) return; at.value = (at.value + d + hits.value.length) % hits.value.length; nextTick(() => list.value?.children[at.value]?.scrollIntoView({ block: 'nearest' })) }
</script>
<template>
  <q-dialog :model-value="modelValue" position="top" @update:model-value="close" @show="box.focus()"><div class="sd">
    <div class="in"><q-icon :name="symOutlinedSearch" size="26px" /><input ref="box" v-model="q" type="search" :placeholder="t('find.ph')" :aria-label="t('find.open')" role="combobox" aria-controls="find-list" :aria-expanded="!!hits.length" :aria-activedescendant="hits.length ? `find-${at}` : undefined" autocomplete="off" @keydown.down.prevent="move(1)" @keydown.up.prevent="move(-1)" @keydown.enter.prevent="open(hits[at])"></div>
    <ul v-show="hits.length" id="find-list" ref="list" role="listbox" :aria-label="t('find.open')"><li v-for="(x, i) in hits" :id="`find-${i}`" :key="i" role="option" :aria-selected="i === at" :class="{ on: i === at }" @click="open(x)" @pointermove="at = i"><span class="pic"><CoinFace v-if="x.coin" :id="x.coin" alt=" " sizes="44px" /></span><span class="n">{{ x.n }}<small v-if="x.s">{{ x.s }}</small></span><em>{{ t(`find.g.${x.g}`) }}</em></li></ul>
    <p v-if="!hits.length" class="no" role="status">{{ t(q.trim() ? 'find.none' : 'find.empty') }}</p><p v-else class="hint">{{ t('find.hint') }}</p>
  </div></q-dialog>
</template>
<style scoped>
.sd { width: min(720px, 100vw - 24px); max-width: 720px !important; margin-top: 9vh; display: flex; flex-direction: column; max-height: 76vh; overflow: hidden; } .in { display: flex; align-items: center; gap: 14px; padding: 6px 20px; border-bottom: 1px solid var(--line); color: var(--gold); } input { flex: 1; min-width: 0; height: 56px; border: 0; background: none; color: var(--ink); font: 400 21px/1 var(--ui); outline: none; } input::placeholder { color: var(--dim); }
ul { overflow-y: auto; } li { display: grid; grid-template-columns: 44px 1fr auto; gap: 14px; align-items: center; padding: 9px 20px; cursor: pointer; min-height: 56px; } li.on { background: rgba(199, 156, 73, .16); } .n { font: 400 19px/1.25 var(--display); min-width: 0; } small { display: block; font: 400 15px/1.3 var(--ui); color: var(--dim); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } em { font: 400 15px/1 var(--ui); color: var(--gold); } .no { padding: 26px 24px 30px; font-size: 17px; color: var(--dim); } .hint { padding: 9px 20px; border-top: 1px solid var(--line-soft); font-size: 15px; color: var(--dim); }
@media (max-width: 600px) { .sd { margin-top: 12px; max-height: 88vh; } li { grid-template-columns: 38px 1fr; padding: 8px 14px; } em, .hint { display: none; } }
</style>
