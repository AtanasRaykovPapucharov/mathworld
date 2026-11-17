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
  watch([volume, sfx, music, clicks, bigText, calm, readAloud, voiceRate], () => {
    try { localStorage.setItem(KEY, JSON.stringify({ volume: volume.value, sfx: sfx.value, music: music.value, clicks: clicks.value, bigText: bigText.value, calm: calm.value, readAloud: readAloud.value, voiceRate: voiceRate.value })) } catch (e) { /* ignore */ }
  })
  return { volume, sfx, music, clicks, bigText, calm, readAloud, voiceRate }
})
