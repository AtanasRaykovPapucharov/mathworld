// Четене на глас (Web Speech API). Работи без интернет с гласовете на устройството.
// Българският глас го има на повечето телефони с Android и на iOS, но не на всеки компютър.
import { ref } from 'vue'

const supported = typeof window !== 'undefined' && 'speechSynthesis' in window
const voices = ref([])
export const speakingId = ref(null)
function loadVoices () { if (supported) voices.value = window.speechSynthesis.getVoices() }
if (supported) { loadVoices(); window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices) }

export function voiceFor (lang) {
  const list = voices.value
  return list.find(v => v.lang?.toLowerCase().startsWith(lang) && /google|natural|premium|enhanced/i.test(v.name)) ||
    list.find(v => v.lang?.toLowerCase().startsWith(lang)) || null
}
export const canSpeak = lang => supported && !!voiceFor(lang)

export function stopSpeaking () { if (supported) window.speechSynthesis.cancel(); speakingId.value = null }

/** Чете текст (или масив от текстове) на глас. Повторно натискане със същия id спира четенето. */
export function speak (text, lang, { id = 'x', rate = 0.95 } = {}) {
  if (!supported) return false
  if (speakingId.value === id) { stopSpeaking(); return true }
  window.speechSynthesis.cancel()
  const voice = voiceFor(lang); if (!voice) return false
  const parts = (Array.isArray(text) ? text : [text]).flatMap(t => String(t).split(/(?<=[.!?…])\s+/)).filter(Boolean)
  speakingId.value = id
  parts.forEach((p, i) => {
    // формулите се четат по-разбрано: „·“ → „по“, „/“ → „делено на“ (само за бг/ен)
    const said = p.replace(/·/g, lang === 'bg' ? ' по ' : ' times ').replace(/\s\/\s/g, lang === 'bg' ? ' делено на ' : ' divided by ').replace(/[„“"]/g, '')
    const u = new SpeechSynthesisUtterance(said)
    u.voice = voice; u.lang = voice.lang; u.rate = rate; u.pitch = 1.05
    if (i === parts.length - 1) { u.onend = () => { if (speakingId.value === id) speakingId.value = null }; u.onerror = u.onend }
    window.speechSynthesis.speak(u)
  })
  return true
}
