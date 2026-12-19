import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import { WORLDS, ALL_CHAPTERS } from 'src/data/worlds'
import { useProfile } from './profile'

const KEY = 'atlas.progress.v1'

function load () {
  try { return JSON.parse(localStorage.getItem(KEY)) || {} } catch (e) { return {} }
}

export const useProgress = defineStore('progress', () => {
  const saved = load()
  /** done[chapterId] = { stars: 1..3, at: timestamp } */
  const done = ref(saved.done || {})
  /** Свободен режим: всички глави са отключени (удобно за учители) */
  const freeMode = ref(!!saved.freeMode)
  const prologueSeen = ref(!!saved.prologueSeen)

  watch([done, freeMode, prologueSeen], () => {
    try {
      localStorage.setItem(KEY, JSON.stringify({ done: done.value, freeMode: freeMode.value, prologueSeen: prologueSeen.value }))
    } catch (e) { /* ignore */ }
  }, { deep: true })

  const crystals = computed(() => Object.keys(done.value).length)
  const totalCrystals = ALL_CHAPTERS.length
  const stars = computed(() => Object.values(done.value).reduce((s, d) => s + (d.stars || 0), 0))

  function worldProgress (worldId) {
    const w = WORLDS.find(x => x.id === worldId)
    if (!w || !w.chapters.length) return { done: 0, total: 0, ratio: 0 }
    const n = w.chapters.filter(c => done.value[c.id]).length
    return { done: n, total: w.chapters.length, ratio: n / w.chapters.length }
  }

  function isDone (chapterId) { return !!done.value[chapterId] }

  /** Темата е над избрания клас (6. клас → отворени са темите до 7. клас). Завършените глави остават отворени. */
  function isGradeLocked (worldId, index) {
    if (freeMode.value) return false
    const lim = useProfile().gradeLimit
    if (lim === null || lim === undefined) return false
    const c = WORLDS.find(x => x.id === worldId)?.chapters[index]
    return !!c && !done.value[c.id] && c.grade > lim
  }

  function isUnlocked (worldId, index) {
    if (isGradeLocked(worldId, index)) return false
    if (freeMode.value || index === 0) return true
    const w = WORLDS.find(x => x.id === worldId)
    return !!(w && done.value[w.chapters[index - 1]?.id])
  }

  function complete (chapterId, newStars) {
    // звездите се пазят най-добрите, а датата се обновява винаги (за „връщащата се мъгла“)
    const prev = done.value[chapterId]
    done.value = { ...done.value, [chapterId]: { stars: Math.max(prev?.stars || 0, newStars), at: Date.now() } }
  }

  function reset () { done.value = {}; prologueSeen.value = false }

  /** Главите в света, отворени за избрания клас (с вече решените). */
  function openChapters (worldId) {
    const w = WORLDS.find(x => x.id === worldId)
    return w ? w.chapters.filter((c, k) => !isGradeLocked(worldId, k)) : []
  }
  /** Светът е „завършен“ за ученика: решени са всички глави, отворени за неговия клас (поне една). */
  function isWorldComplete (worldId) {
    const open = openChapters(worldId)
    return open.length > 0 && open.every(c => done.value[c.id])
  }

  return { openChapters, isWorldComplete, done, freeMode, prologueSeen, crystals, totalCrystals, stars, worldProgress, isDone, isUnlocked, isGradeLocked, complete, reset }
})
