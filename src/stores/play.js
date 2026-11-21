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
import { useProfile } from './profile'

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
export const DAILY_EACH = 10 // 💎 за всяка мисия на деня
export const DAILY_ALL = 20 // 💎 бонус за трите
const WEIGHTS = { common: 70, rare: 22, epic: 7, legendary: 1 }

/** Игровата част: мисии, серия от дни, задача на деня, комбо, карти, босове, аркада, опит и нива. */
export const usePlay = defineStore('play', () => {
  const s = load()
  const bonus = ref(s.bonus || 0) // диаманти извън звездите (мисии, босове, аркада…)
  const xp = ref(s.xp || 0)
  const missions = ref(s.missions || {})
  const streak = ref(s.streak || { count: 0, best: 0, last: '' })
  const dailyDone = ref(s.dailyDone || '')
  // отключени от самото начало: Водород в албума и Талес сред учените
  const START_CARDS = { 1: 1 }; const START_SCI = { thales: 1 }
  const cards = ref({ ...START_CARDS, ...(s.cards || {}) })
  const combo = ref(0); const bestCombo = ref(s.bestCombo || 0)
  const bosses = ref(s.bosses || {})
  const arcade = ref(s.arcade || { est: 0, blitz: 0, duels: 0 })
  const pendingCards = ref([]) // показват се в диалог
  const dailyPick = ref(s.dailyPick || { date: '', ids: [], grade: 'none' })
  const dailyDoneIds = ref(s.dailyDoneIds || { date: '', ids: [] }) // решените днес мисии на деня
  const scientists = ref({ ...START_SCI, ...(s.scientists || {}) }) // отключени учени: { id: време }
  // преговор (кутии на Лайтнер): { глава: { box: 0–4, due: 'ГГГГ-ММ-ДД', miss: брой грешки, last: дата } }
  // грешен отговор → кутия 0 (утре); вярно от първия път → следващата кутия (3, 7, 14, 30 дни)
  const review = ref(s.review || {})
  // кога е решена всяка глава (за отчета за родители): { глава: [дати] }
  const log = ref(s.log || {})
  // помощ от освободените Пазители: всеки помага по веднъж на ден { date, used: { свят: true } }
  const guard = ref(s.guard || { date: '', used: {} })
  // „Пет минути“: рекорд и брой изиграни
  const quick = ref(s.quick || { best: 0, runs: 0 })
  watch([bonus, xp, missions, streak, dailyDone, cards, bestCombo, bosses, arcade, dailyPick, dailyDoneIds, scientists, review, log, guard, quick], () => {
    try { localStorage.setItem(KEY, JSON.stringify({ bonus: bonus.value, xp: xp.value, missions: missions.value, streak: streak.value, dailyDone: dailyDone.value, cards: cards.value, bestCombo: bestCombo.value, bosses: bosses.value, arcade: arcade.value, dailyPick: dailyPick.value, dailyDoneIds: dailyDoneIds.value, scientists: scientists.value, review: review.value, log: log.value, guard: guard.value, quick: quick.value })) } catch (e) { /* ignore */ }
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

  // ── мисии на деня и серия ──
  // Всеки ден се избират до 3 глави. Ако играчът е избрал клас в Профила, само от този клас и по-надолу
  // (първата е от самия клас), независимо дали са отключени: мисията на деня е „пропуск“.
  // Без избран клас, измежду отключените глави. Предпочитат се нерешените и различни светове.
  function gradeKey () { const g = useProfile().grade; return g === null || g === undefined ? 'none' : String(g) }
  function pickDaily (keep) {
    const progress = useProgress()
    const key = gradeKey(); const g = Number(key)
    let pool
    if (key === 'none') pool = ALL_CHAPTERS.filter(c => progress.isUnlocked(c.worldId, c.index))
    else pool = ALL_CHAPTERS.filter(c => g === 0 || c.grade <= g)
    let h = 0; for (const ch of today() + key) h = (h * 31 + ch.charCodeAt(0)) >>> 0
    const rnd = () => { h = (h * 1103515245 + 12345) >>> 0; return h / 4294967296 }
    const order = pool.map(c => ({ c, r: rnd() })).sort((a, b) => a.r - b.r).map(x => x.c)
    const fresh = order.filter(c => !progress.isDone(c.id)); const old = order.filter(c => progress.isDone(c.id))
    const ids = keep.slice(); const worlds = new Set(keep.map(id => ALL_CHAPTERS.find(c => c.id === id)?.worldId))
    const take = (list, test, max = 3) => { for (const c of list) { if (ids.length >= max) return; if (!ids.includes(c.id) && test(c)) { ids.push(c.id); worlds.add(c.worldId) } } }
    if (g > 0 && !ids.some(id => ALL_CHAPTERS.find(c => c.id === id)?.grade === g)) take([...fresh, ...old], c => c.grade === g, ids.length + 1) // една, от самия клас
    // останалите, по-скоро от по-долните класове (преговор), ако има такива
    if (g > 1) { take(fresh, c => c.grade < g && !worlds.has(c.worldId)); take(fresh, c => c.grade < g) }
    take(fresh, c => !worlds.has(c.worldId)); take(fresh, () => true)
    take(old, c => !worlds.has(c.worldId)); take(old, () => true)
    return ids
  }
  function ensureDaily () {
    const key = gradeKey(); const p = dailyPick.value
    const valid = p.date === today() && Array.isArray(p.ids) && p.ids.length && p.ids.every(id => ALL_CHAPTERS.some(c => c.id === id))
    if (valid && p.grade === key) return
    const keep = valid ? p.ids.filter(id => dailyDoneIds.value.date === today() && dailyDoneIds.value.ids.includes(id)) : []
    // първата мисия е преговор на тема, в която е имало грешки и вече е дошъл денят ѝ
    const rev = keep.length ? (valid ? p.review : null) : dueReviews.value.find(id => ALL_CHAPTERS.some(c => c.id === id)) || null
    const ids = pickDaily(rev && !keep.includes(rev) ? [rev, ...keep] : keep)
    dailyPick.value = { date: today(), grade: key, ids, review: rev }
  }
  const dailyChapters = computed(() => (dailyPick.value.ids || []).map(id => ALL_CHAPTERS.find(c => c.id === id)).filter(Boolean))
  const dailyChapter = computed(() => dailyChapters.value[0] || ALL_CHAPTERS[0])
  const isDailyDone = id => dailyDoneIds.value.date === today() && dailyDoneIds.value.ids.includes(id)
  const isDaily = id => dailyPick.value.date === today() && (dailyPick.value.ids || []).includes(id)
  const dailyAllDone = computed(() => dailyChapters.value.length > 0 && dailyChapters.value.every(c => isDailyDone(c.id)))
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
  /** n случайни заключени учени (по желание, първо от даден свят). */
  function randomLocked (n, worldId) {
    const locked = SCIENTISTS.filter(x => !sciUnlocked(x.id))
    const w = worldId && getWorld(worldId)
    const near = w ? locked.filter(x => x.chapters.some(c => w.chapters.some(k => k.id === c))) : []
    const pool = [...near.sort(() => Math.random() - 0.5), ...locked.filter(x => !near.includes(x)).sort(() => Math.random() - 0.5)]
    return pool.slice(0, n).map(x => x.id)
  }

  // ── комбо ──
  function onAnswer (ok, firstTry, chapterId) {
    if (ok && firstTry) { combo.value++; bestCombo.value = Math.max(bestCombo.value, combo.value); if (combo.value >= 3) sfx('zap') } else if (!ok) combo.value = 0
    if (chapterId) remember(chapterId, ok, firstTry)
  }
  const GAPS = [1, 3, 7, 14, 30]
  const addDays = n => { const d = new Date(); d.setDate(d.getDate() + n); return today(d) }
  function remember (id, ok, firstTry) {
    const r = review.value[id] || { box: 0, due: '', miss: 0, last: '' }
    if (!ok) { review.value = { ...review.value, [id]: { ...r, box: 0, due: addDays(1), miss: r.miss + 1, last: today() } }; return }
    if (!review.value[id]) return // никога не е сгрешена, няма нужда от преговор
    const box = firstTry ? Math.min(4, r.box + 1) : r.box
    // след 4 поредни правилни преговора темата се счита за научена
    if (box >= 4 && firstTry) { const { [id]: _drop, ...rest } = review.value; review.value = rest; return }
    review.value = { ...review.value, [id]: { ...r, box, due: addDays(GAPS[box]), last: today() } }
  }
  const dueReviews = computed(() => Object.entries(review.value).filter(([, r]) => r.due <= today()).map(([id]) => id))
  const weakTopics = computed(() => Object.entries(review.value).sort((a, b) => b[1].miss - a[1].miss || a[1].box - b[1].box).map(([id, r]) => ({ id, ...r })))
  const isReview = id => (dailyPick.value.review || '') === id && isDaily(id)

  // ── решена глава ──
  function onChapterSolved (chapterId, stars, prevAt) {
    ensureDaily(); touchStreak()
    log.value = { ...log.value, [chapterId]: [...(log.value[chapterId] || []).slice(-9), today()] }
    let dia = 0; let exp = stars * 10
    if (combo.value >= 3) { dia += combo.value * 2; exp += combo.value * 5 }
    if (isDaily(chapterId) && !isDailyDone(chapterId)) {
      const ids = dailyDoneIds.value.date === today() ? dailyDoneIds.value.ids : []
      dailyDoneIds.value = { date: today(), ids: [...ids, chapterId] }
      dia += DAILY_EACH; exp += 20
      if (dailyAllDone.value) {
        dailyDone.value = today(); dia += DAILY_ALL; exp += 30
        Notify.create({ message: t('play.dailyAll'), caption: `+${DAILY_EACH + DAILY_ALL} 💎`, icon: 'emoji_events', color: 'primary', textColor: 'dark' })
      } else Notify.create({ message: t('play.dailyDone'), caption: `+${DAILY_EACH} 💎`, icon: 'today', color: 'primary', textColor: 'dark' })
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
  // финалът: първата победа носи 200 💎, 3 учени и 5 карти; връща true при първа победа
  function beatFinale () {
    const first = !bosses.value.finale
    bosses.value = { ...bosses.value, finale: Date.now() }
    touchStreak()
    if (first) { gain(200, 300); unlockScientists(randomLocked(3)); dropCards(5) } else gain(30, 40)
    return first
  }
  function arcadeScore (mode, score, dia) {
    if (score > (arcade.value[mode] || 0)) arcade.value = { ...arcade.value, [mode]: score }
    touchStreak(); gain(dia, Math.round(score / 10))
  }
  function reset () { bonus.value = 0; xp.value = 0; missions.value = {}; streak.value = { count: 0, best: 0, last: '' }; dailyDone.value = ''; dailyDoneIds.value = { date: '', ids: [] }; dailyPick.value = { date: '', ids: [], grade: 'none' }; cards.value = { ...START_CARDS }; bestCombo.value = 0; bosses.value = {}; arcade.value = { est: 0, blitz: 0, duels: 0 }; scientists.value = { ...START_SCI }; review.value = {}; log.value = {}; guard.value = { date: '', used: {} }; quick.value = { best: 0, runs: 0 } }

  const guardUsed = w => guard.value.date === today() && !!guard.value.used[w]
  function useGuardian (w) {
    if (!bosses.value[w] || guardUsed(w)) return false
    const used = guard.value.date === today() ? guard.value.used : {}
    guard.value = { date: today(), used: { ...used, [w]: true } }
    return true
  }
  return { guard, guardUsed, useGuardian, quick, beatFinale, ensureDaily, dailyChapters, isDaily, isDailyDone, dailyAllDone, review, log, dueReviews, weakTopics, isReview, bonus, xp, missions, streak, dailyDone, cards, combo, bestCombo, bosses, arcade, pendingCards, level, levelProgress, title, missionCount, dailyChapter, streakAlive, cardCount, scientists, sciUnlocked, sciCount, unlockScientists, report, onAnswer, onChapterSolved, dropCards, giveCard, beatBoss, arcadeScore, gain, reset }
})
