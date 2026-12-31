<script setup>
/** "Fill in from the BNB catalogue": type a year, a value or a theme. */
import { ref, computed } from 'vue'
import { useRegister, toItem } from '@/composables/useRegister'
import { useText } from '@/composables/useText'
const emit = defineEmits(['fill']); const reg = useRegister(); const { t, tag } = useText(); const q = ref('')
const all = computed(() => (reg.ready.value ? reg.rows.value.map((r) => { const v = reg.variant(r); const label = `${reg.name(r)}${v ? `, ${v}` : ''}`; return { value: r.id, label, sub: reg.theme(r) || reg.metalName(r), key: `${label} ${reg.theme(r)}`.replace(/\u00a0/g, ' ').toLocaleLowerCase(tag.value), r } }) : []))
const options = computed(() => { const w = q.value.toLocaleLowerCase(tag.value).split(/\s+/).filter(Boolean); return all.value.filter((o) => w.every((x) => o.key.includes(x))) })
const pick = (o) => { if (o) emit('fill', toItem(o.r, reg), o.label) }
</script>
<template>
  <q-select :model-value="null" outlined use-input input-debounce="120" :options="options" :label="t('reg.fill')" :hint="t('reg.fillT')" @filter="(v, done) => done(() => { q = v })" @update:model-value="pick"><template #option="{ opt, itemProps }"><q-item v-bind="itemProps"><q-item-section><q-item-label>{{ opt.label }}</q-item-label><q-item-label caption>{{ opt.sub }}</q-item-label></q-item-section></q-item></template><template #no-option><q-item><q-item-section>{{ t('reg.none') }}</q-item-section></q-item></template></q-select>
</template>
