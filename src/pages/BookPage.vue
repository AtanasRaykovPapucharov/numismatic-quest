<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import StoryMap from '@/components/story/StoryMap.vue'
import PlateImage from '@/components/common/PlateImage.vue'
import CoinFace from '@/components/coins/CoinFace.vue'
import CodexTray from '@/components/story/CodexTray.vue'
import SectionHead from '@/components/common/SectionHead.vue'
import { CHAPTERS, ENDINGS } from '@/data/chapters'
import { useBookStore } from '@/stores/book'
import { useText } from '@/composables/useText'
const book = useBookStore(); const { t, tx, roman, num } = useText()
const PEOPLE = [['neda', 'athens-owl'], ['boyan', 'seuthes-rider'], ['lozan', 'ides-of-march'], ['parteniy', 'mecidiye-kurus']]
const NOTES = 9
const router = useRouter(); const $q = useQuasar(); const begun = computed(() => CHAPTERS.filter((c) => book.progress[c.id])); const pick = ref(null); const shown = computed(() => pick.value || (book.progress[book.last] ? book.last : begun.value[0]?.id))
function reopen (scene, name, here) { const id = shown.value; if (here) return router.push(`/book/${id}`); $q.dialog({ title: t('path.back', { n: name }), message: t('path.backT'), cancel: { label: t('common.cancel'), flat: true, color: 'primary' }, ok: { label: t('path.go'), color: 'primary', textColor: 'dark', unelevated: true } }).onOk(() => { book.rewind(id, scene); router.push(`/book/${id}`) }) }
</script>
<template>
  <q-page>
    <section class="top"><div class="shell g"><div><h1>{{ t('app.name') }}</h1><p class="lead">{{ t('book.lead') }}</p><router-link class="btn" :to="`/book/${book.current.id}`">{{ t(book.doneCount || book.progress.ch1 ? 'home.continue' : 'home.start') }}</router-link></div><PlateImage name="desk" class="gold" /></div></section>
    <section class="shell section"><CodexTray />
      <dl class="tr"><div><dt>{{ t('book.sDone') }}</dt><dd>{{ num(book.completion) }}%</dd></div><div><dt>{{ t('book.sScenes') }}</dt><dd>{{ book.scenesSeen }}<small> / {{ book.scenesTotal }}</small></dd></div><div><dt>{{ t('book.sNotes') }}</dt><dd>{{ book.notes.length }}<small> / {{ NOTES }}</small></dd></div><div><dt>{{ t('book.sEnds') }}</dt><dd>{{ book.endings.length }}<small> / {{ ENDINGS.length }}</small></dd></div></dl></section>
    <section class="shell"><SectionHead :title="t('book.chapters')" /><ol class="list"><li v-for="c in CHAPTERS" :key="c.id" :class="{ off: !book.isUnlocked(c.id) }">
      <component :is="book.isUnlocked(c.id) ? 'router-link' : 'div'" :to="book.isUnlocked(c.id) ? `/book/${c.id}` : undefined"><b class="no">{{ roman(c.n) }}</b><PlateImage :name="c.plate" class="pl" ratio="5 / 2" /><div><h3>{{ tx(`story.${c.id}.title`) }}</h3><p class="gold">{{ tx(`story.${c.id}.era`) }}</p><p class="read">{{ book.isUnlocked(c.id) ? tx(`story.${c.id}.lead`) : t('book.lockedHint', { list: c.requires.map((r) => roman(+r.slice(2))).join(` ${t('common.or')} `) }) }}</p></div><span class="st">{{ t(book.isDone(c.id) ? 'book.done' : book.progress[c.id] ? 'book.reading' : book.isUnlocked(c.id) ? 'book.open' : 'book.locked') }}</span></component></li></ol></section>
    <section v-if="begun.length" class="shell paths"><SectionHead :title="t('path.title')" /><p class="dim ex">{{ t('path.text') }}</p><div v-if="begun.length > 1" class="segs"><button v-for="c in begun" :key="c.id" type="button" class="seg" :class="{ on: shown === c.id }" :aria-pressed="shown === c.id" :aria-label="tx(`story.${c.id}.title`)" @click="pick = c.id">{{ roman(c.n) }}</button></div><h3>{{ tx(`story.${shown}.title`) }}</h3><StoryMap :id="shown" @open="reopen" /></section>
    <section class="shell section two"><div><SectionHead :title="t('book.people')" /><ul class="pp"><li v-for="[k, c] in PEOPLE" :key="k"><CoinFace :id="c" side="obv" alt=" " /><div><h3>{{ tx(`story.people.${k}.name`) }}</h3><small>{{ tx(`story.people.${k}.role`) }}</small><p>{{ tx(`story.people.${k}.t`) }}</p></div></li></ul></div>
      <div><SectionHead :title="t('book.traits')" /><p class="dim ex">{{ t('book.traitsText') }}</p><ul class="tt"><li v-for="k in ['insight', 'trust', 'shadow']" :key="k"><span><b>{{ t(`trait.${k}`) }}</b>{{ t(`trait.${k}T`) }}</span><i>{{ book.traits[k] }}</i></li></ul><p class="fic">{{ t('book.fiction') }}</p></div></section>
  </q-page>
</template>
<style scoped>
.top { background: var(--bg-2); border-bottom: 1px solid var(--line); padding-block: clamp(26px, 4vw, 54px); } .g { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); gap: 40px; align-items: center; } .g .btn { margin-top: 24px; } .lead { margin-top: 16px; }
.tr { display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; margin: 26px 0 0; } dt { color: var(--dim); font-size: 16px; } dd { margin: 0; font: 400 38px/1.1 var(--display); } dd small { font-size: .52em; color: var(--dim); }
.list { padding: 0; margin: 0; list-style: none; } .list li > * { display: grid; grid-template-columns: 62px 210px 1fr auto; gap: 26px; align-items: center; padding: 18px 0; border-bottom: 1px solid var(--line); } .list a:hover h3 { color: var(--gold); } .no { font: 400 34px/1 var(--display); color: var(--gold); } .pl { color: var(--ink); opacity: .85; } .list .read { font-size: 17px; color: var(--dim); } .off .pl { opacity: .35; } .off h3, .off .no { color: var(--dim); } .st { font-size: 16px; color: var(--dim); }
.paths { padding-top: clamp(32px, 4.2vw, 58px); } .paths h3 { margin: 18px 0 20px; } .two { display: grid; grid-template-columns: minmax(0, 7fr) minmax(0, 5fr); gap: 60px; } .pp { display: grid; grid-template-columns: 1fr 1fr; gap: 26px; } .pp li { display: grid; grid-template-columns: 60px 1fr; gap: 14px; } small { color: var(--gold); font-size: 15px; } .pp p { font-size: 16px; line-height: 1.45; margin-top: 4px; } .ex { font-size: 17px; margin-bottom: 14px; } .tt li { display: flex; justify-content: space-between; gap: 16px; align-items: center; border-bottom: 1px solid var(--line-soft); padding: 9px 0; font-size: 16px; } .tt b { display: block; font: 400 20px/1.2 var(--display); } .tt i { font: 400 32px/1 var(--display); color: var(--gold); } .fic { margin-top: 18px; font-size: 16px; color: var(--dim); }
@media (max-width: 900px) { .g, .two { grid-template-columns: 1fr; gap: 28px; } .list li > * { grid-template-columns: 44px 1fr; gap: 10px 14px; } .pl { display: none; } .st { grid-column: 2; } } @media (max-width: 560px) { .tr { grid-template-columns: 1fr 1fr; } .pp { grid-template-columns: 1fr; } }
</style>
