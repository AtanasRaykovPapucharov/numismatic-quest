<script setup>
/** Optional photograph of a real specimen: a button beside the drawn coin that opens a dialog. Renders nothing for coins without one. */
import { ref, computed } from 'vue'
import { symOutlinedPhotoCamera, symOutlinedClose } from '@quasar/extras/material-symbols-outlined'
import { PHOTOS } from '@/data/photos'
import { asset, useText } from '@/composables/useText'
const props = defineProps({ id: { type: String, required: true } })
const { t, tx, coin } = useText(); const open = ref(false)
const sides = computed(() => ['obv', 'rev'].filter((s) => PHOTOS[props.id]?.[s]).map((s) => ({ ...PHOTOS[props.id][s], s, page: PHOTOS[props.id][s].src, file: asset(`photos/${props.id}-${s}.webp`) })))
const credits = computed(() => sides.value.filter((p, i, a) => a.findIndex((q) => q.page === p.page) === i)) // one picture may hold both sides
const note = computed(() => tx('photos.n')?.[props.id])
</script>
<template>
  <button v-if="sides.length" type="button" class="btn ghost small" aria-haspopup="dialog" @click="open = true"><q-icon :name="symOutlinedPhotoCamera" size="20px" />{{ t('photos.real') }}</button>
  <q-dialog v-model="open">
    <div class="cph tray" role="document"><header><h2>{{ coin(id).name }}</h2><button type="button" class="icon-btn" :aria-label="t('common.close')" @click="open = false"><q-icon :name="symOutlinedClose" /></button></header>
      <div class="pics" :class="{ one: sides.length === 1 }"><figure v-for="p in sides" :key="p.s"><img :src="p.file" :alt="`${t('photos.credit')}: ${coin(id).name}, ${t(`coin.${p.s}`)}`"><figcaption>{{ t(`coin.${p.s}`) }}</figcaption></figure></div>
      <p v-if="note">{{ note }}</p><p v-if="sides.length === 1">{{ t('photos.side') }}</p><p class="dim2">{{ t('art.photo') }}</p>
      <p v-for="p in credits" :key="p.s" class="by">{{ t('photos.credit') }}: <a :href="p.page" target="_blank" rel="noopener">{{ p.holder ? `${p.holder}, ` : '' }}{{ p.by }}</a>, <a v-if="p.licUrl" :href="p.licUrl" target="_blank" rel="noopener">{{ p.lic }}</a><template v-else>{{ p.lic }}</template>. {{ t('photos.cut') }}</p></div>
  </q-dialog>
</template>
<style scoped>
.cph { width: min(860px, 100vw - 24px); max-width: 860px !important; padding: 20px 24px 24px; display: grid; gap: 12px; font-size: 16px; line-height: 1.45; } header { display: flex; justify-content: space-between; align-items: center; gap: 14px; } h2 { font-size: clamp(22px, 3vw, 30px); } .icon-btn { color: inherit; }
.pics { display: grid; grid-template-columns: 1fr 1fr; gap: clamp(12px, 3vw, 28px); margin-block: 6px; } .pics.one { grid-template-columns: minmax(0, 440px); justify-content: center; } figure { margin: 0; text-align: center; align-self: end; } img { max-width: 100%; height: auto; display: block; margin: auto; filter: var(--coin-shadow); } figcaption { margin-top: 8px; }
.dim2, .by { opacity: .85; font-size: 15px; } .by a { border-bottom: 1px solid currentColor; }
</style>
