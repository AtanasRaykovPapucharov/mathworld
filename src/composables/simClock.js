// =====================================================================
// Часовник на симулациите: анимациите спират, когато симулацията не се вижда.
//
// На телефон симулацията често излиза от екрана (превърташ към ключовата идея,
// към бутоните долу…), а анимацията ѝ продължава да върти процесора и батерията
// и прави превъртането накъсано. Тук requestAnimationFrame се „задържа“, докато
// никоя симулация не е на екрана (или страницата е скрита), и тръгва отново,
// щом се покаже.
//
// Кодът на симулациите не се променя: в quasar.config.js малък Vite плъгин
// (simClockPlugin) заменя в src/components/sims/** и src/components/units/**
//   requestAnimationFrame(…) → simRaf(…)   и   cancelAnimationFrame(…) → simCaf(…).
// Видимостта отчита SimHost.vue (IntersectionObserver), чрез registerSimHost().
// Ако на страницата няма SimHost, нищо не се задържа – всичко работи както преди.
// =====================================================================

let hosts = 0 // SimHost-ове на страницата
let visible = 0 // от тях на екрана
let seq = 0
const live = new Map() // наше id → id от браузъра
const queue = new Map() // наше id → callback, задържани, докато нищо не се вижда

const docHidden = () => typeof document !== 'undefined' && document.hidden
const paused = () => (hosts > 0 && visible === 0) || docHidden()

function run (id, cb) {
  live.set(id, requestAnimationFrame(t => { live.delete(id); cb(t) }))
}

/** Като requestAnimationFrame, но изчаква, докато симулацията не се вижда. */
export function simRaf (cb) {
  const id = ++seq
  if (paused()) queue.set(id, cb)
  else run(id, cb)
  return id
}

/** Като cancelAnimationFrame, за id от simRaf. */
export function simCaf (id) {
  if (queue.delete(id)) return
  const r = live.get(id)
  if (r !== undefined) { cancelAnimationFrame(r); live.delete(id) }
}

function flush () {
  if (paused() || !queue.size) return
  const q = [...queue]; queue.clear()
  for (const [id, cb] of q) run(id, cb)
}

if (typeof document !== 'undefined') document.addEventListener('visibilitychange', flush)

/** Вика се от SimHost: връща set(видима) и dispose(). */
export function registerSimHost () {
  hosts++; visible++
  let on = true
  return {
    set (v) {
      if (v === on) return
      on = v; visible += v ? 1 : -1
      flush()
    },
    dispose () {
      hosts--; if (on) visible--
      on = false
      flush()
    }
  }
}

/** Vite плъгин за quasar.config.js (виж горе). */
export function simClockPlugin () {
  const FILES = /[\\/]src[\\/]components[\\/](sims|units)[\\/].*\.vue$/
  const RAF = /(?<![.\w$])requestAnimationFrame\s*\(/g
  const CAF = /(?<![.\w$])cancelAnimationFrame\s*\(/g
  return {
    name: 'atlas-sim-clock',
    enforce: 'pre',
    transform (code, id) {
      if (id.includes('?') || !FILES.test(id)) return null // само самият .vue файл, не частите му
      if (!RAF.test(code) && !CAF.test(code)) return null
      RAF.lastIndex = 0; CAF.lastIndex = 0
      const m = /<script\b[^>]*>/.exec(code)
      if (!m) return null
      const at = m.index + m[0].length
      const out = code.slice(0, at) +
        "\nimport { simRaf as __simRaf, simCaf as __simCaf } from 'src/composables/simClock'\n" +
        code.slice(at).replace(RAF, '__simRaf(').replace(CAF, '__simCaf(')
      return { code: out, map: null }
    }
  }
}
