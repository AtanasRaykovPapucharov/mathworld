// След `quasar build`: записва в dist/spa/sw.js списъка с всички файлове и версия (хеш от съдържанието),
// за да може приложението да работи изцяло без интернет след първото отваряне.
import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { createHash } from 'node:crypto'

const ROOT = 'dist/spa'
const files = []
const walk = d => { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else files.push(p) } }
walk(ROOT)
const list = files.map(p => relative(ROOT, p).split('\\').join('/'))// .woff са само резерва за много стари браузъри (всички днешни ползват .woff2) – не ги сваляме предварително (~0,9 MB по-малко)
  .filter(f => f !== 'sw.js' && !f.endsWith('.map') && !f.startsWith('media/') && !f.endsWith('.woff')).sort()
const hash = createHash('sha1'); for (const f of list) hash.update(f).update(readFileSync(join(ROOT, f)))
const version = hash.digest('hex').slice(0, 10)
const swPath = join(ROOT, 'sw.js')
const sw = readFileSync(swPath, 'utf8').replace("'__VERSION__'", JSON.stringify(version)).replace('/*__FILES__*/[]', JSON.stringify(list.map(f => './' + f)))
writeFileSync(swPath, sw)
console.log(`sw.js: ${list.length} файла, версия ${version}`)
