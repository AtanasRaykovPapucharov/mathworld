import { createI18n } from 'vue-i18n'
import { Quasar } from 'quasar'
import langBg from 'quasar/lang/bg.js'
import langEn from 'quasar/lang/en-US.js'
// Зареждаме само текстовете на избрания език (всеки език е отделен файл); другият се зарежда при смяна.
const LOADERS = { bg: () => import('src/i18n/bg/index.js'), en: () => import('src/i18n/en/index.js') }
const loaded = new Set()
async function loadLocale (loc) {
  if (loaded.has(loc)) return
  const m = await LOADERS[loc]()
  i18n.global.setLocaleMessage(loc, m.default); loaded.add(loc)
}

const STORAGE_KEY = 'atlas.locale'

function initialLocale () {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved && LOADERS[saved]) return saved
  } catch (e) { /* storage blocked */ }
  return 'bg' // по подразбиране винаги български; изборът се пази в localStorage
}

export const i18n = createI18n({
  legacy: false,
  globalInjection: true,
  locale: initialLocale(),
  fallbackLocale: 'bg',
  missingWarn: false,
  fallbackWarn: false,
  messages: {}
})

/** <html lang>, заглавието в раздела на браузъра и описанието според езика */
function applyHead (loc) {
  document.documentElement.setAttribute('lang', loc)
  const t = i18n.global.t
  document.title = t('app.title')
  const desc = document.querySelector('meta[name="description"]')
  if (desc) desc.setAttribute('content', t('app.subtitle'))
}

/** Смяна на езика: vue-i18n + Quasar language pack + <html lang> + <title> + localStorage */
export async function setLocale (loc) {
  await loadLocale(loc)
  i18n.global.locale.value = loc
  try { localStorage.setItem(STORAGE_KEY, loc) } catch (e) { /* ignore */ }
  applyHead(loc)
  Quasar.lang.set(loc === 'en' ? langEn : langBg)
}

// Текстовете започват да се свалят веднага щом се зареди този файл (Quasar внася всички boot файлове
// наведнъж), а не чак след като Game Book Hub (boot/gbh.js) провери връзката – стартът е по-бърз.
const early = loadLocale(i18n.global.locale.value).catch(() => null)

export default async ({ app }) => {
  await early
  await loadLocale(i18n.global.locale.value)
  app.use(i18n)
  applyHead(i18n.global.locale.value)
  Quasar.lang.set(i18n.global.locale.value === 'en' ? langEn : langBg)
}
