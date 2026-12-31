<script setup>
import { computed } from 'vue'
import CoinFace from '@/components/coins/CoinFace.vue'
import { useText } from '@/composables/useText'
const props = defineProps({ item: { type: Object, required: true } })
const { tx, t, date, num } = useText()
const x = computed(() => tx(`achievements.${props.item.id}`))
</script>
<template>
  <article class="badge" :class="{ on: item.at }">
    <div class="pic"><CoinFace :id="item.coin" alt=" " /></div>
    <div class="txt"><h3>{{ x[0] }}</h3><p>{{ x[1] }}</p><small v-if="item.at">{{ date(item.at) }} · {{ t('ach.xp', { n: item.xp }) }}</small>
      <div v-else class="prog"><div class="track"><i :style="{ width: `${(item.now / item.goal) * 100}%` }" /></div><small>{{ num(item.now) }} / {{ num(item.goal) }}</small></div></div>
  </article>
</template>
<style scoped>
.badge { display: grid; grid-template-columns: 78px 1fr; gap: 16px; align-items: center; padding: 14px 0; border-bottom: 1px solid var(--line-soft); }
.badge:not(.on) .pic { filter: grayscale(1) brightness(.6); opacity: .45; }
h3 { font-size: 21px; } p { font-size: 16px; color: var(--dim); } small { font-size: 15px; color: var(--gold); } .prog { display: flex; align-items: center; gap: 10px; margin-top: 5px; } .prog small { color: var(--dim); white-space: nowrap; }
.track { flex: 1; height: 4px; background: var(--line-soft); } .track i { display: block; height: 100%; background: var(--gold-fill); }
</style>
