/**
 * Small persistence plugin. A store opts in with `persist: true` or `persist: ['key', ...]`.
 * Storage can be missing, full or blocked, so every access is guarded and the app keeps running in memory.
 */
export const PREFIX = 'nq:1:'
export const storageState = { ok: true, listeners: new Set() }

export function readKey (id) {
  try { return JSON.parse(localStorage.getItem(PREFIX + id) || 'null') } catch { return null }
}
export function writeKey (id, value) {
  try { localStorage.setItem(PREFIX + id, JSON.stringify(value)); storageState.ok = true; return true } catch (e) {
    storageState.ok = false; storageState.listeners.forEach((f) => f(e)); return false
  }
}
export function clearAll () {
  try { Object.keys(localStorage).filter((k) => k.startsWith(PREFIX)).forEach((k) => localStorage.removeItem(k)) } catch { /* nothing to clear */ }
}
const pick = (state, p) => (p === true ? { ...state } : Object.fromEntries(p.map((k) => [k, state[k]])))

export function persist ({ store, options }) {
  if (!options.persist) return
  const saved = readKey(store.$id)
  if (saved) store.$patch((s) => { for (const k of Object.keys(saved)) if (k in s) s[k] = saved[k] })
  store.$subscribe((_, state) => writeKey(store.$id, pick(state, options.persist)), { flush: 'sync' })
}
