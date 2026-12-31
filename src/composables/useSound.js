/**
 * Synthesised sounds: no audio files. A struck disc rings in inharmonic partials; silver sings long,
 * gold is lower and shorter, bronze is dry, a plated copper core is dull. The classic "ring test".
 */
import { useAppStore } from '@/stores/app'
const TONE = { silver: [1, 1.9], gold: [0.72, 1.1], electrum: [0.8, 1.2], bronze: [0.85, 0.5], copper: [0.8, 0.6], nickel: [1.08, 1.0], bimetal: [0.9, 0.35], other: [0.8, 0.5] }
let ctx
function audio () { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); return ctx }
export function useSound () {
  const app = useAppStore()
  const safe = (f) => { if (!app.sound) return false; try { f(audio()); return true } catch { return false } }
  const ring = ({ metal = 'silver', d = 24, dull = false } = {}) => safe((c) => {
    const [pitch, len] = TONE[metal] || TONE.other; const f0 = Math.min(7800, Math.max(900, 4300 * pitch * Math.pow(24 / (d || 24), 0.9))) * (dull ? 0.55 : 1); const T = (dull ? 0.16 : len) * Math.min(1.5, Math.max(0.6, d / 24)); const now = c.currentTime + 0.01
    const out = c.createGain(); out.gain.value = 0.16; out.connect(c.destination)
    ;[[1, 1], [1.73, 0.6], [2.33, 0.45], [3.9, 0.22], [4.6, 0.12]].forEach(([r, a], i) => { const f = f0 * r; if (f > 15000) return; const o = c.createOscillator(); const g = c.createGain(); o.frequency.value = f; g.gain.setValueAtTime(a, now); g.gain.exponentialRampToValueAtTime(0.0008, now + T / (1 + i * 0.55)); o.connect(g).connect(out); o.start(now); o.stop(now + T + 0.05) })
  })
  const hammer = (power = 1) => safe((c) => {
    const now = c.currentTime; const n = Math.floor(c.sampleRate * 0.12); const b = c.createBuffer(1, n, c.sampleRate); const x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 5)
    const s = c.createBufferSource(); s.buffer = b; const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900 + 2200 * power; const g = c.createGain(); g.gain.value = 0.5 * power + 0.12; s.connect(lp).connect(g).connect(c.destination); s.start(now)
    ring({ metal: 'bronze', d: 60 })
  })
  return { ring, hammer }
}
