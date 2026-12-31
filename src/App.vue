<script setup>
import { watch, onMounted, onBeforeUnmount } from 'vue'
import { useQuasar, useMeta } from 'quasar'
import { useRoute, useRouter } from 'vue-router'
import { useAchievementStore } from '@/stores/achievements'
import { useCoinsStore } from '@/stores/coins'
import { storageState } from '@/stores/persist'
import { useText } from '@/composables/useText'
const $q = useQuasar(); const route = useRoute(); const router = useRouter(); const ach = useAchievementStore(); const coins = useCoinsStore(); const { t, tx, coin } = useText()
useMeta(() => ({ title: route.meta.title && route.path !== '/' ? `${t(route.meta.title)} — ${t('app.name')}` : t('app.name') }))
// Achievements and discoveries are announced from one place, whatever triggered them.
watch(() => ach.queue.length, () => { while (ach.queue.length) { const id = ach.queue.shift(); $q.notify({ message: t('toast.achievement', { n: tx(`achievements.${id}`)[0] }), caption: tx(`achievements.${id}`)[1], color: 'secondary', textColor: 'white', actions: [{ label: t('toast.view'), color: 'amber-3', handler: () => router.push('/achievements') }] }) } }, { immediate: true })
watch(() => coins.fresh.length, () => { while (coins.fresh.length) { const id = coins.fresh.shift(); if (!route.path.startsWith('/book/')) $q.notify({ message: t('toast.coin', { n: coin(id).name }), color: 'primary', textColor: 'dark', actions: [{ label: t('toast.view'), color: 'dark', handler: () => router.push(`/catalogue/${id}`) }] }) } })
const full = () => $q.notify({ message: t('toast.storage'), color: 'negative', timeout: 7000, group: 'storage' })
onMounted(() => storageState.listeners.add(full)); onBeforeUnmount(() => storageState.listeners.delete(full))
</script>
<template><router-view /></template>
