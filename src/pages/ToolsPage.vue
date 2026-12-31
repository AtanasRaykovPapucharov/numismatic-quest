<script setup>
import { computed, defineAsyncComponent, nextTick, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useText } from '@/composables/useText'
const TOOLS = { metal: defineAsyncComponent(() => import('@/components/tools/MetalTool.vue')), date: defineAsyncComponent(() => import('@/components/tools/DateTool.vue')), money: defineAsyncComponent(() => import('@/components/tools/MoneyTool.vue')), size: defineAsyncComponent(() => import('@/components/tools/SizeTool.vue')), id: defineAsyncComponent(() => import('@/components/tools/IdTool.vue')) }
const route = useRoute(); const router = useRouter(); const { t } = useText()
const tab = computed(() => (TOOLS[route.query.t] ? route.query.t : 'metal')); const seeTab = () => nextTick(() => document.getElementById(`tab-${tab.value}`)?.scrollIntoView({ inline: 'center', block: 'nearest' }))
onMounted(seeTab); const go = (k) => { router.replace({ query: { t: k } }).then(seeTab) }
function key (e) { const ks = Object.keys(TOOLS); const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; const k = ks[(ks.indexOf(tab.value) + d + ks.length) % ks.length]; go(k); document.getElementById(`tab-${k}`)?.focus() }
</script>
<template>
  <q-page class="shell section"><h1>{{ t('nav.tools') }}</h1><p class="lead">{{ t('tool.lead') }}</p>
    <div class="tabs2" role="tablist" :aria-label="t('nav.tools')" @keydown="key"><button v-for="(c, k) in TOOLS" :id="`tab-${k}`" :key="k" type="button" role="tab" :aria-selected="tab === k" :tabindex="tab === k ? 0 : -1" aria-controls="tool" @click="go(k)">{{ t(`tool.tab.${k}`) }}</button></div>
    <div id="tool" role="tabpanel" :aria-labelledby="`tab-${tab}`" class="tl"><component :is="TOOLS[tab]" /></div></q-page>
</template>
<style scoped>
.lead { margin: 14px 0 26px; } .tabs2 { display: flex; overflow-x: auto; border-bottom: 1px solid var(--line); gap: 4px; } .tabs2 button { flex: none; padding: 12px 18px; background: none; border: 0; border-bottom: 3px solid transparent; color: var(--dim); font: 400 21px/1.2 var(--display); cursor: pointer; } .tabs2 [aria-selected=true] { color: var(--gold); border-color: var(--gold-fill); } .tabs2 button:hover { color: var(--ink); } .tl { padding: 34px 0 20px; }
.tl :deep(.tg) { display: grid; grid-template-columns: 1fr 1fr; gap: clamp(30px, 5vw, 76px); align-items: start; } .tl :deep(.tg > section) { display: grid; gap: 18px; } .tl :deep(.f) { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; } .tl :deep(.full) { grid-column: 1 / -1; } .tl :deep(.out) { padding: 20px 22px; border: 1px solid var(--line); background: var(--panel); display: grid; gap: 8px; font-size: 17px; } .tl :deep(.out strong) { font: 400 42px/1.1 var(--display); color: var(--gold); } .tl :deep(.out strong.mid) { font-size: 25px; line-height: 1.3; } .tl :deep(.out li) { display: flex; justify-content: space-between; gap: 16px; align-items: baseline; padding: 6px 0; border-bottom: 1px solid var(--line-soft); } .tl :deep(.out h3) { margin-top: 8px; } .tl :deep(.dim) { font-size: 16px; line-height: 1.5; }
@media (max-width: 860px) { .tl :deep(.tg) { grid-template-columns: 1fr; } } @media (max-width: 480px) { .tl :deep(.f) { grid-template-columns: 1fr; } }
</style>
