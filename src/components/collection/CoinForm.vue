<script setup>
import { reactive, ref, computed, defineAsyncComponent } from 'vue'
import { symOutlinedAddAPhoto, symOutlinedClose, symOutlinedStar } from '@quasar/extras/material-symbols-outlined'
import { CIVS, METALS } from '@/data/coins'
import { useText } from '@/composables/useText'
import { readPhoto } from '@/composables/usePhoto'
import { today } from '@/composables/useDates'
import { useCollectionStore } from '@/stores/collection'
import CollectionImage from './CollectionImage.vue'
const props = defineProps({ item: { type: Object, default: null } })
const emit = defineEmits(['save', 'close'])
const { t, country, tag } = useText()
const f = reactive({ ...useCollectionStore().blank(), ...(props.item || {}) }); const era = ref(f.year < 0 ? 'bc' : 'ad'); const yearAbs = ref(f.year == null ? null : Math.abs(f.year)); const form = ref(null); const busy = ref(''); const photoError = ref('')
const GRADES = ['G', 'VG', 'F', 'VF', 'XF', 'AU', 'UNC', 'PF']
const CODES = 'AL AT AU BE BG BR BY CA CH CN CY CZ DE DK EE EG ES FI FR GB GE GR HR HU IE IL IN IR IT JP KR LT LV MA ME MK MT MX NL NO PL PT RO RS RU SA SE SI SK SY TN TR UA US ZA'.split(' ')
const countries = computed(() => [...CODES.map((c) => ({ value: c, label: country(c) })).sort((a, b) => a.label.localeCompare(b.label, tag.value)), { value: 'other', label: t('metal.other') }])
const opts = (list, p) => list.map((v) => ({ value: v, label: t(`${p}.${v}`) }))
const req = (v) => !!String(v || '').trim() || t('form.required')
const pos = (v) => v === null || v === '' || Number(v) >= 0 || t('form.positive')
const some = (max) => (v) => v === null || v === '' || (Number(v) > 0 && Number(v) <= max) || t('form.range', { max })
const yr = (v) => v === null || v === '' || (Number.isInteger(Number(v)) && Number(v) >= 1 && Number(v) <= (era.value === 'bc' ? 800 : new Date().getFullYear() + 1)) || t('form.year')
const past = (v) => !v || v <= today() || t('form.future')
async function photo (side, e) { const file = e.target.files?.[0]; e.target.value = ''; if (!file) return; busy.value = side; photoError.value = ''; try { f[side] = await readPhoto(file) } catch (x) { photoError.value = t(x.message === 'type' ? 'form.photoType' : 'form.photoFail') } busy.value = '' }
const RegisterPicker = defineAsyncComponent(() => import('@/components/register/RegisterPicker.vue')); const filled = ref('')
function fill (row, label) { Object.assign(f, row); era.value = 'ad'; yearAbs.value = row.year; filled.value = label }
const toNum = (v) => (v === null || v === '' ? null : Number(v))
async function submit () {
  if (!(await form.value.validate(true))) return
  emit('save', { ...f, name: f.name.trim(), year: yearAbs.value ? Number(yearAbs.value) * (era.value === 'bc' ? -1 : 1) : null, weight: toNum(f.weight), diameter: toNum(f.diameter), value: toNum(f.value), price: toNum(f.price) })
}
</script>
<template>
  <!-- QDialog only gives pointer events to a <div> child, hence the wrapper -->
  <div class="cfw"><q-form ref="form" class="cf" greedy @submit="submit">
    <header><h2>{{ t(item?.id ? 'form.edit' : 'form.add') }}</h2><button type="button" class="icon-btn" :aria-label="t('common.close')" @click="emit('close')"><q-icon :name="symOutlinedClose" /></button></header>
    <div class="scroll">
      <div class="photos"><div v-for="s in ['obv', 'rev']" :key="s"><label class="drop" :class="{ has: f[s] }"><input type="file" accept="image/*" class="sr" @change="photo(s, $event)"><CollectionImage v-if="f[s]" :src="f[s]" :side="s" /><span v-else><q-spinner v-if="busy === s" size="28px" /><q-icon v-else :name="symOutlinedAddAPhoto" size="30px" /></span><b>{{ t(`coin.${s}`) }}</b></label><button v-if="f[s]" type="button" class="link" @click="f[s] = ''">{{ t('form.removePhoto') }}</button></div></div>
      <p v-if="photoError" role="alert" class="err">{{ photoError }}</p>
      <RegisterPicker class="rp" @fill="fill" /><p v-if="filled" class="ok" role="status">{{ t('reg.filled', { n: filled }) }}</p>
      <div class="grid">
        <q-input v-model="f.name" outlined class="full" :label="`${t('field.name')} *`" :rules="[req]" maxlength="120" />
        <q-input v-model="f.denom" outlined :label="t('field.denom')" maxlength="60" /><q-select v-model="f.country" outlined emit-value map-options :options="countries" :label="t('field.country')" />
        <q-select v-model="f.civ" outlined emit-value map-options :options="opts(CIVS, 'civ')" :label="t('field.period')" /><q-select v-model="f.metal" outlined emit-value map-options :options="opts(METALS, 'metal')" :label="t('field.metal')" />
        <div class="yr"><q-input v-model="yearAbs" outlined type="number" :label="t('field.year')" :rules="[yr]" lazy-rules /><div class="segs"><button v-for="e in ['bc', 'ad']" :key="e" type="button" class="seg" :class="{ on: era === e }" :aria-pressed="era === e" @click="era = e">{{ t(`form.${e}`) }}</button></div></div>
        <q-select v-model="f.grade" outlined emit-value map-options :options="opts(GRADES, 'grade')" :label="t('field.grade')" />
        <q-input v-model="f.weight" outlined type="number" step="0.01" :label="t('field.weightG')" :rules="[some(20000)]" lazy-rules /><q-input v-model="f.diameter" outlined type="number" step="0.1" :label="t('field.diameterMm')" :rules="[some(700)]" lazy-rules />
        <q-input v-model="f.value" outlined type="number" step="0.01" :label="t('field.value')" :rules="[pos]" lazy-rules /><q-input v-model="f.price" outlined type="number" step="0.01" :label="t('field.price')" :rules="[pos]" lazy-rules />
        <q-input v-model="f.acquired" outlined type="date" stack-label :label="t('field.acquired')" :rules="[past]" lazy-rules /><q-input v-model="f.provenance" outlined :label="t('field.provenance')" :hint="t('form.provHint')" maxlength="200" />
        <q-input v-model="f.notes" outlined autogrow class="full" type="textarea" :label="t('field.notes')" maxlength="2000" />
        <button type="button" class="seg fav" :class="{ on: f.fav }" :aria-pressed="f.fav" @click="f.fav = !f.fav"><q-icon :name="symOutlinedStar" size="20px" /> {{ t('field.fav') }}</button>
      </div>
    </div>
    <footer><button type="button" class="btn ghost" @click="emit('close')">{{ t('common.cancel') }}</button><button type="submit" class="btn">{{ t('common.save') }}</button></footer>
  </q-form></div>
</template>
<style scoped>
.cfw { width: min(780px, 100vw); max-width: 780px !important; overflow: hidden; } .cf { display: flex; flex-direction: column; max-height: min(92vh, 900px); } header, footer { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 16px 24px; border-bottom: 1px solid var(--line); } footer { border: 0; border-top: 1px solid var(--line); justify-content: flex-end; } .scroll { overflow-y: auto; padding: 22px 24px; }
.photos { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 20px; text-align: center; } .drop { display: grid; justify-items: center; gap: 8px; padding: 14px; border: 1px dashed var(--line); cursor: pointer; min-height: 170px; align-content: center; transition: border-color .2s; } .drop:hover, .drop:focus-within { border-color: var(--gold-fill); } .drop.has { border-style: solid; } .drop :deep(img), .drop :deep(.face) { width: 130px; height: 130px; object-fit: contain; }
.grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 16px; } .full { grid-column: 1 / -1; } .yr { display: grid; grid-template-columns: 1fr auto; gap: 8px; } .yr .seg { min-height: 56px; } .yr .segs { flex-wrap: nowrap; height: 56px; } .fav { justify-self: start; } .rp { margin-bottom: 22px; } .ok { color: var(--verd); font-size: 16px; margin: -8px 0 16px; } .err { color: var(--seal); margin-bottom: 14px; font-size: 16px; }
@media (max-width: 600px) { .grid { grid-template-columns: 1fr; } header, footer, .scroll { padding-inline: 16px; } .cf { max-height: 100dvh; height: 100dvh; } }
</style>
