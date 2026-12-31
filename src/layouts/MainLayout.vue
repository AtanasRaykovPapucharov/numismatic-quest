<script setup>
import { ref, computed, defineAsyncComponent, onMounted, onBeforeUnmount } from 'vue'
import { useRoute } from 'vue-router'
import { useQuasar } from 'quasar'
import { symOutlinedHome, symOutlinedMenuBook, symOutlinedToll, symOutlinedInventory2, symOutlinedMenu, symOutlinedLightMode, symOutlinedDarkMode, symOutlinedKeyboardArrowDown, symOutlinedClose, symOutlinedSearch } from '@quasar/extras/material-symbols-outlined'
import CoinFace from '@/components/coins/CoinFace.vue'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { useAchievementStore } from '@/stores/achievements'
import { useText } from '@/composables/useText'
const $q = useQuasar(); const app = useAppStore(); const user = useUserStore(); const ach = useAchievementStore(); const route = useRoute(); const { t, tx } = useText()
const SearchDialog = defineAsyncComponent(() => import('@/components/common/SearchDialog.vue'))
const drawer = ref(false); const finding = ref(false); const everFound = ref(false); const find = () => { everFound.value = true; drawer.value = false; finding.value = true }
/** Ctrl/⌘ + K anywhere, or / outside a text field. */
function keys (e) { if ((e.ctrlKey || e.metaKey) && e.code === 'KeyK') { e.preventDefault(); find() } else if (e.key === '/' && !e.target.closest?.('input,textarea,[contenteditable]')) { e.preventDefault(); find() } }
onMounted(() => window.addEventListener('keydown', keys)); onBeforeUnmount(() => window.removeEventListener('keydown', keys))
const main = [['book', '/book'], ['catalogue', '/catalogue'], ['encyclopedia', '/encyclopedia'], ['collection', '/collection'], ['museum', '/museum']]
const play = [['daily', '/daily'], ['quiz', '/quiz'], ['duel', '/duel'], ['mint', '/mint'], ['hunts', '/hunts'], ['detective', '/detective'], ['trainer', '/trainer'], ['achievements', '/achievements']]
const explore = [['register', '/register'], ['timeline', '/timeline'], ['map', '/map'], ['civs', '/civilizations'], ['compare', '/compare'], ['tools', '/tools'], ['dictionary', '/dictionary'], ['journal', '/journal']]
const tabs = [['home', '/', symOutlinedHome], ['book', '/book', symOutlinedMenuBook], ['catalogue', '/catalogue', symOutlinedToll], ['collection', '/collection', symOutlinedInventory2]]
const groups = computed(() => [['nav.gMain', [['home', '/'], ...main]], ['nav.gPlay', play], ['nav.gExplore', explore]])
const pages = [['home', '/'], ...main, ...play, ...explore, ['profile', '/profile']]
const inGroup = (g) => g.some(([, to]) => route.path.startsWith(to))
const setTheme = () => app.setTheme($q.dark.isActive ? 'light' : 'dark')
</script>
<template>
  <q-layout view="hHh lpR fFf">
    <a href="#main" class="skip" @click.prevent="$refs.main.focus()">{{ t('nav.skip') }}</a>
    <q-header class="hd">
      <div class="shell bar">
        <router-link to="/" class="brand" :aria-label="t('app.name')"><svg viewBox="-20 -20 40 40" aria-hidden="true"><circle r="18" fill="none" stroke="currentColor" stroke-width="1.4" /><circle r="14.5" fill="none" stroke="currentColor" stroke-width="1.2" stroke-dasharray=".1 2.9" stroke-linecap="round" /><path d="M-6 9V-9H-3L5 4V-9H7V9H4L-4 -4.5V9Z" fill="currentColor" /></svg><span>{{ t('app.name') }}</span></router-link>
        <nav class="gt" :aria-label="t('nav.main')">
          <router-link v-for="[k, to] in main" :key="k" :to="to" :class="{ on: route.path.startsWith(to) }">{{ t(`nav.${k}`) }}</router-link>
          <button v-for="[k, g] in [['gPlay', play], ['gExplore', explore]]" :key="k" type="button" :class="{ on: inGroup(g) }">{{ t(`nav.${k}`) }}<q-icon :name="symOutlinedKeyboardArrowDown" size="18px" /><q-menu :offset="[0, 10]" auto-close><q-list class="menu"><q-item v-for="[i, to] in g" :key="i" :to="to" clickable><q-item-section>{{ t(`nav.${i}`) }}</q-item-section></q-item></q-list></q-menu></button>
        </nav>
        <div class="tools">
          <button type="button" class="icon-btn" :aria-label="t('nav.search')" aria-keyshortcuts="Control+K /" @click="find"><q-icon :name="symOutlinedSearch" /></button>
          <button type="button" class="icon-btn lang" :aria-label="t('nav.language')" @click="app.toggleLocale()">{{ app.locale === 'bg' ? 'EN' : 'БГ' }}</button>
          <button type="button" class="icon-btn thm" :aria-label="t($q.dark.isActive ? 'nav.toLight' : 'nav.toDark')" @click="setTheme"><q-icon :name="$q.dark.isActive ? symOutlinedLightMode : symOutlinedDarkMode" /></button>
          <router-link to="/profile" class="me" :aria-label="t('nav.profile')"><span class="av"><CoinFace :id="user.avatar" alt=" " /></span><span class="lv"><b>{{ tx('achievements.levels')[ach.level] }}</b><i><em :style="{ width: `${ach.levelShare * 100}%` }" /></i></span></router-link>
          <button type="button" class="icon-btn burger" :aria-label="t('nav.menu')" :aria-expanded="drawer" @click="drawer = !drawer"><q-icon :name="symOutlinedMenu" /></button>
        </div>
      </div>
    </q-header>
    <q-drawer v-model="drawer" side="right" overlay behavior="mobile" :width="300" class="dr">
      <div class="drin"><button type="button" class="icon-btn x" :aria-label="t('common.close')" @click="drawer = false"><q-icon :name="symOutlinedClose" /></button>
        <section v-for="[g, items] in groups" :key="g"><h3>{{ t(g) }}</h3><router-link v-for="[k, to] in items" :key="k" :to="to" :class="{ on: to === '/' ? route.path === '/' : route.path.startsWith(to) }" @click="drawer = false">{{ t(`nav.${k}`) }}</router-link></section><div class="segs dq"><button type="button" class="seg" @click="app.toggleLocale()">{{ app.locale === 'bg' ? 'English' : 'Български' }}</button><button type="button" class="seg" @click="setTheme">{{ t($q.dark.isActive ? 'nav.toLight' : 'nav.toDark') }}</button></div></div>
    </q-drawer>
    <q-page-container><main id="main" ref="main" tabindex="-1"><router-view v-slot="{ Component }"><transition name="page" mode="out-in"><component :is="Component" :key="route.path" /></transition></router-view></main>
      <footer v-if="!route.path.startsWith('/book/')" class="ft"><div class="shell"><p>{{ t('app.footer') }}</p><p>{{ t('app.credits') }}</p></div></footer>
    </q-page-container>
    <q-footer class="tabs"><nav :aria-label="t('nav.main')"><router-link v-for="[k, to, icon] in tabs" :key="k" :to="to" :class="{ on: to === '/' ? route.path === '/' : route.path.startsWith(to) }"><q-icon :name="icon" size="24px" /><span>{{ t(`nav.${k}`) }}</span></router-link><button type="button" @click="drawer = true"><q-icon :name="symOutlinedMenu" size="24px" /><span>{{ t('nav.more') }}</span></button></nav></q-footer>
    <SearchDialog v-if="everFound" v-model="finding" :pages="pages" />
  </q-layout>
</template>
<style scoped>
.skip { position: absolute; left: -999px; z-index: 9999; background: var(--gold-fill); color: #16202f; padding: 12px 18px; } .skip:focus { left: 12px; top: 12px; }
.hd { background: color-mix(in srgb, var(--bg) 94%, transparent); backdrop-filter: blur(8px); color: var(--ink); border-bottom: 1px solid var(--line); } .bar { display: flex; align-items: center; gap: 22px; height: 68px; }
.brand { display: flex; align-items: center; gap: 11px; font: 400 23px/1 var(--display); white-space: nowrap; } .brand svg { width: 38px; color: var(--gold); flex: none; }
nav.gt { display: flex; align-items: center; gap: 2px; margin-left: auto; } nav.gt a, nav.gt button { display: inline-flex; align-items: center; gap: 2px; min-height: 44px; padding: 0 11px; font: 400 17px/1 var(--ui); background: none; border: 0; color: inherit; cursor: pointer; position: relative; white-space: nowrap; } nav.gt .on { color: var(--gold); } nav.gt a::after { content: ''; position: absolute; inset: auto 11px 7px; height: 1px; background: var(--gold-fill); transform: scaleX(0); transition: transform .25s; } nav.gt a:hover::after, nav.gt a.on::after { transform: scaleX(1); }
.menu { min-width: 220px; font-size: 17px; } .tools { display: flex; align-items: center; gap: 4px; } .lang { font: 700 16px/1 var(--ui); }
.me { display: flex; align-items: center; gap: 9px; padding-left: 6px; } .av { width: 40px; } .lv { display: grid; gap: 5px; } .lv b { font: 400 15px/1 var(--ui); white-space: nowrap; } .lv i { height: 3px; background: var(--line); display: block; } .lv em { display: block; height: 100%; background: var(--gold-fill); } .burger { display: none; }
main:focus { outline: none; } .ft { border-top: 1px solid var(--line); padding: 30px 0 40px; font-size: 16px; color: var(--dim); } .ft p { max-width: 92ch; } .ft p + p { margin-top: 6px; }
.tabs { display: none; background: var(--bg-2); color: var(--ink); border-top: 1px solid var(--line); padding-bottom: env(safe-area-inset-bottom, 0); } .tabs nav { display: grid; grid-template-columns: repeat(5, 1fr); } .tabs a, .tabs button { display: grid; justify-items: center; gap: 2px; padding: 8px 2px 7px; font: 400 13.5px/1.1 var(--ui); background: none; border: 0; color: inherit; cursor: pointer; } .tabs .on { color: var(--gold); }
.drin { padding: 16px 24px 40px; background: var(--panel); color: var(--ink); min-height: 100%; position: relative; } .x { position: absolute; right: 12px; top: 10px; } .dq { margin-top: 24px; } .drin h3 { color: var(--gold); margin: 14px 0 4px; } .drin a { display: block; padding: 10px 0; font-size: 18px; border-bottom: 1px solid var(--line-soft); } .drin a.on { color: var(--gold); }
@media (max-width: 1180px) { nav.gt { display: none; } .tools { margin-left: auto; } .burger { display: inline-grid; } }
@media (max-width: 760px) { .lv, .burger { display: none; } .bar { height: 58px; gap: 10px; } .brand { font-size: clamp(16px, 4.6vw, 19px); gap: 8px; min-width: 0; } .brand svg { width: 30px; } .tools { gap: 0; } .tools .icon-btn { width: 40px; } .av { width: 34px; } .me { padding: 5px 0 5px 4px; } .tabs { display: block; } }
@media (max-width: 480px) { .thm { display: none; } .brand span { overflow: hidden; text-overflow: ellipsis; } }
</style>
