<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import CoinFace from '@/components/coins/CoinFace.vue'
import { QUESTIONS } from '@/data/quizzes'
import { CIVS } from '@/data/coins'
import { useCoinsStore } from '@/stores/coins'
import { useQuizStore } from '@/stores/quiz'
import { useText, shuffle } from '@/composables/useText'
const props = defineProps({ cat: { type: String, required: true }, lvl: { type: Number, required: true } })
const emit = defineEmits(['exit', 'again'])
const { t, tx, coin, num } = useText(); const coins = useCoinsStore(); const store = useQuizStore()
const N = 6; const items = ref([]); const i = ref(0); const picked = ref(null); const right = ref(0); const points = ref(0); const chain = ref(0); const result = ref(null)

/** Picture questions are generated from the catalogue: harder levels bring closer distractors and the reverse side. */
function generated () {
  return shuffle(coins.visible).slice(0, N).map((c) => {
    const side = props.lvl === 1 ? 'obv' : Math.random() < 0.5 ? 'obv' : 'rev'
    if (props.cat === 'period') return { kind: 'period', id: c.id, coin: c.id, side, options: shuffle([c.civ, ...shuffle(CIVS.filter((x) => x !== c.civ)).slice(0, props.lvl + 1)]), answer: c.civ }
    const near = coins.visible.filter((x) => x.id !== c.id && (props.lvl === 1 || x.civ === c.civ || x.metal === c.metal)); const rest = coins.visible.filter((x) => x.id !== c.id && !near.includes(x))
    return { kind: 'identify', id: c.id, coin: c.id, side, options: shuffle([c.id, ...[...shuffle(near), ...shuffle(rest)].slice(0, 3).map((x) => x.id)]), answer: c.id }
  })
}
function authored () {
  const all = QUESTIONS.filter((q) => q.cat === props.cat); const main = shuffle(all.filter((q) => q.lvl <= props.lvl)); const extra = shuffle(all.filter((q) => q.lvl > props.lvl)).sort((a, b) => a.lvl - b.lvl)
  return [...main, ...extra].slice(0, N).sort((a, b) => a.lvl - b.lvl).map((q) => ({ ...q, kind: 'text', options: shuffle(tx(`quizzes.${q.id}`)[1].map((_, k) => k)), answer: 0 }))
}
const q = computed(() => items.value[i.value])
const title = computed(() => (q.value.kind === 'text' ? tx(`quizzes.${q.value.id}`)[0] : t(`quiz.ask.${q.value.kind}`)))
const optText = (o) => (q.value.kind === 'text' ? tx(`quizzes.${q.value.id}`)[1][o] : q.value.kind === 'period' ? t(`civ.${o}`) : coin(o).name)
const why = computed(() => (q.value.kind === 'text' ? tx(`quizzes.${q.value.id}`)[2] : `${coin(q.value.id).name}, ${coin(q.value.id).date}. ${coin(q.value.id).why}`))
function pick (o) {
  if (picked.value !== null) return
  picked.value = o
  if (o === q.value.answer) { right.value++; chain.value++; points.value += 10 * props.lvl + Math.min(chain.value - 1, 3) * 5 } else chain.value = 0
}
function next () { window.scrollTo({ top: 0 }); if (i.value + 1 < items.value.length) { i.value++; picked.value = null } else result.value = store.finish({ cat: props.cat, lvl: props.lvl, right: right.value, total: items.value.length, points: points.value }) }
function key (e) { if (result.value || e.target.closest?.('input,textarea')) return; const n = +e.key; if (n >= 1 && n <= q.value.options.length) pick(q.value.options[n - 1]) }
onMounted(() => { items.value = ['identify', 'period'].includes(props.cat) ? generated() : authored(); window.addEventListener('keydown', key) })
onBeforeUnmount(() => window.removeEventListener('keydown', key))
</script>
<template>
  <div v-if="q && !result" class="quiz">
    <header><span>{{ t(`quiz.cat.${cat}`) }}, {{ t(`quiz.lvl.${lvl}`).toLowerCase() }}</span><span>{{ t('quiz.points', { n: num(points) }) }}</span><button type="button" class="link" @click="emit('exit')">{{ t('quiz.leave') }}</button></header>
    <div class="bar" role="progressbar" :aria-valuenow="i + 1" :aria-valuemax="items.length" :aria-label="t('quiz.progress', { a: i + 1, b: items.length })"><i v-for="k in items.length" :key="k" :class="{ on: k <= i + (picked !== null ? 1 : 0) }" /></div>
    <transition name="turn" mode="out-in"><div :key="i" class="card" :class="{ pic: q.coin }">
      <div v-if="q.coin" class="tray see"><CoinFace :id="q.coin" :side="q.side" :alt="t('quiz.pic')" /></div>
      <div><h2>{{ title }}</h2>
        <div class="opts"><button v-for="(o, k) in q.options" :key="o" type="button" :disabled="picked !== null" :class="{ yes: picked !== null && o === q.answer, no: picked === o && o !== q.answer }" @click="pick(o)"><b>{{ k + 1 }}</b>{{ optText(o) }}</button></div>
        <div v-if="picked !== null" class="why" role="status"><strong>{{ t(picked === q.answer ? 'quiz.right' : 'quiz.wrong') }}</strong><p class="read">{{ why }}</p><div class="go"><button type="button" class="btn" @click="next">{{ t(i + 1 < items.length ? 'quiz.next' : 'quiz.finish') }}</button><router-link v-if="q.coin && !coins.isLocked(q.coin)" class="link" :to="`/catalogue/${q.coin}`">{{ t('quiz.see') }}</router-link></div></div>
      </div></div></transition>
  </div>
  <div v-else-if="result" class="end tray"><p>{{ t(`quiz.cat.${cat}`) }}</p><h2>{{ t(result.pct === 100 ? 'quiz.endPerfect' : result.pct >= 60 ? 'quiz.endGood' : 'quiz.endTry') }}</h2><div class="pct">{{ result.pct }}<small>%</small></div><p>{{ t('quiz.summary', { a: right, b: items.length, p: num(points) }) }}{{ result.record ? ` ${t('quiz.record')}` : '' }}</p><p v-if="result.pct >= 60 && lvl < 3">{{ t('quiz.opened') }}</p><div class="go"><button type="button" class="btn" @click="emit('again')">{{ t('quiz.again') }}</button><button type="button" class="btn ghost" @click="emit('exit')">{{ t('quiz.all') }}</button></div></div>
</template>
<style scoped>
header { display: flex; gap: 20px; font-size: 17px; align-items: baseline; } header span:first-child { flex: 1; font-weight: 700; } .bar { display: grid; grid-auto-flow: column; gap: 5px; margin: 12px 0 28px; } .bar i { height: 4px; background: var(--line-soft); } .bar .on { background: var(--gold-fill); }
.card { display: grid; gap: 34px; } .card.pic { grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); align-items: start; } .see { padding: 9%; border: 1px solid var(--line); } h2 { margin-bottom: 20px; }
.opts { display: grid; gap: 9px; } .opts button { display: flex; gap: 14px; align-items: baseline; text-align: left; padding: 12px 16px; min-height: 50px; border: 1px solid var(--line); background: transparent; color: inherit; font: 400 18px/1.35 var(--ui); cursor: pointer; border-radius: 2px; transition: border-color .2s, background .2s; } .opts b { font: 400 20px/1 var(--display); color: var(--gold); } .opts button:hover:not(:disabled) { border-color: var(--gold-fill); background: rgba(199, 156, 73, .1); } .opts button:disabled { cursor: default; } .opts .yes { border-color: var(--verd); background: rgba(79, 127, 104, .24); } .opts .no { border-color: var(--seal); background: rgba(168, 65, 47, .2); }
.why { margin-top: 22px; padding-top: 18px; border-top: 1px solid var(--line); } .why strong { font: 400 24px/1 var(--display); } .why p { margin-top: 8px; } .go { display: flex; flex-wrap: wrap; gap: 14px 20px; align-items: center; margin-top: 18px; }
.end { text-align: center; padding: clamp(36px, 6vw, 70px) 20px; display: grid; justify-items: center; gap: 12px; font-size: 18px; } .pct { font: 400 clamp(90px, 16vw, 150px)/.95 var(--display); color: #d3ab5b; } .pct small { font-size: .4em; } .end .ghost { color: var(--on-tray); }
@media (max-width: 760px) { .card.pic { grid-template-columns: 1fr; } .see { width: min(280px, 100%); margin-inline: auto; } }
</style>
