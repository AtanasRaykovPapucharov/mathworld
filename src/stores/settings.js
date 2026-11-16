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
  watch([volume, sfx, music, clicks], () => {
    try { localStorage.setItem(KEY, JSON.stringify({ volume: volume.value, sfx: sfx.value, music: music.value, clicks: clicks.value })) } catch (e) { /* ignore */ }
  })
  return { volume, sfx, music, clicks }
})
