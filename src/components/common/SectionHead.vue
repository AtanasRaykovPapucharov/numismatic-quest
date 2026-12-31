<script setup>
defineProps({ title: { type: String, required: true }, to: { type: [String, Object], default: null }, more: { type: String, default: '' } })
</script>
<template>
  <header class="head"><h2>{{ title }}</h2><router-link v-if="to" :to="to" class="link">{{ more }}</router-link></header>
</template>
<style scoped>
.head { display: flex; align-items: baseline; justify-content: space-between; gap: 20px; flex-wrap: wrap; padding-bottom: 12px; margin-bottom: 24px; border-bottom: 1px solid var(--line); font-size: 17px; }
</style>
