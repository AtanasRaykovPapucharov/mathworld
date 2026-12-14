// =====================================================================
// Game Book Hub – прогрес и резултати в профила на читателя (хъб → Профил → Прогрес).
// Слуша хранилищата на книгата и праща към хъба: „докъде си стигнал“ (gbh.status),
// откритите краища (gbh.ending), стигнатите глави и задачите, завършването (gbh.complete).
// Кодът на книгата не зависи от това: без хъба (директно отваряне) нищо не се праща.
// Вика се от src/boot/gbh.js, след като книгата е тръгнала.
// =====================================================================
import { watch } from 'vue'
import { useProgress } from './stores/progress'
import { usePlay } from './stores/play'
import { ALL_CHAPTERS } from './data/worlds'

// ---- общо за всички книги: безопасно извикване (книгата никога не спира заради хъба) ----
export const safe = (fn) => {
  try {
    const r = fn()
    if (r && typeof r.catch === 'function') r.catch(() => {})
  } catch {
    /* книгата продължава */
  }
}

/** краят се праща към хъба само веднъж (SDK-то помни откритите краища на устройството) */
export const endingOnce = (gbh, id) => {
  if (!id) return
  const seen = gbh.localEndings?.() ?? []
  if (seen.includes(String(id))) return
  safe(() => gbh.ending(String(id)))
}

/** „Докъде си стигнал“ – само ако се е променило (иначе нищо не се праща) */
let lastStatus = ''
export const statusIfChanged = (gbh, s) => {
  const key = JSON.stringify(s)
  if (key === lastStatus) return
  lastStatus = key
  safe(() => gbh.status(s))
}

export function connectHub ({ store, gbh }) {
  const progress = useProgress(store)
  const play = usePlay(store)
  const total = ALL_CHAPTERS.length || 1

  const sendStatus = () => {
    const n = progress.crystals
    if (!n) return
    statusIfChanged(gbh, {
      label: `Кристали: ${n} от ${total}`,
      label_en: `Crystals: ${n} of ${total}`,
      percent: Math.round((n / total) * 100)
    })
  }
  sendStatus()
  watch(() => progress.crystals, sendStatus)

  // победените пазители на светове (и финалът) са „краищата“ на Атласа
  for (const id of Object.keys(play.bosses || {})) endingOnce(gbh, id)

  play.$onAction(({ name, args, after }) => {
    if (name === 'onAnswer' && args[2]) safe(() => gbh.task(args[2], !!args[0]))
    else if (name === 'onChapterSolved') safe(() => gbh.chapter(args[0]))
    else if (name === 'beatBoss') after(() => endingOnce(gbh, args[0]))
    else if (name === 'beatFinale') {
      after(() => {
        endingOnce(gbh, 'finale')
        // резултат: събраните звезди от всички глави (до 3 на глава)
        safe(() => gbh.complete(Math.round((progress.stars / (3 * total)) * 100)))
      })
    }
  })
}
