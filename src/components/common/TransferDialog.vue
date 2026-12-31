<script setup>
/** Text out, text in. Works where downloads or file access are blocked. */
import { ref } from 'vue'
import { useQuasar, copyToClipboard } from 'quasar'
import { symOutlinedClose } from '@quasar/extras/material-symbols-outlined'
import { useText } from '@/composables/useText'
import { embedded, saveFile } from '@/composables/useBackup'
const props = defineProps({ mode: { type: String, required: true }, title: { type: String, required: true }, note: { type: String, default: '' }, text: { type: String, default: '' }, file: { type: String, default: 'data.txt' }, type: { type: String, default: 'text/plain' }, accept: { type: String, default: '' } })
const emit = defineEmits(['close', 'load']); const { t } = useText(); const $q = useQuasar(); const raw = ref(''); const pick = ref(null)
const say = (k, color = 'positive') => $q.notify({ message: t(k), color })
function download () { saveFile(props.file, (props.type.includes('csv') ? '\uFEFF' : '') + props.text, props.type); say('pf.exported') }
const copy = () => copyToClipboard(props.text).then(() => say('pf.copied')).catch(() => say('pf.copyFail', 'negative'))
async function read (e) { const f = e.target.files?.[0]; e.target.value = ''; if (f) emit('load', await f.text()) }
</script>
<template>
  <div class="td"><header><h2>{{ title }}</h2><button type="button" class="icon-btn" :aria-label="t('common.close')" @click="emit('close')"><q-icon :name="symOutlinedClose" /></button></header>
    <p v-if="note" class="dim">{{ note }}</p>
    <template v-if="mode === 'out'"><p v-if="embedded" class="dim">{{ t('xfer.embed') }}</p><textarea :value="text" readonly rows="9" :aria-label="title" @focus="$event.target.select()" /><footer><button type="button" class="btn" :class="{ ghost: !embedded }" @click="copy">{{ t('xfer.copy') }}</button><button v-if="!embedded" type="button" class="btn" @click="download">{{ t('xfer.download') }}</button></footer></template>
    <template v-else><button type="button" class="btn ghost" @click="pick.click()">{{ t('xfer.file') }}</button><input ref="pick" type="file" :accept="accept" class="sr" tabindex="-1" :aria-label="t('xfer.file')" @change="read"><label>{{ t('xfer.paste') }}<textarea v-model="raw" rows="7" /></label><footer><button type="button" class="btn" :disabled="!raw.trim()" @click="emit('load', raw)">{{ t('xfer.load') }}</button></footer></template></div>
</template>
<style scoped>
.td { width: min(640px, 100vw - 24px); max-width: 640px !important; padding: 20px 24px 24px; display: grid; gap: 14px; font-size: 17px; } header { display: flex; justify-content: space-between; align-items: center; } label { display: grid; gap: 8px; } textarea { width: 100%; resize: vertical; padding: 12px; font: 400 14px/1.45 ui-monospace, Menlo, Consolas, monospace; background: var(--bg-2); color: var(--ink); border: 1px solid var(--line); border-radius: 2px; } footer { display: flex; flex-wrap: wrap; gap: 10px; justify-content: flex-end; } .td > .btn { justify-self: start; }
</style>
