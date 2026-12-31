<script setup>
// Engraved plate: an alpha mask inked with the current colour. Dark grounds get a second cut
// (`-light`) in which the lines carry the light, so the picture never turns into a negative.
import { computed } from 'vue'
import { useQuasar } from 'quasar'
import { asset, useText } from '@/composables/useText'
const props = defineProps({ name: { type: String, required: true }, ratio: { type: String, default: '20 / 9' }, position: { type: String, default: 'center' }, caption: Boolean, light: { type: Boolean, default: null } })
const $q = useQuasar()
const { t } = useText()
const style = computed(() => { const u = `url("${asset(`plates/${props.name}${(props.light ?? $q.dark.isActive) ? '-light' : ''}.webp`)}")`; return { aspectRatio: props.ratio, maskImage: u, WebkitMaskImage: u, maskPosition: props.position, WebkitMaskPosition: props.position } })
</script>
<template>
  <figure class="plate">
    <div class="ink" :style="style" role="img" :aria-label="t(`plate.${name}`)" />
    <figcaption v-if="caption">{{ t(`plate.${name}`) }} <span>{{ t('art.engraving') }}</span></figcaption>
  </figure>
</template>
<style scoped>
.ink { background: currentColor; mask-size: cover; -webkit-mask-size: cover; mask-repeat: no-repeat; -webkit-mask-repeat: no-repeat; width: 100%; }
figcaption { font: 400 15px/1.4 var(--ui); opacity: .85; padding-top: 8px; }
figcaption span { opacity: .75; }
</style>
