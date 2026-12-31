<script setup>
import { computed, ref, shallowRef } from 'vue'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { symOutlinedStar, symOutlinedBalance, symOutlinedAdd, symOutlinedEditNote } from '@quasar/extras/material-symbols-outlined'
import CoinLamp from '@/components/coins/CoinLamp.vue'
import CoinEdge from '@/components/coins/CoinEdge.vue'
import CommonsPhotos from '@/components/coins/CommonsPhotos.vue'
import CoinPlateItem from '@/components/coins/CoinPlateItem.vue'
import SourceList from '@/components/common/SourceList.vue'
import EvidenceTag from '@/components/common/EvidenceTag.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import SectionHead from '@/components/common/SectionHead.vue'
import CoinForm from '@/components/collection/CoinForm.vue'
import { PHOTOS } from '@/data/photos'
import { COIN_BY_ID, COINS } from '@/data/coins'
import { ARTICLES } from '@/data/encyclopedia'
import { useCoinsStore } from '@/stores/coins'
import { useCollectionStore } from '@/stores/collection'
import { useText } from '@/composables/useText'
const props = defineProps({ id: { type: String, required: true } })
const store = useCoinsStore(); const col = useCollectionStore(); const router = useRouter(); const $q = useQuasar(); const { t, tx, coin, num, year, country } = useText()
const c = computed(() => COIN_BY_ID[props.id]); const x = computed(() => coin(props.id)); const locked = computed(() => c.value && store.isLocked(props.id)); const fav = computed(() => store.favourites.includes(props.id)); const adding = ref(false); const en = shallowRef(null); const english = computed(() => (en.value?.[props.id]?.name || props.id.replace(/-/g, ' ')).replace(/[“”]/g, ''))
import('@/i18n/en/coins.js').then((m) => { en.value = m.default }).catch(() => {}) // Commons is searched in English
const draft = ref(null)
const order = COINS.map((k) => k.id); const near = computed(() => COINS.filter((k) => k.id !== props.id && k.civ === c.value.civ && !store.isLocked(k.id)).slice(0, 4)); const arts = computed(() => ARTICLES.filter((a) => a.coins.includes(props.id)))
const step = (d) => { const i = order.indexOf(props.id); let j = i; do { j = (j + d + order.length) % order.length } while (store.isLocked(order[j])); return `/catalogue/${order[j]}` }
const about = (v, u) => (v == null ? t('coin.unknown') : `${c.value.approx ? `${t('coin.about')} ` : ''}${t(u, { n: num(v) })}`)
const rows = computed(() => [['civ', t(`civ.${c.value.civ}`)], ['date', x.value.date], ['denom', x.value.denom], ['metal', t(`metal.${c.value.metal}`)], ['weight', about(c.value.w, 'unit.g')], ['diameter', about(c.value.d, 'unit.mm')], ['mint', x.value.mint], ...(c.value.n ? [['mintage', num(c.value.n)]] : []), ...(x.value.by ? [['design', x.value.by]] : []), ['today', country(c.value.country)], ['rarity', x.value.rar || t('coin.noRarity')]])
function toggle () { store.toggleFavourite(props.id); $q.notify({ message: t(fav.value ? 'toast.favOn' : 'toast.favOff'), color: 'secondary', timeout: 1600 }) }
function compare () { store.setCompare(0, props.id); if (store.compare[1] === props.id) store.setCompare(1, order.find((o) => o !== props.id && !store.isLocked(o))); router.push('/compare') }
function add () { draft.value = col.draftFrom(props.id, x.value); adding.value = true }
function save (item) { const id = col.save(item); adding.value = false; $q.notify({ message: t('toast.saved'), color: 'positive', actions: [{ label: t('toast.view'), color: 'white', handler: () => router.push(`/collection/${id}`) }] }) }
</script>
<template>
  <q-page v-if="!c || locked" class="shell section"><EmptyState :title="t(c ? 'coin.lockedName' : 'lost.title')" :text="t(c ? 'coin.lockedLong' : 'lost.text')"><router-link class="btn" :to="c ? '/hunts' : '/catalogue'">{{ t(c ? 'nav.hunts' : 'nav.catalogue') }}</router-link></EmptyState></q-page>
  <q-page v-else>
    <section class="stage tray"><div class="shell sg"><div class="view"><CoinLamp :id="id" /></div>
      <div class="hd"><p class="era">{{ t(`civ.${c.civ}`) }}, {{ year(c.y) }}</p><h1>{{ x.name }}</h1><p class="why">{{ x.why }}</p>
        <div class="acts"><button type="button" class="btn" @click="add"><q-icon :name="symOutlinedAdd" size="21px" />{{ t('coin.add') }}</button><button type="button" class="btn ghost" :class="{ fav }" :aria-pressed="fav" @click="toggle"><q-icon :name="symOutlinedStar" size="20px" />{{ t(fav ? 'coin.faved' : 'coin.fav') }}</button><button type="button" class="btn ghost" @click="compare"><q-icon :name="symOutlinedBalance" size="20px" />{{ t('coin.compare') }}</button><router-link class="btn ghost" :to="{ path: '/journal', query: { coin: id } }"><q-icon :name="symOutlinedEditNote" size="22px" />{{ t('coin.note') }}</router-link></div></div></div></section>
    <section class="shell section cols"><div>
      <div class="sides"><article><h3>{{ t('coin.obv') }}</h3><p class="read">{{ x.obv }}</p></article><article><h3>{{ t('coin.rev') }}</h3><p class="read">{{ x.rev }}</p></article></div>
      <article class="edge"><h3>{{ t('coin.edge') }}</h3><CoinEdge :id="id" /></article>
      <article v-if="x.note" class="nt"><EvidenceTag :kind="x.note.k" /><p class="read">{{ x.note.t }}</p></article>
      <CommonsPhotos class="ph" :query="english" /></div>
      <aside><dl><div v-for="[k, v] in rows" :key="k"><dt>{{ t(`field.${k}`) }}</dt><dd>{{ v }}</dd></div></dl><p class="art">{{ t(PHOTOS[id] ? 'art.photo' : c.art === 'scheme' ? 'art.scheme' : 'art.recon') }}</p><template v-if="arts.length"><h3>{{ t('coin.articles') }}</h3><ul class="ar"><li v-for="a in arts" :key="a.id"><router-link class="link" :to="`/encyclopedia/${a.id}`">{{ tx(`articles.${a.id}.title`) }}</router-link></li></ul></template><p v-if="c.reg" class="ar"><router-link class="link" :to="{ path: '/register', query: { id: c.reg } }">{{ t('reg.open') }}</router-link></p><SourceList :refs="c.refs" /></aside></section>
    <section v-if="near.length" class="shell"><SectionHead :title="t('coin.near')" :to="{ path: '/catalogue', query: { civ: c.civ } }" :more="t('coin.allCiv')" /><div class="rec"><CoinPlateItem v-for="k in near" :id="k.id" :key="k.id" /></div></section>
    <nav class="shell pn"><router-link class="link" :to="step(-1)">{{ t('common.prev') }}</router-link><router-link class="link" :to="step(1)">{{ t('common.next') }}</router-link></nav>
    <q-dialog v-model="adding" :maximized="$q.screen.lt.sm" persistent><CoinForm :item="draft" @save="save" @close="adding = false" /></q-dialog>
  </q-page>
</template>
<style scoped>
.stage { border-bottom: 1px solid var(--line); } .sg { display: grid; grid-template-columns: minmax(0, 6fr) minmax(0, 6fr); gap: clamp(26px, 5vw, 76px); align-items: center; padding-block: clamp(28px, 4vw, 56px); } .view { max-width: 540px; width: 100%; justify-self: center; } .stage :deep(.btn.ghost) { color: var(--on-tray); border-color: rgba(207, 166, 83, .4); } .era { color: #d3ab5b; font: 400 20px/1.3 var(--display); } .hd h1 { margin: 8px 0 16px; font-size: clamp(32px, 4.2vw, 50px); } .why { font: 400 19px/1.6 var(--read); max-width: 60ch; } .acts { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 26px; } .btn.fav { color: #d3ab5b !important; border-color: #d3ab5b !important; }
.cols { display: grid; grid-template-columns: minmax(0, 7fr) minmax(0, 5fr); gap: clamp(32px, 6vw, 84px); } .sides { display: grid; grid-template-columns: 1fr 1fr; gap: 34px; } article h3 { margin-bottom: 8px; } .edge { margin-top: 34px; } .nt { margin-top: 32px; padding-top: 16px; border-top: 1px solid var(--line); } .nt p { margin-top: 6px; } .ph { margin-top: 40px; }
dl { margin: 0; } dl div { display: grid; grid-template-columns: 9em 1fr; gap: 14px; padding: 9px 0; border-bottom: 1px solid var(--line-soft); font-size: 17px; line-height: 1.4; } dt { color: var(--dim); } dd { margin: 0; } .art { font-size: 15px; line-height: 1.45; color: var(--dim); margin: 14px 0 30px; } .ar { margin: 10px 0 30px; display: grid; gap: 8px; font-size: 17px; } .rec { display: grid; grid-template-columns: repeat(4, 1fr); gap: 32px; } .pn { display: flex; justify-content: space-between; padding: 50px 0; font-size: 18px; }
@media (max-width: 900px) { .sg, .cols { grid-template-columns: 1fr; } .rec { grid-template-columns: 1fr 1fr; gap: 26px 18px; } .view { max-width: 420px; } } @media (max-width: 560px) { .sides { grid-template-columns: 1fr; gap: 24px; } dl div { grid-template-columns: 8em 1fr; } .acts .btn { flex: 1 1 44%; padding-inline: 12px; } }
</style>
