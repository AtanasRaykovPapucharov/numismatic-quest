/** Pure calculations behind the collector's tools. No interface code, so they can be tested on their own. */
// g/cm³ at room temperature; alloys are typical values
export const DENSITY = { gold: 19.32, silver: 10.49, lead: 11.34, copper: 8.96, nickel: 8.9, bronze: 8.8, brass: 8.5, iron: 7.87, zinc: 7.14, aluminium: 2.7 }
export const density = (air, water) => (air > 0 && water > 0 && water < air ? air / (air - water) : null)
/** Share of the noble metal by weight in a two-metal alloy, 0–1, or null when the density does not fit. */
export function fineness (rho, noble, base) { const a = 1 / DENSITY[noble]; const b = 1 / DENSITY[base]; const x = (1 / rho - b) / (a - b); return x < -0.03 || x > 1.03 ? null : Math.min(1, Math.max(0, x)) }
export const nearestMetals = (rho, n = 3) => Object.entries(DENSITY).map(([k, v]) => ({ k, v, off: Math.abs(rho - v) / v })).sort((a, b) => a.off - b.off).slice(0, n)
export const TROY = 31.1034768

/** Tabular Islamic calendar. Observed dates can differ by a day or two. */
const jdHijri = (y, m = 1, d = 1) => Math.floor((11 * y + 3) / 30) + 354 * y + 30 * m - Math.floor((m - 1) / 2) + d + 1948440 - 385
function civil (jd) {
  // Julian calendar before 15 Oct 1582, Gregorian after it
  let a = jd; if (jd >= 2299161) { const g = Math.floor((jd - 1867216.25) / 36524.25); a = jd + 1 + g - Math.floor(g / 4) }
  const b = a + 1524; const c = Math.floor((b - 122.1) / 365.25); const d = Math.floor(365.25 * c); const e = Math.floor((b - d) / 30.6001)
  const month = e < 14 ? e - 1 : e - 13; return { y: month > 2 ? c - 4716 : c - 4715, m: month, d: b - d - Math.floor(30.6001 * e) }
}
export const hijriSpan = (y) => (y >= 1 && y <= 1600 ? { from: civil(jdHijri(y)), to: civil(jdHijri(y + 1) - 1) } : null)
/** Accession years as they stand on Ottoman coins, with the last regnal year. */
export const SULTANS = [['mustafa3', 1171, 17], ['abdulhamid1', 1187, 16], ['selim3', 1203, 19], ['mustafa4', 1222, 2], ['mahmud2', 1223, 32], ['abdulmejid', 1255, 23], ['abdulaziz', 1277, 17], ['murad5', 1293, 1], ['abdulhamid2', 1293, 34], ['mehmed5', 1327, 10], ['mehmed6', 1336, 6]]

const GREEK = Object.fromEntries([...'ΑΒΓΔΕϚΖΗΘ'].map((c, i) => [c, i + 1]).concat([...'ΙΚΛΜΝΞΟΠϘ'].map((c, i) => [c, (i + 1) * 10]), [...'ΡΣΤΥΦΧΨΩϠ'].map((c, i) => [c, (i + 1) * 100])))
// Cyrillic and Latin look-alikes that keyboards produce, and Ϲ, the lunate sigma of the coins
const ALIKE = { А: 'Α', A: 'Α', В: 'Β', B: 'Β', Г: 'Γ', Е: 'Ε', E: 'Ε', S: 'Ϛ', Ѕ: 'Ϛ', Ϝ: 'Ϛ', Z: 'Ζ', Н: 'Η', H: 'Η', Ѳ: 'Θ', І: 'Ι', I: 'Ι', К: 'Κ', K: 'Κ', Л: 'Λ', М: 'Μ', M: 'Μ', N: 'Ν', О: 'Ο', O: 'Ο', П: 'Π', Р: 'Ρ', P: 'Ρ', С: 'Σ', C: 'Σ', Ϲ: 'Σ', Т: 'Τ', T: 'Τ', У: 'Υ', Y: 'Υ', Ф: 'Φ', Х: 'Χ', X: 'Χ' }
const ROMAN = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 }
export function readNumeral (raw) {
  const s = raw.replace(/[\s'ʹ·.]/g, '').normalize('NFC'); if (!s) return []
  const out = []
  if (/^[٠-٩۰-۹]+$/.test(s)) return [{ k: 'arabic', n: +[...s].map((c) => c.charCodeAt(0) & 15).join('') }]
  const r = s.toUpperCase().replace(/Х/g, 'X').replace(/І/g, 'I').replace(/М/g, 'M').replace(/С/g, 'C')
  if (/^M{0,4}(CM|CD|D?C{0,4})(XC|XL|L?X{0,4})(IX|IV|V?I{0,4})$/.test(r)) { let n = 0; [...r].forEach((c, i) => { const a = ROMAN[c]; n += a < (ROMAN[r[i + 1]] || 0) ? -a : a }); if (n) out.push({ k: 'roman', n }) }
  const g = [...s.toUpperCase()].map((c) => ALIKE[c] || c); if (g.every((c) => GREEK[c]) && new Set(g).size === g.length) out.push({ k: 'greek', n: g.reduce((a, c) => a + GREEK[c], 0) })
  return out
}
export function writeNumeral (n) {
  if (!Number.isInteger(n) || n < 1 || n > 3999) return null
  let r = ''; let k = n; for (const [s, v] of [['M', 1000], ['CM', 900], ['D', 500], ['CD', 400], ['C', 100], ['XC', 90], ['L', 50], ['XL', 40], ['X', 10], ['IX', 9], ['V', 5], ['IV', 4], ['I', 1]]) while (k >= v) { r += s; k -= v }
  const inv = Object.fromEntries(Object.entries(GREEK).map(([a, b]) => [b, a])); const g = n > 999 ? null : [Math.floor(n / 100) * 100, Math.floor((n % 100) / 10) * 10, n % 10].filter(Boolean).map((x) => inv[x]).join('')
  return { roman: r, greek: g, arabic: [...String(n)].map((d) => String.fromCharCode(0x660 + +d)).join('') }
}

export const EURO = 1.95583
/** Leva of each reform in today's leva (1 : 1000 in 1999, 1 : 10 in 1962). */
export const LEVA = { l1999: 1, l1962: 1e-3, l1952: 1e-4 }

/** How well a catalogue type fits the measurements: 0–1. Weight and size tolerate wear, metal and script do not. */
export function fit (coin, { w, d, metal, script }, hasScript) {
  const parts = []; const near = (v, ref, tol) => Math.max(0, 1 - (Math.abs(v - ref) / ref / tol))
  if (w) parts.push([3, coin.w ? near(w, coin.w, 0.3) : 0.3]); if (d) parts.push([3, coin.d ? near(d, coin.d, 0.25) : 0.3])
  if (metal) parts.push([2, coin.metal === metal ? 1 : ['copper', 'bronze'].includes(metal) && ['copper', 'bronze'].includes(coin.metal) ? 0.7 : 0]); if (script) parts.push([2, hasScript(coin.id, script) ? 1 : 0])
  const all = parts.reduce((a, [k]) => a + k, 0); return all ? parts.reduce((a, [k, v]) => a + k * v, 0) / all : 0
}
