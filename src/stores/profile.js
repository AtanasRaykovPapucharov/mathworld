import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import { WORLDS } from 'src/data/worlds'
import { getItem } from 'src/data/shop'
import { useProgress } from './progress'

const KEY = 'atlas.profile.v1'
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {} } catch (e) { return {} } }
export const WELCOME = 50
export const PER_STAR = 10
export const PER_WORLD = 50

/** Профил: име, аватар, покупки. Диамантите се изчисляват от звездите — харченето не отнема напредък. */
export const useProfile = defineStore('profile', () => {
  const s = load()
  const name = ref(s.name || '')
  const avatar = ref(s.avatar || 'nula-gold')
  const owned = ref(s.owned || { 'nula-gold': 1 }) // id → брой
  const spent = ref(s.spent || 0)
  const jokersUsed = ref(s.jokersUsed || 0)
  const since = ref(s.since || Date.now())
  watch([name, avatar, owned, spent, jokersUsed], () => {
    try { localStorage.setItem(KEY, JSON.stringify({ name: name.value, avatar: avatar.value, owned: owned.value, spent: spent.value, jokersUsed: jokersUsed.value, since: since.value })) } catch (e) { /* ignore */ }
  }, { deep: true })

  const progress = useProgress()
  const worldsDone = computed(() => WORLDS.filter(w => w.chapters.length && w.chapters.every(c => progress.isDone(c.id))).length)
  const earned = computed(() => WELCOME + progress.stars * PER_STAR + worldsDone.value * PER_WORLD)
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
  function useJoker () {
    if (!has('joker')) return false
    owned.value = { ...owned.value, joker: owned.value.joker - 1 }
    jokersUsed.value++
    return true
  }
  function reset () { name.value = ''; avatar.value = 'nula-gold'; owned.value = { 'nula-gold': 1 }; spent.value = 0; jokersUsed.value = 0 }

  return { name, avatar, owned, spent, jokersUsed, since, earned, diamonds, worldsDone, avatarColor, has, buy, useJoker, reset }
})
