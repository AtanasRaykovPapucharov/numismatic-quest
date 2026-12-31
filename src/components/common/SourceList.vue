<script setup>
import { SOURCES } from '@/data/sources'
import { useText } from '@/composables/useText'
defineProps({ refs: { type: Array, required: true } })
const { t } = useText()
</script>
<template>
  <section class="src"><h3>{{ t('common.sources') }}</h3>
    <ol><li v-for="r in refs" :key="r"><a v-if="SOURCES[r].u" :href="SOURCES[r].u" target="_blank" rel="noopener" class="link">{{ SOURCES[r].t }}</a><span v-else>{{ SOURCES[r].t }}</span></li></ol>
  </section>
</template>
<style scoped>
.src h3 { margin-bottom: 10px; } ol { padding-left: 22px; display: grid; gap: 7px; font-size: 16px; line-height: 1.4; } .link { overflow-wrap: anywhere; }
</style>
