<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { symOutlinedEdit, symOutlinedDelete, symOutlinedStar } from '@quasar/extras/material-symbols-outlined'
import CollectionImage from '@/components/collection/CollectionImage.vue'
import CoinForm from '@/components/collection/CoinForm.vue'
import CoinLamp from '@/components/coins/CoinLamp.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import { useCollectionStore } from '@/stores/collection'
import { useCoinsStore } from '@/stores/coins'
import { useText } from '@/composables/useText'
import { useItemText } from '@/composables/useItemText'
const props = defineProps({ id: { type: String, required: true } })
const col = useCollectionStore(); const coins = useCoinsStore(); const router = useRouter(); const $q = useQuasar(); const { t, eur, num, year, date, country } = useText(); const { title, denom } = useItemText()
const i = computed(() => col.byId(props.id)); const editing = ref(false); const refId = computed(() => (i.value?.obv?.startsWith('ref:') ? i.value.obv.slice(4) : null))
const rows = computed(() => { const x = i.value; const u = (v, k) => (v ? t(k, { n: num(v) }) : '—'); return [['denom', denom(x) || '—'], ['country', country(x.country)], ['period', t(`civ.${x.civ}`)], ['year', year(x.year)], ['metal', t(`metal.${x.metal}`)], ['weight', u(x.weight, 'unit.g')], ['diameter', u(x.diameter, 'unit.mm')], ['grade', t(`grade.${x.grade}`)], ['value', x.value ? eur(x.value) : '—'], ['price', x.price ? eur(x.price) : '—'], ['acquired', date(x.acquired)], ['provenance', x.provenance || t('col.noProv')]] })
const edited = computed(() => ({ ...i.value, name: title(i.value), denom: denom(i.value) }))
function save (x) { col.save(x); editing.value = false; $q.notify({ message: t('toast.saved'), color: 'positive' }) }
function del () { $q.dialog({ title: t('col.delQ'), message: t('col.delT', { n: title(i.value) }), cancel: { label: t('common.cancel'), flat: true, color: 'primary' }, ok: { label: t('common.delete'), color: 'negative', unelevated: true } }).onOk(() => { const r = col.remove(props.id); router.push('/collection'); $q.notify({ message: t('toast.deleted'), color: 'secondary', timeout: 6000, actions: [{ label: t('common.undo'), color: 'amber-3', handler: () => col.restore(r.item, r.index) }] }) }) }
</script>
<template>
  <q-page v-if="i"><section class="tray stg"><div class="shell"><CoinLamp v-if="refId" :id="refId" class="one" /><div v-else class="two"><figure v-for="s in ['obv', 'rev']" :key="s"><CollectionImage :src="i[s]" :side="s" /><figcaption>{{ t(`coin.${s}`) }}</figcaption></figure></div></div></section>
    <section class="shell section g"><div><router-link class="link" to="/collection">{{ t('nav.collection') }}</router-link><h1>{{ title(i) }}</h1><p v-if="i.sample" class="dim s">{{ t('col.sampleItem') }}</p><p v-if="i.notes" class="read nt">{{ i.notes }}</p><p v-else class="read dim nt">{{ t('col.noNotes') }}</p>
      <div class="acts"><button type="button" class="btn" @click="editing = true"><q-icon :name="symOutlinedEdit" size="20px" />{{ t('common.edit') }}</button><button type="button" class="btn ghost" :aria-pressed="i.fav" @click="col.toggleFav(id)"><q-icon :name="symOutlinedStar" size="20px" :class="{ gold: i.fav }" />{{ t(i.fav ? 'coin.faved' : 'coin.fav') }}</button><button type="button" class="btn ghost" @click="del"><q-icon :name="symOutlinedDelete" size="20px" />{{ t('common.delete') }}</button></div>
      <p v-if="refId && !coins.isLocked(refId)" class="rf"><router-link class="link" :to="`/catalogue/${refId}`">{{ t('col.toCatalogue') }}</router-link></p></div>
      <dl><div v-for="[k, v] in rows" :key="k"><dt>{{ t(`field.${k}`) }}</dt><dd>{{ v }}</dd></div></dl></section>
    <q-dialog v-model="editing" :maximized="$q.screen.lt.sm" persistent><CoinForm :item="edited" @save="save" @close="editing = false" /></q-dialog></q-page>
  <q-page v-else class="shell section"><EmptyState :title="t('lost.title')" :text="t('col.gone')"><router-link class="btn" to="/collection">{{ t('nav.collection') }}</router-link></EmptyState></q-page>
</template>
<style scoped>
.stg { padding: 44px 0; border-bottom: 1px solid var(--line); } .one { max-width: 420px; margin-inline: auto; } .one :deep(.btn.ghost) { color: var(--on-tray); } .two { display: flex; justify-content: center; gap: 6%; } figure { width: min(340px, 44%); text-align: center; } figcaption { margin-top: 14px; font-size: 16px; } .g { display: grid; grid-template-columns: 1fr 1fr; gap: clamp(30px, 6vw, 90px); } h1 { margin: 14px 0 6px; font-size: clamp(32px, 4vw, 48px); } .s { font-size: 16px; } .nt { margin-top: 16px; white-space: pre-line; } .acts { display: flex; flex-wrap: wrap; gap: 10px; margin: 28px 0 20px; } .rf { font-size: 17px; }
dl { margin: 0; } dl div { display: grid; grid-template-columns: 11em 1fr; gap: 14px; padding: 10px 0; border-bottom: 1px solid var(--line-soft); font-size: 17px; } dt { color: var(--dim); } dd { margin: 0; overflow-wrap: anywhere; } @media (max-width: 800px) { .g { grid-template-columns: 1fr; } dl div { grid-template-columns: 9em 1fr; } }
</style>
