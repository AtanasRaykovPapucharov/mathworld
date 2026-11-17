// Регистрира офлайн режима (само в готовата версия, по https или localhost)
// и запомня поканата за инсталиране, за да я покажем като бутон в настройките.
import { ref } from 'vue'
export const installPrompt = ref(null)
export const installed = ref(false)

export default () => {
  if (typeof window === 'undefined') return
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installPrompt.value = e })
  window.addEventListener('appinstalled', () => { installed.value = true; installPrompt.value = null })
  if (process.env.PROD && 'serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    // boot-файлът може да се изпълни и след събитието load — тогава регистрираме веднага
    const reg = () => navigator.serviceWorker.register('sw.js').catch(() => {})
    if (document.readyState === 'complete') reg(); else window.addEventListener('load', reg)
  }
}
export async function promptInstall () {
  const p = installPrompt.value; if (!p) return false
  p.prompt(); const r = await p.userChoice.catch(() => null); installPrompt.value = null
  return r?.outcome === 'accepted'
}
