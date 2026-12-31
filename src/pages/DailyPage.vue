<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useQuasar, copyToClipboard } from 'quasar'
import QuizRunner from '@/components/quizzes/QuizRunner.vue'
import { useTrainerStore } from '@/stores/trainer'
import { useText } from '@/composables/useText'
import { today } from '@/composables/useDates'
const store = useTrainerStore(); const $q = useQuasar(); const { t, num, date } = useText(); const run = ref(false)
const score = computed(() => store.daily.marks.filter(Boolean).length)
const left = ref([0, 0]); const tick = () => { const n = new Date(); const m = new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1) - n; left.value = [Math.floor(m / 36e5), Math.floor((m % 36e5) / 6e4)] }; let timer
onMounted(() => { tick(); timer = setInterval(tick, 2e4) }); onBeforeUnmount(() => clearInterval(timer))
const share = () => copyToClipboard(t('daily.share', { app: t('app.name'), d: date(today()), a: score.value, m: store.daily.marks.map((x) => (x ? '●' : '○')).join('') })).then(() => $q.notify({ message: t('daily.copied'), color: 'positive' })).catch(() => $q.notify({ message: t('pf.copyFail'), color: 'negative' }))
</script>
<template>
  <q-page class="section shell-narrow w"><QuizRunner v-if="run && !store.dailyDone" cat="daily" :lvl="1" @exit="run = false" @again="run = false" />
    <template v-else><p class="gold d">{{ date(today()) }}</p><h1>{{ t('nav.daily') }}</h1><p class="lead">{{ t('daily.lead') }}</p>
      <div v-if="store.dailyDone" class="tray res"><p>{{ t('daily.done') }}</p><strong>{{ t('daily.score', { a: score }) }}</strong><ol :aria-label="t('daily.score', { a: score })"><li v-for="(m, i) in store.daily.marks" :key="i" :class="{ on: m }" /></ol><p>{{ t('daily.next', { h: left[0], m: left[1] }) }}</p><div class="go"><button type="button" class="btn" @click="share">{{ t('daily.copy') }}</button><router-link class="btn ghost" to="/trainer">{{ t('nav.trainer') }}</router-link></div></div>
      <button v-else type="button" class="btn st" @click="run = true">{{ t('daily.start') }}</button>
      <dl><div v-for="[k, v] in [['streak', store.dailyStreak], ['best', store.daily.best], ['days', store.daily.days]]" :key="k"><dt>{{ t(`daily.${k}`) }}</dt><dd>{{ num(v) }}</dd></div></dl></template></q-page>
</template>
<style scoped>
.w { width: min(1000px, 100% - 40px); } .d { font: 400 20px/1.3 var(--display); } .lead { margin-top: 12px; } .st { margin-top: 28px; min-height: 54px; padding-inline: 34px; font-size: 18px; } .res { margin-top: 30px; padding: 40px 20px; display: grid; justify-items: center; gap: 14px; text-align: center; font-size: 17px; } .res strong { font: 400 clamp(46px, 8vw, 76px)/1 var(--display); color: #d3ab5b; } ol { display: flex; gap: 12px; padding: 0; margin: 0; list-style: none; } li { width: 24px; height: 24px; border-radius: 50%; border: 2px solid #c79c49; } li.on { background: #c79c49; } .go { display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; margin-top: 8px; } .res .ghost { color: var(--on-tray); border-color: rgba(207, 166, 83, .4); }
dl { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; margin: 44px 0 0; padding-top: 22px; border-top: 1px solid var(--line); } dt { color: var(--dim); font-size: 17px; line-height: 1.25; } dd { margin: 0; font: 400 40px/1.15 var(--display); }
</style>
