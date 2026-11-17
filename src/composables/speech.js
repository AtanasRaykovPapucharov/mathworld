// Четене на глас (Web Speech API). Работи без интернет с гласовете на устройството.
// Българският глас го има на повечето телефони с Android и на iOS, но не на всеки компютър.
// Гласът, скоростта и височината се избират от Настройки → Глас и език.
import { ref } from 'vue'
import { useSettings } from 'stores/settings'

export const supported = typeof window !== 'undefined' && 'speechSynthesis' in window
export const voices = ref([])
export const speakingId = ref(null)
function loadVoices () { if (supported) voices.value = window.speechSynthesis.getVoices() }
if (supported) { loadVoices(); window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices) }

/** Всички гласове на устройството за даден език, най-хубавите първи. */
export function voicesFor (lang) {
  const good = v => (/google|natural|premium|enhanced|neural/i.test(v.name) ? 0 : 1)
  return voices.value.filter(v => v.lang?.toLowerCase().startsWith(lang)).sort((a, b) => good(a) - good(b) || a.name.localeCompare(b.name))
}
function settingsSafe () { try { return useSettings() } catch (e) { return null } }

export function voiceFor (lang) {
  const list = voicesFor(lang)
  const wanted = settingsSafe()?.voiceName?.[lang]
  return (wanted && list.find(v => v.name === wanted)) || list[0] || null
}
export const canSpeak = lang => supported && !!voiceFor(lang)
/** Звукът е изключен (Mute): бутоните „Чуй“ показват това вместо да четат. */
export const isMuted = () => (settingsSafe()?.volume ?? 1) <= 0

export function stopSpeaking () { if (supported) window.speechSynthesis.cancel(); speakingId.value = null }

/** Чете текст (или масив от текстове) на глас. Повторно натискане със същия id спира четенето. */
export function speak (text, lang, { id = 'x', rate, pitch } = {}) {
  if (!supported) return false
  if (speakingId.value === id) { stopSpeaking(); return true }
  window.speechSynthesis.cancel()
  const voice = voiceFor(lang); if (!voice) return false
  const st = settingsSafe()
  if (st && st.volume <= 0) { speakingId.value = null; return false } // звукът е изключен: разказвачът мълчи
  const r = rate ?? st?.voiceRate ?? 0.95; const pi = pitch ?? st?.voicePitch ?? 1.05
  const parts = (Array.isArray(text) ? text : [text]).flatMap(t => String(t).split(/(?<=[.!?…])\s+/)).filter(Boolean)
  speakingId.value = id
  parts.forEach((p, i) => {
    // формулите се четат по-разбрано: „·“ → „по“, „/“ → „делено на“ (само за бг/ен)
    const said = p.replace(/·/g, lang === 'bg' ? ' по ' : ' times ').replace(/\s\/\s/g, lang === 'bg' ? ' делено на ' : ' divided by ').replace(/[„“"]/g, '')
    const u = new SpeechSynthesisUtterance(said)
    u.voice = voice; u.lang = voice.lang; u.rate = r; u.pitch = pi
    if (i === parts.length - 1) { u.onend = () => { if (speakingId.value === id) speakingId.value = null }; u.onerror = u.onend }
    window.speechSynthesis.speak(u)
  })
  return true
}
