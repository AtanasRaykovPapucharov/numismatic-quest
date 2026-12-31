<script setup>
// One entry of an antique catalogue plate: obverse and reverse side by side, number and caption below.
import { computed } from 'vue'
import CoinFace from './CoinFace.vue'
import { COIN_BY_ID } from '@/data/coins'
import { useCoinsStore } from '@/stores/coins'
import { useText } from '@/composables/useText'
const props = defineProps({ id: { type: String, required: true }, n: { type: Number, default: 0 }, scale: Boolean, single: Boolean })
const store = useCoinsStore(); const { coin, year, t } = useText()
const c = computed(() => COIN_BY_ID[props.id]); const locked = computed(() => store.isLocked(props.id)); const x = computed(() => coin(props.id))
const width = computed(() => (props.scale ? `${Math.max(11, ((c.value.d || 24) / 65) * 100)}%` : props.single ? '100%' : '50%'))
</script>
<template>
  <component :is="locked ? 'div' : 'router-link'" :to="locked ? undefined : `/catalogue/${id}`" class="item" :class="{ locked }">
    <span class="pair"><span :style="{ width }"><CoinFace :id="id" side="obv" :locked="locked" /></span><span v-if="!single" :style="{ width }"><CoinFace :id="id" side="rev" :locked="locked" /></span></span>
    <span class="cap"><b v-if="n">{{ n }}</b><span><strong>{{ locked ? t('coin.lockedName') : x.name }}</strong><small>{{ locked ? t('coin.lockedHint') : `${year(c.y)} · ${t(`metal.${c.metal}`)}` }}</small></span></span>
  </component>
</template>
<style scoped>
.item { display: flex; flex-direction: column; justify-content: flex-end; gap: 12px; height: 100%; }
.pair { display: flex; align-items: flex-end; justify-content: center; gap: 2%; transition: transform .35s cubic-bezier(.2, .7, .2, 1); min-height: 60px; flex: 1; }
a.item:hover .pair { transform: translateY(-5px); } a.item:hover strong { color: var(--gold); }
.cap { display: grid; grid-template-columns: auto 1fr; gap: 10px; align-items: baseline; border-top: 1px solid var(--line); padding-top: 9px; }
.cap b { font: 400 21px/1 var(--display); color: var(--gold); } .cap > span { grid-column: -2 / -1; min-width: 0; }
strong { display: block; font: 400 17px/1.3 var(--read); transition: color .2s; } small { display: block; font-size: 15px; color: var(--dim); margin-top: 2px; }
.locked strong { font-style: italic; opacity: .8; }
</style>
