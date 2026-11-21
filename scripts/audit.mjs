// Мобилна проверка на готовия сайт (dist/spa): отваря страниците на телефонен екран (360 px)
// и търси елементи, които излизат извън екрана, и грешки в JavaScript.
// Пускане: npm run build && npm run audit          (само основните страници)
//          npm run audit -- --all                  (и всички глави)
// Браузър: CHROME_PATH=/път/до/chrome (по подразбиране /usr/bin/google-chrome)
import http from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, join, normalize } from 'node:path'
import { chromium } from 'playwright-core'
import { ALL_CHAPTERS } from '../src/data/worlds.js'

const ROOT = new URL('../dist/spa/', import.meta.url).pathname
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' }
const server = http.createServer(async (req, res) => {
  const p = normalize(decodeURIComponent(req.url.split('?')[0])).replace(/^(\.\.[/\\])+/, '')
  const f = p === '/' || p === '\\' ? 'index.html' : p
  try { const body = await readFile(join(ROOT, f)); res.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream' }); res.end(body) } catch { res.writeHead(404); res.end() }
})
await new Promise(r => server.listen(0, r))
const BASE = `http://localhost:${server.address().port}/#`

const ROUTES = ['/', '/atlas', '/path', '/quick', '/lab', '/sensors', ...['sound', 'compass', 'level', 'gyro', 'light', 'gps', 'tone', 'pend', 'sky'].map(t => `/sensors?tab=${t}`),
  '/experiments', '/notebook', '/arcade', '/album', '/scientists', '/nobel', '/map', '/films', '/profile', '/shop', '/formulas', '/report', '/teachers', '/finale',
  '/world/numbers', '/world/numbers/abacus', '/world/numbers/boss', '/c/garden?d=3,4&n=Test']
if (process.argv.includes('--all')) for (const c of ALL_CHAPTERS) ROUTES.push(`/world/${c.worldId}/${c.id}`)

const OVERFLOW = `() => {
  const W = document.documentElement.clientWidth; const out = []
  for (const el of document.querySelectorAll('body *')) {
    if (el.closest('.q-drawer, .q-tooltip, .q-notifications')) continue
    const r = el.getBoundingClientRect(); if (!r.width || !r.height) continue
    if (r.right > W + 1 || r.left < -1) {
      let p = el.parentElement; let clipped = false
      while (p && p !== document.body) { const s = getComputedStyle(p); if (/(hidden|auto|scroll|clip)/.test(s.overflowX)) { const pr = p.getBoundingClientRect(); if (pr.right <= W + 1 && pr.left >= -1) { clipped = true; break } } p = p.parentElement }
      if (!clipped) out.push(el.tagName + (typeof el.className === 'string' && el.className ? '.' + el.className.split(' ').slice(0, 2).join('.') : ''))
    }
  }
  return out.slice(0, 3)
}`

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const ctx = await browser.newContext({ viewport: { width: 360, height: 740 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })
await ctx.addInitScript(() => localStorage.setItem('atlas.progress.v1', JSON.stringify({ done: {}, prologueSeen: true, freeMode: true })))
const page = await ctx.newPage()
let errors = []; page.on('pageerror', e => errors.push(String(e)))
let bad = 0
for (const r of ROUTES) {
  errors = []
  await page.goto(BASE + r); await page.waitForTimeout(1500)
  const over = await page.evaluate(`(${OVERFLOW})()`)
  if (over.length || errors.length) { bad++; console.log('✗', r, over.join(' '), errors.slice(0, 2).join(' | ')) }
}
console.log(bad ? `audit: ${bad} of ${ROUTES.length} pages have problems` : `audit OK | ${ROUTES.length} pages`)
await browser.close(); server.close()
process.exit(bad ? 1 : 0)
