// Бързи въпроси с избор от 4 отговора за мини-игрите в Аркадата, според класа (1–12).
// Въпросите са записани с математически знаци, затова се четат еднакво на български и английски.
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1))
const pick = arr => arr[R(0, arr.length - 1)]
const shuffle = arr => arr.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(x => x[1])

// числови отговори: правдоподобни грешни варианти около верния
function numeric (q, ans, { near = [1, 2, 10], neg = false, extra = [] } = {}) {
  const set = new Set([ans]); const wrong = []
  for (const w of extra) if (Number.isFinite(w) && !set.has(w) && (neg || w >= 0)) { set.add(w); wrong.push(w) }
  let guard = 0
  while (wrong.length < 3 && guard++ < 60) {
    const d = pick(near) * (Math.random() < 0.5 ? -1 : 1)
    const w = Math.round((ans + d) * 100) / 100
    if (!set.has(w) && (neg || w >= 0)) { set.add(w); wrong.push(w) }
  }
  while (wrong.length < 3) { const w = ans + wrong.length + 3; set.add(w); wrong.push(w) }
  return { q, ans, opts: shuffle([ans, ...wrong.slice(0, 3)]) }
}
// текстови отговори: готов списък с грешни варианти
const textual = (q, ans, wrong) => ({ q, ans, opts: shuffle([ans, ...shuffle(wrong).slice(0, 3)]) })

const LEVELS = {
  1: () => { if (Math.random() < 0.5) { const a = R(1, 9); const b = R(1, 9); return numeric(`${a} + ${b}`, a + b, { near: [1, 2] }) } const a = R(5, 18); const b = R(1, a); return numeric(`${a} − ${b}`, a - b, { near: [1, 2] }) },
  2: () => {
    const k = R(0, 2)
    if (k === 0) { const a = R(11, 59); const b = R(10, 40); return numeric(`${a} + ${b}`, a + b) }
    if (k === 1) { const a = R(30, 99); const b = R(11, a - 5); return numeric(`${a} − ${b}`, a - b) }
    const a = pick([2, 5, 10]); const b = R(2, 10); return numeric(`${a} × ${b}`, a * b, { near: [a, 1] })
  },
  3: () => {
    const k = R(0, 2)
    if (k === 0) { const a = R(3, 10); const b = R(3, 10); return numeric(`${a} × ${b}`, a * b, { near: [a, b, 1] }) }
    if (k === 1) { const b = R(2, 10); const c = R(2, 10); return numeric(`${b * c} : ${b}`, c, { near: [1, 2] }) }
    const a = R(12, 60) * 10; const b = R(5, 30) * 10; return numeric(`${a} + ${b}`, a + b, { near: [10, 100] })
  },
  4: () => {
    const k = R(0, 3)
    if (k === 0) { const a = R(12, 45); const b = R(3, 9); return numeric(`${a} × ${b}`, a * b, { near: [b, 10, 1] }) }
    if (k === 1) { const b = R(3, 9); const c = R(12, 40); return numeric(`${b * c} : ${b}`, c, { near: [1, 2, 10] }) }
    if (k === 2) { const n = R(2, 12) * 4; const [f, v] = pick([['½', n / 2], ['¼', n / 4]]); return numeric(`${f} · ${n}`, v, { near: [1, 2, v] }) }
    const a = R(2, 9); const b = R(2, 9); const c = R(2, 9); return numeric(`${a} + ${b} × ${c}`, a + b * c, { extra: [(a + b) * c] })
  },
  5: () => {
    const k = R(0, 3)
    if (k === 0) { const a = R(11, 49) / 10; const b = R(11, 49) / 10; const s = Math.round((a + b) * 10) / 10; return numeric(`${dec(a)} + ${dec(b)}`, s, { near: [0.1, 1, 0.2] }) }
    if (k === 1) { const p = pick([10, 20, 25, 50]); const n = R(2, 20) * 20; return numeric(`${p}% · ${n}`, (p * n) / 100, { near: [5, 10, 2] }) }
    if (k === 2) { const d = pick([3, 4, 5]); const m = R(1, d - 1); const n = d * R(2, 8); return numeric(`${m}/${d} · ${n}`, (m * n) / d, { near: [1, 2, n / d] }) }
    const a = R(3, 15); const b = R(2, 12); return numeric(`▭ ${a} × ${b} → S = ?`, a * b, { extra: [2 * (a + b)] })
  },
  6: () => {
    const k = R(0, 2)
    if (k === 0) { const a = R(5, 20); const b = R(2, 15); return numeric(`−${a} + ${b}`, b - a, { neg: true, near: [1, 2], extra: [a - b, -(a + b)] }) }
    if (k === 1) { const a = R(2, 9); const b = R(2, 9); const c = a * R(2, 6); return numeric(`${a} : ${b} = ${c} : x → x = ?`, (b * c) / a, { near: [1, 2, b] }) }
    const p = pick([10, 20, 50]); const n = R(2, 10) * 10; return numeric(`${n} · (1 + ${p}%)`, n + (n * p) / 100, { near: [n * p / 200, 10, 5] })
  },
  7: () => {
    const k = R(0, 2)
    if (k === 0) { const a = R(2, 5); const n = R(2, 4); return numeric(`${a}${sup(n)}`, a ** n, { extra: [a * n, a ** (n - 1)] }) }
    if (k === 1) { const a = R(2, 7); const x = R(1, 9); const b = R(1, 15); return numeric(`${a}x + ${b} = ${a * x + b} → x = ?`, x, { near: [1, 2] }) }
    const A = R(30, 80); const B = R(30, 90); return numeric(`∠A = ${A}°, ∠B = ${B}° → ∠C = ?`, 180 - A - B, { near: [10, 5], extra: [360 - A - B] })
  },
  8: () => {
    const k = R(0, 2)
    if (k === 0) { const n = R(4, 20); return numeric(`√${n * n}`, n, { near: [1, 2] }) }
    if (k === 1) { const [a, b, c] = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15]]); return numeric(`a = ${a}, b = ${b} → c = ?`, c, { extra: [a + b] }) }
    const a = R(1, 6); const b = R(1, 6); return numeric(`(${a} + ${b})²`, (a + b) ** 2, { extra: [a * a + b * b] })
  },
  9: () => {
    const k = R(0, 2)
    if (k === 0) { const p = R(1, 7); const q = R(p + 1, 9); return numeric(`x² − ${p + q}x + ${p * q} = 0 → x₂ = ? (x₂ > x₁)`, q, { extra: [p, p + q, p * q] }) }
    if (k === 1) { const a = R(1, 5); const d = R(2, 5); const n = R(5, 10); return numeric(`a₁ = ${a}, d = ${d} → a${sub(n)} = ?`, a + (n - 1) * d, { extra: [a + n * d] }) }
    const a = R(2, 9); return numeric(`f(x) = x² − ${a} → f(${a}) = ?`, a * a - a, { extra: [a * a + a, 0] })
  },
  10: () => {
    const k = R(0, 2)
    if (k === 0) { const n = R(2, 10); return numeric(`log₂ ${2 ** n}`, n, { near: [1, 2] }) }
    if (k === 1) { const n = R(1, 5); return numeric(`log₁₀ ${10 ** n}`, n, { near: [1] }) }
    const [ang, val] = pick([['sin 30°', '½'], ['cos 60°', '½'], ['sin 90°', '1'], ['cos 0°', '1'], [LOCALE === 'en' ? 'tan 45°' : 'tg 45°', '1'], ['sin 0°', '0'], ['cos 90°', '0']])
    return textual(ang, val, ['½', '1', '0', '√2/2', '√3/2', '2'].filter(x => x !== val))
  },
  11: () => {
    const k = R(0, 2)
    if (k === 0) { const n = R(2, 4); const a = R(1, 3); return numeric(`(x${sup(n)})′, x = ${a}`, n * a ** (n - 1), { extra: [a ** n, n * a ** n] }) }
    if (k === 1) { const n = R(4, 10); return numeric(`C(${n}, 2)`, (n * (n - 1)) / 2, { extra: [n * (n - 1), n * 2] }) }
    const a = R(1, 3); const q = R(2, 3); const n = R(3, 5); return numeric(`b₁ = ${a}, q = ${q} → b${sub(n)} = ?`, a * q ** (n - 1), { extra: [a * q ** n] })
  },
  12: () => {
    const k = R(0, 2)
    if (k === 0) { const a = R(2, 9); return numeric(`∫₀${sup(a)} 2x dx`, a * a, { extra: [2 * a, a * a * 2] }) }
    if (k === 1) { const [a, b, c] = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 6, 10]]); return numeric(`|${a} + ${b}i|`, c, { extra: [a + b] }) }
    const a = R(2, 9); return numeric(`lim (x→${a}) (x² − ${a * a}) / (x − ${a})`, 2 * a, { extra: [a, 0] })
  }
}
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹'; const SUB = '₀₁₂₃₄₅₆₇₈₉'
function sup (n) { return String(n).split('').map(c => SUP[c]).join('') }
function sub (n) { return String(n).split('').map(c => SUB[c]).join('') }
let LOCALE = 'bg'
function dec (v) { return LOCALE === 'en' ? String(v) : String(v).replace('.', ',') }

// клас → ниво: най-често от самия клас, понякога от по-долните (преговор). 0 = „друг“ → смесено 4–9.
export function quizQuestion (grade, locale = 'bg') {
  LOCALE = locale
  const g = grade === 0 ? R(4, 9) : Math.max(1, Math.min(12, grade || 4))
  const lvl = Math.random() < 0.6 ? g : R(Math.max(1, g - 3), g)
  const q = LEVELS[lvl]()
  const show = v => (typeof v === 'number' ? (locale === 'en' ? String(v) : String(v).replace('.', ',').replace('-', '−')) : v)
  return { q: q.q, level: lvl, opts: q.opts.map(show), correct: q.opts.indexOf(q.ans), ans: show(q.ans) }
}
// израз и стойност за играта „Двойки“ (само числови въпроси)
export function quizPair (grade, locale = 'bg') {
  for (let i = 0; i < 20; i++) { const q = quizQuestion(grade, locale); if (!/[=?→]/.test(q.q)) return q }
  return quizQuestion(1, locale)
}
