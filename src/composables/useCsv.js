/** Spreadsheet exchange. Semicolons, because Excel with Bulgarian settings expects them; import accepts , ; and tab. */
import { CIVS, METALS } from '@/data/coins'
export const COLUMNS = ['name', 'denom', 'country', 'civ', 'year', 'metal', 'weight', 'diameter', 'grade', 'value', 'price', 'acquired', 'provenance', 'notes', 'fav', 'reg']
const GRADES = ['G', 'VG', 'F', 'VF', 'XF', 'AU', 'UNC', 'PF']; const NUM = ['year', 'weight', 'diameter', 'value', 'price']
const cell = (v) => { let s = v == null ? '' : String(v); if (typeof v === 'string' && /^[=+\-@\t]/.test(s)) s = `'${s}`; return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s }
export const toCsv = (items) => [COLUMNS.join(';'), ...items.map((i) => COLUMNS.map((c) => cell(c === 'fav' ? (i.fav ? 1 : 0) : i[c])).join(';'))].join('\r\n')
function rows (text) {
  const head = text.split(/\r?\n/, 1)[0]; const sep = [';', '\t', ','].sort((a, b) => head.split(b).length - head.split(a).length)[0]; const out = [[]]; let v = ''; let q = false
  for (let i = 0; i < text.length; i++) { const c = text[i]; if (q) { if (c === '"') { if (text[i + 1] === '"') { v += '"'; i++ } else q = false } else v += c } else if (c === '"' && !v) q = true; else if (c === sep) { out[out.length - 1].push(v); v = '' } else if (c === '\n') { out[out.length - 1].push(v.replace(/\r$/, '')); v = ''; out.push([]) } else v += c }
  out[out.length - 1].push(v.replace(/\r$/, '')); return out.filter((r) => r.some((x) => x.trim()))
}
/** Unknown columns are ignored and invalid values become empty: a bad cell never stops the import. */
export function fromCsv (text) {
  const [head, ...body] = rows(text.replace(/^\uFEFF/, '')); const cols = (head || []).map((h) => h.trim().toLowerCase()); if (!cols.includes('name')) throw new Error('columns')
  return body.slice(0, 2000).map((r) => {
    const o = { name: '', denom: '', country: 'other', civ: 'world', year: null, metal: 'other', weight: null, diameter: null, grade: 'VF', value: null, price: null, acquired: '', provenance: '', notes: '', fav: false, obv: '', rev: '' }
    cols.forEach((c, i) => {
      const s = (r[i] || '').trim().replace(/^'(?=[=+\-@])/, ''); if (!s || !COLUMNS.includes(c)) return
      if (NUM.includes(c)) { const n = Number(s.replace(/\s/g, '').replace(',', '.')); if (Number.isFinite(n) && (c === 'year' ? Number.isInteger(n) && n !== 0 : n >= 0)) o[c] = n } else if (c === 'fav') o.fav = /^(1|true|да|yes)$/i.test(s); else if (c === 'civ') { if (CIVS.includes(s)) o.civ = s } else if (c === 'metal') { if (METALS.includes(s)) o.metal = s } else if (c === 'grade') { if (GRADES.includes(s.toUpperCase())) o.grade = s.toUpperCase() } else if (c === 'acquired') { if (/^\d{4}-\d{2}-\d{2}$/.test(s)) o.acquired = s } else if (c === 'reg') { if (/^(18|19)\d\d-[\d_]+[sl](-[a-z])?$/.test(s)) o.reg = s } else if (c === 'country') { if (/^[A-Z]{2}$/.test(s)) o.country = s } else o[c] = s.slice(0, c === 'notes' ? 2000 : 200)
    })
    return o
  }).filter((o) => o.name)
}
/** What a well-documented coin should have. */
export const RECORD = ['denom', 'year', 'weight', 'diameter', 'value', 'acquired', 'provenance', 'notes', 'photo']
export const missing = (i) => RECORD.filter((k) => (k === 'photo' ? !(i.obv?.startsWith('data:') || i.rev?.startsWith('data:')) : i[k] == null || i[k] === ''))
