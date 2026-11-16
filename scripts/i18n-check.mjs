// Проверка на преводите: всички глави, всички ключове от .vue файловете, компилиране на съобщенията.
// Пускане: node scripts/i18n-check.mjs
import fs from 'node:fs'
import path from 'node:path'
import { createI18n } from 'vue-i18n'
import bg from '../src/i18n/bg/index.js'
import en from '../src/i18n/en/index.js'
import { ALL_CHAPTERS, WORLDS } from '../src/data/worlds.js'

const get = (o, k) => k.split('.').reduce((a, p) => (a == null ? a : a[p]), o)
const errors = []
const need = []
WORLDS.forEach(w => ['name', 'tagline', 'desc'].forEach(k => need.push(`worlds.${w.id}.${k}`)))
ALL_CHAPTERS.forEach(c => {
  ;['title', 'story', 'choice.a', 'choice.b', 'choice.ra', 'choice.rb', 'sim', 'idea.title', 'idea.text', 'idea.formula', 'challenge.q', 'challenge.hint', 'outro'].forEach(k => need.push(`chapters.${c.id}.${k}`))
})
// ключове от кода
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)])
for (const f of walk('src').filter(f => f.endsWith('.vue'))) {
  const s = fs.readFileSync(f, 'utf8')
  for (const m of s.matchAll(/(?<![\w.])\$?t\('([a-zA-Z0-9_.]+)'/g)) if (!m[1].endsWith('.') && m[1].includes('.')) need.push(m[1])
  for (const m of s.matchAll(/\$t\('(sims\.[a-zA-Z]+\.)' \+ ([a-z.]+)/g)) need.push(m[1] + '*')
}
for (const [name, msgs] of [['bg', bg], ['en', en]]) {
  for (const k of new Set(need)) {
    if (k.endsWith('*')) continue
    if (get(msgs, k) === undefined) errors.push(`${name}: missing ${k}`)
  }
}
// компилиране
const i18n = createI18n({ legacy: false, locale: 'bg', messages: { bg, en }, missingWarn: false, fallbackWarn: false, warnHtmlMessage: false })
const flat = (o, p = '') => Object.entries(o).flatMap(([k, v]) => typeof v === 'object' && !Array.isArray(v) ? flat(v, p + k + '.') : [[p + k, v]])
const origErr = console.error; const origWarn = console.warn
let compileIssues = 0
console.error = (...a) => { compileIssues++; errors.push('compile: ' + a.join(' ').slice(0, 160)) }
console.warn = (...a) => { compileIssues++; errors.push('warn: ' + a.join(' ').slice(0, 160)) }
for (const loc of ['bg', 'en']) {
  i18n.global.locale.value = loc
  for (const [k, v] of flat(loc === 'bg' ? bg : en)) {
    try { if (Array.isArray(v)) v.forEach((_, i) => i18n.global.t(`${k}.${i}`, { a: 1, b: 2, n: 3 })); else i18n.global.t(k, { a: 1, b: 2, c: 3, d: 4, n: 5, k: 6, x: 7, f: 'f', h: 1, t: 2, u: 3, p: 4, s: 5, S: 6, r: 1, V: 2, m: 3, m1: 1, d1: 2, m2: 3, U: 4, R: 5, v: 6, L: 7, list: 'x', title: 'T', done: 1, total: 2 }) } catch (e) { errors.push(`${loc} ${k}: ${e.message}`) }
  }
}
console.error = origErr; console.warn = origWarn
console.log(errors.length ? errors.join('\n') : 'i18n OK', '| keys checked:', new Set(need).size)
