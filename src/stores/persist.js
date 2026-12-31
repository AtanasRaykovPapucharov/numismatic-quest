/**
 * Small persistence plugin. A store opts in with `persist: true` or `persist: ['key', ...]`.
 *  - storage can be missing, full or blocked: every access is guarded and the app keeps running in memory
 *  - writes are batched, and flushed when the page is hidden, so dragging a slider does not hammer the disk
 *  - saved values must have the same type as the defaults, so a damaged backup cannot break the app
 *  - other tabs are followed through the `storage` event instead of overwriting each other
 */
export const PREFIX = 'nq:1:'
export const storageState = { ok: true, listeners: new Set() }
const stores = new Map(); const dirty = new Set(); let timer = 0; let frozen = false

export function readKey (id) { try { return JSON.parse(localStorage.getItem(PREFIX + id) || 'null') } catch { return null } }
function writeKey (id, value) {
  try { localStorage.setItem(PREFIX + id, JSON.stringify(value)); storageState.ok = true } catch (e) { storageState.ok = false; storageState.listeners.forEach((f) => f(e)) }
}
/** Stops all writing. Used right before a reload that follows a reset or an import. */
export const freeze = () => { frozen = true; clearTimeout(timer); dirty.clear() }
export function clearAll () { try { Object.keys(localStorage).filter((k) => k.startsWith(PREFIX)).forEach((k) => localStorage.removeItem(k)) } catch { /* nothing to clear */ } }

const kind = (v) => (v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v)
const compatible = (def, val) => kind(def) === 'null' || kind(val) === kind(def)
/** Keeps only known keys of the expected type; nested plain objects are merged over their defaults. */
export function sanitise (defaults, saved) {
  const out = {}
  for (const k of Object.keys(saved || {})) {
    if (!(k in defaults) || !compatible(defaults[k], saved[k])) continue
    out[k] = kind(defaults[k]) === 'object' && Object.keys(defaults[k]).length ? { ...defaults[k], ...sanitise(defaults[k], saved[k]) } : saved[k]
  }
  return out
}
const snapshot = ({ store, keys }) => (keys === true ? { ...store.$state } : Object.fromEntries(keys.map((k) => [k, store.$state[k]])))
export function flush () { clearTimeout(timer); timer = 0; if (!frozen) for (const id of dirty) writeKey(id, snapshot(stores.get(id))); dirty.clear() }
function adopt (entry, saved) { entry.quiet = true; const next = sanitise(entry.defaults, saved); entry.store.$patch((s) => { for (const k of Object.keys(next)) s[k] = next[k] }); entry.quiet = false }

if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', flush)
  document.addEventListener('visibilitychange', () => { if (document.hidden) flush() })
  window.addEventListener('storage', (e) => { const entry = e.key?.startsWith(PREFIX) && stores.get(e.key.slice(PREFIX.length)); if (entry && e.newValue) { try { adopt(entry, JSON.parse(e.newValue)) } catch { /* ignore a half-written value */ } } })
}
export function persist ({ store, options }) {
  if (!options.persist) return
  const entry = { store, keys: options.persist, defaults: JSON.parse(JSON.stringify(store.$state)), quiet: false }
  stores.set(store.$id, entry)
  const saved = readKey(store.$id); if (saved) adopt(entry, saved)
  store.$subscribe(() => { if (entry.quiet || frozen) return; dirty.add(store.$id); if (!timer) timer = setTimeout(flush, 120) }, { flush: 'sync' })
}
