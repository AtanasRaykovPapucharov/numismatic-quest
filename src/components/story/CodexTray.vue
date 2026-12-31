<script setup>
/** The cover of the codex: ten hollows that fill as chapters are finished. Also the chapter navigation. */
import CoinFace from '@/components/coins/CoinFace.vue'
import { CHAPTERS } from '@/data/chapters'
import { useBookStore } from '@/stores/book'
import { useText } from '@/composables/useText'
defineProps({ compact: Boolean })
const book = useBookStore(); const { tx, roman, t } = useText()
/** Chapter V has two routes: show the coin of the route that was taken. */
const coinOf = (c) => (c.id === 'ch5' && book.flags.has('wayGold') ? 'asen-perpera' : c.coin)
</script>
<template>
  <ol class="codex tray" :class="{ compact }">
    <li v-for="c in CHAPTERS" :key="c.id">
      <component :is="book.isUnlocked(c.id) ? 'router-link' : 'span'" :to="book.isUnlocked(c.id) ? `/book/${c.id}` : undefined" class="nest" :class="{ open: book.isUnlocked(c.id), done: book.isDone(c.id), now: book.current.id === c.id && !book.isDone(c.id) }">
        <span class="hole"><CoinFace v-if="book.isDone(c.id)" :id="coinOf(c)" :side="c.id === 'ch1' || c.id === 'ch2' ? 'rev' : 'obv'" /><i v-else>{{ roman(c.n) }}</i></span>
        <span v-if="!compact" class="nm">{{ tx(`story.${c.id}.title`) }}</span><q-tooltip v-if="compact || !book.isUnlocked(c.id)">{{ book.isUnlocked(c.id) ? tx(`story.${c.id}.title`) : t('book.lockedHint', { list: c.requires.map((r) => roman(+r.slice(2))).join(` ${t('common.or')} `) }) }}</q-tooltip>
      </component>
    </li>
  </ol>
</template>
<style scoped>
.codex { list-style: none; margin: 0; display: grid; grid-template-columns: repeat(5, 1fr); gap: 22px 18px; padding: clamp(20px, 3vw, 38px); border: 1px solid var(--line); box-shadow: inset 0 0 0 5px rgba(0, 0, 0, .16), inset 0 0 0 6px rgba(207, 166, 83, .28); }
.nest { display: grid; justify-items: center; gap: 10px; text-align: center; color: inherit; height: 100%; align-content: start; } .hole { width: 100%; max-width: 128px; aspect-ratio: 1; border-radius: 50%; display: grid; place-items: center; background: radial-gradient(circle at 62% 74%, rgba(255, 255, 255, .06), rgba(0, 0, 0, .46) 68%); box-shadow: inset 0 9px 15px rgba(0, 0, 0, .6), 0 1px 0 rgba(255, 255, 255, .14); transition: box-shadow .3s; }
.hole i { font: 400 clamp(22px, 3vw, 34px)/1 var(--display); color: rgba(236, 226, 201, .28); } .open .hole i { color: #d3ab5b; } .now .hole { box-shadow: inset 0 9px 15px rgba(0, 0, 0, .6), 0 0 0 2px #c79c49, 0 0 30px rgba(211, 171, 91, .35); } a.nest:hover .hole { box-shadow: inset 0 9px 15px rgba(0, 0, 0, .6), 0 0 0 2px rgba(211, 171, 91, .7); }
.nm { font: 400 16px/1.25 var(--read); opacity: .55; } .open .nm { opacity: 1; } .compact { gap: 12px; padding: 20px; } .compact .hole i { font-size: 20px; }
@media (max-width: 760px) { .codex:not(.compact) { gap: 18px 12px; padding: 18px 14px; } .nm { font-size: 14px; hyphens: auto; } }
@media (max-width: 520px) { .codex:not(.compact) { grid-template-columns: repeat(3, 1fr); } .codex:not(.compact) li:last-child { grid-column: 2; } }
</style>
