<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { symOutlinedClose, symOutlinedAdd } from '@quasar/extras/material-symbols-outlined'
import MetalDisc from './MetalDisc.vue'
import CoinFace from '@/components/coins/CoinFace.vue'
import { COINS } from '@/data/coins'
import { useRegister } from '@/composables/useRegister'
import { useRegisterStore } from '@/stores/register'
import { useAppStore } from '@/stores/app'
import { useText } from '@/composables/useText'
const props = defineProps({ row: { type: Object, required: true } }); const emit = defineEmits(['close', 'add', 'open'])
const reg = useRegister(); const store = useRegisterStore(); const app = useAppStore(); const router = useRouter(); const { t, num, year } = useText()
const pic = computed(() => COINS.find((c) => c.reg === props.row.id)); const scale = computed(() => app.pxPerMm || 96 / 25.4)
const same = computed(() => reg.rows.value.filter((r) => r.spec === props.row.spec && r.id !== props.row.id && r.y !== props.row.y).filter((r, i, a) => a.findIndex((k) => k.y === r.y) === i))
const list = computed(() => { const r = props.row; return [['theme', reg.theme(r)], ['metal', reg.metalName(r)], ['field.weight', t('unit.g', { n: num(r.w) })], ['field.diameter', t('unit.mm', { n: num(r.d) })], ['edge', reg.edgeName(r)], ['n', r.n ? num(r.n) : t('reg.nNo')], ['mint', reg.mintName(r)], ['by', reg.designer(r)], ['q', reg.variant(r)], ['pure', r.fine ? t('unit.g', { n: num((r.w * r.fine) / 1000, { maximumFractionDigits: 2 }) }) : '']].filter(([, v]) => v) })
const label = (k) => t(k.includes('.') ? k : `reg.${k}`)
</script>
<template>
  <div class="rcard"><header><h2>{{ reg.name(row) }}</h2><button type="button" class="icon-btn" :aria-label="t('common.close')" @click="emit('close')"><q-icon :name="symOutlinedClose" /></button></header>
    <div class="body"><div class="tray see"><button v-if="pic" type="button" class="pic" :aria-label="t('reg.pic')" @click="router.push(`/catalogue/${pic.id}`)"><CoinFace :id="pic.id" sizes="180px" /></button><template v-else><MetalDisc :metal="row.base" :size="row.d * scale" /><small>{{ t('reg.real') }}</small></template></div>
      <dl><div v-for="[k, v] in list" :key="k"><dt>{{ label(k) }}</dt><dd>{{ v }}</dd></div><div v-if="same.length"><dt>{{ t('reg.same') }}</dt><dd><button v-for="s in same" :key="s.id" type="button" class="link" @click="emit('open', s.id)">{{ year(s.y) }}</button></dd></div></dl></div>
    <footer><button type="button" class="btn ghost" :class="{ on: store.owned.has(row.id) }" :aria-pressed="store.owned.has(row.id)" @click="store.toggle(row.id)">{{ t('reg.own') }}</button><button type="button" class="btn" @click="emit('add', row)"><q-icon :name="symOutlinedAdd" size="20px" />{{ t('reg.add') }}</button></footer></div>
</template>
<style scoped>
.rcard { width: min(760px, 100vw - 24px); max-width: 760px !important; padding: 18px 24px 22px; } header { display: flex; justify-content: space-between; align-items: center; gap: 14px; margin-bottom: 14px; } .body { display: grid; grid-template-columns: 220px 1fr; gap: 26px; align-items: start; } .see { display: grid; justify-items: center; align-content: center; gap: 14px; min-height: 220px; padding: 18px; text-align: center; border: 1px solid var(--line); } .see small { font-size: 14.5px; opacity: .85; } .pic { background: none; border: 0; padding: 0; width: 100%; cursor: pointer; } dl { margin: 0; } dl div { display: grid; grid-template-columns: 7.5em 1fr; gap: 12px; padding: 7px 0; border-bottom: 1px solid var(--line-soft); font-size: 17px; line-height: 1.35; } dt { color: var(--dim); } dd { margin: 0; display: flex; flex-wrap: wrap; gap: 4px 12px; } footer { display: flex; flex-wrap: wrap; gap: 10px; justify-content: flex-end; margin-top: 20px; } .on { border-color: var(--gold-fill) !important; color: var(--gold) !important; }
@media (max-width: 620px) { .body { grid-template-columns: 1fr; } .see { min-height: 0; } .rcard { padding-inline: 16px; } }
</style>
