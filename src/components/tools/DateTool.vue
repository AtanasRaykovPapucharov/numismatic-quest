<script setup>
import { ref, computed, watch } from 'vue'
import { hijriSpan, SULTANS, readNumeral, writeNumeral } from '@/composables/useNumismath'
import { useText } from '@/composables/useText'
const { t, num, date } = useText(); const h = ref(1255); const reg = ref(6); const sultan = ref('abdulmejid'); const raw = ref('MDCCXXXII')
const s = computed(() => SULTANS.find(([k]) => k === sultan.value)); watch(sultan, () => { if (s.value) h.value = s.value[1] }); watch(h, (v) => { if (s.value && +v !== s.value[1]) sultan.value = null })
const badReg = computed(() => s.value && +reg.value > s.value[2]); const year = computed(() => Math.trunc(+h.value) + (+reg.value > 0 ? Math.trunc(+reg.value) - 1 : 0)); const span = computed(() => (badReg.value ? null : hijriSpan(year.value)))
const show = (d) => { const x = new Date(2000, d.m - 1, d.d); x.setFullYear(d.y); return date(x) }
const plain = computed(() => /^\d{1,4}$/.test(raw.value.trim())); const written = computed(() => (plain.value ? writeNumeral(+raw.value) : null)); const read = computed(() => (plain.value ? [] : readNumeral(raw.value)))
</script>
<template>
  <div class="tg"><section><h2>{{ t('tool.hijri') }}</h2><div class="f"><q-input v-model="h" outlined type="number" min="1" max="1600" :label="t('tool.hijri')" /><q-input v-model="reg" outlined clearable type="number" min="1" max="40" :label="t('tool.reg')" :error="!!badReg" :error-message="s ? t('tool.regBad', { n: s[2] }) : ''" /><q-select v-model="sultan" outlined clearable class="full" emit-value map-options :label="t('tool.sultan')" :options="SULTANS.map(([k, y]) => ({ value: k, label: `${t(`tool.s.${k}`)}, ${y}` }))" /></div><div v-if="span" class="out" role="status"><strong class="mid">{{ t('tool.hijriR', { h: year, a: show(span.from), b: show(span.to) }) }}</strong></div><p class="read">{{ t('tool.hijriT') }}</p></section>
  <section><h2>{{ t('tool.num') }}</h2><q-input v-model="raw" outlined maxlength="20" :label="t('tool.numIn')" /><div v-if="raw.trim()" class="out" role="status"><ul v-if="written"><li v-for="k in ['roman', 'greek', 'arabic']" :key="k"><span>{{ t(`tool.numK.${k}`) }}</span><b class="nu">{{ written[k] || '—' }}</b></li></ul><ul v-else-if="read.length"><li v-for="x in read" :key="x.k"><span>{{ t(`tool.numK.${x.k}`) }}</span><b class="nu">{{ num(x.n, { useGrouping: false }) }}</b></li></ul><p v-else>{{ t('tool.numNo') }}</p></div><p class="dim">{{ t('tool.numT') }}</p></section></div>
</template>
<style scoped>.nu { font: 400 26px/1.2 var(--read); }</style>
