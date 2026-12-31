import { PREFIX, clearAll, flush, freeze } from '@/stores/persist'
const STORES = ['app', 'user', 'coins', 'book', 'quiz', 'hunts', 'journal', 'achievements', 'collection', 'trainer', 'mint', 'register']
/** Inside an embedded viewer downloads are blocked, so the interface offers copy and paste instead. */
export const embedded = (() => { try { return window.self !== window.top } catch { return true } })()
export function saveFile (name, text, type) {
  const url = URL.createObjectURL(new Blob([text], { type })); const a = document.createElement('a'); a.href = url; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 2000)
}
export function exportText () {
  flush()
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
  freeze(); clearAll(); for (const [k, v] of entries) localStorage.setItem(PREFIX + k, JSON.stringify(v))
}
export function wipe () { freeze(); clearAll() }
