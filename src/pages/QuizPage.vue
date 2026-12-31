<script setup>
import { ref } from 'vue'
import CoinFace from '@/components/coins/CoinFace.vue'
import QuizRunner from '@/components/quizzes/QuizRunner.vue'
import DailyCard from '@/components/quizzes/DailyCard.vue'
import { QUIZ_CATEGORIES } from '@/data/quizzes'
import { useQuizStore } from '@/stores/quiz'
import { useText } from '@/composables/useText'
const store = useQuizStore(); const { t, num } = useText(); const run = ref(null); const n = ref(0)
const ICON = { identify: ['athens-owl', 'rev'], period: ['alexander-herakles', 'obv'], ruler: ['alexander-grosh', 'obv'], symbols: ['ephesus-bee', 'obv'], denom: ['anastasius-follis', 'rev'], truefalse: ['aes-grave-janus', 'obv'], advanced: ['umayyad-dinar', 'obv'] }
const start = (cat, lvl) => { n.value++; run.value = { cat, lvl } }
</script>
<template>
  <q-page class="section" :class="run ? 'shell-narrow w' : 'shell'"><QuizRunner v-if="run" :key="n" v-bind="run" @exit="run = null" @again="n++" />
    <template v-else><h1>{{ t('nav.quiz') }}</h1><p class="lead">{{ t('quiz.lead') }}</p><DailyCard class="dc" />
      <ul><li v-for="c in QUIZ_CATEGORIES" :key="c"><span class="ic"><CoinFace :id="ICON[c][0]" :side="ICON[c][1]" alt=" " /></span><div><h2>{{ t(`quiz.cat.${c}`) }}</h2><p class="read dim">{{ t(`quiz.catT.${c}`) }}</p></div>
        <div class="lv"><button v-for="l in [1, 2, 3]" :key="l" type="button" :disabled="l > store.unlockedLevel(c)" @click="start(c, l)"><b>{{ t(`quiz.lvl.${l}`) }}</b><small>{{ l > store.unlockedLevel(c) ? t('quiz.locked') : store.bestOf(c, l) == null ? t('quiz.play') : t('quiz.best', { n: num(store.bestOf(c, l)) }) }}</small></button></div></li></ul></template></q-page>
</template>
<style scoped>
.w { max-width: 1000px; width: min(1000px, 100% - 40px); } .lead { margin: 14px 0 26px; } .dc { margin-bottom: 30px; } li { display: grid; grid-template-columns: 104px minmax(0, 1fr) auto; gap: 28px; align-items: center; padding: 20px 0; border-top: 1px solid var(--line); } h2 { font-size: 28px; } .read { font-size: 17px; } .lv { display: grid; grid-template-columns: repeat(3, 126px); gap: 8px; } .lv button { min-height: 64px; border: 1px solid var(--line); background: none; color: inherit; cursor: pointer; font: 400 16px/1.2 var(--ui); padding: 8px; transition: background .2s, border-color .2s; border-radius: 2px; } .lv b { display: block; font: 400 19px/1.2 var(--display); } .lv small { font-size: 14.5px; color: var(--gold); } .lv button:hover:not(:disabled) { border-color: var(--gold-fill); background: rgba(199, 156, 73, .12); } .lv button:disabled { opacity: .45; cursor: not-allowed; }
@media (max-width: 860px) { li { grid-template-columns: 70px 1fr; gap: 14px 16px; } .lv { grid-column: 1 / -1; grid-template-columns: repeat(3, 1fr); } }
</style>
