// Проверява, че всички формули от ключовите идеи (bg и en) се превръщат в LaTeX и KaTeX ги изобразява без грешка.
// Пускане: node scripts/formula-check.mjs
import katex from '../node_modules/katex/dist/katex.mjs'
import { texify } from '../src/composables/texify.js'
const langs = { bg: (await import('../src/i18n/bg/index.js')).default, en: (await import('../src/i18n/en/index.js')).default }
let n = 0; let bad = 0
for (const [l, m] of Object.entries(langs)) {
  for (const [id, c] of Object.entries(m.chapters)) {
    const s = c.idea?.formula; if (!s) continue
    n++
    const tex = texify(s)
    try { katex.renderToString(tex, { throwOnError: true, strict: 'ignore' }) } catch (e) { bad++; console.log(`${l}/${id}: ${s}\n  → ${tex}\n  ${e.message}`) }
  }
  // извеждания „Как се стига до формулата“
  for (const [id, steps] of Object.entries(m.derive || {})) {
    for (const [i, st] of steps.entries()) {
      n++
      const tex = texify(st.f)
      try { katex.renderToString(tex, { throwOnError: true, strict: 'ignore' }) } catch (e) { bad++; console.log(`${l}/derive.${id}[${i}]: ${st.f}\n  → ${tex}\n  ${e.message}`) }
    }
  }
}
console.log(bad ? `formulas: ${bad} errors of ${n}` : `formulas OK | ${n} checked`)
process.exit(bad ? 1 : 0)
