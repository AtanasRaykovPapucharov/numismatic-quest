<script setup>
import { computed } from 'vue'
import { useTrainerStore } from '@/stores/trainer'
import { useText } from '@/composables/useText'
const s = useTrainerStore(); const { t } = useText(); const score = computed(() => s.daily.marks.filter(Boolean).length)
</script>
<template>
  <router-link to="/daily" class="tray dcard"><span><b>{{ t('daily.home') }}</b>{{ s.dailyDone ? `${t('daily.done')} ${t('daily.score', { a: score })}.` : t('daily.homeT') }}</span><ol aria-hidden="true"><li v-for="i in 5" :key="i" :class="{ on: s.dailyDone && s.daily.marks[i - 1] }" /></ol></router-link>
</template>
<style scoped>
.dcard { display: flex; flex-wrap: wrap; gap: 14px 24px; justify-content: space-between; align-items: center; padding: 18px 24px; border: 1px solid var(--line); font-size: 17px; transition: border-color .2s; } .dcard:hover { border-color: var(--gold-fill); } b { display: block; font: 400 24px/1.25 var(--display); color: #d3ab5b; } ol { display: flex; gap: 9px; list-style: none; padding: 0; margin: 0; } li { width: 18px; height: 18px; border: 2px solid #c79c49; border-radius: 50%; } .on { background: #c79c49; }
</style>
