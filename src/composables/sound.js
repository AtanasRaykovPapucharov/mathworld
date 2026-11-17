// Звукови ефекти, синтезирани с Web Audio API — без звукови файлове (малко, бързо, офлайн).
// Употреба: import { sfx } from 'src/composables/sound'; sfx('success')
import { watch } from 'vue'

let ctx = null; let master = null; let sfxBus = null; let musicBus = null; let settings = null
let musicNodes = null

function ensure () {
  if (ctx) return ctx
  const AC = window.AudioContext || window.webkitAudioContext
  if (!AC) return null
  ctx = new AC()
  // Меко звучене: всичко минава през нискочестотен филтър (без остри върхове)
  // и лек компресор (без внезапно силни звуци).
  const soften = ctx.createBiquadFilter(); soften.type = 'lowpass'; soften.frequency.value = 2600; soften.Q.value = 0.5
  const comp = ctx.createDynamicsCompressor()
  comp.threshold.value = -24; comp.knee.value = 24; comp.ratio.value = 4; comp.attack.value = 0.01; comp.release.value = 0.25
  master = ctx.createGain(); master.connect(soften); soften.connect(comp); comp.connect(ctx.destination)
  sfxBus = ctx.createGain(); sfxBus.connect(master)
  musicBus = ctx.createGain(); musicBus.gain.value = 0; musicBus.connect(master)
  applySettings()
  return ctx
}
function applySettings () {
  if (!ctx || !settings) return
  const t = ctx.currentTime
  master.gain.setTargetAtTime(settings.volume, t, 0.05)
  sfxBus.gain.setTargetAtTime(settings.sfx ? 1 : 0, t, 0.05)
  musicBus.gain.setTargetAtTime(settings.music ? 0.12 : 0, t, 0.6)
  if (settings.music && !musicNodes) startMusic()
}

/** Свързва звука с хранилището за настройки и „отключва“ звука при първото докосване. */
export function initSound (store) {
  settings = store
  watch(() => [store.volume, store.sfx, store.music], applySettings)
  const unlock = () => { const c = ensure(); if (c && c.state === 'suspended') c.resume(); applySettings() }
  window.addEventListener('pointerdown', unlock, { passive: true })
  window.addEventListener('keydown', unlock)
  // тих „клик“ за всички бутони и плочки
  document.addEventListener('click', e => {
    if (!store.clicks) return
    const el = e.target.closest && e.target.closest('.q-btn, button, .q-item--clickable, .q-toggle, .tile, .island, .node, .chapter-card, .world-card')
    if (el && !el.classList.contains('no-click-sound')) sfx('click')
  }, true)
}

function tone ({ f = 440, f2 = null, type = 'sine', dur = 0.15, vol = 0.3, at = 0, attack = 0.02, bus = sfxBus }) {
  const c = ensure(); if (!c || !settings || !settings.sfx) return
  const t = c.currentTime + at
  const o = c.createOscillator(); const g = c.createGain()
  o.type = type; o.frequency.setValueAtTime(f, t)
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur)
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  o.connect(g); g.connect(bus); o.start(t); o.stop(t + dur + 0.05)
}
function noise ({ dur = 0.2, vol = 0.2, at = 0, filter = 1200, q = 1, attack = 0.04 }) {
  const c = ensure(); if (!c || !settings || !settings.sfx) return
  const t = c.currentTime + at
  const len = Math.floor(c.sampleRate * dur); const buf = c.createBuffer(1, len, c.sampleRate); const d = buf.getChannelData(0)
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len)
  const src = c.createBufferSource(); src.buffer = buf
  const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = filter; bp.Q.value = q
  const g = c.createGain()
  // плавно появяване и затихване — без „пукане“
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  src.connect(bp); bp.connect(g); g.connect(sfxBus); src.start(t); src.stop(t + dur + 0.05)
}

// Всички ефекти са меки: синусоиди (без квадратни и трионни вълни), ниски честоти,
// плавно начало и затихване, тихи нива. Акордите са от пентатоника — винаги звучат приятно.
const SOUNDS = {
  click: () => tone({ f: 620, f2: 560, dur: 0.07, vol: 0.035, attack: 0.008 }),
  tick: () => tone({ f: 880, dur: 0.05, vol: 0.025, attack: 0.006 }),
  pop: () => tone({ f: 440, f2: 620, dur: 0.12, vol: 0.07, attack: 0.015 }),
  boing: () => tone({ f: 260, f2: 400, dur: 0.28, vol: 0.08, attack: 0.03 }),
  whoosh: () => noise({ dur: 0.45, vol: 0.06, filter: 600, q: 0.5, attack: 0.12 }),
  dice: () => { for (let i = 0; i < 5; i++) tone({ f: 500 + Math.random() * 200, dur: 0.06, vol: 0.03, at: i * 0.08 + Math.random() * 0.02, attack: 0.008 }) },
  land: () => tone({ f: 180, f2: 120, dur: 0.22, vol: 0.09, attack: 0.02 }),
  success: () => [523.25, 659.25, 783.99].forEach((f, i) => tone({ f, dur: 0.5, vol: 0.06, at: i * 0.11, attack: 0.03 })),
  // грешка: две тихи, ниски, слизащи ноти — подсказка, а не наказание
  error: () => { tone({ f: 392, dur: 0.22, vol: 0.05, attack: 0.03 }); tone({ f: 329.63, dur: 0.32, vol: 0.05, at: 0.14, attack: 0.03 }) },
  crystal: () => [880, 1046.5, 1318.5, 1568].forEach((f, i) => tone({ f, dur: 0.9, vol: 0.035, at: 0.2 + i * 0.1, attack: 0.04 })),
  ding: () => { tone({ f: 1046.5, dur: 1.0, vol: 0.06, attack: 0.02 }); tone({ f: 1568, dur: 0.7, vol: 0.02, attack: 0.03 }) },
  win: () => [392, 523.25, 659.25, 783.99].forEach((f, i) => tone({ f, dur: 0.6, vol: 0.05, at: i * 0.12, attack: 0.03 })),
  zap: () => tone({ f: 700, f2: 300, dur: 0.22, vol: 0.04, attack: 0.02 }),
  bubble: () => tone({ f: 380 + Math.random() * 160, f2: 640 + Math.random() * 160, dur: 0.12, vol: 0.045, attack: 0.015 })
}

/** Пусни ефект по име (тихо се игнорира, ако звукът е изключен). */
export function sfx (name) { try { SOUNDS[name] && SOUNDS[name]() } catch (e) { /* звукът не е критичен */ } }

// Тиха фонова музика: бавна смяна на акорди (пентатоника), без файлове.
function startMusic () {
  const c = ensure(); if (!c) return
  const chords = [[220, 277.18, 329.63], [196, 246.94, 293.66], [174.61, 220, 261.63], [196, 246.94, 329.63]]
  let i = 0
  const play = () => {
    if (!settings.music) { musicNodes = null; return }
    const t = c.currentTime
    chords[i % chords.length].forEach(f => {
      const o = c.createOscillator(); const g = c.createGain(); o.type = 'sine'; o.frequency.value = f
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.18, t + 2.5); g.gain.exponentialRampToValueAtTime(0.0001, t + 7.5)
      o.connect(g); g.connect(musicBus); o.start(t); o.stop(t + 8)
    })
    i++; musicNodes = setTimeout(play, 6000)
  }
  musicNodes = true; play()
}
