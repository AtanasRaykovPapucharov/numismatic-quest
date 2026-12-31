<script setup>
import { computed } from 'vue'
import PlateImage from '@/components/common/PlateImage.vue'
import GuillocheRosette from '@/components/common/GuillocheRosette.vue'
import SectionHead from '@/components/common/SectionHead.vue'
import CoinLamp from '@/components/coins/CoinLamp.vue'
import CoinFace from '@/components/coins/CoinFace.vue'
import CoinPlateItem from '@/components/coins/CoinPlateItem.vue'
import DailyCard from '@/components/quizzes/DailyCard.vue'
import CodexTray from '@/components/story/CodexTray.vue'
import { COINS } from '@/data/coins'
import { ARTICLES } from '@/data/encyclopedia'
import { DAYS, FACT_COUNT } from '@/data/explore'
import { useBookStore } from '@/stores/book'
import { useCoinsStore } from '@/stores/coins'
import { useCollectionStore } from '@/stores/collection'
import { useAchievementStore } from '@/stores/achievements'
import { useJournalStore } from '@/stores/journal'
import { useText } from '@/composables/useText'
import { dayNumber, today } from '@/composables/useDates'
const book = useBookStore(); const coins = useCoinsStore(); const col = useCollectionStore(); const ach = useAchievementStore(); const j = useJournalStore()
const { t, tx, coin, roman, eur, num, date, year } = useText()
const n = dayNumber(); const open = COINS.filter((c) => !c.secret)
const cotd = computed(() => open[(n * 7) % open.length]); const fact = computed(() => tx('explore.facts')[(n * 5) % FACT_COUNT])
const ch = computed(() => book.current); const started = computed(() => !!book.progress[ch.value.id] || book.doneCount > 0)
/** Today's anniversaries, otherwise the closest upcoming one, always labelled with its own date. */
const day = computed(() => { const md = today().slice(5); const hit = DAYS.filter((d) => d.d === md); if (hit.length) return { list: hit, exact: true }; const next = DAYS.filter((d) => d.d > md).sort((a, b) => a.d.localeCompare(b.d))[0] || [...DAYS].sort((a, b) => a.d.localeCompare(b.d))[0]; return { list: [next], exact: false } })
const recommended = computed(() => { const pool = open.filter((c) => !coins.isFound(c.id) && c.id !== cotd.value.id); return Array.from({ length: 4 }, (_, i) => pool[(n * 3 + i * 5) % pool.length]).filter((c, i, a) => a.indexOf(c) === i) })
const dm = (d) => date(`2000-${d}`, { day: 'numeric', month: 'long' })
</script>
<template>
  <q-page>
    <section class="hero"><PlateImage name="desk" class="bgp" ratio="auto" position="30% 50%" />
      <div class="shell hg">
        <div class="tx"><h1>{{ t('home.title') }}</h1><p class="lead">{{ t('home.lead') }}</p>
          <div class="now"><b>{{ t('home.chapter', { n: roman(ch.n) }) }}</b><h2>{{ tx(`story.${ch.id}.title`) }}</h2><p class="read">{{ tx(`story.${ch.id}.lead`) }}</p>
            <div class="acts"><router-link class="btn" :to="`/book/${ch.id}`">{{ t(started ? 'home.continue' : 'home.start') }}</router-link><router-link class="link" to="/book">{{ t('home.allChapters') }}</router-link></div></div></div>
        <div class="coin"><GuillocheRosette :petals="36" :rings="9" :inner="0.74" /><CoinLamp id="athens-owl" start-side="rev" /></div>
      </div></section>

    <section class="shell section"><SectionHead :title="t('home.codex')" to="/book" :more="t('home.progress', { n: num(book.completion) })" /><CodexTray /><DailyCard class="dc" /></section>

    <section class="section today"><div class="shell tg">
      <article class="cotd"><router-link :to="`/catalogue/${cotd.id}`" class="tray pic"><CoinFace :id="cotd.id" side="obv" /><CoinFace :id="cotd.id" side="rev" /></router-link><div><p class="gold big">{{ t('home.cotd') }}</p><h2>{{ coin(cotd.id).name }}</h2><p class="read">{{ coin(cotd.id).why }}</p><router-link class="link" :to="`/catalogue/${cotd.id}`">{{ t('home.cotdMore') }}</router-link></div></article>
      <aside><section><h3>{{ day.exact ? t('home.onDay', { d: dm(day.list[0].d) }) : t('home.nextDay', { d: dm(day.list[0].d) }) }}</h3><ul><li v-for="d in day.list" :key="d.id"><b>{{ year(d.y) }}</b><p>{{ tx(`explore.days.${d.id}`) }}<template v-if="d.os"> {{ t('home.os') }}</template> <router-link v-if="d.c && !coins.isLocked(d.c)" class="link" :to="`/catalogue/${d.c}`">{{ t('home.dayCoin') }}</router-link></p></li></ul></section>
        <section><h3>{{ t('home.fact') }}</h3><p class="read">{{ fact }}</p></section></aside></div></section>

    <section class="shell section stats"><div><SectionHead :title="t('home.collection')" to="/collection" :more="t('home.openCol')" /><dl><div><dt>{{ t('home.sCoins') }}</dt><dd>{{ num(col.items.length) }}</dd></div><div><dt>{{ t('home.sValue') }}</dt><dd>{{ eur(col.totalValue) }}</dd></div><div><dt>{{ t('home.sFound') }}</dt><dd>{{ num(coins.discovered.length) }}<small> / {{ COINS.length }}</small></dd></div><div><dt>{{ t('home.sRead') }}</dt><dd>{{ num(j.read.length) }}<small> / {{ ARTICLES.length }}</small></dd></div></dl><p v-if="col.hasSamples" class="dim note">{{ t('col.sampleNote') }}</p></div>
      <div><SectionHead :title="t('home.recent')" to="/achievements" :more="t('home.allAch')" /><ul v-if="ach.recent.length" class="ra"><li v-for="a in ach.recent.slice(0, 3)" :key="a.id"><CoinFace :id="a.coin" alt=" " /><div><strong>{{ tx(`achievements.${a.id}`)[0] }}</strong><small>{{ date(a.at) }}</small></div></li></ul><p v-else class="read dim">{{ t('home.noAch') }}</p>
        <template v-if="coins.latest.length"><h3 class="lt">{{ t('home.latest') }}</h3><div class="mini"><router-link v-for="d in coins.latest.slice(0, 5)" :key="d.id" :to="`/catalogue/${d.id}`"><CoinFace :id="d.id" /><q-tooltip>{{ coin(d.id).name }}</q-tooltip></router-link></div></template></div></section>

    <section class="shell section"><SectionHead :title="t('home.recommended')" to="/catalogue" :more="t('home.openCat')" /><div class="rec"><CoinPlateItem v-for="c in recommended" :id="c.id" :key="c.id" /></div></section>
  </q-page>
</template>
<style scoped>
.hero { position: relative; overflow: hidden; border-bottom: 1px solid var(--line); } .bgp { position: absolute; inset: 0; color: var(--gold); opacity: var(--ghost); mask-image: linear-gradient(90deg, #000, transparent 78%); } .bgp :deep(.ink) { height: 100%; } .hg { position: relative; display: grid; grid-template-columns: minmax(0, 6fr) minmax(0, 6fr); gap: clamp(24px, 5vw, 76px); align-items: center; padding-block: clamp(30px, 4.5vw, 60px); }
.tx .lead { margin-top: 18px; } .now { margin-top: 30px; padding-top: 20px; border-top: 1px solid var(--line); } .now b { color: var(--gold); font-size: 17px; } .now h2 { margin: 3px 0 6px; } .acts { display: flex; flex-wrap: wrap; gap: 14px 24px; align-items: center; margin-top: 20px; font-size: 17px; }
.coin { position: relative; padding: 9%; max-width: 580px; justify-self: center; width: 100%; } .coin > svg { position: absolute; inset: 0 0 auto; width: 100%; color: var(--gold); opacity: .42; animation: turn 240s linear infinite; } @keyframes turn { to { transform: rotate(1turn); } } .coin :deep(.bar) { margin-top: 13%; }
.dc { margin-top: 34px; } .today { background: var(--bg-2); border-block: 1px solid var(--line); } .tg { display: grid; grid-template-columns: minmax(0, 8fr) minmax(0, 4fr); gap: clamp(28px, 4vw, 60px); } .cotd { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 6fr); gap: 30px; align-items: start; } .pic { display: grid; padding: 12% 16%; gap: 14px; border: 1px solid var(--line); } .pic :deep(.face):last-child { width: 72%; justify-self: end; margin-top: -26%; } .big { font: 400 21px/1.2 var(--display); } .cotd h2 { margin: 6px 0 12px; } .cotd .link { display: inline-block; margin-top: 14px; font-size: 17px; }
aside { display: grid; gap: 30px; align-content: start; } aside h3 { padding-bottom: 10px; border-bottom: 1px solid var(--line); margin-bottom: 12px; } aside li { display: grid; gap: 1px; padding-bottom: 14px; font-size: 17px; line-height: 1.45; } aside li b { font: 400 26px/1.1 var(--display); color: var(--gold); }
.stats { display: grid; grid-template-columns: 1fr 1fr; gap: clamp(28px, 5vw, 70px); } dl { display: grid; grid-template-columns: 1fr 1fr; gap: 22px 30px; margin: 0; } dt { font-size: 17px; color: var(--dim); } dd { margin: 0; font: 400 clamp(34px, 4vw, 50px)/1.1 var(--display); } dd small { font-size: .5em; color: var(--dim); } .note { margin-top: 16px; font-size: 16px; }
.ra { display: grid; gap: 12px; } .ra li { display: grid; grid-template-columns: 56px 1fr; gap: 14px; align-items: center; } .ra strong { display: block; font: 400 20px/1.2 var(--display); } .ra small { font-size: 15px; color: var(--dim); } .lt { margin: 24px 0 10px; } .mini { display: grid; grid-template-columns: repeat(5, minmax(0, 76px)); gap: 10px; } .rec { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 32px; }
@media (max-width: 900px) { .hg, .tg, .stats { grid-template-columns: 1fr; } .coin { max-width: 430px; } .rec { grid-template-columns: 1fr 1fr; gap: 26px 18px; } } @media (max-width: 560px) { .hg { gap: 10px; } .coin { max-width: 330px; } .cotd { grid-template-columns: 1fr; } .pic { grid-template-columns: 1fr 1fr; padding: 22px; } .pic :deep(.face):last-child { width: 100%; margin: 0; } dl { gap: 18px 16px; } }
</style>
