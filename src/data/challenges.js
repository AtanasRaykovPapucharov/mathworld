// Генератори на изпитания. Заровете (d1, d2 ∈ 1..6) определят числата
// всяко хвърляне дава ново, но равностойно изпитание.
// Всеки генератор връща:
//   { type: 'number' | 'choice', params, answer, tol?, choices?, solution }
// solution е математически запис (без думи) еднакъв за двата езика.

const M = '−' // истински знак минус
const fmt = n => (n < 0 ? M + Math.abs(n) : String(n))
const par = n => (n < 0 ? `(${fmt(n)})` : String(n))
const signed = n => (n < 0 ? `${M}${Math.abs(n)}` : `+${n}`)
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a))
const lcm = (a, b) => (a * b) / gcd(a, b)

export function linearStr (k, b) {
  let s = 'y = '
  if (k === 0) return s + fmt(b)
  s += k === 1 ? 'x' : k === -1 ? `${M}x` : `${fmt(k)}x`
  if (b > 0) s += ` + ${b}`
  if (b < 0) s += ` ${M} ${Math.abs(b)}`
  return s
}

export function factorize (n) {
  const f = []
  let m = n
  for (let p = 2; p * p <= m; p++) while (m % p === 0) { f.push(p); m /= p }
  if (m > 1) f.push(m)
  return f
}

export const CHALLENGES = {
  harbor (d1, d2) {
    const a = d1 - 4
    const b = (d2 % 2 === 0 ? 1 : -1) * (d2 + 2)
    const ans = a + b
    return { type: 'number', params: { a: fmt(a), b: signed(b) }, answer: ans, solution: `${fmt(a)} + ${par(b)} = ${fmt(ans)}` }
  },

  bakery (d1, d2) {
    const b = d1 + 1; const d = d2 + 1
    const a = 1 + ((d1 + d2) % (b - 1))
    const c = 1 + ((d1 * 3 + d2) % (d - 1))
    const L = lcm(b, d)
    const left = a * (L / b); const right = c * (L / d)
    const answer = left > right ? 0 : left < right ? 1 : 2
    return {
      type: 'choice',
      params: { a, b, c, d },
      choices: [{ text: `${a}/${b}` }, { text: `${c}/${d}` }, { key: 'ui.equal' }],
      answer,
      solution: `${a}/${b} = ${left}/${L},  ${c}/${d} = ${right}/${L}`
    }
  },

  sieve (d1, d2) {
    const primes = [11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97]
    const fakes = [21, 27, 33, 39, 49, 51, 57, 63, 69, 77, 81, 87, 91, 93]
    const p = primes[(d1 * 7 + d2 * 3) % primes.length]
    const picks = []
    let i = d1 * d2
    while (picks.length < 3) { const f = fakes[i % fakes.length]; if (!picks.includes(f)) picks.push(f); i += 5 }
    const pos = (d1 + d2) % 4
    const nums = [...picks]; nums.splice(pos, 0, p)
    return {
      type: 'choice',
      params: {},
      choices: nums.map(n => ({ text: String(n) })),
      answer: pos,
      solution: picks.map(n => `${n} = ${factorize(n).join('·')}`).join(';  ')
    }
  },

  scales (d1, d2) {
    const a = (d1 % 3) + 2; const x = d2; const b = ((d1 + d2) % 7) + 1; const c = a * x + b
    return { type: 'number', params: { a, b, c }, answer: x, solution: `${a}x + ${b} = ${c}  →  ${a}x = ${c - b}  →  x = ${x}` }
  },

  machine (d1, d2) {
    const k = [-2, -1, 1, 2, 3, -3][d1 - 1]; const b = d2 - 3; const x = ((d1 + d2) % 5) - 1
    const y = k * x + b
    return { type: 'number', params: { f: linearStr(k, b), x: fmt(x) }, answer: y, solution: `y = ${par(k)}·${par(x)} + ${par(b)} = ${fmt(y)}` }
  },

  garden (d1, d2) {
    const a = d1; const b = d2; const s = (a + b) ** 2
    return { type: 'number', params: { a, b }, answer: 2 * a * b, solution: `(${a}+${b})² − ${a}² − ${b}² = ${s} − ${a * a} − ${b * b} = ${2 * a * b} = 2·${a}·${b}` }
  },

  meadow (d1, d2) {
    const a = 25 + d1 * 10; const b = 15 + d2 * 10; const g = 180 - a - b
    return { type: 'number', params: { a, b }, answer: g, solution: `180° − ${a}° − ${b}° = ${g}°` }
  },

  thales (d1, d2) {
    const a = 20 + d1 * 5 + (d2 - 1)
    return { type: 'number', params: { a }, answer: 90 - a, solution: `∠ACB = 90°  →  180° − 90° − ${a}° = ${90 - a}°` }
  },

  pythagoras (d1, d2) {
    const t = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [7, 24, 25]][d1 - 1]
    const [a, b] = d2 % 2 ? [t[0], t[1]] : [t[1], t[0]]
    return { type: 'number', params: { a, b }, answer: t[2], solution: `c = √(${a}² + ${b}²) = √${a * a + b * b} = ${t[2]}` }
  },

  lake (d1, d2, nf = n => String(n)) {
    const d = d1
    const C = Math.PI * d
    return { type: 'number', params: { d }, answer: C, tol: 0.06, solution: `C = π · ${d} ≈ ${nf(C, 2)}` }
  }
,

  // ───────── Числа (нови) ─────────
  abacus (d1, d2) {
    const h = d1; const t = 10 + d2; const u = d1 + d2
    const ans = 100 * h + 10 * t + u
    return { type: 'number', params: { h, t, u }, answer: ans, solution: `${h}·100 + ${t}·10 + ${u} = ${100 * h} + ${10 * t} + ${u} = ${ans}` }
  },
  orchard (d1, d2) {
    const a = d1 + 3; const b = d2 + 3
    return { type: 'number', params: { a, b }, answer: a * b, solution: `${a} × ${b} = ${b} × ${a} = ${a * b}` }
  },
  candy (d1, d2) {
    const k = d1 + 1; const q = d2 + 2; const r = (d1 * d2) % k; const n = k * q + r
    return { type: 'number', params: { n, k }, answer: r, solution: `${n} = ${k} · ${q} + ${r}` }
  },
  gears (d1) {
    const [a, b] = [[6, 8], [4, 6], [8, 12], [6, 9], [10, 15], [12, 8]][d1 - 1]
    const L = lcm(a, b)
    return { type: 'number', params: { a, b }, answer: L, solution: `${L} = ${a} · ${L / a} = ${b} · ${L / b}` }
  },
  market (d1, d2) {
    const p = [10, 20, 25, 50, 75, 5][d1 - 1]; const n = 20 * (d2 + 1)
    return { type: 'number', params: { p, n }, answer: (p * n) / 100, solution: `${p}% · ${n} = ${p}/100 · ${n} = ${(p * n) / 100}` }
  },
  recipe (d1, d2) {
    const u = d1; const c = 3 * u; const x = d2 + 1
    return { type: 'number', params: { c, x }, answer: u * x, solution: `${c} : 3 = ${u};  ${u} · ${x} = ${u * x}` }
  },
  folding (d1, d2) {
    const n = d1 + d2
    return { type: 'number', params: { n }, answer: 2 ** n, solution: `2^${n} = ${2 ** n}` }
  },

  // ───────── Алгебра (нови) ─────────
  crossroads (d1, d2) {
    const x = d1 + 1; const y = d2; const s = x + y; const d = x - y
    return { type: 'number', params: { s, d: fmt(d) }, answer: x, solution: `(x + y) + (x − y) = ${s} + ${par(d)}  →  2x = ${s + d}  →  x = ${x}` }
  },
  fountain (d1, d2) {
    const v = d1 - 3; const b = -2 * v; const c = d2
    const f = `y = x² ${b < 0 ? M + ' ' + Math.abs(b) + 'x' : b > 0 ? '+ ' + b + 'x' : ''} + ${c}`.replace('  ', ' ')
    return { type: 'number', params: { f }, answer: v, solution: `x = −b / 2a = ${par(-b)} / 2 = ${fmt(v)}` }
  },
  stairs (d1) {
    const n = [10, 20, 50, 100, 30, 40][d1 - 1]
    return { type: 'number', params: { n }, answer: (n * (n + 1)) / 2, solution: `${n} · (1 + ${n}) / 2 = ${(n * (n + 1)) / 2}` }
  },

  // ───────── Геометрия (нови) ─────────
  fields (d1, d2) {
    const b = 2 * (d1 + 1); const h = d2 + 1
    return { type: 'number', params: { b, h }, answer: (b * h) / 2, solution: `S = ${b} · ${h} / 2 = ${(b * h) / 2}` }
  },
  mirror (d1, d2) {
    const x = d1 - 2; const y = d2; const k = ((d1 + d2) % 4) + 1
    return { type: 'number', params: { x: fmt(x), y, k }, answer: 2 * k - x, solution: `x′ = 2 · ${k} − ${par(x)} = ${fmt(2 * k - x)}` }
  },
  boxes (d1, d2) {
    const a = d1; const b = d2; const c = ((d1 + d2) % 4) + 2
    return { type: 'number', params: { a, b, c }, answer: a * b * c, solution: `V = ${a} · ${b} · ${c} = ${a * b * c}` }
  },
  pizza (d1, d2, nf = n => String(n)) {
    const r = d1
    return { type: 'number', params: { r }, answer: Math.PI * r * r, tol: 0.6, solution: `S = π · ${r}² ≈ ${nf(Math.PI * r * r, 1)}` }
  },
  pyramid (d1, d2) {
    const s = [1, 2, 4, 1, 2, 4][d1 - 1]; const S = s * (d2 + 4)
    return { type: 'number', params: { s, S }, answer: (2 * S) / s, solution: `H = 2 · ${S} / ${s} = ${(2 * S) / s}` }
  },
  lighthouse (d1, d2, nf = n => String(n)) {
    const a = [30, 90, 150, 0, 210, 270][d1 - 1]
    const v = Math.round(Math.sin((a * Math.PI) / 180) * 1000) / 1000
    return { type: 'number', params: { a }, answer: v, tol: 0.01, solution: `sin ${a}° = ${nf(v, 2)}` }
  },

  // ───────── Данни и шанс ─────────
  average (d1, d2) {
    const m = d1 + 3
    const offs = [[-2, 1, 0, -1, 2], [-3, 3, 1, -1, 0], [-1, -1, 2, 0, 0], [-2, -2, 1, 1, 2], [4, -1, -1, -1, -1], [-3, 0, 1, 1, 1]][d2 - 1]
    const list = offs.map(o => m + o)
    return { type: 'number', params: { list: list.join(', ') }, answer: m, solution: `(${list.join(' + ')}) / 5 = ${5 * m} / 5 = ${m}` }
  },
  dice (d1, d2) {
    const s = [7, 6, 8, 5, 9, 4][d1 - 1]
    const ways = 6 - Math.abs(7 - s)
    return { type: 'number', params: { s }, answer: ways, solution: `P = ${ways}/36` }
  },
  galton (d1, d2) {
    const n = (d1 % 3) + 4; const k = d2 % (n + 1)
    let c = 1; for (let i = 1; i <= k; i++) c = (c * (n - i + 1)) / i
    return { type: 'number', params: { n, k }, answer: c, solution: `C(${n}, ${k}) = ${c}` }
  },

  // ───────── Физика ─────────
  lever (d1, d2) {
    const m1 = d1 + 1; const d1v = d2 % 3 + 2; const P = m1 * d1v
    const divs = [1, 2, 3, 4, 6, 8, 12].filter(m => P % m === 0 && m !== m1 && P / m <= 6)
    const m2 = divs.length ? divs[(d1 + d2) % divs.length] : m1
    return { type: 'number', params: { m1, d1: d1v, m2 }, answer: P / m2, solution: `${m1} kg · ${d1v} m = ${m2} kg · d₂  →  d₂ = ${P} kg·m / ${m2} kg = ${P / m2} m` }
  },
  archimedes (d1) {
    const V = d1
    return { type: 'number', params: { V }, answer: 10 * V, solution: `Fₐ = 1000 · 10 · ${V}/1000 = ${10 * V} N` }
  },
  galileo (d1) {
    const t = (d1 % 4) + 1
    return { type: 'number', params: { t }, answer: 5 * t * t, solution: `h = 10 · ${t}² / 2 = ${5 * t * t} m` }
  },
  newton (d1, d2) {
    const a = d1; const m = d2
    return { type: 'number', params: { a, m }, answer: a * m, solution: `F = m · a = ${m} · ${a} = ${a * m} N` }
  },
  coaster (d1, d2, nf = n => String(n)) {
    const v = [10, 20, 30, 6, 4, 8][d1 - 1]; const h = (v * v) / 20
    return { type: 'number', params: { h: nf(h, 2) }, answer: v, solution: `v = √(2gh) = √(20 · ${nf(h, 2)}) = ${v} m/s` }
  },
  goldberg (d1, d2) {
    const m = d1; const h = d2
    return { type: 'number', params: { m, h }, answer: 10 * m * h, solution: `Eₚ = m·g·h = ${m} · 10 · ${h} = ${10 * m * h} J` }
  },
  pendulum (d1) {
    const k = [4, 9, 16, 25, 36, 49][d1 - 1]
    return { type: 'number', params: { k }, answer: Math.sqrt(k), solution: `T ~ √L  →  √${k} = ${Math.sqrt(k)}` }
  },
  ohm (d1, d2) {
    const R = [2, 3, 4, 5, 6, 10][d1 - 1]; const I = d2; const U = R * I
    return { type: 'number', params: { U, R }, answer: I, solution: `I = U / R = ${U} / ${R} = ${I} A` }
  },
  prism (d1, d2, nf = n => String(n)) {
    const sa = [0.3, 0.45, 0.6, 0.75, 0.9, 0.15][d1 - 1]; const sb = Math.round((sa / 1.5) * 100) / 100
    return { type: 'number', params: { s: nf(sa, 2) }, answer: sb, tol: 0.011, solution: `sin β = ${nf(sa, 2)} / ${nf(1.5, 1)} = ${nf(sb, 2)}` }
  },
  cannon (d1, d2, nf = n => String(n)) {
    const v = [10, 20, 30, 15, 25, 5][d1 - 1]; const R = (v * v) / 10
    return { type: 'number', params: { v }, answer: R, tol: 0.06, solution: `R = v² · sin 90° / g = ${v}² / 10 = ${nf(R, 1)} m` }
  },

  // ───────── Химия ─────────
  states (d1, d2) {
    const T = [-20, 25, 50, 120, -5, 105][(d1 + d2) % 6]
    return {
      type: 'choice', params: { T: fmt(T) },
      choices: [{ key: 'sims.states.phase.solid' }, { key: 'sims.states.phase.liquid' }, { key: 'sims.states.phase.gas' }],
      answer: T < 0 ? 0 : T < 100 ? 1 : 2,
      solution: `${fmt(T)} °C:  ${T < 0 ? '< 0 °C' : T < 100 ? '0 °C … 100 °C' : '> 100 °C'}`
    }
  },
  solutions (d1, d2, nf = n => String(n)) {
    const sM = 5 * d1; const m = [100, 200, 50, 100, 200, 100][d2 - 1]
    const w = (sM / m) * 100
    return { type: 'number', params: { s: sM, m }, answer: w, tol: 0.06, solution: `w = ${sM} / ${m} · 100% = ${nf(w, 1)}%` }
  },
  atom (d1, d2) {
    const p = d1 + d2 + 1; const n = p + (d1 % 2)
    return { type: 'number', params: { p, n }, answer: p + n, solution: `A = Z + N = ${p} + ${n} = ${p + n}` }
  },
  equation (d1) {
    const R = [
      ['□H₂ + □O₂ → □H₂O', 'H₂O', 2, '2H₂ + O₂ → 2H₂O'],
      ['□N₂ + □H₂ → □NH₃', 'H₂', 3, 'N₂ + 3H₂ → 2NH₃'],
      ['□Na + □Cl₂ → □NaCl', 'Na', 2, '2Na + Cl₂ → 2NaCl'],
      ['□CH₄ + □O₂ → □CO₂ + □H₂O', 'O₂', 2, 'CH₄ + 2O₂ → CO₂ + 2H₂O'],
      ['□Fe + □O₂ → □Fe₂O₃', 'O₂', 3, '4Fe + 3O₂ → 2Fe₂O₃'],
      ['□Al + □O₂ → □Al₂O₃', 'Al', 4, '4Al + 3O₂ → 2Al₂O₃']
    ][d1 - 1]
    return { type: 'number', params: { eq: R[0], sp: R[1] }, answer: R[2], solution: R[3] }
  },
  table (d1, d2) {
    const Z = ((d1 * 7 + d2 * 3) % 18) + 1
    const caps = [2, 8, 8]; const sh = []; let left = Z
    for (const c of caps) { if (left <= 0) break; sh.push(Math.min(c, left)); left -= c }
    return { type: 'number', params: { Z }, answer: sh[sh.length - 1], solution: `Z = ${Z}:  ${sh.join(', ')}` }
  },
  bonds (d1) {
    const [el, g, q] = [['Na', 1, 1], ['Mg', 2, 2], ['Al', 3, 3], ['Cl', 7, -1], ['O', 6, -2], ['S', 6, -2]][d1 - 1]
    const ion = el + (Math.abs(q) > 1 ? '⁰¹²³⁴⁵⁶⁷⁸⁹'[Math.abs(q)] : '') + (q > 0 ? '⁺' : '⁻')
    return { type: 'number', params: { el, g }, answer: q, solution: q > 0 ? `${el} − ${q}e⁻ → ${ion}` : `${el} + ${-q}e⁻ → ${ion}` }
  },
  mole (d1, d2, nf = n => String(n)) {
    const [f, M] = [['H₂O', 18], ['CO₂', 44], ['O₂', 32], ['CH₄', 16], ['NH₃', 17], ['NaCl', 58.5]][d1 - 1]
    const n = d2
    return { type: 'number', params: { f, n }, answer: n * M, tol: 0.06, solution: `m = n · M = ${n} · ${nf(M, 1)} = ${nf(n * M, 1)} g` }
  },
  ph (d1, d2) {
    const a = d1; const b = a + (d2 % 3) + 1
    return { type: 'number', params: { a, b }, answer: 10 ** (b - a), solution: `10^(${b} − ${a}) = ${10 ** (b - a)}` }
  },
  rate (d1) {
    const dt = [10, 20, 30, 40, 20, 30][d1 - 1]
    return { type: 'number', params: { dt }, answer: 2 ** (dt / 10), solution: `2^(${dt}/10) = ${2 ** (dt / 10)}` }
  },

  // ───────── Нови: физика, геометрия, данни, химия ─────────
  springs (d1, d2) {
    const k = [100, 200, 50, 400, 250, 150][d1 - 1]; const x = d2 * 2
    return { type: 'number', params: { k, x }, answer: (k * x) / 100, solution: `F = k · x = ${k} · ${x}/100 = ${(k * x) / 100} N` }
  },
  pressure (d1, d2) {
    const h = d1 * d2
    return { type: 'number', params: { h }, answer: 10 * h, solution: `p = ρ·g·h = 1000 · 10 · ${h} = ${10000 * h} Pa = ${10 * h} kPa` }
  },
  coulomb (d1) {
    const k = d1 + 1
    return { type: 'number', params: { k }, answer: k * k, solution: `F ~ 1/r²  →  ${k}² = ${k * k}` }
  },
  collisions (d1, d2) {
    const m1 = d1; const m2 = d2; const v = m1 + m2
    return { type: 'number', params: { m1, m2, v }, answer: m1, solution: `${m1} · ${v} = (${m1} + ${m2}) · v′  →  v′ = ${m1 * v} / ${m1 + m2} = ${m1} m/s` }
  },
  waves (d1, d2, nf = n => String(n)) {
    const v = [340, 1500, 340, 680, 1020, 340][d1 - 1]; const lam = [0.5, 1, 2, 4, 5, 10][d2 - 1]; const f = v / lam
    return { type: 'number', params: { v, f }, answer: lam, tol: 0.01, solution: `λ = v / f = ${v} / ${f} = ${nf(lam, 2)} m` }
  },
  lens (d1) {
    const [d, di] = [[40, 40], [60, 30], [30, 60], [100, 25], [25, 100], [120, 24]][d1 - 1]
    return { type: 'number', params: { f: 20, d }, answer: di, tol: 0.5, solution: `1/d′ = 1/20 − 1/${d}  →  d′ = ${di} cm` }
  },
  orbits (d1) {
    const k = [4, 9, 16, 25, 36, 49][d1 - 1]
    return { type: 'number', params: { k }, answer: Math.pow(k, 1.5), solution: `T² ~ r³  →  T ~ r^(3/2) = ${k}^(3/2) = ${Math.pow(k, 1.5)}` }
  },
  vectors (d1, d2) {
    const [sx, sy, L] = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 6, 10], [4, 3, 5], [12, 5, 13]][d1 - 1]
    const ax = d2 - 2; const ay = (d1 + d2) % 4 - 1; const bx = sx - ax; const by = sy - ay
    return { type: 'number', params: { ax: fmt(ax), ay: fmt(ay), bx: fmt(bx), by: fmt(by) }, answer: L, solution: `a + b = (${sx}; ${sy}),  |a + b| = √(${sx}² + ${sy}²) = ${L}` }
  },
  regression (d1, d2) {
    const a = [2, 3, 1, 4, 2, 5][d1 - 1]; const b = d2 - 3; const x = ((d1 + d2) % 5) + 2
    return { type: 'number', params: { f: linearStr(a, b), x }, answer: a * x + b, solution: `y = ${a} · ${x} + ${par(b)} = ${a * x + b}` }
  },
  gas (d1, d2) {
    const p = 50 * d2; const k = (d1 % 3) + 2
    return { type: 'number', params: { p, k }, answer: p * k, solution: `p₁V₁ = p₂V₂  →  p₂ = ${p} · ${k} = ${p * k} kPa` }
  },

  // ───────── 12. клас, висша математика и съвременна физика ─────────
  derivative (d1, d2) {
    const a = d1; const b = [-2, -1, 1, 2, 3, 4][d2 - 1]; const x0 = (d1 + d2) % 4 + 1
    const ans = 2 * a * x0 + b
    return { type: 'number', params: { a, b: b < 0 ? `${M} ${-b}` : `+ ${b}`, x0 }, answer: ans, solution: `f′(x) = ${2 * a}x ${b < 0 ? M : '+'} ${Math.abs(b)};  f′(${x0}) = ${2 * a}·${x0} ${b < 0 ? M : '+'} ${Math.abs(b)} = ${ans}` }
  },
  integral (d1, d2) {
    const a = d1; const b = [2, 4, 6][d2 % 3]
    const ans = (a * b * b) / 2
    return { type: 'number', params: { a, b }, answer: ans, solution: `∫₀^${b} ${a}x dx = ${a}·x²/2 |₀^${b} = ${a}·${b * b}/2 = ${ans}` }
  },
  complex (d1, d2) {
    const a = d1; const b = d2; const c = (d1 % 3) + 1; const d = (d2 % 2) + 1
    const re = a * c - b * d
    return { type: 'number', params: { a, b, c, d }, answer: re, solution: `(${a} + ${b}i)(${c} + ${d}i) = ${a * c} + ${a * d}i + ${b * c}i + ${b * d}i² = ${re} + ${a * d + b * c}i  →  Re = ${re}` }
  },
  matrix (d1, d2) {
    const a = d1; const b = d2 % 3; const c = (d1 % 2) + 1; const d = d2
    const det = a * d - b * c
    return { type: 'number', params: { a, b, c, d }, answer: det, solution: `det = ad − bc = ${a}·${d} − ${b}·${c} = ${det}` }
  },
  photoelectric (d1, d2, nf = n => String(n)) {
    const lam = [124, 155, 200, 248, 310, 207][d1 - 1]; const W = [2.3, 2.1, 1.9, 2.5, 3.0, 2.8][d2 - 1]
    const E = 1240 / lam; const Ek = Math.round((E - W) * 100) / 100
    return { type: 'number', params: { l: lam, W: nf(W, 1) }, answer: Ek, tol: 0.02, solution: `E = 1240 / ${lam} = ${nf(E, 2)} eV;  Eₖ = ${nf(E, 2)} − ${nf(W, 1)} = ${nf(Ek, 2)} eV` }
  },
  qbox (d1, d2) {
    const E1 = d1; const n = (d2 % 4) + 2
    return { type: 'number', params: { E1, n }, answer: E1 * n * n, solution: `Eₙ = n² · E₁ = ${n}² · ${E1} = ${E1 * n * n} eV` }
  },
  uncertainty (d1, d2, nf = n => String(n)) {
    const dx = [0.1, 0.2, 0.5, 1, 0.25, 0.05][d1 - 1]
    const v = Math.round(57.9 / dx)
    return { type: 'number', params: { dx: nf(dx, 2) }, answer: v, tol: Math.max(2, v * 0.01), solution: `Δv ≥ ħ / (2mΔx) = ${nf(1.055, 3)}·10⁻³⁴ / (2 · ${nf(9.11, 2)}·10⁻³¹ · ${nf(dx, 2)}·10⁻⁹) ≈ ${v} km/s` }
  },
  relativity (d1, d2, nf = n => String(n)) {
    const v = [0.6, 0.8, 0.6, 0.8, 0.96, 0.6][d1 - 1]; const t0 = 2 * d2
    const g = 1 / Math.sqrt(1 - v * v); const t = Math.round(t0 * g * 100) / 100
    return { type: 'number', params: { v: nf(v, 2), t0 }, answer: t, tol: 0.02, solution: `γ = 1 / √(1 − ${nf(v, 2)}²) = ${nf(g, 3)};  Δt = γ · Δt₀ = ${nf(g, 3)} · ${t0} = ${nf(t, 2)} s` }
  },

  compton (d1, d2, nf = n => String(n)) {
    const th = [60, 90, 120, 180, 90, 60][(d1 + d2) % 6]
    const dl = Math.round(2.43 * (1 - Math.cos((th * Math.PI) / 180)) * 1000) / 1000
    return { type: 'number', params: { th }, answer: dl, tol: 0.01, solution: `Δλ = λc · (1 − cos ${th}°) = ${nf(2.43, 2)} · ${nf(1 - Math.cos((th * Math.PI) / 180), 2)} = ${nf(dl, 3)} pm` }
  },
  doubleslit (d1, d2, nf = n => String(n)) {
    const U = [100, 400, 25, 10000, 900, 2500][d1 - 1]
    const lam = Math.round((1226 / Math.sqrt(U)) * 10) / 10
    return { type: 'number', params: { U }, answer: lam, tol: 0.6, solution: `λ = h / √(2meU) ≈ 1226 / √${U} pm = ${nf(lam, 1)} pm` }
  },
  sterngerlach (d1, d2) {
    const N = 800 * d1; const three = d2 % 2 === 1
    const ans = three ? N / 8 : N / 4
    return { type: 'number', params: { N, chain: three ? 'Z → X → Z' : 'Z → X', last: three ? 'Z+' : 'X+' }, answer: ans, solution: three ? `${N} · ½ · ½ · ½ = ${ans}` : `${N} · ½ · ½ = ${ans}` }
  },
  pairprod (d1, d2, nf = n => String(n)) {
    const ek = [0.5, 1, 0.25, 2, 1.5, 0.75][d1 - 1]; const Eg = Math.round((1.022 + 2 * ek) * 1000) / 1000
    return { type: 'number', params: { E: nf(Eg, 3) }, answer: ek, tol: 0.006, solution: `Eₖ = (E − 2mₑc²) / 2 = (${nf(Eg, 3)} − ${nf(1.022, 3)}) / 2 = ${nf(ek, 3)} MeV` }
  },
  annihilation (d1, d2, nf = n => String(n)) {
    const ek = [0, 0.1, 0.2, 0.5, 1, 0.3][d1 - 1]; const E = Math.round((0.511 + ek) * 1000) / 1000
    return { type: 'number', params: { ek: nf(ek, 1) }, answer: E, tol: 0.003, solution: `2 · (mₑc² + Eₖ) = 2Eγ  →  Eγ = ${nf(0.511, 3)} + ${nf(ek, 1)} = ${nf(E, 3)} MeV` }
  },
  michelson (d1, d2) {
    const lam = [500, 600, 400, 500, 600, 400][d2 - 1]; const dd = d1 * lam
    return { type: 'number', params: { dd, lam }, answer: 2 * d1, solution: `N = 2Δd / λ = 2 · ${dd} / ${lam} = ${2 * d1}` }
  },

  unitcircle (d1, d2, nf = n => String(n)) {
    const ang = [30, 45, 60, 120, 135, 150, 210, 240, 300, 330, 225, 315][(d1 * 2 + d2) % 12]
    const kinds = ['sin', 'cos', 'tg']; const fn = kinds[d2 % 3]; const r = (ang * Math.PI) / 180
    const v = fn === 'sin' ? Math.sin(r) : fn === 'cos' ? Math.cos(r) : Math.tan(r)
    const ans = Math.round(v * 1000) / 1000
    return { type: 'number', params: { fn: 't:sims.unitcircle.' + fn, a: ang }, answer: ans, tol: 0.011, solution: `${fn}(${ang}°) ≈ ${nf(ans, 3)}` }
  },
  vecops (d1, d2) {
    const a1 = d1 - 2; const a2 = d2; const b1 = (d2 % 3) + 1; const b2 = d1 - 4
    const dot = a1 * b1 + a2 * b2
    return { type: 'number', params: { a1: fmt(a1), a2: fmt(a2), b1: fmt(b1), b2: fmt(b2) }, answer: dot, solution: `a·b = ${par(a1)}·${par(b1)} + ${par(a2)}·${par(b2)} = ${fmt(dot)}` }
  },
  polar (d1, d2) {
    const [x, y] = [[3, 4], [6, 8], [5, 12], [8, 6], [4, 3], [12, 5]][d1 - 1]; const r = Math.hypot(x, y)
    const sx = d2 % 2 ? 1 : -1
    return { type: 'number', params: { x: fmt(sx * x), y: fmt(y) }, answer: r, solution: `r = √(x² + y²) = √(${x * x} + ${y * y}) = ${r}` }
  },
  transform (d1, d2) {
    const c = d1 - 3; const d = d2 - 2; const x = c + ((d1 + d2) % 3) + 1
    const ans = (x - c) ** 2 + d
    return { type: 'number', params: { c: fmt(c), d: fmt(d), x }, answer: ans, solution: `y = (x − c)² + d = (${x} ${c < 0 ? '+' : M} ${Math.abs(c)})² ${d < 0 ? M : '+'} ${Math.abs(d)} = ${fmt(ans)}` }
  },
  explog (d1, d2) {
    const b = [2, 3, 5, 10, 2, 3][d1 - 1]; const k = (d2 % 4) + 2; const N = b ** k
    return { type: 'number', params: { b, N }, answer: k, solution: `${b}^${k} = ${N}  →  log_${b} ${N} = ${k}` }
  },
  analysis (d1) {
    const m = d1; const k = 3 * m * m
    return { type: 'number', params: { k }, answer: m, solution: `f′(x) = 3x² ${M} ${k} = 0  →  x² = ${m * m}  →  x = ±${m}; f″(${m}) = 6·${m} > 0 → min` }
  },
  taylor (d1, d2, nf = n => String(n)) {
    const x = [0.1, 0.2, 0.5, 1, 0.3, 0.4][d1 - 1]; const v = 1 + x + (x * x) / 2
    return { type: 'number', params: { x: nf(x, 1) }, answer: Math.round(v * 1000) / 1000, tol: 0.002, solution: `e^x ≈ 1 + x + x²/2 = 1 + ${nf(x, 1)} + ${nf((x * x) / 2, 3)} = ${nf(v, 3)}` }
  },
  eigen (d1, d2) {
    const a = d1 + 1; const b = (d2 % 3) + 1
    return { type: 'number', params: { a, b }, answer: a + b, solution: `λ² ${M} ${2 * a}λ + ${a * a - b * b} = 0  →  λ = ${a} ± ${b}  →  λ_max = ${a + b}` }
  },

  // ───────── 1.–4. клас ─────────
  tenframe (d1, d2) {
    if ((d1 + d2) % 2 === 0) {
      const a = d1 + 3; const b = d2 + 3; const ans = a + b
      const sol = ans > 10 && a < 10 ? `${a} + ${b} = ${a} + ${10 - a} + ${ans - 10} = 10 + ${ans - 10} = ${ans}` : `${a} + ${b} = ${ans}`
      return { type: 'number', params: { a, b, how: 't:chapters.tenframe.challenge.add' }, answer: ans, solution: sol }
    }
    const a = 10 + d2; const b = d1 + 2; const ans = a - b; const over = a - 10
    const sol = b > over ? `${a} ${M} ${b} = ${a} ${M} ${over} ${M} ${b - over} = 10 ${M} ${b - over} = ${ans}` : `${a} ${M} ${b} = ${ans}`
    return { type: 'number', params: { a, b, how: 't:chapters.tenframe.challenge.sub' }, answer: ans, solution: sol }
  },
  shapes (d1, d2) {
    const a = 1 + (d1 % 3); const b = 1 + (d2 % 3); const ans = 3 * a + 4 * b
    return { type: 'number', params: { a, b }, answer: ans, solution: `${a} · 3 + ${b} · 4 = ${3 * a} + ${4 * b} = ${ans}` }
  },
  clock (d1, d2) {
    const h = d1 + 2; const m = (d2 % 4) * 15; const k = 20 + 5 * ((d1 + d2) % 5)
    const pad = v => String(v).padStart(2, '0')
    const tm = v => `${Math.floor(v / 60) % 24}:${pad(v % 60)}`
    const start = h * 60 + m; const end = start + k
    const opts = [end, end + 60, end - 10 === start ? end + 10 : end - 10]
    const shift = d1 % 3
    const choices = [0, 1, 2].map(i => ({ text: tm(opts[(i + shift) % 3]) }))
    const answer = (3 - shift) % 3
    return { type: 'choice', params: { t: tm(start), k }, choices, answer, solution: `${tm(start)} + ${k} min = ${tm(end)}` }
  },
  piggy (d1, d2) {
    const p = d1 + d2 + (d1 > 3 ? 3 : 0); const b = p < 10 ? 10 : 20; const ans = b - p
    return { type: 'number', params: { p, b }, answer: ans, solution: `${b} € ${M} ${p} € = ${ans} €` }
  },
  pictogram (d1, d2) {
    const a = d1 + 3; const b = (d2 % 3) + 1; const ans = 2 * (a - b)
    return { type: 'number', params: { a, b }, answer: ans, solution: `${a} · 2 ${M} ${b} · 2 = ${2 * a} ${M} ${2 * b} = ${ans}` }
  },
  patterns (d1, d2) {
    const a = d1 * 2 + 1; const st = d2 + 2
    const seq = [0, 1, 2, 3].map(i => a + st * i); const ans = a + 4 * st
    return { type: 'number', params: { a: seq[0], b: seq[1], c: seq[2], d: seq[3] }, answer: ans, solution: `+${st}:  ${seq[3]} + ${st} = ${ans}` }
  },
  fence (d1, d2) {
    const a = d1 + 3; const b = d2 + 1; const ans = 2 * (a + b)
    return { type: 'number', params: { a, b }, answer: ans, solution: `P = 2 · (${a} + ${b}) = ${ans} m` }
  },
  units (d1, d2) {
    const kind = d1 % 3
    const U = [['m', 'cm', 100], ['kg', 'g', 1000], ['h', 'min', 60]][kind]
    const a = d2 + 1
    const b = kind === 0 ? 5 * (d1 + 3) : kind === 1 ? 50 * (d1 + 2) : 5 * (d1 + 1)
    const ans = a * U[2] + b
    return { type: 'number', params: { a, b, U1: 't:sims.units.u.' + U[0], u2: 't:sims.units.u.' + U[1] }, answer: ans, solution: `${a} · ${U[2]} + ${b} = ${a * U[2]} + ${b} = ${ans}` }
  },
  mystery (d1, d2) {
    if (d1 % 2) {
      const x = d2 * 3 + 4; const a = d1 + 5; const b = x + a
      return { type: 'number', params: { a, b, how: 't:chapters.mystery.challenge.plus' }, answer: x, solution: `□ + ${a} = ${b}  ⇒  □ = ${b} ${M} ${a} = ${x}` }
    }
    const x = d2 + 3; const a = d1 + 1; const b = x * a
    return { type: 'number', params: { a, b, how: 't:chapters.mystery.challenge.times' }, answer: x, solution: `${a} · □ = ${b}  ⇒  □ = ${b} : ${a} = ${x}` }
  },

  // ───────── Светът на Звездите ─────────
  planets (d1, d2) {
    const P = [['mars', 1.5], ['jupiter', 5], ['saturn', 10], ['uranus', 20], ['neptune', 30], ['jupiter', 5]][(d1 + d2) % 6]
    const ans = P[1] * 8
    return { type: 'number', params: { p: 't:sims.orbit.planets.' + P[0], a: P[1] }, answer: ans, tol: 0.5, solution: `t ≈ ${P[1]} · 8 min = ${ans} min` }
  },
  moonphases (d1, d2) {
    const KEYS = ['new', 'first', 'full', 'last']
    const i = (d1 - 1) % 4; const j = 1 + (d2 % 3)
    const days = [7, 15, 22][j - 1]
    const choices = KEYS.map(k => ({ key: 'sims.moon.phases.' + k }))
    return { type: 'choice', params: { from: 't:sims.moon.phases.' + KEYS[i], k: days }, choices, answer: (i + j) % 4, solution: `29,5 d : 4 ≈ 7,4 d;  ${days} d ≈ ${j} · 7,4 d` }
  },
  seasons (d1, d2) {
    const phi = [36, 40, 42, 43, 45, 50][d1 - 1]
    const D = [['eq', 0], ['summer', 23.5], ['winter', -23.5]][d2 % 3]
    const ans = 90 - phi + D[1]
    const sgn = D[1] > 0 ? ` + ${String(D[1]).replace('.', ',')}°` : D[1] < 0 ? ` ${M} ${String(-D[1]).replace('.', ',')}°` : ''
    return { type: 'number', params: { phi, day: 't:sims.seasons.days.' + D[0] }, answer: ans, tol: 0.6, solution: `h = 90° ${M} ${phi}°${sgn} = ${String(ans).replace('.', ',')}°` }
  },
  weight (d1, d2, nf = (n, k) => n.toFixed(k)) {
    const B = [['moon', 1.6], ['mars', 3.7], ['jupiter', 24.8], ['moon', 1.6], ['mars', 3.7], ['venus', 8.9]][d1 - 1]
    const m = 30 + d2 * 5; const ans = m * B[1]
    return { type: 'number', params: { m, body: 't:sims.weight.bodies.' + B[0], g: nf(B[1], 1) }, answer: ans, tol: 1, solution: `P = m · g = ${m} · ${nf(B[1], 1)} = ${nf(ans, 1)} N` }
  },
  parallax (d1, d2, nf = (n, k) => n.toFixed(k)) {
    const p = [0.5, 0.25, 0.2, 0.1, 0.05, 0.4][(d1 + d2) % 6]
    const ans = 1 / p
    return { type: 'number', params: { p: nf(p, 2) }, answer: ans, tol: 0.05, solution: `d = 1 / ${nf(p, 2)} = ${nf(ans, 1)} pc` }
  },
  exoplanet (d1, d2, nf = (n, k) => n.toFixed(k)) {
    const k = [0.1, 0.2, 0.05, 0.15, 0.3, 0.25][(d1 * 2 + d2) % 6]
    const ans = k * k * 100
    return { type: 'number', params: { k: nf(k, 2) }, answer: ans, tol: 0.06, solution: `(${nf(k, 2)})² · 100% = ${nf(ans, 2)}%` }
  },
  starcolor (d1, d2) {
    const T = [3000, 4000, 5000, 6000, 7000, 10000][(d1 + d2 * 5) % 6]
    const ans = 2898000 / T
    return { type: 'number', params: { T }, answer: ans, tol: 6, solution: `λ = 2 898 000 / ${T} ≈ ${Math.round(ans)} nm` }
  },
  hubble (d1, d2) {
    const d = [10, 20, 50, 100, 150, 200][(d1 + d2) % 6]
    return { type: 'number', params: { d }, answer: 70 * d, solution: `v = 70 · ${d} = ${70 * d} km/s` }
  },
  blackhole (d1, d2) {
    const m = [4, 5, 8, 10, 20, 30][(d1 * 3 + d2) % 6]
    return { type: 'number', params: { m }, answer: 3 * m, tol: 0.5, solution: `r = 3 km · ${m} = ${3 * m} km` }
  },

  // ───────── Фрактали и хаос ─────────
  fractaltree (d1, d2) {
    const n = 3 + ((d1 + d2) % 5); const ans = 2 ** n - 1
    return { type: 'number', params: { n }, answer: ans, solution: `1 + 2 + 4 + … + 2^${n - 1} = 2^${n} ${M} 1 = ${ans}` }
  },
  chaosgame (d1, d2) {
    const n = 1 + ((d1 * 2 + d2) % 5); const ans = 3 ** n
    return { type: 'number', params: { n }, answer: ans, solution: `3^${n} = ${ans}` }
  },
  koch (d1, d2) {
    const a = [27, 54, 81][(d1 + d2) % 3]; const n = 1 + (d1 % 3)
    const ans = 3 * a * (4 / 3) ** n
    return { type: 'number', params: { a, n }, answer: Math.round(ans), tol: 0.5, solution: `P = 3 · ${a} · (4/3)^${n} = ${Math.round(ans)} cm` }
  },
  logistic (d1, d2, nf = (v, k) => v.toFixed(k)) {
    const r = [2, 2.5, 3, 3.2, 3.5, 4][d1 - 1]; const x = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6][d2 - 1]
    const ans = r * x * (1 - x)
    const rs = nf(r, r % 1 ? 1 : 0)
    return { type: 'number', params: { r: rs, x: nf(x, 1) }, answer: ans, tol: 0.005, solution: `x₁ = ${rs} · ${nf(x, 1)} · ${nf(1 - x, 1)} = ${nf(ans, 3)}` }
  },
  doublependulum (d1, d2) {
    const big = [30, 100, 250, 500, 1000, 4000][(d1 + d2) % 6]; const ans = Math.ceil(Math.log2(big))
    return { type: 'number', params: { big }, answer: ans, solution: `2^${ans - 1} = ${2 ** (ans - 1)} < ${big} ≤ 2^${ans} = ${2 ** ans}` }
  },
  lorenz (d1, d2) {
    const d = 1 + (d1 % 3); const k = 2 + (d2 % 4); const target = 2 ** k
    return { type: 'number', params: { d, t: target }, answer: d * k, solution: `1 → 2 → … → ${target} = 2^${k};  ${k} · ${d} = ${d * k}` }
  },
  mandelbrot (d1, d2, nf = (v, k) => v.toFixed(k)) {
    const c = [-1, 1, 0.5, -2, 0.25, -0.5][(d1 + d2 * 2) % 6]
    const z1 = c; const z2 = z1 * z1 + c
    return { type: 'number', params: { c: nf(c, 2) }, answer: z2, tol: 0.001, solution: `z₁ = 0² + c = ${nf(z1, 2)};  z₂ = (${nf(z1, 2)})² + (${nf(c, 2)}) = ${nf(z2, 4)}` }
  },

  // ───────── Интересни ефекти
  golden (d1, d2) {
    const a = d1; const b = d2; const ans = 3 * a + 5 * b
    return { type: 'number', params: { a, b }, answer: ans, solution: `${a}, ${b}, ${a + b}, ${a + 2 * b}, ${2 * a + 3 * b}, ${ans}` }
  },
  magnus (d1, d2) {
    const a = 4 + 2 * ((d1 + d2) % 3); const t = 1 + ((d1 * 2 + d2) % 3); const ans = (a * t * t) / 2
    return { type: 'number', params: { a, t }, answer: ans, solution: `d = a · t² / 2 = ${a} · ${t * t} / 2 = ${ans} m` }
  },
  chladni (d1, d2) {
    const f0 = 100 * d1
    const modes = [[1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5]]
    const [n, m] = modes[(d1 + d2) % 6]; const s = n * n + m * m; const ans = (f0 * s) / 5
    return { type: 'number', params: { f0, n, m }, answer: ans, solution: `f = ${f0} · (${n}² + ${m}²) / (1² + 2²) = ${f0} · ${s} / 5 = ${ans} Hz` }
  },
  skyblue (d1, d2, nf) {
    const pairs = [[400, 700], [450, 700], [450, 650], [400, 600], [500, 700], [420, 630]]
    const [a, b] = pairs[(d1 + d2 * 2) % 6]; const exact = (b / a) ** 4; const ans = Math.round(exact * 100) / 100
    return { type: 'number', params: { a, b }, answer: ans, tol: 0.02, solution: `(${b} / ${a})⁴ ≈ ${nf(ans, 2)}` }
  },
  meissner (d1, d2) {
    const mats = [['Nb', 9], ['MgB₂', 39], ['YBa₂Cu₃O₇', 92], ['Bi₂Sr₂Ca₂Cu₃O₁₀', 110], ['Tl₂Ba₂Ca₂Cu₃O₁₀', 125], ['HgBa₂Ca₂Cu₃O₈', 133]]
    const [mat, tc] = mats[(d1 + d2) % 6]; const ans = tc - 273
    return { type: 'number', params: { mat, tc }, answer: ans, solution: `${tc} ${M} 273 = ${fmt(ans)} °C` }
  },

  // ───────── Съдове, движение, БЖ, магнитно поле, изобретател
  vessels (d1, d2, nf) {
    const rho = [740, 800, 920][(d1 + d2) % 3]; const h2 = [5, 10, 15, 20, 25][(d1 * d2) % 5]; const ans = (rho * h2) / 1000
    return { type: 'number', params: { rho, h2 }, answer: ans, tol: 0.05, solution: `h₁ = ρ₂·h₂ / ρ₁ = ${rho} · ${h2} / 1000 = ${nf(ans, 2)} cm` }
  },
  speedlaw (d1, d2) {
    const v0 = d1; const a = 1 + (d2 % 3); const t = 2 + ((d1 + d2) % 5); const ans = v0 + a * t
    return { type: 'number', params: { v0, a, t }, answer: ans, solution: `v = v₀ + a·t = ${v0} + ${a} · ${t} = ${ans} m/s` }
  },
  incline (d1, d2) {
    const a = 1 + (d1 % 3); const t = 2 + (d2 % 4); const v1 = d1 + d2; const v2 = v1 + a * t
    return { type: 'number', params: { v1, v2, t }, answer: a, solution: `a = Δv / Δt = (${v2} ${M} ${v1}) / ${t} = ${a} m/s²` }
  },
  bz (d1, d2) {
    const p = 20 + 10 * (d1 % 4); const m = 2 + ((d1 + d2) % 5); const ans = p * m
    return { type: 'number', params: { p, m }, answer: ans, solution: `${m} · ${p} s = ${ans} s` }
  },
  bfield (d1, d2, nf) {
    const I = 5 * d1; const r = [1, 2, 5, 10][(d1 + d2) % 4]; const ans = (20 * I) / r
    return { type: 'number', params: { I, r }, answer: ans, solution: `B = 2·10⁻⁷ · ${I} / ${nf(r / 100, 2)} m = ${ans} μT` }
  },
  inventor (d1, d2, nf) {
    const v = 2 * (1 + ((d1 + d2) % 5)); const h = (v * v) / 20
    return { type: 'number', params: { h: nf(h, 1) }, answer: v, solution: `m·g·h = m·v²/2 ⇒ v = √(2 · 10 · ${nf(h, 1)}) = √${v * v} = ${v} m/s` }
  },

  // ───────── Светът на Шифрите: криптография и кибернетика
  binary (d1, d2) {
    const n = (d1 * 7 + d2 * 5) % 60 + 5; const b = n.toString(2)
    const parts = [...b].map((c, i) => (c === '1' ? 2 ** (b.length - 1 - i) : 0)).filter(Boolean)
    return { type: 'number', params: { b }, answer: n, solution: `${b}₂ = ${parts.join(' + ')} = ${n}` }
  },
  caesar (d1, d2) {
    const x = (d1 * 5 + d2 * 3) % 26; const k = 3 + ((d1 + d2) % 8); const ans = (x + k) % 26
    return { type: 'number', params: { x, k }, answer: ans, solution: `(${x} + ${k}) mod 26 = ${x + k} mod 26 = ${ans}` }
  },
  twenty (d1, d2) {
    const N = [8, 16, 30, 50, 100, 200, 500, 1000, 1024, 2000, 64][(d1 * 2 + d2) % 11]; const ans = Math.ceil(Math.log2(N))
    return { type: 'number', params: { N }, answer: ans, solution: `2^${ans - 1} = ${2 ** (ans - 1)} < ${N} ≤ 2^${ans} = ${2 ** ans} ⇒ ${ans}` }
  },
  freq (d1, d2) {
    const n = [200, 400, 500][(d1 + d2) % 3]; const pct = [5, 8, 10, 12][(d1 * d2) % 4]; const k = (n * pct) / 100
    return { type: 'number', params: { n, k }, answer: pct, solution: `${k} / ${n} · 100 = ${pct} %` }
  },
  thermostat (d1, d2) {
    const a = 20 + (d1 % 4); const b = a - (1 + (d2 % 4)); const k = [2, 3, 5][(d1 + d2) % 3]; const ans = k * (a - b)
    return { type: 'number', params: { a, b, k }, answer: ans, solution: `P = ${k} %/°C · (${a} °C ${M} ${b} °C) = ${k} %/°C · ${a - b} °C = ${ans} %` }
  },
  life (d1, d2) {
    const alive = d1 % 2 === 1; const n = (d1 + d2 + (alive ? 0 : 1)) % 9
    const lives = alive ? n === 2 || n === 3 : n === 3
    return {
      type: 'choice',
      params: { state: alive ? 't:sims.life.alive' : 't:sims.life.dead', n },
      choices: [{ key: 'sims.life.willLive' }, { key: 'sims.life.willDie' }],
      answer: lives ? 0 : 1,
      solution: `${alive ? '● ' : '○ '}${n} → ${lives ? '●' : '○'}  (${alive ? '2–3' : '3'})`
    }
  },
  dh (d1, d2) {
    const g = [2, 3, 5][d1 % 3]; const a = 2 + (d2 % 5); const p = [7, 11, 13, 17, 23][(d1 + d2) % 5]
    let r = 1; for (let i = 0; i < a; i++) r = (r * g) % p
    return { type: 'number', params: { g, a, p }, answer: r, solution: `${g}^${a} = ${g ** a} = ${Math.floor(g ** a / p)} · ${p} + ${r} ⇒ ${r}` }
  },
  hamming (d1, d2) {
    const bits = [d1 % 2, d2 % 2, (d1 + d2) % 2, Math.floor(d1 / 2) % 2, Math.floor(d2 / 2) % 2, (d1 * d2) % 2]
    const ones = bits.reduce((s, x) => s + x, 0); const ans = ones % 2
    return { type: 'number', params: { bits: bits.join(' ') }, answer: ans, solution: `${bits.join(' ')} → ${ones} ⇒ p = ${ans} (${ones} + ${ans} = ${ones + ans})` }
  },
  robot (d1, d2) {
    const e = 2 + d1; const k = [2, 3, 4, 5][d2 % 4]; const ans = e * k
    return { type: 'number', params: { e, k }, answer: ans, solution: `ω = Kp · e = ${k} · ${e} = ${ans}°/s` }
  },
  rsa (d1, d2) {
    const pr = [3, 5, 7, 11, 13, 17]; const p = pr[d1 - 1]; const q = pr[(d1 + d2) % 6] === p ? pr[(d1 + d2 + 1) % 6] : pr[(d1 + d2) % 6]; const ans = (p - 1) * (q - 1)
    return { type: 'number', params: { p, q }, answer: ans, solution: `φ = (${p} ${M} 1)(${q} ${M} 1) = ${p - 1} · ${q - 1} = ${ans}` }
  },
  perceptron (d1, d2) {
    const w1 = d1 - 3; const w2 = 4 - d2; const b = (d1 + d2) % 3 - 1; const x1 = d2 % 2; const x2 = 1
    const ans = w1 * x1 + w2 * x2 + b
    return { type: 'number', params: { w1: fmt(w1), w2: fmt(w2), b: fmt(b), x1, x2 }, answer: ans, solution: `${fmt(w1)} · ${x1} + ${fmt(w2)} · ${x2} + ${fmt(b)} = ${fmt(ans)}` }
  },

  // ───────── Електроника и логика (кръг 54, по идеи от „The Elements of Computing Systems“) ─────────
  switches (d1, d2) {
    const series = d1 % 2 === 1; const A = d2 % 2; const B = Math.floor(d2 / 2) % 2
    const lit = series ? A & B : A | B
    return {
      type: 'choice',
      params: { mode: series ? 't:sims.sw.mSeries' : 't:sims.sw.mParallel', A, B },
      choices: [{ key: 'sims.sw.on' }, { key: 'sims.sw.off' }],
      answer: lit ? 0 : 1,
      solution: series ? `A · B = ${A} · ${B} = ${lit}` : `A + B = ${A} + ${B} = ${lit}`
    }
  },
  gates (d1, d2) {
    const G = ['and', 'or', 'xor', 'nand', 'nor', 'not']; const g = G[(d1 + d2) % 6]; const A = d1 % 2; const B = d2 % 2
    const F = { and: A & B, or: A | B, xor: A ^ B, nand: 1 - (A & B), nor: 1 - (A | B), not: 1 - A }
    const E = { and: `${A} · ${B}`, or: `${A} + ${B}`, xor: `${A} ⊕ ${B}`, nand: `¬(${A} · ${B})`, nor: `¬(${A} + ${B})`, not: `¬${A}` }
    return { type: 'number', params: { g: `t:sims.gates.g.${g}`, A, B: g === 'not' ? '-' : B }, answer: F[g], solution: `${E[g]} = ${F[g]}` }
  },
  nand (d1, d2) {
    const A = d1 % 2; const B = d2 % 2; const n = (x, y) => 1 - (x & y); const kind = (d1 + d2) % 3
    const exprs = [
      [`NAND(NAND(${A}, ${B}), NAND(${A}, ${B}))`, n(n(A, B), n(A, B)), `NAND(${n(A, B)}, ${n(A, B)})`],
      [`NAND(NAND(${A}, ${A}), NAND(${B}, ${B}))`, n(n(A, A), n(B, B)), `NAND(${n(A, A)}, ${n(B, B)})`],
      [`NAND(${A}, NAND(${A}, ${B}))`, n(A, n(A, B)), `NAND(${A}, ${n(A, B)})`]
    ]
    const [e, ans, mid] = exprs[kind]
    return { type: 'number', params: { e }, answer: ans, solution: `${e} = ${mid} = ${ans}` }
  },
  boolean (d1, d2) {
    const L = [['x · y', 2], ['x + y', 6], ['x · y + z', 5], ['¬x · z', 2], ['x ⊕ y', 4], ['x + y + z', 7], ['(x + y) · z', 3], ['¬(x · y)', 6], ['x · y · z', 1], ['¬x + ¬y', 6], ['¬(x + y)', 2], ['x ⊕ z', 4]]
    const [e, ans] = L[(d1 * 2 + d2) % 12]
    return { type: 'number', params: { e }, answer: ans, solution: `f = ${e}: ${ans} / 8` }
  },
  adder (d1, d2) {
    const a = 1 + ((d1 * 3 + d2) % 9); const b = 1 + ((d2 * 2 + d1) % 7); const s = a + b
    const b4 = v => v.toString(2).padStart(4, '0')
    return { type: 'number', params: { a: b4(a), b: b4(b) }, answer: Number(s.toString(2)), solution: `${b4(a)} + ${b4(b)} = ${s.toString(2)}  (${a} + ${b} = ${s})` }
  },
  twos (d1, d2) {
    const v = -(d1 * 10 + d2 * 3 + 1); const code = (256 + v).toString(2).padStart(8, '0')
    return { type: 'number', params: { bits: code }, answer: v, solution: `${code} = −128 + ${128 + v} = ${fmt(v)}` }
  },
  alu (d1, d2) {
    const x = 2 + d1; const y = 1 + d2
    const L = [['000010', 'x + y', x + y], ['010011', 'x − y', x - y], ['000111', 'y − x', y - x], ['011111', 'x + 1', x + 1], ['110010', 'y − 1', y - 1], ['001111', '−x', -x]]
    const [bits, name, ans] = L[(d1 + d2 * 2) % 6]
    return { type: 'number', params: { bits: [...bits].join(' '), x, y }, answer: ans, solution: `${[...bits].join('')} → ${name} = ${fmt(ans)}` }
  },
  flipflop (d1, d2) {
    const seq = [[1, d1 % 2], [d2 % 2, 1 - (d1 % 2)], [(d1 + d2) % 2, d2 % 2], [0, (d1 * d2) % 2]]
    let out = 0; const trace = []
    for (const [load, inp] of seq) { if (load) out = inp; trace.push(out) }
    return { type: 'number', params: { seq: seq.map(([l, i]) => `(${l}, ${i})`).join(' → ') }, answer: out, solution: `out: ${trace.join(' → ')}` }
  },
  led (d1, d2) {
    const U = [5, 9, 12][d1 % 3]; const UL = [2, 3][d2 % 2]; const I = [10, 20, 25][(d1 + d2) % 3]
    const R = Math.round((U - UL) / (I / 1000))
    return { type: 'number', params: { U, UL, I }, answer: R, tol: 0.5, solution: `R = (${U} ${M} ${UL}) V / ${I} mA = ${U - UL} / ${String(I / 1000).replace('.', ',')} = ${R} Ω` }
  },
  divider (d1, d2) {
    const out = d1; const m = (d2 % 3) + 1; const R2 = 1 + (d2 % 2); const R1 = m * R2; const U = out * (m + 1)
    return { type: 'number', params: { U, R1, R2 }, answer: out, tol: 0.01, solution: `U₂ = ${U} · ${R2} / (${R1} + ${R2}) = ${U * R2} / ${R1 + R2} = ${out} V` }
  },
  transistor (d1, d2) {
    const beta = [50, 100, 200][d1 % 3]; const IB = 20 * (1 + ((d1 + d2) % 6)); const IC = beta * IB / 1000
    return { type: 'number', params: { beta, IB }, answer: IC, tol: 0.01, solution: `I_C = ${beta} · ${IB} μA = ${beta * IB} μA = ${String(IC).replace('.', ',')} mA` }
  },
  capacitor (d1, d2) {
    const R = [10, 20, 50, 100][d1 % 4]; const C = [100, 200, 500, 1000][d2 % 4]; const tau = R * C / 1000
    return { type: 'number', params: { R, C }, answer: tau, tol: 0.01, solution: `τ = R · C = ${R} 000 Ω · ${C} · 10⁻⁶ F = ${String(tau).replace('.', ',')} s` }
  },

  // ───────── Физика 2 (по идеи от simuphysics.com) ─────────
  kinematics (d1, d2) {
    const v0 = d1 + 1; const a = [1, 2, 4, 2, 1, 4][d2 - 1]; const t = [2, 4, 3, 2, 6, 5][d2 - 1]
    const s = v0 * t + (a * t * t) / 2
    return { type: 'number', params: { v0, a, t }, answer: s, solution: `s = v₀t + at²/2 = ${v0}·${t} + ${a}·${t}²/2 = ${s} m` }
  },
  circuits (d1, d2) {
    const [R1, R2] = [[6, 3], [4, 4], [12, 6], [10, 10], [20, 5], [3, 6]][d1 - 1]; const par = d2 % 2 === 0
    const R = par ? (R1 * R2) / (R1 + R2) : R1 + R2
    return { type: 'number', params: { R1, R2, how: par ? 't:chapters.circuits.challenge.par' : 't:chapters.circuits.challenge.ser' }, answer: R, solution: par ? `R = R₁R₂ / (R₁ + R₂) = ${R1}·${R2} / ${R1 + R2} = ${R} Ω` : `R = R₁ + R₂ = ${R1} + ${R2} = ${R} Ω` }
  },
  heat (d1, d2, nf = n => String(n)) {
    const m1 = d1; const T1 = 60 + 5 * d2; const m2 = (d2 % 3) + 1; const T2 = 10 + 2 * d1
    const T = (m1 * T1 + m2 * T2) / (m1 + m2)
    return { type: 'number', params: { m1, T1, m2, T2 }, answer: Math.round(T * 10) / 10, tol: 0.06, solution: `T = (${m1}·${T1} + ${m2}·${T2}) / (${m1} + ${m2}) = ${nf(T, 1)} °C` }
  },
  river (d1, d2) {
    const w = [20, 40, 60, 30, 50, 80][d1 - 1]; const vb = 2; const vc = [1, 2, 3, 1, 2, 3][d2 - 1]
    const x = (vc * w) / vb
    return { type: 'number', params: { w, vb, vc }, answer: x, solution: `t = w / v = ${w} / ${vb} = ${w / vb} s;  x = u · t = ${vc} · ${w / vb} = ${x} m` }
  },
  circular (d1, d2) {
    const v = 2 * d1; const r = [1, 2, 4, 1, 2, 4][d2 - 1]; const a = (v * v) / r
    return { type: 'number', params: { v, r }, answer: a, solution: `a = v² / r = ${v}² / ${r} = ${a} m/s²` }
  },
  faraday (d1, d2, nf = n => String(n)) {
    const N = [10, 20, 50, 100, 40, 25][d1 - 1]; const dF = [0.01, 0.02, 0.05, 0.1, 0.04, 0.03][d2 - 1]; const dt = 0.5
    const e = Math.round(((N * dF) / dt) * 1000) / 1000
    return { type: 'number', params: { N, f: nf(dF, 2), t: nf(dt, 1) }, answer: e, tol: 0.006, solution: `ε = N · ΔΦ / Δt = ${N} · ${nf(dF, 2)} / ${nf(dt, 1)} = ${nf(e, 2)} V` }
  },
  doppler (d1) {
    const [f, vs] = [[300, 40], [320, 20], [600, 40], [160, 20], [150, 40], [900, 40]][d1 - 1]
    const ans = (f * 340) / (340 - vs)
    return { type: 'number', params: { f, vs }, answer: ans, solution: `f′ = f · v / (v − vₛ) = ${f} · 340 / ${340 - vs} = ${ans} Hz` }
  },
  interference (d1, d2, nf = n => String(n)) {
    const lam = [400, 500, 600, 450, 550, 700][d1 - 1]; const d = [0.1, 0.2, 0.25, 0.5, 0.4, 0.2][d2 - 1]; const L = 1
    const y = (lam * L) / (d * 1000)
    return { type: 'number', params: { l: lam, d: nf(d, 2), L }, answer: Math.round(y * 100) / 100, tol: 0.011, solution: `Δy = λL / d = ${lam}·10⁻⁹ · ${L} / (${nf(d, 2)}·10⁻³) = ${nf(y, 2)} mm` }
  },
  spectrum (d1, d2, nf = n => String(n)) {
    const b = d1 % 3 + 1; const a = b + 1 + (d2 % 3)
    const E = 13.6 * (1 / (b * b) - 1 / (a * a))
    return { type: 'number', params: { a, b }, answer: Math.round(E * 100) / 100, tol: 0.02, solution: `ΔE = 13,6 · (1/${b}² − 1/${a}²) = ${nf(E, 2)} eV` }
  },
  fourier (d1, d2, nf = n => String(n)) {
    const n = 2 * ((d1 + d2) % 6) + 3
    return { type: 'number', params: { n }, answer: Math.round(1000 / n) / 1000, tol: 0.006, solution: `bₙ = 1/n = 1/${n} ≈ ${nf(1 / n, 3)}` }
  },

  // ───────── Вероятности (по записките на Л. Цанков, гл. 1–2.1) ─────────
  coins (d1, d2, nf = n => String(n)) {
    const n = [10, 20, 50, 100, 40, 25][d1 - 1]; const m = Math.round(n * [0.3, 0.45, 0.5, 0.55, 0.6, 0.4][d2 - 1])
    return { type: 'number', params: { n, m }, answer: m / n, tol: 0.006, solution: `ν = m / n = ${m} / ${n} = ${nf(m / n, 2)}` }
  },
  darts (d1, d2, nf = n => String(n)) {
    const a = d1 - 1; const b = Math.min(10, a + d2 + 1)
    return { type: 'number', params: { a, b }, answer: (b - a) / 10, tol: 0.006, solution: `P = (${b} − ${a}) / (10 − 0) = ${nf((b - a) / 10, 2)}` }
  },
  events (d1, d2) {
    const k = (d1 % 4) + 2; const even = d2 % 2 === 0
    const A = [1, 2, 3, 4, 5, 6].filter(x => (x % 2 === 0) === even); const B = [1, 2, 3, 4, 5, 6].filter(x => x > k)
    const U = [...new Set([...A, ...B])].sort()
    return { type: 'number', params: { A: even ? '{2, 4, 6}' : '{1, 3, 5}', k }, answer: U.length, solution: `A ∪ B = {${U.join(', ')}}  →  ${U.length}` }
  },
  urn (d1, d2) {
    const n = d1 + 4; const k = d2 % 2 ? 2 : 3; const ordered = d2 > 3
    const f = m => (m <= 1 ? 1 : m * f(m - 1))
    const ans = ordered ? f(n) / f(n - k) : f(n) / (f(k) * f(n - k))
    return { type: 'number', params: { n, k, how: ordered ? 't:chapters.urn.challenge.ordered' : 't:chapters.urn.challenge.unordered' }, answer: ans, solution: ordered ? `V = ${n}!/${n - k}! = ${ans}` : `C(${n}, ${k}) = ${n}!/(${k}!·${n - k}!) = ${ans}` }
  },
  lotto (d1) {
    const n = [10, 12, 15, 20, 8, 9][d1 - 1]; const k = 3
    const ans = (n * (n - 1) * (n - 2)) / 6
    return { type: 'number', params: { n, k }, answer: ans, solution: `C(${n}, 3) = ${n}·${n - 1}·${n - 2} / 6 = ${ans}` }
  }
}

export function makeChallenge (chapterId, d1, d2, nf) {
  const gen = CHALLENGES[chapterId]
  return gen ? gen(d1, d2, nf) : null
}

/** Разчита отговор: приема „−3“, „-3“, „3,14“ и „3.14“. */
export function parseAnswer (str) {
  if (str == null) return NaN
  const s = String(str).trim().replace(/[−–]/g, '-').replace(',', '.').replace(/\s+/g, '')
  if (s === '' || s === '-') return NaN
  return Number(s)
}
