<script setup>
/** A plain disc in the colour of the metal: the catalogue text has no pictures, so none are invented. */
defineProps({ metal: { type: String, required: true }, size: { type: Number, required: true }, label: { type: String, default: '' } })
</script>
<template><i class="disc" :class="metal" :style="{ width: `${size}px`, height: `${size}px`, fontSize: `${Math.max(10, size * 0.3)}px` }" aria-hidden="true">{{ label }}</i></template>
<style scoped>
.disc { --c: #b9b7b2; display: inline-grid; place-items: center; flex: none; border-radius: 50%; font-family: var(--display); font-style: normal; line-height: 1; color: rgba(20, 18, 14, .82); background: radial-gradient(circle at 34% 28%, color-mix(in srgb, var(--c) 55%, #fff), var(--c) 46%, color-mix(in srgb, var(--c) 70%, #000)); box-shadow: inset 0 0 0 max(1px, .1em) color-mix(in srgb, var(--c) 72%, #000), 0 2px 4px rgba(0, 0, 0, .35); }
.au { --c: #cfa24a; } .ag { --c: #c9c7c1; } .cuni { --c: #aeaba3; } .bronze { --c: #b08a4e; } .cusnzn { --c: #a8703f; } .cual { --c: #bd9a4c; } .cu900 { --c: #b0673f; } .fe { --c: #77787a; } .feni { --c: #8f9091; } .zn { --c: #8b939b; } .al { --c: #cfd3d6; }
</style>
