import { defineStore } from 'pinia'
import { CHAPTERS, CHAPTER_BY_ID } from '@/data/chapters'
import { useCoinsStore } from './coins'
import { useAchievementStore } from './achievements'

/**
 * Story progress. The log of choices is the single source of truth:
 * flags and traits are derived from it, so replaying a chapter rewrites its consequences cleanly.
 */
export const useBookStore = defineStore('book', {
  state: () => ({ progress: {}, notes: [], endings: [], last: 'ch1' }),
  getters: {
    entries (s) {
      const out = []
      for (const c of CHAPTERS) for (const e of s.progress[c.id]?.log || []) {
        const sc = c.scenes[e.s]; const ch = sc?.choices?.find((x) => x.id === e.c)
        out.push({ chapter: c.id, scene: e.s, choice: ch, sceneFlag: sc?.flag })
      }
      return out
    },
    flags () {
      const f = new Set()
      for (const e of this.entries) { if (e.choice?.flag) f.add(e.choice.flag); if (e.sceneFlag) f.add(e.sceneFlag) }
      return f
    },
    traits () {
      const t = { insight: 0, trust: 0, shadow: 0 }
      for (const e of this.entries) for (const k in e.choice?.fx || {}) t[k] += e.choice.fx[k]
      return t
    },
    isDone: (s) => (id) => !!s.progress[id]?.done,
    isUnlocked () { return (id) => { const c = CHAPTER_BY_ID[id]; return !!c && (!c.requires.length || c.requires.some((r) => this.isDone(r))) } },
    doneCount () { return CHAPTERS.filter((c) => this.isDone(c.id)).length },
    /** Share of all scenes ever seen: branches not taken keep it below 100 %. */
    scenesSeen: (s) => Object.values(s.progress).reduce((n, p) => n + (p.seen?.length || 0), 0),
    scenesTotal: () => CHAPTERS.reduce((n, c) => n + Object.keys(c.scenes).length, 0),
    completion () { return Math.round((this.doneCount / CHAPTERS.length) * 100) },
    current () { const open = CHAPTERS.find((c) => this.progress[c.id] && !this.isDone(c.id)); return open || CHAPTERS.find((c) => this.isUnlocked(c.id) && !this.isDone(c.id)) || CHAPTERS[CHAPTERS.length - 1] },
    chapterShare: (s) => (id) => { const p = s.progress[id]; if (!p) return 0; if (p.done) return 1; const l = Math.max(3, Math.ceil(Object.keys(CHAPTER_BY_ID[id].scenes).length * 0.8)); return Math.min(0.92, p.log.length / l) },
    allows () {
      return (need) => {
        if (!need) return true
        if (need.notes && this.notes.length < need.notes) return false
        if (need.flags && !need.flags.every((f) => this.flags.has(f))) return false
        if (need.stat && this.traits[need.stat[0]] < need.stat[1]) return false
        return true
      }
    }
  },
  actions: {
    open (id) {
      if (!this.isUnlocked(id)) return null
      if (!this.progress[id]) this.progress[id] = { scene: CHAPTER_BY_ID[id].start, log: [], seen: [CHAPTER_BY_ID[id].start], done: false }
      this.last = id
      return this.progress[id]
    },
    go (id, to) { const p = this.progress[id]; p.scene = to; if (!p.seen.includes(to)) p.seen.push(to); this.arrive(id) },
    choose (id, choiceId) {
      const p = this.progress[id]; const sc = CHAPTER_BY_ID[id].scenes[p.scene]; const c = sc.choices.find((x) => x.id === choiceId)
      if (!c || !this.allows(c.need)) return
      p.log.push({ s: p.scene, c: choiceId })
      if (c.gives) useCoinsStore().discover(c.gives, id)
      this.go(id, c.to)
    },
    solve (id) {
      const p = this.progress[id]; const s = p.scene
      p.log.push({ s, c: null })
      useAchievementStore().award(`puzzle:${id}.${s}`, 25)
      this.go(id, CHAPTER_BY_ID[id].scenes[s].puzzle.to)
    },
    /** Effects of simply reaching a scene. */
    arrive (id) {
      const p = this.progress[id]; const sc = CHAPTER_BY_ID[id].scenes[p.scene]
      if (sc.reward) useCoinsStore().discover(sc.reward, id)
      if (!sc.end) return
      p.log.push({ s: p.scene, c: null }); p.done = true
      useAchievementStore().award(`chapter:${id}`, 100)
      if (sc.ending && !this.endings.includes(sc.ending)) { this.endings.push(sc.ending); useAchievementStore().award(`ending:${sc.ending}`, 120) }
    },
    /** Go back to a scene already walked in the current run: everything chosen after it is undone. */
    rewind (id, scene) { const p = this.progress[id]; const i = p?.log.findIndex((e) => e.s === scene) ?? -1; if (i < 0) return; p.log.splice(i); p.scene = scene; this.last = id },
    restart (id) { const p = this.progress[id]; if (p) { p.scene = CHAPTER_BY_ID[id].start; p.log = [] } },
    note (key) { if (this.notes.includes(key)) return false; this.notes.push(key); useAchievementStore().award(`note:${key}`, 15); return true }
  },
  persist: true
})
