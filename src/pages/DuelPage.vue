<script setup>
import { ref, computed } from 'vue'
import MetalDisc from '@/components/register/MetalDisc.vue'
import { useRegister } from '@/composables/useRegister'
import { useRegisterStore } from '@/stores/register'
import { useText } from '@/composables/useText'
const reg = useRegister(); const store = useRegisterStore(); const { t, num } = useText()
const mode = ref('n'); const pair = ref(null); const picked = ref(null); const run = ref(0); const over = ref(false); const record = ref(false)
const pool = computed(() => reg.rows.value.filter((r) => mode.value === 'w' || r.n)); const rnd = (l) => l[Math.floor(Math.random() * l.length)]
/** The longer the run, the closer the two numbers. */
function deal () { const k = mode.value; const near = run.value < 3 ? 2 : run.value < 7 ? 1.35 : 1.08; let a; let b; let i = 0; do { a = rnd(pool.value); b = rnd(pool.value) } while (++i < 500 && (a.id === b.id || Math.max(a[k], b[k]) / Math.min(a[k], b[k]) < near)); pair.value = [a, b]; picked.value = null }
function start () { run.value = 0; over.value = false; record.value = false; deal() }
const best = computed(() => (pair.value ? (pair.value[0][mode.value] > pair.value[1][mode.value] ? 0 : 1) : 0))
function pick (i) { if (picked.value !== null) return; picked.value = i; if (i === best.value) { run.value++; if (store.score(mode.value, run.value)) record.value = true } else over.value = true }
const setMode = (m) => { mode.value = m; pair.value = null; over.value = false; picked.value = null }
const shown = (r) => (mode.value === 'n' ? t('duel.copies', { n: num(r.n) }) : t('unit.g', { n: num(r.w) }))
</script>
<template>
  <q-page class="section shell-narrow w"><h1>{{ t('nav.duel') }}</h1><p class="lead">{{ t('duel.lead') }}</p>
    <div class="bar"><div class="segs"><button v-for="m in ['n', 'w']" :key="m" type="button" class="seg" :class="{ on: mode === m }" :aria-pressed="mode === m" @click="setMode(m)">{{ t(`duel.m.${m}`) }}</button></div><span>{{ t('duel.streak', { n: run }) }}</span><span class="gold">{{ t('duel.best', { n: store.duel[mode] }) }}</span></div>
    <button v-if="!pair" type="button" class="btn st" :disabled="!reg.ready.value" @click="start">{{ t('duel.start') }}</button>
    <template v-else><h2>{{ t(`duel.ask.${mode}`) }}</h2><div class="two"><button v-for="(r, i) in pair" :key="r.id" type="button" class="tray" :disabled="picked !== null" :class="{ yes: picked !== null && i === best, no: picked === i && i !== best }" @click="pick(i)"><span class="d"><MetalDisc :metal="r.base" :size="r.d * 3.4" /></span><b>{{ reg.name(r) }}</b><small>{{ [reg.theme(r), reg.variant(r)].filter(Boolean).join(' · ') }}</small><small>{{ reg.metalName(r) }}</small><strong>{{ picked === null ? '?' : shown(r) }}</strong></button></div>
      <div v-if="picked !== null" class="end" role="status"><p v-if="over">{{ t('duel.over', { n: run }) }}{{ record ? `. ${t('duel.record')}` : '' }}</p><p v-else>{{ t('quiz.right') }}</p><div class="go"><button type="button" class="btn" @click="over ? start() : deal()">{{ t(over ? 'duel.again' : 'duel.next') }}</button><router-link class="link" :to="{ path: '/register', query: { id: pair[best].id } }">{{ t('reg.open') }}</router-link></div></div></template>
    <p class="dim src">{{ t('reg.src') }}</p></q-page>
</template>
<style scoped>
.w { width: min(980px, 100% - 40px); } .lead { margin: 12px 0 24px; } .bar { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 26px; font: 400 21px/1.2 var(--display); margin-bottom: 26px; } .bar .segs { margin-right: auto; } .st { min-height: 54px; padding-inline: 36px; font-size: 18px; } h2 { margin-bottom: 18px; } .two { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; } .two button { display: grid; justify-items: center; align-content: start; gap: 5px; padding: 26px 18px; border: 2px solid var(--line); cursor: pointer; font: 400 16px/1.35 var(--ui); transition: border-color .2s; border-radius: 2px; } .two button:hover:not(:disabled) { border-color: #c79c49; } .two button:disabled { cursor: default; } .d { height: 150px; display: grid; place-items: center; } .two b { font: 400 25px/1.2 var(--display); } .two small { font-size: 16px; opacity: .85; } .two strong { font: 400 28px/1.3 var(--display); color: #d3ab5b; margin-top: 6px; } .two .yes { border-color: #86b8a0; } .two .no { border-color: #d2705c; } .end { text-align: center; margin-top: 22px; font: 400 24px/1.3 var(--display); } .go { display: flex; justify-content: center; align-items: center; gap: 22px; margin-top: 12px; font: 400 17px/1.2 var(--ui); } .src { margin-top: 44px; font-size: 16px; }
@media (max-width: 560px) { .two { gap: 10px; } .two button { padding: 16px 8px; } .two b { font-size: 20px; } .two strong { font-size: 21px; } .d { height: 132px; } }
</style>
