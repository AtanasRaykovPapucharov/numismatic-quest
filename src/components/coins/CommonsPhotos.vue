<script setup>
/** Real photographs, fetched on demand from Wikimedia Commons with author and licence for every image. */
import { ref, watch } from 'vue'
import { useText } from '@/composables/useText'
const props = defineProps({ query: { type: String, required: true } })
const { t } = useText()
const state = ref('idle'); const photos = ref([])
const plain = (h) => { const d = new DOMParser().parseFromString(h || '', 'text/html'); return (d.body.textContent || '').trim().slice(0, 90) }
const page = () => `https://commons.wikimedia.org/w/index.php?title=Special:MediaSearch&type=image&search=${encodeURIComponent(props.query)}`
async function load () {
  state.value = 'loading'; const asked = props.query
  const p = new URLSearchParams({ action: 'query', format: 'json', origin: '*', generator: 'search', gsrnamespace: '6', gsrlimit: '8', gsrsearch: `${props.query} filetype:bitmap`, prop: 'imageinfo', iiprop: 'url|extmetadata', iiurlwidth: '330' })
  try {
    const r = await fetch(`https://commons.wikimedia.org/w/api.php?${p}`); if (!r.ok) throw new Error(r.status)
    const j = await r.json(); if (props.query !== asked) return
    if (j.error) throw new Error(j.error.code) // a busy search answers 200 with an error inside: not the same as "nothing found"
    photos.value = Object.values(j.query?.pages || {}).sort((a, b) => a.index - b.index).map((x) => { const i = x.imageinfo?.[0]; const m = i?.extmetadata || {}; return { src: i?.thumburl, href: i?.descriptionurl, title: x.title.replace(/^File:|\.\w+$/g, ''), by: plain(m.Artist?.value), lic: m.LicenseShortName?.value } }).filter((x) => x.src?.startsWith('https://') && x.href?.startsWith('https://') && x.lic).slice(0, 6)
    state.value = photos.value.length ? 'done' : 'empty'
  } catch { if (props.query === asked) state.value = 'error' }
}
watch(() => props.query, () => { state.value = 'idle'; photos.value = [] })
</script>
<template>
  <section>
    <h3>{{ t('photos.title') }}</h3><p class="dim">{{ t('photos.text') }}</p>
    <div class="acts"><button v-if="state !== 'done'" type="button" class="btn ghost small" :disabled="state === 'loading'" @click="load"><q-spinner v-if="state === 'loading'" size="18px" />{{ t(state === 'error' ? 'photos.retry' : 'photos.load') }}</button><a class="link" :href="page()" target="_blank" rel="noopener">{{ t('photos.open') }}</a></div>
    <p v-if="state === 'error' || state === 'empty'" role="status" class="msg">{{ t(`photos.${state}`) }}</p>
    <ul v-if="photos.length"><li v-for="p in photos" :key="p.href"><a :href="p.href" target="_blank" rel="noopener"><img :src="p.src" :alt="p.title" loading="lazy"><b>{{ p.title }}</b></a><small>{{ p.by || '—' }} · {{ p.lic }}</small></li></ul>
  </section>
</template>
<style scoped>
p { max-width: 62ch; margin-top: 6px; font-size: 16px; } .acts { display: flex; align-items: center; flex-wrap: wrap; gap: 18px; margin-top: 14px; } .msg { color: var(--seal); }
ul { display: grid; grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); gap: 20px; margin-top: 20px; } img { width: 100%; aspect-ratio: 1; object-fit: contain; background: rgba(0, 0, 0, .12); } b { display: block; font: 400 15px/1.35 var(--read); margin-top: 7px; overflow-wrap: anywhere; } small { color: var(--dim); font-size: 14px; }
</style>
