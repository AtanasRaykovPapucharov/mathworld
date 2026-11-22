import { defineStore } from 'pinia'
import { ref, watch } from 'vue'

const KEY = 'atlas.settings.v1'
function load () { try { return JSON.parse(localStorage.getItem(KEY)) || {} } catch (e) { return {} } }

/** Настройки: звук, музика, анимации. */
export const useSettings = defineStore('settings', () => {
  const s = load()
  const volume = ref(s.volume ?? 0.3) // 0..1
  const sfx = ref(s.sfx ?? true) // звукови ефекти
  const music = ref(s.music ?? false) // тиха фонова музика
  const clicks = ref(s.clicks ?? true) // звук при натискане на бутони
  const bigText = ref(!!s.bigText) // по-едър текст (за проектор или малки читатели)
  const calm = ref(s.calm ?? null) // по-малко движение; null = както е настроено в устройството
  const readAloud = ref(s.readAloud ?? null) // четене на историите на глас; null = само за 1.–2. клас
  const voiceRate = ref(s.voiceRate ?? 0.95)
  const voicePitch = ref(s.voicePitch ?? 1.05)
  const lesson = ref(!!s.lesson) // режим „Урок“: без награди и изскачащи прозорци, по-едър текст, таймер
  const readable = ref(!!s.readable) // по-раздалечени букви, думи и редове
  const contrast = ref(!!s.contrast) // по-висок контраст
  const voiceName = ref(s.voiceName || {}) // избраният глас за всеки език: { bg: 'име', en: 'име' }; празно = автоматично
  watch(volume, v => { if (v <= 0 && typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel() })
  // при сила 0% ефектите и звукът при натискане се изключват; при връщане на звука се връщат както са били
  let saved = s.savedFx || null
  if (volume.value <= 0) { sfx.value = false; clicks.value = false }
  watch(volume, (v, old) => {
    if (v <= 0 && old > 0) { saved = { sfx: sfx.value, clicks: clicks.value }; sfx.value = false; clicks.value = false }
    else if (v > 0 && old <= 0) { sfx.value = saved ? saved.sfx : true; clicks.value = saved ? saved.clicks : true; saved = null }
  })
  // ако ефект се включи ръчно при 0%, връщаме и силата на звука
  watch([sfx, clicks], ([a, b]) => { if ((a || b) && volume.value <= 0) { saved = null; volume.value = 0.3 } })
  watch([volume, sfx, music, clicks, bigText, calm, readAloud, voiceRate, voicePitch, voiceName, lesson, readable, contrast], () => {
    try { localStorage.setItem(KEY, JSON.stringify({ volume: volume.value, sfx: sfx.value, music: music.value, clicks: clicks.value, bigText: bigText.value, calm: calm.value, readAloud: readAloud.value, voiceRate: voiceRate.value, voicePitch: voicePitch.value, voiceName: voiceName.value, lesson: lesson.value, readable: readable.value, contrast: contrast.value, savedFx: saved })) } catch (e) { /* ignore */ }
  })
  return { lesson, readable, contrast, volume, sfx, music, clicks, bigText, calm, readAloud, voiceRate, voicePitch, voiceName }
})
