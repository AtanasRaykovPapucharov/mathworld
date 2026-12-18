// Офлайн режим на Атласа. След `npm run build` скриптът scripts/sw-precache.mjs попълва списъка с всички
// файлове, така че при първото посещение приложението се запазва изцяло. Без него кешира каквото е отворено.
const VERSION = '__VERSION__'
const PRECACHE = /*__FILES__*/[]
const CACHE = 'atlas-' + VERSION

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE)
    // по един файл — ако някой липсва, останалите пак се запазват
    // при „Пестене на данни“ (телефон с мобилни данни) сваляме само началната страница; останалото се пази при отваряне
    const saveData = !!(self.navigator && self.navigator.connection && self.navigator.connection.saveData)
    const list = saveData ? ['./', './index.html'] : ['./', './index.html', ...PRECACHE]
    await Promise.all(list.map(u => c.add(u).catch(() => null)))
    await self.skipWaiting()
  })())
})
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('atlas-') && k !== CACHE) await caches.delete(k)
    await self.clients.claim()
  })())
})
self.addEventListener('fetch', e => {
  const req = e.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  if (url.pathname.includes('/media/')) return // видеото се зарежда на части направо от мрежата
  if (url.origin !== self.location.origin) return // картите (OpenStreetMap) и външните линкове — само онлайн
  // страницата: първо мрежата (за нова версия), без мрежа — запазената
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put('./index.html', copy)); return r }).catch(() => caches.match('./index.html')))
    return
  }
  // файловете имат хеш в името — първо кешът, после мрежата (и се запазват)
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
    if (r.ok && r.type === 'basic') { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)) }
    return r
  })))
})
