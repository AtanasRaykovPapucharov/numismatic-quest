/**
 * The die and the blow. Turns a design (motif, legends, border, freehand drawing) into a height field,
 * strikes it onto a blank and returns the two textures the raking-light renderer needs.
 */
import { MOTIFS } from '@/data/motifs'
import { random } from './useRandom'
export const SIZE = 512
const C = SIZE / 2; const R = 228; const N = SIZE * SIZE
const board = () => { const c = document.createElement('canvas'); c.width = c.height = SIZE; return c }

/** Exact Euclidean distance to the background (Felzenszwalb & Huttenlocher), in pixels. */
function distance (alpha) {
  const INF = 1e9; const g = new Float32Array(N); for (let i = 0; i < N; i++) g[i] = alpha[i * 4 + 3] > 110 ? INF : 0
  const f = new Float32Array(SIZE); const v = new Int16Array(SIZE); const z = new Float32Array(SIZE + 1)
  const line = (at, step) => {
    let any = false; for (let q = 0; q < SIZE; q++) { f[q] = g[at + q * step]; if (f[q]) any = true } if (!any) return
    let k = 0; v[0] = 0; z[0] = -INF; z[1] = INF
    for (let q = 1; q < SIZE; q++) { let s; do { const p = v[k]; s = (f[q] + q * q - f[p] - p * p) / (2 * q - 2 * p) } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = INF }
    k = 0; for (let q = 0; q < SIZE; q++) { while (z[k + 1] < q) k++; g[at + q * step] = (q - v[k]) ** 2 + f[v[k]] }
  }
  for (let x = 0; x < SIZE; x++) line(x, SIZE); for (let y = 0; y < SIZE; y++) line(y * SIZE, 1)
  for (let i = 0; i < N; i++) g[i] = Math.sqrt(g[i]); return g
}
/** Three box passes: close enough to a Gaussian and linear in time. */
function blur (src, r) {
  let a = Float32Array.from(src); let b = new Float32Array(N); const w = 2 * r + 1
  for (let pass = 0; pass < 2; pass++) for (const [s, l] of [[1, SIZE], [SIZE, 1]]) {
    for (let n = 0; n < SIZE; n++) { const o = n * l; let sum = 0; for (let k = -r; k <= r; k++) sum += a[o + Math.min(SIZE - 1, Math.max(0, k)) * s]; for (let q = 0; q < SIZE; q++) { b[o + q * s] = sum / w; sum += a[o + Math.min(SIZE - 1, q + r + 1) * s] - a[o + Math.max(0, q - r) * s] } }
    ;[a, b] = [b, a]
  }
  return a
}

function arc (g, text, radius, size, bottom) {
  const max = bottom ? 2.3 : 3.7; let px = size; const sp = 1.12
  const measure = () => { g.font = `700 ${px}px Vollkorn, serif`; return [...text].map((c) => g.measureText(c).width * sp) }
  let w = measure(); let total = w.reduce((a, b) => a + b, 0); if (total / radius > max) { px *= (max * radius) / total; w = measure(); total = w.reduce((a, b) => a + b, 0) }
  g.textAlign = 'center'; g.textBaseline = 'alphabetic'; let ang = -total / radius / 2
  ;[...text].forEach((c, i) => { const mid = ang + w[i] / radius / 2; ang += w[i] / radius; g.save(); g.translate(C, C); if (bottom) { g.rotate(-mid); g.fillText(c, 0, radius + px * 0.36) } else { g.rotate(mid); g.fillText(c, 0, -radius + px * 0.36) } g.restore() })
}
/** Loads the display face for exactly the characters used, so canvas text never falls back. */
export const fontsFor = (design) => document.fonts?.load(`700 30px Vollkorn`, ['obv', 'rev'].map((s) => design[s].top + design[s].bottom).join('') || 'A').catch(() => {})

function layers (side, border) {
  const big = board(); const g = big.getContext('2d', { willReadFrequently: true }); g.fillStyle = g.strokeStyle = '#fff'
  const text = side.top || side.bottom; const s = text ? 0.52 : 0.66
  if (side.motif === 'draw') { g.lineCap = g.lineJoin = 'round'; const k = SIZE * (text ? 0.62 : 0.8); const o = C - k / 2; for (const l of side.strokes || []) { g.lineWidth = l[0] * k / 100; g.beginPath(); g.moveTo(o + l[1] * k / 100, o + l[2] * k / 100); for (let i = 1; i < l.length; i += 2) g.lineTo(o + l[i] * k / 100, o + l[i + 1] * k / 100); g.stroke() } } else if (MOTIFS[side.motif]) { g.save(); g.translate(C - 256 * s, C - 256 * s); g.scale(s, s); g.fill(new Path2D(MOTIFS[side.motif])); g.restore() }
  const fine = board(); const h = fine.getContext('2d', { willReadFrequently: true }); h.fillStyle = h.strokeStyle = '#fff'; const upper = (x) => x.trim().toLocaleUpperCase()
  if (side.top) arc(h, upper(side.top), 174, 41, false); if (side.bottom) arc(h, upper(side.bottom), 174, 41, true)
  if (border === 'dots') for (let i = 0; i < 72; i++) { const a = (i / 72) * Math.PI * 2; h.beginPath(); h.arc(C + 210 * Math.cos(a), C + 210 * Math.sin(a), 5.6, 0, 7); h.fill() }
  if (border === 'line') { h.lineWidth = 7; h.beginPath(); h.arc(C, C, 209, 0, 7); h.stroke() }
  if (border === 'rays') for (let i = 0; i < 90; i++) { h.save(); h.translate(C, C); h.rotate((i / 90) * Math.PI * 2); h.fillRect(-2.6, -217, 5.2, 17); h.restore() }
  return [g.getImageData(0, 0, SIZE, SIZE).data, h.getImageData(0, 0, SIZE, SIZE).data]
}
const dome = (d, r) => { const x = 1 - Math.min(1, d / r); return Math.sqrt(1 - x * x) }

/**
 * @param side   { motif, top, bottom, strokes }
 * @param blow   { method: 'press' | 'hammer', power: 0–1, dx, dy: −1–1, seed }
 * @returns      { normal, face } canvases for createRelief().show()
 */
export function strike (side, border, blow) {
  const hammer = blow.method === 'hammer'; const rnd = random(blow.seed || 7); const [big, fine] = layers(side, border)
  const A = distance(big); const B = distance(fine); const die = new Float32Array(N); for (let i = 0; i < N; i++) die[i] = Math.max(A[i] ? 10.5 * dome(A[i], 19) + Math.min(A[i], 46) * 0.05 : 0, B[i] ? 5.2 * dome(B[i], 5.5) : 0)
  const relief = blur(die, 1); const H = new Float32Array(N); const alpha = new Float32Array(N)
  const p = hammer ? blow.power : 1; const depth = hammer ? Math.min(1, 0.3 + p * 0.88) : 1; const ox = Math.round((blow.dx || 0) * 52); const oy = Math.round((blow.dy || 0) * 52)
  const ph = Array.from({ length: 6 }, () => rnd() * 6.283); const weak = rnd() * 6.283; const soft = Math.max(0, 0.72 - p) * 1.5; const crack = hammer && p > 0.93 ? rnd() * 6.283 : null
  const grain = new Float32Array(N); for (let i = 0; i < N; i++) grain[i] = rnd() - 0.5; const wave = blur(grain, hammer ? 9 : 4)
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
    const i = y * SIZE + x; const u = x - C; const v = y - C; const r = Math.hypot(u, v); const a = Math.atan2(v, u)
    let edge = hammer ? R * (0.985 + 0.012 * Math.sin(2 * a + ph[0]) + 0.011 * Math.sin(3 * a + ph[1]) + 0.007 * Math.sin(5 * a + ph[2]) + 0.004 * Math.sin(9 * a + ph[3])) : R
    let cut = 0
    if (crack !== null) { let da = a - crack - 0.05 * Math.sin(r / 17); da = Math.atan2(Math.sin(da), Math.cos(da)); const wide = Math.max(0, (r - 150) / 78) * 0.045; if (Math.abs(da) < wide) edge = Math.min(edge, r - 1); else if (r > 130) cut = 5 * Math.exp(-(((Math.abs(da) - wide) * r / 3) ** 2)) }
    const inside = edge - r; alpha[i] = Math.max(0, Math.min(1, inside + 0.5)); if (inside < -2) continue
    const sx = x - ox; const sy = y - oy; let h = sx >= 0 && sx < SIZE && sy >= 0 && sy < SIZE ? relief[sy * SIZE + sx] : 0
    h *= depth * (soft ? Math.max(0.12, 1 - soft * (0.5 + 0.5 * Math.cos(a - weak)) * (r / R) * 1.5) : 1)
    if (!hammer && r > 217) h = Math.max(h, 5.5) // the raised rim that a collar forms
    H[i] = h + wave[i] * (hammer ? 34 : 5) + grain[i] * (hammer ? 0.22 : 0.05) - cut - (inside < 9 ? (9 - Math.max(0, inside)) ** 2 * (hammer ? 0.1 : 0.055) : 0)
  }
  const low = blur(H, 7); const low2 = blur(H, 2); const normal = board(); const face = board(); const nc = normal.getContext('2d'); const fc = face.getContext('2d'); const nd = nc.createImageData(SIZE, SIZE); const fd = fc.createImageData(SIZE, SIZE)
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
    const i = y * SIZE + x; const o = i * 4; const gx = (H[i + (x < SIZE - 1 ? 1 : 0)] - H[i - (x > 0 ? 1 : 0)]) * 0.5; const gy = (H[i + (y < SIZE - 1 ? SIZE : 0)] - H[i - (y > 0 ? SIZE : 0)]) * 0.5; const l = 1 / Math.hypot(gx, gy, 1.15)
    const cav = Math.min(1, Math.max(0, Math.min(1, (low[i] - H[i]) / 9)) * 0.62 + Math.max(0, Math.min(1, (low2[i] - H[i]) / 3.2)) * 0.42)
    nd.data[o] = (-gx * l * 0.5 + 0.5) * 255; nd.data[o + 1] = (-gy * l * 0.5 + 0.5) * 255; nd.data[o + 2] = (1 - cav) * 255; nd.data[o + 3] = 255; fd.data[o + 3] = alpha[i] * 255
  }
  nc.putImageData(nd, 0, 0); fc.putImageData(fd, 0, 0); return { normal, face }
}
/** 0–100. The best blow lands dead centre at four fifths of full strength. */
export const quality = ({ power, dx }) => Math.round(50 * (1 - Math.min(1, Math.abs(power - 0.8) / 0.6)) + 50 * (1 - Math.min(1, Math.abs(dx))))
