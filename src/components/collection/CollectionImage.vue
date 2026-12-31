<script setup>
// `ref:<id>` points at a catalogue reconstruction, `data:` is the owner's own photograph.
import CoinFace from '@/components/coins/CoinFace.vue'
import GuillocheRosette from '@/components/common/GuillocheRosette.vue'
import { useText } from '@/composables/useText'
defineProps({ src: { type: String, default: '' }, side: { type: String, default: 'obv' }, alt: { type: String, default: '' } })
const { t } = useText()
</script>
<template>
  <CoinFace v-if="src?.startsWith('ref:')" :id="src.slice(4)" :side="side" /><img v-else-if="src?.startsWith('data:image/')" class="own" :src="src" :alt="alt || t(`coin.${side}`)"><span v-else class="none"><GuillocheRosette :petals="16" :rings="4" /></span>
</template>
<style scoped>.own { width: 100%; aspect-ratio: 1; object-fit: cover; border-radius: 50%; box-shadow: 0 6px 14px rgba(0, 0, 0, .4); } .none { display: block; aspect-ratio: 1; width: 100%; color: var(--gold); opacity: .4; }</style>
