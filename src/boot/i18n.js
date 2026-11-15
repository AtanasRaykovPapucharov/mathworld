import { createI18n } from 'vue-i18n'
import { Quasar } from 'quasar'
import langBg from 'quasar/lang/bg.js'
import langEn from 'quasar/lang/en-US.js'
import messages from 'src/i18n'

const STORAGE_KEY = 'atlas.locale'

function initialLocale () {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved && messages[saved]) return saved
  } catch (e) { /* storage blocked */ }
  const nav = (navigator.language || 'bg').slice(0, 2)
  return nav === 'en' ? 'en' : 'bg'
}

export const i18n = createI18n({
  legacy: false,
  globalInjection: true,
  locale: initialLocale(),
  fallbackLocale: 'bg',
  messages
})

/** Смяна на езика: vue-i18n + Quasar language pack + <html lang> + localStorage */
export function setLocale (loc) {
  i18n.global.locale.value = loc
  try { localStorage.setItem(STORAGE_KEY, loc) } catch (e) { /* ignore */ }
  document.documentElement.setAttribute('lang', loc)
  Quasar.lang.set(loc === 'en' ? langEn : langBg)
}

export default ({ app }) => {
  app.use(i18n)
  document.documentElement.setAttribute('lang', i18n.global.locale.value)
  Quasar.lang.set(i18n.global.locale.value === 'en' ? langEn : langBg)
}
