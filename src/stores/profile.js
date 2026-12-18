import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import { WORLDS } from 'src/data/worlds'
import { getItem } from 'src/data/shop'
import { useProgress } from './progress'
import { usePlay } from './play'
import { sanitizeAvatar } from 'components/avatar/avatar'

const KEY = 'atlas.profile.v1'
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {} } catch (e) { return {} } }
export const WELCOME = 100 // подарък при първото отваряне на Атласа
export const PER_STAR = 10
export const PER_WORLD = 50
/** С колко класа напред са отворени темите: 6. клас → темите от 1. до 7. клас. */
export const GRADE_AHEAD = 1

/** Профил: име, аватар, покупки. Диамантите се изчисляват от звездите, харченето не отнема напредък. */
export const useProfile = defineStore('profile', () => {
  const s = load()
  const name = ref(s.name || '')
  const avatar = ref(s.avatar || 'nula-gold')
  const owned = ref(s.owned || { 'nula-gold': 1 }) // id → брой
  const spent = ref(s.spent || 0)
  const jokersUsed = ref(s.jokersUsed || 0)
  // подаръкът от 100 💎 се дава при първото отваряне на Атласа; null → решава се по напредъка (стари профили)
  const welcomed = ref(typeof s.welcomed === 'boolean' ? s.welcomed : null)
  const since = ref(s.since || Date.now())
  // лицето на играча: { kind: 'built', config } или { kind: 'image', src }; null → лице по подразбиране от името
  const face = ref(sanitizeAvatar(s.face, s.name || 'mathworld'))
  const seed = computed(() => name.value || 'mathworld')
  // клас: null, не е избран, 1–12, 0, „друг“ (не съм ученик / всички класове)
  const grade = ref(s.grade === 0 || (s.grade >= 1 && s.grade <= 12) ? s.grade : null)
  /** Най-високият отворен клас според избрания клас; null → без ограничение (не е избран / „Друг“ / 12. клас). */
  const gradeLimit = computed(() => {
    const g = grade.value
    if (g === null || g === 0) return null
    const lim = g + GRADE_AHEAD
    return lim >= 12 ? null : lim
  })
  const recent = ref(Array.isArray(s.recent) ? s.recent.slice(0, 5) : []) // [{ w, c }], за Раницата
  // приветствен прозорец (име, клас, аватар) при първото отваряне; null → решава се по профила (стари профили)
  const onboarded = ref(typeof s.onboarded === 'boolean' ? s.onboarded : null)
  watch([name, avatar, owned, spent, jokersUsed, face, recent, grade, welcomed, onboarded], () => {
    try { localStorage.setItem(KEY, JSON.stringify({ name: name.value, avatar: avatar.value, owned: owned.value, spent: spent.value, jokersUsed: jokersUsed.value, since: since.value, face: face.value, recent: recent.value, grade: grade.value, welcomed: welcomed.value, onboarded: onboarded.value })) } catch (e) { /* ignore */ }
  }, { deep: true })

  const progress = useProgress()
  const worldsDone = computed(() => WORLDS.filter(w => w.chapters.length && w.chapters.every(c => progress.isDone(c.id))).length)
  const play = usePlay()
  if (welcomed.value === null) welcomed.value = spent.value > 0 || progress.crystals > 0 || play.bonus > 0
  // който вече е играл или е попълнил профила си, не вижда приветствието отново
  if (onboarded.value === null) onboarded.value = !!name.value || grade.value !== null || !!face.value || spent.value > 0 || progress.crystals > 0
  /** Дава подаръка; връща true, ако е даден сега. */
  function welcome () { if (welcomed.value) return false; welcomed.value = true; return true }
  const earned = computed(() => (welcomed.value ? WELCOME : 0) + progress.stars * PER_STAR + worldsDone.value * PER_WORLD + play.bonus)
  const diamonds = computed(() => earned.value - spent.value)
  const has = id => (owned.value[id] || 0) > 0
  const avatarColor = computed(() => getItem(avatar.value)?.color || '#f5c451')

  function buy (id) {
    const it = getItem(id)
    if (!it || diamonds.value < it.price) return false
    if (!it.consumable && has(id)) return false
    owned.value = { ...owned.value, [id]: (owned.value[id] || 0) + 1 }
    spent.value += it.price
    if (it.effect === 'avatar') avatar.value = id
    return true
  }
  /** Харчи диаманти за покупка извън списъка на магазина (елемент, учен, пакет). */
  function spend (amount) {
    if (amount <= 0 || diamonds.value < amount) return false
    spent.value += amount
    return true
  }
  function useJoker () {
    if (!has('joker')) return false
    owned.value = { ...owned.value, joker: owned.value.joker - 1 }
    jokersUsed.value++
    return true
  }
  /** Записва лице от редактора; връща false, ако не е валидно (напр. твърде голяма снимка). */
  function setFace (draft) {
    const clean = sanitizeAvatar(draft, seed.value)
    if (!clean) return false
    face.value = clean
    return true
  }
  function visit (w, c) { recent.value = [{ w, c }, ...recent.value.filter(x => x.c !== c)].slice(0, 5) }
  function reset () { grade.value = null; recent.value = []; face.value = null; name.value = ''; avatar.value = 'nula-gold'; owned.value = { 'nula-gold': 1 }; spent.value = 0; jokersUsed.value = 0; welcomed.value = false; onboarded.value = false }

  return { welcomed, welcome, onboarded, name, grade, gradeLimit, avatar, face, seed, setFace, recent, visit, owned, spent, jokersUsed, since, earned, diamonds, worldsDone, avatarColor, has, buy, spend, useJoker, reset }
})
