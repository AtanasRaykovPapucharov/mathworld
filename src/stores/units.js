import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import { usePlay, today } from './play'

const KEY = 'atlas.units.v1'
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {} } catch (e) { return {} } }
export const DAY_CAP = 30 // най-много 💎 на ден от мерните единици
export const GAPS = [0, 1, 3, 7, 14] // дни до следващия преговор за кутии 0–4
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return today(x) }

/** Мерни единици: кутии на картите (Лайтнер), решени задачи, рекорд и дневен таван на диамантите. */
export const useUnits = defineStore('units', () => {
  const s = load()
  const boxes = ref(s.boxes || {}) // { картa: { b: 0–4, due: 'ГГГГ-ММ-ДД' } }
  const solved = ref(s.solved || 0)
  const best = ref(s.best || 0)
  const daily = ref(s.daily || { date: '', d: 0 })
  watch([boxes, solved, best, daily], () => {
    try { localStorage.setItem(KEY, JSON.stringify({ boxes: boxes.value, solved: solved.value, best: best.value, daily: daily.value })) } catch (e) { /* ignore */ }
  }, { deep: true })

  const learnedCount = computed(() => Object.values(boxes.value).filter(x => x.b >= 3).length)
  const todayD = computed(() => (daily.value.date === today() ? daily.value.d : 0))
  const isDue = id => { const x = boxes.value[id]; return !!x && x.due <= today() }

  function answer (id, ok) {
    const x = boxes.value[id] || { b: 0, due: today() }
    const b = ok ? Math.min(4, (boxes.value[id] ? x.b : 0) + 1) : 0
    boxes.value = { ...boxes.value, [id]: { b, due: addDays(today(), GAPS[b]) } }
  }
  /** Дава до d диаманта (с дневен таван) и опит; връща колко диаманта са дадени. */
  function reward (d, xp) {
    if (daily.value.date !== today()) daily.value = { date: today(), d: 0 }
    const give = Math.max(0, Math.min(d, DAY_CAP - daily.value.d))
    daily.value = { date: today(), d: daily.value.d + give }
    usePlay().gain(give, xp)
    return give
  }
  function taskSolved (streak) { solved.value++; if (streak > best.value) best.value = streak }
  function reset () { boxes.value = {}; solved.value = 0; best.value = 0; daily.value = { date: '', d: 0 } }
  return { boxes, solved, best, daily, learnedCount, todayD, isDue, answer, reward, taskSolved, reset }
})
