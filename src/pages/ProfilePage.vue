<script setup>
import { ref, computed } from 'vue'
import { useQuasar } from 'quasar'
import CoinFace from '@/components/coins/CoinFace.vue'
import SectionHead from '@/components/common/SectionHead.vue'
import { COINS } from '@/data/coins'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { useBookStore } from '@/stores/book'
import { useCoinsStore } from '@/stores/coins'
import { useCollectionStore } from '@/stores/collection'
import { useAchievementStore } from '@/stores/achievements'
import { useQuizStore } from '@/stores/quiz'
import { useJournalStore } from '@/stores/journal'
import { useText } from '@/composables/useText'
import TransferDialog from '@/components/common/TransferDialog.vue'
import { ARTICLES } from '@/data/encyclopedia'
import { exportText, importText, wipe } from '@/composables/useBackup'
import { today } from '@/composables/useDates'
const app = useAppStore(); const u = useUserStore(); const book = useBookStore(); const coins = useCoinsStore(); const col = useCollectionStore(); const ach = useAchievementStore(); const quiz = useQuizStore(); const j = useJournalStore(); const $q = useQuasar(); const { t, tx, num, eur, date, coin } = useText()
const avatars = computed(() => coins.visible.filter((c) => !c.shape)); const xfer = ref(null); const dump = ref(''); const pickAv = ref(false)
const stats = computed(() => [[t('book.sDone'), `${book.completion}%`], [t('home.sFound'), `${coins.discovered.length} / ${COINS.length}`], [t('home.sRead'), `${j.read.length} / ${ARTICLES.length}`], [t('pf.quizzes'), num(quiz.runs.length)], [t('col.sCount'), num(col.items.length)], [t('col.sValue'), eur(col.totalValue)], [t('book.sEnds'), `${book.endings.length} / 4`], [t('ach.badges'), `${ach.recent.length} / ${ach.list.length}`]])
const say = (k, color = 'positive') => $q.notify({ message: t(k), color })
function out () { dump.value = exportText(); xfer.value = 'out' }
function load (raw) { try { importText(raw, true); xfer.value = null; $q.dialog({ title: t('pf.importQ'), message: t('pf.importT'), cancel: { label: t('common.cancel'), flat: true, color: 'primary' }, ok: { label: t('pf.import'), color: 'primary', textColor: 'dark', unelevated: true } }).onOk(() => { importText(raw); location.reload() }) } catch { say('pf.badFile', 'negative') } }
function reset () { $q.dialog({ title: t('pf.resetQ'), message: t('pf.resetT'), prompt: { model: '', type: 'text', label: t('pf.resetWord'), isValid: (v) => v.trim().toLocaleUpperCase() === t('pf.word') }, cancel: { label: t('common.cancel'), flat: true, color: 'primary' }, ok: { label: t('pf.reset'), color: 'negative', unelevated: true } }).onOk(() => { wipe(); location.reload() }) }
</script>
<template>
  <q-page class="shell section"><div class="hd"><button type="button" class="av" :aria-label="t('pf.avatar')" :aria-expanded="pickAv" @click="pickAv = !pickAv"><CoinFace :id="u.avatar" alt=" " /></button><div><label for="pn" class="sr">{{ t('pf.name') }}</label><input id="pn" v-model.trim="u.name" maxlength="40" :placeholder="t('pf.namePh')" autocomplete="off"><p class="dim">{{ tx('achievements.levels')[ach.level] }}, {{ t('ach.xp', { n: num(ach.xp) }) }}. {{ t('pf.since', { d: date(u.since) }) }}</p><button type="button" class="link" @click="pickAv = !pickAv">{{ t('pf.avatar') }}</button></div></div>
    <q-slide-transition><div v-show="pickAv" class="avs"><button v-for="c in avatars" :key="c.id" type="button" :class="{ on: u.avatar === c.id }" :aria-label="coin(c.id).name" :aria-pressed="u.avatar === c.id" @click="u.avatar = c.id"><CoinFace :id="c.id" alt=" " /></button></div></q-slide-transition>
    <div class="g"><section><SectionHead :title="t('pf.settings')" />
      <div class="rw"><h3>{{ t('nav.language') }}</h3><div class="segs"><button v-for="l in ['bg', 'en']" :key="l" type="button" class="seg" :class="{ on: app.locale === l }" :lang="l" @click="app.setLocale(l)">{{ { bg: 'Български', en: 'English' }[l] }}</button></div></div>
      <div class="rw"><h3>{{ t('pf.theme') }}</h3><div class="segs"><button v-for="k in ['dark', 'light', 'auto']" :key="k" type="button" class="seg" :class="{ on: app.theme === k }" @click="app.setTheme(k)">{{ t(`pf.th.${k}`) }}</button></div></div>
      <div class="rw"><h3>{{ t('snd.title') }}</h3><div class="segs"><button v-for="v in [true, false]" :key="v" type="button" class="seg" :class="{ on: app.sound === v }" :aria-pressed="app.sound === v" @click="app.sound = v">{{ t(v ? 'snd.on' : 'snd.off') }}</button></div></div>
      <div class="rw"><h3>{{ t('pf.reading') }}</h3><div class="rd"><label for="rs">{{ t('read.size') }}: {{ u.reading.size }}</label><input id="rs" v-model.number="u.reading.size" type="range" min="16" max="25"><div class="segs"><button v-for="w in ['narrow', 'normal', 'wide']" :key="w" type="button" class="seg" :class="{ on: u.reading.width === w }" @click="u.reading.width = w">{{ t(`read.${w}`) }}</button></div><div class="segs"><button v-for="w in ['parchment', 'night']" :key="w" type="button" class="seg" :class="{ on: u.reading.paper === w }" @click="u.reading.paper = w">{{ t(`read.${w}`) }}</button></div><p class="pv" :class="u.reading.paper" :style="{ fontSize: `${u.reading.size}px` }">{{ t('pf.sample') }}</p></div></div></section>
      <section><SectionHead :title="t('pf.stats')" to="/achievements" :more="t('nav.achievements')" /><dl><div v-for="[k, v] in stats" :key="k"><dt>{{ k }}</dt><dd>{{ v }}</dd></div></dl>
        <SectionHead class="mt" :title="t('pf.gallery')" /><div v-if="ach.recent.length" class="gl"><span v-for="a in ach.recent" :key="a.id" tabindex="0"><CoinFace :id="a.coin" :alt="tx(`achievements.${a.id}`)[0]" /><q-tooltip>{{ tx(`achievements.${a.id}`)[0] }}</q-tooltip></span></div><p v-else class="dim">{{ t('home.noAch') }}</p>
        <SectionHead class="mt" :title="t('pf.data')" /><p class="dim dt">{{ t('pf.dataT') }}</p><div class="acts"><button type="button" class="btn small" @click="out">{{ t('xfer.export') }}</button><button type="button" class="btn ghost small" @click="xfer = 'in'">{{ t('pf.import') }}</button><button type="button" class="btn ghost small dn" @click="reset">{{ t('pf.reset') }}</button></div></section></div>
    <q-dialog :model-value="!!xfer" @update:model-value="xfer = null"><TransferDialog :mode="xfer" :title="t(xfer === 'out' ? 'pf.export' : 'pf.import')" :text="dump" :file="`numismatic-quest-${today()}.json`" type="application/json" accept="application/json,.json" @load="load" @close="xfer = null" /></q-dialog></q-page>
</template>
<style scoped>
.hd { display: flex; gap: 30px; align-items: center; } .av { width: 138px; flex: none; background: none; border: 0; padding: 0; cursor: pointer; } #pn { font: 400 clamp(32px, 5vw, 52px)/1.1 var(--display); background: none; border: 0; border-bottom: 1px solid var(--line); color: inherit; width: 100%; padding: 0 0 4px; } #pn::placeholder { color: var(--dim); opacity: .7; } .hd p { margin: 10px 0; font-size: 17px; } .hd > div { flex: 1; min-width: 0; font-size: 17px; } .avs { display: grid; grid-template-columns: repeat(auto-fill, minmax(64px, 1fr)); gap: 12px; margin-top: 24px; } .avs button { background: none; border: 0; border-bottom: 2px solid transparent; padding: 0 0 4px; cursor: pointer; } .avs .on { border-color: var(--gold-fill); }
.g { display: grid; grid-template-columns: 1fr 1fr; gap: clamp(34px, 6vw, 84px); margin-top: 50px; } .rw { margin-bottom: 30px; } .rw h3 { margin-bottom: 10px; } .rd { display: grid; gap: 12px; font-size: 17px; } input[type=range] { accent-color: #b48a3c; height: 30px; } .pv { font-family: var(--read); line-height: 1.6; padding: 18px 22px; border: 1px solid var(--line); } .pv.parchment { background: #eee3c9; color: #241f18; } .pv.night { background: #131c2e; color: #e4dac2; } dl { margin: 0; } dl div { display: flex; justify-content: space-between; gap: 14px; padding: 8px 0; border-bottom: 1px solid var(--line-soft); font-size: 17px; } dt { color: var(--dim); } dd { margin: 0; font-variant-numeric: tabular-nums; } .mt { margin-top: 44px; } .gl { display: grid; grid-template-columns: repeat(auto-fill, minmax(62px, 1fr)); gap: 12px; } .dt { font-size: 16px; line-height: 1.45; margin-bottom: 16px; } .acts { display: flex; flex-wrap: wrap; gap: 10px; } .dn:hover { border-color: var(--seal); } @media (max-width: 860px) { .g { grid-template-columns: minmax(0, 1fr); } .av { width: 96px; } .hd { gap: 18px; } }
</style>
