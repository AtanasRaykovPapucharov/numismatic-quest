<script setup>
import EmptyState from '@/components/common/EmptyState.vue'
import { useText } from '@/composables/useText'
const { t } = useText()
</script>
<template><q-page class="shell section"><EmptyState :title="t('lost.title')" :text="t('lost.text')"><router-link class="btn" to="/">{{ t('nav.home') }}</router-link></EmptyState></q-page></template>
