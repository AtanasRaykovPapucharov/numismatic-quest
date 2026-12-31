<script setup>
import BadgeSeal from '@/components/achievements/BadgeSeal.vue'
import GuillocheRosette from '@/components/common/GuillocheRosette.vue'
import SectionHead from '@/components/common/SectionHead.vue'
import { QUIZ_CATEGORIES } from '@/data/quizzes'
import { LEVELS } from '@/data/achievements'
import { useAchievementStore } from '@/stores/achievements'
import { useUserStore } from '@/stores/user'
import { useBookStore } from '@/stores/book'
import { useQuizStore } from '@/stores/quiz'
import { useText } from '@/composables/useText'
const a = useAchievementStore(); const u = useUserStore(); const book = useBookStore(); const quiz = useQuizStore(); const { t, tx, num } = useText()
const top = (c) => Math.max(...[1, 2, 3].map((l) => quiz.bestOf(c, l) ?? -1))
</script>
<template>
  <q-page><section class="tray hero"><div class="shell hg"><div class="lv"><GuillocheRosette :petals="20" :rings="7" :inner=".7" /><b>{{ a.level + 1 }}</b></div><div><h1>{{ tx('achievements.levels')[a.level] }}</h1><p class="xp">{{ a.nextAt ? t('ach.next', { a: num(a.xp), b: num(a.nextAt), n: tx('achievements.levels')[a.level + 1] }) : t('ach.max', { a: num(a.xp) }) }}</p><div class="tk"><i :style="{ width: `${a.levelShare * 100}%` }" /></div><ol><li v-for="(l, i) in LEVELS" :key="l" :class="{ on: i <= a.level }">{{ tx('achievements.levels')[i] }}<small>{{ num(l) }}</small></li></ol></div></div></section>
    <section class="shell section"><dl><div><dt>{{ t('ach.streak') }}</dt><dd>{{ u.streak.count }}<small> {{ t('ach.days', { n: u.streak.count }, u.streak.count) }}</small></dd></div><div><dt>{{ t('ach.bestStreak') }}</dt><dd>{{ u.streak.best }}</dd></div><div><dt>{{ t('ach.chapters') }}</dt><dd>{{ book.doneCount }}<small> / 10</small></dd></div><div><dt>{{ t('ach.badges') }}</dt><dd>{{ a.recent.length }}<small> / {{ a.list.length }}</small></dd></div></dl>
      <SectionHead :title="t('ach.all')" /><div class="gr"><BadgeSeal v-for="x in [...a.list].sort((p, q) => !!q.at - !!p.at)" :key="x.id" :item="x" /></div>
      <SectionHead class="qh" :title="t('ach.quiz')" to="/quiz" :more="t('nav.quiz')" /><ul class="qz"><li v-for="c in QUIZ_CATEGORIES" :key="c"><span>{{ t(`quiz.cat.${c}`) }}</span><div><i :style="{ width: `${Math.max(0, top(c))}%` }" /></div><b>{{ top(c) < 0 ? '—' : `${top(c)}%` }}</b></li></ul></section></q-page>
</template>
<style scoped>
.hero { padding: 44px 0; border-bottom: 1px solid var(--line); } .hg { display: grid; grid-template-columns: 220px 1fr; gap: 46px; align-items: center; } .lv { position: relative; display: grid; place-items: center; color: #d3ab5b; } .lv svg { width: 100%; } .lv b { position: absolute; font: 400 104px/1 var(--display); } .xp { font-size: 18px; margin: 10px 0 12px; } .tk { height: 5px; background: rgba(255, 255, 255, .12); } .tk i { display: block; height: 100%; background: #c79c49; transition: width .8s; } ol { display: flex; flex-wrap: wrap; gap: 6px 22px; padding: 0; margin: 18px 0 0; list-style: none; font-size: 16px; } ol li { opacity: .5; } ol .on { opacity: 1; color: #d3ab5b; } ol small { margin-left: 6px; opacity: .7; }
dl { display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; margin: 0 0 50px; } dt { color: var(--dim); font-size: 16px; } dd { margin: 0; font: 400 44px/1.1 var(--display); } dd small { font-size: .45em; color: var(--dim); margin-left: .35em; } .gr { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(340px, 100%), 1fr)); gap: 0 48px; } .qh { margin-top: 56px; } .qz li { display: grid; grid-template-columns: minmax(0, 15em) 1fr 3em; gap: 16px; align-items: center; padding: 7px 0; font-size: 17px; } .qz div { height: 12px; background: var(--line-soft); } .qz i { display: block; height: 100%; background: var(--gold-fill); } .qz b { text-align: right; }
@media (max-width: 760px) { .hg { grid-template-columns: 1fr; } .lv { width: 170px; margin-inline: auto; } dl { grid-template-columns: 1fr 1fr; } .qz li { grid-template-columns: 1fr 3em; gap: 4px 12px; } .qz div { grid-row: 2; grid-column: 1 / -1; } }
</style>
