// Пътеводител: един източник на истина за „откъде идваш, къде си, накъде отиваш“.
// Голямото пътешествие минава през световете в реда на PLAYABLE_WORLDS,
// а във всеки свят, през главите в техния ред (той е и редът на историята).
import { computed, reactive } from 'vue'
import { PLAYABLE_WORLDS, ALL_CHAPTERS, getWorld } from 'src/data/worlds'
import { useProgress } from 'stores/progress'
import { useProfile } from 'stores/profile'
import { usePlay } from 'stores/play'

// Текущата стъпка в главата (История → Изследвай → Изпитание → Кристал) споделя се с лентата горе.
export const live = reactive({ chapterId: null, stage: null, step: 0 })
export const STEP_IDS = ['story', 'explore', 'challenge', 'done']

const BY_ID = Object.fromEntries(ALL_CHAPTERS.map(c => [c.id, c]))
export const chapterById = id => BY_ID[id] || null
export const worldNo = id => PLAYABLE_WORLDS.findIndex(w => w.id === id) + 1
export const WORLD_COUNT = PLAYABLE_WORLDS.length
export const prevWorld = id => PLAYABLE_WORLDS[worldNo(id) - 2] || null
export const nextWorld = id => PLAYABLE_WORLDS[worldNo(id)] || null
const inWorld = (worldId, index) => { const w = getWorld(worldId); const c = w?.chapters[index]; return c ? BY_ID[c.id] : null }
export const prevChapter = c => (c ? inWorld(c.worldId, c.index - 1) : null)
export const nextChapter = c => (c ? inWorld(c.worldId, c.index + 1) : null)

export function useJourney () {
  const progress = useProgress()
  const profile = useProfile()
  const play = usePlay()

  /** Първата нерешена и отключена глава в света (там е „фронтът“). */
  const frontier = worldId => {
    const w = getWorld(worldId)
    if (!w) return null
    const i = w.chapters.findIndex((c, k) => !progress.isDone(c.id) && progress.isUnlocked(worldId, k))
    return i < 0 ? null : BY_ID[w.chapters[i].id]
  }
  // „завършен“ според класа: заключените заради класа глави не се броят (иначе Пазителят никога не се отключва)
  const worldComplete = worldId => progress.isWorldComplete(worldId)
  // свят без нито една отворена глава за класа (напр. 12. клас при 6. клас) се прескача в пътешествието
  const worldOpen = worldId => progress.openChapters(worldId).length > 0
  /** Къде е „ти си тук“ в даден свят: последната посетена (нерешена) глава, иначе фронтът. */
  const hereIn = worldId => {
    const r = profile.recent.map(x => BY_ID[x.c]).find(c => c && c.worldId === worldId && !progress.isDone(c.id) && progress.isUnlocked(worldId, c.index))
    return r || frontier(worldId)
  }
  /** Светът, в който си „сега“: последният посетен, иначе първият недовършен. */
  const focusWorldId = computed(() => {
    const r = profile.recent[0]
    if (r && BY_ID[r.c]) return r.w
    return (PLAYABLE_WORLDS.find(w => worldOpen(w.id) && !worldComplete(w.id)) || PLAYABLE_WORLDS[0]).id
  })
  /**
   * Следващата крачка в пътешествието:
   * { kind: 'chapter', chapter } | { kind: 'boss', worldId } | { kind: 'world', worldId } | { kind: 'end' }
   */
  const stepAfterWorld = worldId => {
    if (!play.bosses[worldId]) return { kind: 'boss', worldId }
    return afterBoss(worldId)
  }
  /** След Пазителя на света, към следващия недовършен свят. */
  const afterBoss = worldId => {
    for (let w = nextWorld(worldId); w; w = nextWorld(w.id)) if (worldOpen(w.id) && !worldComplete(w.id)) return { kind: 'world', worldId: w.id, chapter: frontier(w.id) }
    const any = PLAYABLE_WORLDS.find(w => worldOpen(w.id) && !worldComplete(w.id))
    return any ? { kind: 'world', worldId: any.id, chapter: frontier(any.id) } : { kind: 'end' }
  }
  const resume = computed(() => {
    const wid = focusWorldId.value
    const here = hereIn(wid)
    if (here) return { kind: 'chapter', chapter: here }
    return stepAfterWorld(wid)
  })
  /** Какво следва след дадена глава (за финала на главата). */
  const after = c => {
    const n = nextChapter(c)
    // следващата глава е над класа → за ученика светът свършва тук
    if (n && !progress.isGradeLocked(n.worldId, n.index)) return { kind: 'chapter', chapter: n }
    return worldComplete(c.worldId) ? stepAfterWorld(c.worldId) : { kind: 'chapter', chapter: frontier(c.worldId) }
  }
  const routeOf = s => {
    if (!s) return { name: 'atlas' }
    if (s.kind === 'chapter' && s.chapter) return { name: 'chapter', params: { worldId: s.chapter.worldId, chapterId: s.chapter.id } }
    if (s.kind === 'boss') return { name: 'boss', params: { worldId: s.worldId } }
    if (s.kind === 'world') return { name: 'world', params: { worldId: s.worldId } }
    return { name: 'atlas' }
  }
  return { frontier, hereIn, worldComplete, focusWorldId, resume, after, afterBoss, stepAfterWorld, routeOf }
}
