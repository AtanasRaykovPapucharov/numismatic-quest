/** Reads the page aloud with the device's own voices. Offered only when a voice for the language exists. */
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
export function useSpeech (locale) {
  const synth = typeof window !== 'undefined' ? window.speechSynthesis : null
  const voices = ref([]); const speaking = ref(false); let run = 0
  const load = () => { voices.value = synth?.getVoices() || [] }
  const voice = computed(() => voices.value.find((v) => v.lang.toLowerCase().startsWith(locale.value)))
  const plain = (s) => s.replace(/\[\[([^|\]]+)\|[^\]]+\]\]/g, '$1').replace(/\(\(([^|)]+)\|[^)]+\)\)/g, '$1').replace(/\*/g, '')
  const stop = () => { run++; speaking.value = false; synth?.cancel() }
  function speak (parts) {
    if (!synth || !voice.value) return
    stop(); const my = run; speaking.value = true; const list = parts.filter(Boolean).map(plain)
    list.forEach((text, i) => { const u = new SpeechSynthesisUtterance(text); u.voice = voice.value; u.lang = voice.value.lang; u.rate = 0.96; u.onend = u.onerror = () => { if (my === run && i === list.length - 1) speaking.value = false }; synth.speak(u) })
  }
  onMounted(() => { load(); synth?.addEventListener?.('voiceschanged', load) }); onBeforeUnmount(() => { stop(); synth?.removeEventListener?.('voiceschanged', load) })
  return { available: computed(() => !!voice.value), speaking, speak, stop }
}
