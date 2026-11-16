import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import { Notify } from 'quasar'
import { MISSIONS, MISSION_REWARD } from 'src/data/missions'
import { PERIODIC } from 'src/data/periodic'
import { ALL_CHAPTERS, getWorld } from 'src/data/worlds'
import { SCIENTISTS } from 'src/data/scientists'
import { sfx } from 'src/composables/sound'
import { i18n } from 'boot/i18n'
import { useProgress } from './progress'

const KEY = 'atlas.play.v1'
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {} } catch (e) { return {} } }
const t = (k, p) => i18n.global.t(k, p)
export const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const dayDiff = (a, b) => Math.round((new Date(b) - new Date(a)) / 86400000)

// редкост на картите с елементи
export function rarityOf (e) {
  if (e.Z >= 104) return 'legendary'
  if (e.radioactive) return 'epic'
  if (e.Z > 30) return 'rare'
  return 'common'
}
export const RARITY_COLOR = { common: '#a9a6d6', rare: '#62b6ff', epic: '#c58cff', legendary: '#f5c451' }
const WEIGHTS = { common: 70, rare: 22, epic: 7, legendary: 1 }

/** Игровата част: мисии, серия от дни, задача на деня, комбо, карти, босове, аркада, опит и нива. */
export const usePlay = defineStore('play', () => {
  const s = load()
  const bonus = ref(s.bonus || 0) // диаманти извън звездите (мисии, босове, аркада…)
  const xp = ref(s.xp || 0)
  const missions = ref(s.missions || {})
  const streak = ref(s.streak || { count: 0, best: 0, last: '' })
  const dailyDone = ref(s.dailyDone || '')
  const cards = ref(s.cards || {})
  const combo = ref(0); const bestCombo = ref(s.bestCombo || 0)
  const bosses = ref(s.bosses || {})
  const arcade = ref(s.arcade || { est: 0, blitz: 0, duels: 0 })
  const pendingCards = ref([]) // показват се в диалог
  const dailyPick = ref(s.dailyPick || { date: '', id: '' })
  const scientists = ref(s.scientists || {}) // отключени учени: { id: време }
  watch([bonus, xp, missions, streak, dailyDone, cards, bestCombo, bosses, arcade, dailyPick, scientists], () => {
    try { localStorage.setItem(KEY, JSON.stringify({ bonus: bonus.value, xp: xp.value, missions: missions.value, streak: streak.value, dailyDone: dailyDone.value, cards: cards.value, bestCombo: bestCombo.value, bosses: bosses.value, arcade: arcade.value, dailyPick: dailyPick.value, scientists: scientists.value })) } catch (e) { /* ignore */ }
  }, { deep: true })

  // ── нива ──
  const level = computed(() => Math.floor(Math.sqrt(xp.value / 60)) + 1)
  const levelXp = l => 60 * (l - 1) ** 2
  const levelProgress = computed(() => (xp.value - levelXp(level.value)) / (levelXp(level.value + 1) - levelXp(level.value)))
  const TITLES = ['apprentice', 'scout', 'cartographer', 'explorer', 'scholar', 'keeper', 'sage', 'master']
  const title = computed(() => TITLES[Math.min(TITLES.length - 1, Math.floor((level.value - 1) / 3))])
  function gain (diamonds, exp) {
    const before = level.value
    bonus.value += diamonds; xp.value += exp
    if (level.value > before) { sfx('win'); Notify.create({ message: t('play.levelUp', { n: level.value, t: t('play.titles.' + title.value) }), icon: 'military_tech', color: 'primary', textColor: 'dark', timeout: 3500 }) }
  }

  // ── мисии ──
  function report (sim, state) {
    for (const m of MISSIONS[sim] || []) {
      if (missions.value[m.id]) continue
      let ok = false; try { ok = !!m.test(state) } catch (e) { ok = false }
      if (ok) {
        missions.value = { ...missions.value, [m.id]: Date.now() }
        sfx('crystal'); gain(MISSION_REWARD, 15)
        Notify.create({ message: t('play.missionDone', { m: t('play.missions.' + m.id) }), caption: `+${MISSION_REWARD} 💎`, icon: 'flag', color: 'positive', textColor: 'dark', timeout: 3000 })
      }
    }
  }
  const missionCount = computed(() => Object.keys(missions.value).length)

  // ── задача на деня и серия ──
  // задачата на деня се избира веднъж на ден измежду отключените (предпочитат се нерешените)
  function ensureDaily () {
    if (dailyPick.value.date === today() && ALL_CHAPTERS.some(c => c.id === dailyPick.value.id)) return
    const progress = useProgress()
    const open = ALL_CHAPTERS.filter(c => progress.isUnlocked(c.worldId, c.index))
    const fresh = open.filter(c => !progress.isDone(c.id))
    const pool = fresh.length ? fresh : open
    let h = 0; for (const ch of today()) h = (h * 31 + ch.charCodeAt(0)) >>> 0
    dailyPick.value = { date: today(), id: pool[h % pool.length].id }
  }
  const dailyChapter = computed(() => ALL_CHAPTERS.find(c => c.id === dailyPick.value.id) || ALL_CHAPTERS[0])
  const streakAlive = computed(() => streak.value.last === today() || dayDiff(streak.value.last || '2000-01-01', today()) === 1)
  function touchStreak () {
    const d = today(); const st = streak.value
    if (st.last === d) return
    const count = st.last && dayDiff(st.last, d) === 1 ? st.count + 1 : 1
    streak.value = { count, best: Math.max(st.best, count), last: d }
    if (count > 1) Notify.create({ message: t('play.streakUp', { n: count }), icon: 'local_fire_department', color: 'orange-4', textColor: 'dark' })
    if (count % 7 === 0) { gain(50, 50); dropCards(3); unlockScientists(randomLocked(1)); Notify.create({ message: t('play.chest', { n: count }), icon: 'redeem', color: 'primary', textColor: 'dark', timeout: 5000 }) }
  }

  // ── карти с елементи ──
  function drawCard () {
    let r = Math.random() * 100; let rar = 'common'
    for (const [k, w] of Object.entries(WEIGHTS)) { if (r < w) { rar = k; break } r -= w }
    const pool = PERIODIC.filter(e => rarityOf(e) === rar)
    return pool[Math.floor(Math.random() * pool.length)]
  }
  function dropCards (n = 1) {
    const got = []
    for (let i = 0; i < n; i++) {
      const e = drawCard(); const had = cards.value[e.Z] || 0
      cards.value = { ...cards.value, [e.Z]: had + 1 }
      if (had) bonus.value += 2 // дубликат → 2 диаманта
      got.push({ Z: e.Z, dup: had > 0 })
    }
    pendingCards.value = [...pendingCards.value, ...got]
  }
  const cardCount = computed(() => Object.keys(cards.value).length)
  /** Дава конкретна карта (напр. купена от Албума) и я показва в диалога. */
  function giveCard (Z) {
    const had = cards.value[Z] || 0
    cards.value = { ...cards.value, [Z]: had + 1 }
    pendingCards.value = [...pendingCards.value, { Z, dup: had > 0 }]
  }

  // ── учени: отключват се като награда ──
  // ученият е отключен, ако е спечелен (бос, сандък) или е решена свързана с него глава
  function sciUnlocked (id) {
    if (scientists.value[id]) return true
    const sc = SCIENTISTS.find(x => x.id === id)
    if (!sc) return false
    const progress = useProgress()
    return sc.chapters.some(c => progress.isDone(c))
  }
  const sciCount = computed(() => { void scientists.value; return SCIENTISTS.filter(x => sciUnlocked(x.id)).length })
  function unlockScientists (ids) {
    const fresh = ids.filter(id => !scientists.value[id])
    if (!fresh.length) return
    const now = Date.now()
    scientists.value = { ...scientists.value, ...Object.fromEntries(fresh.map(id => [id, now])) }
    pendingCards.value = [...pendingCards.value, ...fresh.map(id => ({ sci: id }))]
  }
  /** n случайни заключени учени (по желание — първо от даден свят). */
  function randomLocked (n, worldId) {
    const locked = SCIENTISTS.filter(x => !sciUnlocked(x.id))
    const w = worldId && getWorld(worldId)
    const near = w ? locked.filter(x => x.chapters.some(c => w.chapters.some(k => k.id === c))) : []
    const pool = [...near.sort(() => Math.random() - 0.5), ...locked.filter(x => !near.includes(x)).sort(() => Math.random() - 0.5)]
    return pool.slice(0, n).map(x => x.id)
  }

  // ── комбо ──
  function onAnswer (ok, firstTry) {
    if (ok && firstTry) { combo.value++; bestCombo.value = Math.max(bestCombo.value, combo.value); if (combo.value >= 3) sfx('zap') } else if (!ok) combo.value = 0
  }

  // ── решена глава ──
  function onChapterSolved (chapterId, stars, prevAt) {
    ensureDaily(); touchStreak()
    let dia = 0; let exp = stars * 10
    if (combo.value >= 3) { dia += combo.value * 2; exp += combo.value * 5 }
    if (dailyChapter.value.id === chapterId && dailyDone.value !== today()) {
      dailyDone.value = today(); dia += 20; exp += 30
      Notify.create({ message: t('play.dailyDone'), caption: '+20 💎', icon: 'today', color: 'primary', textColor: 'dark' })
    }
    if (prevAt && Date.now() - prevAt > 7 * 86400000) { dia += 10; Notify.create({ message: t('play.fogCleared'), caption: '+10 💎', icon: 'cloud_off', color: 'info', textColor: 'dark' }) }
    gain(dia, exp)
    // първо решаване на глава → отключват се учените, свързани с нея
    if (!prevAt) {
      const progress = useProgress()
      const ids = SCIENTISTS.filter(x => x.chapters.includes(chapterId) && !scientists.value[x.id] && !x.chapters.some(c => c !== chapterId && progress.isDone(c))).map(x => x.id)
      unlockScientists(ids)
    }
    dropCards(1)
  }

  // ── босове и аркада ──
  function beatBoss (worldId) {
    const first = !bosses.value[worldId]
    bosses.value = { ...bosses.value, [worldId]: Date.now() }
    touchStreak()
    if (first) { gain(100, 120); unlockScientists(randomLocked(2, worldId)); dropCards(3) } else gain(20, 30)
  }
  function arcadeScore (mode, score, dia) {
    if (score > (arcade.value[mode] || 0)) arcade.value = { ...arcade.value, [mode]: score }
    touchStreak(); gain(dia, Math.round(score / 10))
  }
  function reset () { bonus.value = 0; xp.value = 0; missions.value = {}; streak.value = { count: 0, best: 0, last: '' }; dailyDone.value = ''; cards.value = {}; bestCombo.value = 0; bosses.value = {}; arcade.value = { est: 0, blitz: 0, duels: 0 }; scientists.value = {} }

  return { ensureDaily, bonus, xp, missions, streak, dailyDone, cards, combo, bestCombo, bosses, arcade, pendingCards, level, levelProgress, title, missionCount, dailyChapter, streakAlive, cardCount, scientists, sciUnlocked, sciCount, unlockScientists, report, onAnswer, onChapterSolved, dropCards, giveCard, beatBoss, arcadeScore, gain, reset }
})
