// Генератор на задачи за превръщане на мерни единици.
// Връща { kind: 'conv' | 'cmp', q: величина, from, to, v, ans, tol, round, (cmp: a, b, ok) }.
import { QUANTITIES, UNITS, convert } from './units.js'

// не-метрични и редки единици: само в ниво 3
export const EXOTIC = new Set(['ang', 'inch', 'ft', 'mi', 'nmi', 'au', 'ly', 'pc', 'lb', 'oz', 'ct', 'Da', 'yr', 'wk', 'q', 'dyn', 'mmH2O', 'at', 'eV', 'keV', 'MeV',
  'Gs', 'Ci', 'radd', 'rem', 'kn', 'mph', 'gn', 'amin', 'asec', 'hp', 'mbar', 'us', 'mmHg', 'cal', 'kcal', 'kgf', 'Ohmmm2m', 'F', 'rev', 'mmoll', 'cms2', 'mmin'])
// двойки, които не си струват (огромни разлики)
const TOO_FAR = 1e9

const NICE = [1, 1.2, 1.5, 2, 2.4, 2.5, 3, 3.6, 4, 4.5, 5, 6, 7.2, 7.5, 8, 9, 12, 15, 18, 20, 24, 25, 30, 36, 40, 45, 50, 60, 72, 75, 90, 108, 120, 150, 180, 200, 250, 300, 360, 450, 500, 600, 750, 900]
const rnd = (a, r = Math.random) => a[Math.floor(r() * a.length)]
const clean = (x, sig = 4) => x !== 0 && Math.abs(Number(x.toPrecision(sig)) - x) <= Math.abs(x) * 1e-9
const inRange = (x, lvl = 3) => Math.abs(x) >= (lvl >= 3 ? 1e-4 : 1e-3) && Math.abs(x) < (lvl >= 3 ? 1e7 : 1e6)
export const unitsFor = (q, lvl) => [q.si, ...q.u].filter(u => UNITS[u] && u !== 'one' && u !== 'pct' && u !== 'dB' && (lvl >= 3 || !EXOTIC.has(u)))

function tempTask (lvl, r) {
  const pairs = [['C', 'K'], ['K', 'C']]
  if (lvl >= 3) pairs.push(['C', 'F'], ['F', 'C'])
  const [from, to] = rnd(pairs, r)
  const c = (Math.floor(r() * 31) - 8) * 5 // −40 … 110 °C
  const v = from === 'C' ? c : from === 'K' ? Math.round((c + 273.15) * 100) / 100 : c * 1.8 + 32
  return { kind: 'conv', q: 'temp', from, to, v, ans: Math.round(convert(v, from, to) * 100) / 100, tol: 0.011, round: false }
}

/** Нова задача от ниво 1–3; r е генератор на случайни числа (по подразбиране Math.random). */
export function makeTask (lvl, r = Math.random) {
  const pool = QUANTITIES.filter(q => q.lv && q.lv <= lvl && unitsFor(q, lvl).length >= 2)
  for (let tries = 0; tries < 80; tries++) {
    const q = rnd(pool, r)
    if (q.id === 'temp') { if (r() < 0.5) return tempTask(lvl, r); continue }
    const us = unitsFor(q, lvl)
    const from = rnd(us, r); const to = rnd(us.filter(u => u !== from), r)
    const ratio = UNITS[from].f / UNITS[to].f
    const far = lvl >= 3 ? TOO_FAR : 1e6
    if (ratio > far || ratio < 1 / far) continue
    // стойност: хубаво число, така че и отговорът да е в разумни граници
    const cands = []
    for (const n of NICE) for (let k = -3; k <= 4; k++) {
      const v = Number((n * 10 ** k).toPrecision(3)); const a = Number((v * ratio).toPrecision(12))
      if (v >= 0.01 && v <= 1e4 && inRange(a, lvl)) cands.push({ v, a, ok: clean(a) })
    }
    if (!cands.length) continue
    const good = cands.filter(c => c.ok)
    if (r() < 0.3 && lvl >= 1) {
      // сравнение: две стойности в различни единици
      const c = rnd(good.length ? good : cands, r)
      const f = rnd([1, 1, 1, 0.5, 2, 0.8, 1.25, 0.9, 1.1, 0.25, 4], r)
      let b = c.a * f; b = Number(b.toPrecision(2))
      if (!inRange(b) || b <= 0) continue
      const A = c.v * UNITS[from].f; const B = b * UNITS[to].f
      const ok = Math.abs(A - B) <= Math.max(A, B) * 1e-9 ? 2 : A > B ? 0 : 1
      return { kind: 'cmp', q: q.id, from, to, v: c.v, b, ok, ans: c.a }
    }
    if (good.length) { const c = rnd(good, r); return { kind: 'conv', q: q.id, from, to, v: c.v, ans: c.a, tol: 1e-6, round: false } }
    if (lvl < 2) continue
    const c = rnd(cands, r)
    return { kind: 'conv', q: q.id, from, to, v: c.v, ans: Number(c.a.toPrecision(3)), exact: c.a, tol: 0.006, round: true }
  }
  return tempTask(lvl, r)
}

/** Проверка на отговор: числото и задачата. */
export function isRight (x, task) {
  if (!Number.isFinite(x)) return false
  const a = task.exact ?? task.ans
  if (task.q === 'temp') return Math.abs(x - a) <= task.tol
  return Math.abs(x - a) <= Math.abs(a) * task.tol + 1e-12
}
