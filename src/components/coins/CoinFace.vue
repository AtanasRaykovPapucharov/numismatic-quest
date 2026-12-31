<script setup>
import { ref, computed, onMounted } from 'vue'
import { COIN_BY_ID } from '@/data/coins'
import { PHOTOS } from '@/data/photos'
import { asset, useText } from '@/composables/useText'
const props = defineProps({ id: { type: String, required: true }, side: { type: String, default: 'obv' }, locked: Boolean, alt: { type: String, default: '' }, sizes: { type: String, default: '(max-width: 760px) 40vw, 180px' }, eager: Boolean, recon: Boolean })
const { coin, t } = useText()
const loaded = ref(false); const img = ref(null)
onMounted(() => { if (img.value?.complete && img.value.naturalWidth) loaded.value = true }) // already in cache
// A photograph of a real specimen wins over the reconstruction, unless `recon` asks for the latter.
const photo = computed(() => !props.recon && !!PHOTOS[props.id]?.[props.side]); const base = computed(() => `${photo.value ? 'photos' : 'coins'}/${props.id}-${props.side}`)
const src = computed(() => asset(`${base.value}.webp`)); const small = computed(() => asset(`${base.value}-s.webp`))
// alt=" " marks a decorative image whose name stands right beside it
const label = computed(() => (props.locked ? t('coin.locked') : props.alt === ' ' ? '' : props.alt || `${coin(props.id).name}, ${t(`coin.${props.side}`)}`))
const shape = computed(() => COIN_BY_ID[props.id]?.shape)
</script>
<template>
  <span class="face" :class="[{ locked, loaded }, photo ? '' : shape]"><span v-if="locked" class="void" role="img" :aria-label="label || t('coin.locked')" /><img v-else ref="img" :src="src" :srcset="`${small} 200w, ${src} ${photo ? 600 : 400}w`" :sizes="sizes" :alt="label" width="400" height="400" :loading="eager ? 'eager' : 'lazy'" decoding="async" @load="loaded = true"></span>
</template>
<style scoped>
.face { display: block; aspect-ratio: 1; width: 100%; position: relative; }
.face img { width: 100%; height: 100%; object-fit: contain; filter: var(--coin-shadow); opacity: 0; transition: opacity .35s; }
.face.loaded img { opacity: 1; }
.face:not(.loaded):not(.locked)::before { content: ''; position: absolute; inset: 4%; border-radius: 50%; border: 1px solid var(--line); animation: breathe 1.4s infinite alternate; }
.void { display: block; margin: 5%; width: 90%; aspect-ratio: 1; border-radius: 50%; background: radial-gradient(circle at 60% 70%, rgba(255, 255, 255, .07), rgba(0, 0, 0, .42) 70%); box-shadow: inset 0 7px 12px rgba(0, 0, 0, .55), 0 1px 0 rgba(255, 255, 255, .13); }
@keyframes breathe { to { opacity: .25; } }
</style>
