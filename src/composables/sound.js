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
  master = ctx.createGain(); master.connect(ctx.destination)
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

function tone ({ f = 440, f2 = null, type = 'sine', dur = 0.15, vol = 0.3, at = 0, attack = 0.005, bus = sfxBus }) {
  const c = ensure(); if (!c || !settings || !settings.sfx) return
  const t = c.currentTime + at
  const o = c.createOscillator(); const g = c.createGain()
  o.type = type; o.frequency.setValueAtTime(f, t)
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur)
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  o.connect(g); g.connect(bus); o.start(t); o.stop(t + dur + 0.05)
}
function noise ({ dur = 0.2, vol = 0.2, at = 0, filter = 1200, q = 1 }) {
  const c = ensure(); if (!c || !settings || !settings.sfx) return
  const t = c.currentTime + at
  const len = Math.floor(c.sampleRate * dur); const buf = c.createBuffer(1, len, c.sampleRate); const d = buf.getChannelData(0)
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len)
  const src = c.createBufferSource(); src.buffer = buf
  const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = filter; bp.Q.value = q
  const g = c.createGain(); g.gain.value = vol
  src.connect(bp); bp.connect(g); g.connect(sfxBus); src.start(t)
}

const SOUNDS = {
  click: () => tone({ f: 1400, f2: 900, type: 'triangle', dur: 0.05, vol: 0.08 }),
  tick: () => tone({ f: 2200, type: 'square', dur: 0.025, vol: 0.04 }),
  pop: () => tone({ f: 500, f2: 900, type: 'sine', dur: 0.09, vol: 0.18 }),
  boing: () => tone({ f: 220, f2: 520, type: 'sine', dur: 0.22, vol: 0.2 }),
  whoosh: () => noise({ dur: 0.35, vol: 0.25, filter: 900, q: 0.6 }),
  dice: () => { for (let i = 0; i < 6; i++) noise({ dur: 0.05, vol: 0.35, at: i * 0.07 + Math.random() * 0.03, filter: 2500 + Math.random() * 1500, q: 4 }) },
  land: () => { tone({ f: 160, f2: 80, type: 'sine', dur: 0.15, vol: 0.35 }); noise({ dur: 0.08, vol: 0.2, filter: 3000, q: 3 }) },
  success: () => [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone({ f, type: 'triangle', dur: 0.35, vol: 0.18, at: i * 0.09 })),
  error: () => { tone({ f: 220, f2: 180, type: 'sawtooth', dur: 0.22, vol: 0.08 }); tone({ f: 233, f2: 190, type: 'sawtooth', dur: 0.22, vol: 0.06 }) },
  crystal: () => [1318.5, 1567.98, 2093, 2637, 3136].forEach((f, i) => tone({ f, type: 'sine', dur: 0.6, vol: 0.12, at: 0.25 + i * 0.07 })),
  ding: () => { tone({ f: 1760, type: 'sine', dur: 0.8, vol: 0.18 }); tone({ f: 2640, type: 'sine', dur: 0.5, vol: 0.06 }) },
  win: () => [392, 523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone({ f, type: 'square', dur: 0.18, vol: 0.06, at: i * 0.08 })),
  zap: () => tone({ f: 1800, f2: 200, type: 'sawtooth', dur: 0.18, vol: 0.06 }),
  bubble: () => tone({ f: 300 + Math.random() * 300, f2: 900 + Math.random() * 300, type: 'sine', dur: 0.08, vol: 0.12 })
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
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.25, t + 2); g.gain.exponentialRampToValueAtTime(0.0001, t + 7.5)
      o.connect(g); g.connect(musicBus); o.start(t); o.stop(t + 8)
    })
    i++; musicNodes = setTimeout(play, 6000)
  }
  musicNodes = true; play()
}
