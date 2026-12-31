<script setup>
import { ref, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { symOutlinedTextFields, symOutlinedArrowBack, symOutlinedReplay, symOutlinedFormatListNumbered, symOutlinedVolumeUp, symOutlinedStopCircle } from '@quasar/extras/material-symbols-outlined'
import PlateImage from '@/components/common/PlateImage.vue'
import RichText from '@/components/common/RichText.vue'
import EvidenceTag from '@/components/common/EvidenceTag.vue'
import PuzzleBox from '@/components/story/PuzzleBox.vue'
import CodexTray from '@/components/story/CodexTray.vue'
import CoinLamp from '@/components/coins/CoinLamp.vue'
import { CHAPTER_BY_ID, CHAPTERS } from '@/data/chapters'
import { SOURCES } from '@/data/sources'
import { useBookStore } from '@/stores/book'
import { useUserStore } from '@/stores/user'
import { useText } from '@/composables/useText'
import { useSpeech } from '@/composables/useSpeech'
const props = defineProps({ id: { type: String, required: true } })
const book = useBookStore(); const user = useUserStore(); const router = useRouter(); const $q = useQuasar(); const { t, tx, roman, coin, locale } = useText(); const voice = useSpeech(locale)
const ch = computed(() => CHAPTER_BY_ID[props.id]); const marg = ref([])
if (!ch.value || !book.open(props.id)) router.replace('/book')
const prog = computed(() => book.progress[props.id]); const sid = computed(() => prog.value?.scene); const scene = computed(() => ch.value?.scenes[sid.value]); const text = computed(() => tx(`story.${props.id}.${sid.value}`) || {})
const prefix = computed(() => `${props.id}.`)
const extra = computed(() => (scene.value.if || []).filter((f) => book.flags.has(f)).map((f) => text.value.if?.[f]).filter(Boolean))
const next = computed(() => CHAPTERS.filter((c) => c.id !== props.id && book.isUnlocked(c.id) && !book.isDone(c.id)))
const paper = computed(() => user.reading.paper)
watch(sid, () => { marg.value = []; voice.stop() })
const aloud = () => (voice.speaking.value ? voice.stop() : voice.speak([sid.value === ch.value.start ? tx(`story.${props.id}.title`) : '', text.value.h, ...(text.value.p || []), ...extra.value]))
// The new scene is in the DOM only when the enter hook fires, so scrolling and focus happen here.
function arrive (el) { el.scrollIntoView({ block: 'start', behavior: 'auto' }); el.focus({ preventScroll: true }) }
function note (k) { if (!marg.value.includes(k)) marg.value.push(k); if (book.note(prefix.value + k)) $q.notify({ message: t('book.noteFound', { n: book.notes.length }), color: 'primary', textColor: 'dark', timeout: 2200 }) }
function restart () { $q.dialog({ title: t('book.restartQ'), message: t('book.restartT'), cancel: { label: t('common.cancel'), flat: true, color: 'primary' }, ok: { label: t('book.restart'), color: 'primary', textColor: 'dark', unelevated: true } }).onOk(() => book.restart(props.id)) }
function restartNow () { book.restart(props.id) }
const needText = (c) => (c.need?.notes ? t('need.notes', { a: book.notes.length, b: c.need.notes }) : c.need?.flags ? t('need.flags') : t('need.stat', { a: book.traits.insight, b: c.need?.stat?.[1] }))
</script>
<template>
  <q-page v-if="scene" class="rd" :class="[paper, user.reading.width]" :style="{ '--fs': `${user.reading.size}px` }">
    <div class="topbar"><div class="shell"><router-link to="/book" class="icon-btn" :aria-label="t('book.back')"><q-icon :name="symOutlinedArrowBack" /></router-link><span class="ttl">{{ roman(ch.n) }}. {{ tx(`story.${id}.title`) }}</span>
      <button v-if="voice.available.value" type="button" class="icon-btn" :class="{ on: voice.speaking.value }" :aria-label="t(voice.speaking.value ? 'snd.stop' : 'snd.read')" @click="aloud"><q-icon :name="voice.speaking.value ? symOutlinedStopCircle : symOutlinedVolumeUp" /></button>
      <button type="button" class="icon-btn" :aria-label="t('book.chapters')"><q-icon :name="symOutlinedFormatListNumbered" /><q-menu max-width="min(430px, 94vw)"><CodexTray compact /></q-menu></button>
      <button type="button" class="icon-btn" :aria-label="t('book.settings')"><q-icon :name="symOutlinedTextFields" /><q-menu><div class="set"><label for="fs">{{ t('read.size') }}<input id="fs" v-model.number="user.reading.size" type="range" min="16" max="25"></label><div class="segs"><button v-for="w in ['narrow', 'normal', 'wide']" :key="w" type="button" class="seg" :class="{ on: user.reading.width === w }" @click="user.reading.width = w">{{ t(`read.${w}`) }}</button></div><div class="segs"><button v-for="w in ['parchment', 'night']" :key="w" type="button" class="seg" :class="{ on: paper === w }" @click="user.reading.paper = w">{{ t(`read.${w}`) }}</button></div></div></q-menu></button>
      <button type="button" class="icon-btn" :aria-label="t('book.restart')" @click="restart"><q-icon :name="symOutlinedReplay" /></button></div>
      <div class="pg" role="progressbar" :aria-label="t('book.progress')" :aria-valuenow="Math.round(book.chapterShare(id) * 100)"><i :style="{ width: `${(scene.end ? 1 : book.chapterShare(id) * (prog.done ? 0.9 : 1)) * 100}%` }" /></div></div>
    <transition name="turn" mode="out-in" @enter="arrive"><article :key="id + sid" class="sheet" tabindex="-1">
      <PlateImage :name="scene.plate || ch.plate" :light="paper === 'night'" caption class="plate" />
      <div class="col">
        <header v-if="sid === ch.start"><p class="era">{{ tx(`story.${id}.era`) }}</p><h1>{{ tx(`story.${id}.title`) }}</h1><p class="ld">{{ tx(`story.${id}.lead`) }}</p></header>
        <h2>{{ text.h }}</h2>
        <div class="prose"><p v-for="(p, i) in text.p" :key="i" :class="{ first: i === 0 }"><RichText :text="p" :prefix="prefix" :found="book.notes" @note="note" /></p><p v-for="(p, i) in extra" :key="`e${i}`" class="extra"><RichText :text="p" :prefix="prefix" :found="book.notes" @note="note" /></p></div>
        <transition-group name="turn" tag="div"><aside v-for="k in marg.filter((m) => text.n?.[m])" :key="k" class="marg"><b>{{ t('book.margin') }}</b><p>{{ text.n[k] }}</p></aside></transition-group>
        <aside v-if="text.f" class="fact"><EvidenceTag :kind="scene.fact || 'verified'" /><p>{{ text.f }}</p><a v-if="scene.src && SOURCES[scene.src].u" :href="SOURCES[scene.src].u" target="_blank" rel="noopener">{{ SOURCES[scene.src].t }}</a><small v-else-if="scene.src">{{ SOURCES[scene.src].t }}</small></aside>
        <PuzzleBox v-if="scene.puzzle" :key="id + sid" :puzzle="scene.puzzle" :text="text" @solved="book.solve(id)" />
        <div v-if="scene.choices" class="choices"><h3 v-if="scene.choices.length > 1">{{ t('book.decide') }}</h3><button v-for="c in scene.choices" :key="c.id" type="button" :disabled="!book.allows(c.need)" @click="book.choose(id, c.id)"><span>{{ text.c[c.id] }}</span><small v-if="!book.allows(c.need)">{{ needText(c) }}</small></button></div>
        <section v-if="scene.reward" class="reward"><h3>{{ t('book.found') }}</h3><div class="rc"><CoinLamp :id="scene.reward" :start-side="['athens-owl', 'ides-of-march'].includes(scene.reward) ? 'rev' : 'obv'" /></div><p class="nm">{{ coin(scene.reward).name }}</p><p>{{ coin(scene.reward).date }}</p><router-link :to="`/catalogue/${scene.reward}`" class="lk">{{ t('book.study') }}</router-link></section>
        <nav v-if="scene.end" class="after"><template v-if="scene.ending"><p>{{ t('book.endingsSeen', { a: book.endings.length }) }}</p><button type="button" class="btn" @click="restartNow">{{ t('book.otherEnd') }}</button></template><template v-else-if="next.length"><h3>{{ t(next.length > 1 ? 'book.whereTo' : 'book.nextCh') }}</h3><router-link v-for="n in next" :key="n.id" class="nx" :to="`/book/${n.id}`"><b>{{ roman(n.n) }}</b><span>{{ tx(`story.${n.id}.title`) }}<small>{{ tx(`story.${n.id}.era`) }}</small></span></router-link></template><button v-if="!scene.ending" type="button" class="lk" @click="restartNow">{{ t('book.otherWay') }}</button><router-link to="/book" class="lk">{{ t('book.back') }}</router-link></nav>
      </div></article></transition>
  </q-page>
</template>
<style scoped>
.rd { --w: 700px; padding-bottom: 60px; } .rd.narrow { --w: 590px; } .rd.wide { --w: 850px; }
.topbar { position: sticky; top: 68px; z-index: 5; background: var(--bg); border-bottom: 1px solid var(--line-soft); } .topbar .shell { display: flex; align-items: center; gap: 4px; height: 52px; } .ttl { flex: 1; min-width: 0; font: 400 19px/1.1 var(--display); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .pg { height: 2px; background: var(--line-soft); } .pg i { display: block; height: 100%; background: var(--gold-fill); transition: width .7s; }
.set { padding: 18px; display: grid; gap: 14px; font-size: 16px; } .set label { display: grid; gap: 6px; } input[type=range] { accent-color: #b48a3c; width: 100%; height: 30px; }
.sheet { --plate-cap: var(--paper-dim); scroll-margin-top: 128px; background: var(--paper); color: var(--paper-ink); --line: var(--paper-line); --ev-ok: #2f5c49; --ev-gold: #77540f; --ev-dim: #5e5545; --ev-seal: #8f3325; width: min(1120px, 100% - 40px); margin: 28px auto 0; padding: clamp(16px, 2.6vw, 34px) clamp(16px, 2.6vw, 34px) 54px; box-shadow: var(--shadow); outline: none; background-image: radial-gradient(circle at 12% 8%, rgba(150, 105, 40, .10), transparent 42%), radial-gradient(circle at 92% 88%, rgba(150, 105, 40, .13), transparent 46%); }
.night .sheet { --plate-cap: #aca892; background: #131c2e; color: #e4dac2; --paper-line: rgba(207, 166, 83, .3); --ev-ok: #86b8a0; --ev-gold: #d3ab5b; --ev-dim: #aca892; --ev-seal: #d2705c; }
.plate { color: #2b3550; } .night .plate { color: #cfa653; } .col { width: min(var(--w), 100%); margin: 34px auto 0; } header { text-align: center; padding-bottom: 30px; margin-bottom: 30px; border-bottom: 1px solid var(--paper-line); } .era { font: 400 20px/1.3 var(--display); opacity: .8; } header h1 { margin: 8px 0 14px; } .ld { font: italic 400 21px/1.45 var(--read); }
h2 { margin-bottom: 18px; } .prose { font-family: var(--read); font-size: var(--fs); line-height: 1.68; hanging-punctuation: first; } .prose p + p { margin-top: .95em; } header ~ .prose .first::first-letter { font: 400 3.5em/.8 var(--display); float: left; padding: .07em .09em 0 0; color: #8f3325; } .night header ~ .prose .first::first-letter { color: #d3ab5b; } .extra { padding-left: 18px; border-left: 2px solid #b48a3c; }
.marg { margin-top: 24px; padding: 16px 20px; background: rgba(180, 138, 60, .14); font: italic 400 17px/1.5 var(--read); } .marg b { font: 400 19px/1.2 var(--display); } .fact { margin: 30px 0; padding: 15px 0 0; border-top: 1px solid var(--paper-line); font: 400 17px/1.45 var(--ui); } .fact p { margin: 5px 0; } .fact a { font-size: 15px; border-bottom: 1px solid currentColor; opacity: .8; } .fact small { font-size: 15px; opacity: .75; }
.choices { display: grid; gap: 11px; margin-top: 34px; } .choices h3 { text-align: center; margin-bottom: 4px; } .choices button { text-align: left; padding: 16px 22px; border: 1px solid var(--paper-line); background: none; color: inherit; font: 400 19px/1.35 var(--read); cursor: pointer; border-radius: 2px; transition: background .22s, border-color .22s, padding .22s; } .choices button:hover:not(:disabled) { background: #22334f; color: #ece2c9; border-color: #22334f; padding-left: 30px; } .night .choices button:hover:not(:disabled) { background: #c79c49; color: #16202f; } .choices button:disabled { opacity: .55; cursor: not-allowed; border-style: dashed; } .choices small { display: block; font: 400 15px/1.3 var(--ui); margin-top: 3px; }
.reward { text-align: center; margin-top: 40px; padding-top: 30px; border-top: 1px solid var(--paper-line); font-size: 17px; } .rc { width: min(340px, 82%); margin: 18px auto; } .rc :deep(.btn.ghost) { color: inherit; border-color: var(--paper-line); } .nm { font: 400 25px/1.2 var(--display); } .lk { display: inline-block; border: 0; border-bottom: 1px solid currentColor; background: none; color: inherit; font: 400 17px/1.4 var(--ui); padding: 0; cursor: pointer; margin-top: 10px; }
.after { margin-top: 40px; padding-top: 26px; border-top: 1px solid var(--paper-line); display: grid; gap: 12px; justify-items: center; text-align: center; font-size: 18px; } .nx { width: 100%; display: grid; grid-template-columns: 60px 1fr; align-items: center; text-align: left; padding: 14px 18px; background: #22334f; color: #ece2c9; } .nx:hover { background: #2c4268; } .nx b { font: 400 32px/1 var(--display); color: #d3ab5b; } .nx span { font: 400 21px/1.2 var(--display); } .nx small { display: block; font: 400 16px/1.3 var(--ui); opacity: .8; margin-top: 3px; }
@media (max-width: 760px) { .topbar { top: 58px; } .sheet { width: 100%; margin-top: 0; box-shadow: none; padding-inline: 12px; } .col { padding-inline: 8px; } }
</style>
