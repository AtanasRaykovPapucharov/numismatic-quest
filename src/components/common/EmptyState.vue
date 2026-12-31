<script setup>
import GuillocheRosette from './GuillocheRosette.vue'
defineProps({ title: { type: String, required: true }, text: { type: String, default: '' } })
</script>
<template>
  <div class="empty"><GuillocheRosette :petals="16" :rings="5" /><h3>{{ title }}</h3><p v-if="text" class="dim">{{ text }}</p><slot /></div>
</template>
<style scoped>
.empty { display: grid; justify-items: center; text-align: center; gap: 12px; padding: 52px 20px; }
.empty svg { width: 110px; color: var(--gold); opacity: .7; }
.empty p { max-width: 46ch; font-size: 17px; }
</style>
