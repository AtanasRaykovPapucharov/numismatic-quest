import { PREFIX, clearAll } from '@/stores/persist'
const STORES = ['app', 'user', 'coins', 'book', 'quiz', 'hunts', 'journal', 'achievements', 'collection']
export function exportText () {
  const data = {}
  for (const s of STORES) { try { const v = localStorage.getItem(PREFIX + s); if (v) data[s] = JSON.parse(v) } catch { /* skipped: unreadable */ } }
  return JSON.stringify({ format: 'numismatic-quest', version: 1, data })
}
/** Only known stores holding plain objects are accepted. `check` validates without writing. */
export function importText (raw, check = false) {
  const j = JSON.parse(raw)
  if (j?.format !== 'numismatic-quest' || typeof j.data !== 'object' || !j.data) throw new Error('format')
  const entries = Object.entries(j.data).filter(([k, v]) => STORES.includes(k) && v && typeof v === 'object' && !Array.isArray(v))
  if (!entries.length) throw new Error('empty')
  if (check) return
  clearAll(); for (const [k, v] of entries) localStorage.setItem(PREFIX + k, JSON.stringify(v))
}
export const wipe = clearAll
