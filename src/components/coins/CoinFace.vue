<script setup>
import { ref, computed } from 'vue'
import { COIN_BY_ID } from '@/data/coins'
import { asset, useText } from '@/composables/useText'
const props = defineProps({ id: { type: String, required: true }, side: { type: String, default: 'obv' }, locked: Boolean, alt: { type: String, default: '' } })
const { coin, t } = useText()
const loaded = ref(false)
const src = computed(() => asset(`coins/${props.id}-${props.side}.webp`))
const label = computed(() => (props.locked ? t('coin.locked') : props.alt || `${coin(props.id).name}, ${t(`coin.${props.side}`)}`))
const shape = computed(() => COIN_BY_ID[props.id]?.shape)
</script>
<template>
  <span class="face" :class="[{ locked, loaded }, shape]"><span v-if="locked" class="void" role="img" :aria-label="label" /><img v-else :src="src" :alt="label" width="400" height="400" loading="lazy" decoding="async" @load="loaded = true"></span>
</template>
<style scoped>
.face { display: block; aspect-ratio: 1; width: 100%; position: relative; }
.face img { width: 100%; height: 100%; object-fit: contain; filter: var(--coin-shadow); opacity: 0; transition: opacity .35s; }
.face.loaded img { opacity: 1; }
.face:not(.loaded):not(.locked)::before { content: ''; position: absolute; inset: 4%; border-radius: 50%; border: 1px solid var(--line); animation: breathe 1.4s infinite alternate; }
.void { display: block; margin: 5%; width: 90%; aspect-ratio: 1; border-radius: 50%; background: radial-gradient(circle at 60% 70%, rgba(255, 255, 255, .07), rgba(0, 0, 0, .42) 70%); box-shadow: inset 0 7px 12px rgba(0, 0, 0, .55), 0 1px 0 rgba(255, 255, 255, .13); }
@keyframes breathe { to { opacity: .25; } }
</style>
