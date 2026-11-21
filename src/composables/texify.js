// Превръща формулите от текстовете („Fₐ = ρ · g · V“, „1/f = 1/d + 1/d′“, „x = (−b ± √D) / 2a“)
// в LaTeX за KaTeX: истински дроби, корени, степени и индекси, правилни шрифтове за функции и мерни единици.
// Правило за дробите:
//   a/b    (без интервали) — дели най-близките „плътни“ части: mv²/2, h/(mₑc), Δe/Δt, x²/2!;
//   a / b  (с интервали)   — числителят е всичко назад до „=“, „+“, „−“, „,“ …; знаменателят е до „·“, „=“, „+“ …
//   Така „F = k · q₁ · q₂ / r²“ става F = k·q₁·q₂ върху r², а „a = Δv / Δt · …“ спира знаменателя на „·“.

const SUP = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁺': '+', '⁻': '-', '⁼': '=', '⁽': '(', '⁾': ')', 'ⁿ': 'n', 'ⁱ': 'i', 'ᵃ': 'a', 'ᵇ': 'b', 'ᶜ': 'c', 'ᵈ': 'd', 'ᵉ': 'e', 'ᶠ': 'f', 'ᵍ': 'g', 'ʰ': 'h', 'ʲ': 'j', 'ᵏ': 'k', 'ˡ': 'l', 'ᵐ': 'm', 'ᵒ': 'o', 'ᵖ': 'p', 'ʳ': 'r', 'ˢ': 's', 'ᵗ': 't', 'ᵘ': 'u', 'ᵛ': 'v', 'ʷ': 'w', 'ˣ': 'x', 'ʸ': 'y', 'ᶻ': 'z' }
const SUB = { '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4', '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9', '₊': '+', '₋': '-', '₌': '=', '₍': '(', '₎': ')', 'ₐ': 'a', 'ₑ': 'e', 'ₒ': 'o', 'ₓ': 'x', 'ₔ': 'ə', 'ₕ': 'h', 'ₖ': 'k', 'ₗ': 'l', 'ₘ': 'm', 'ₙ': 'n', 'ₚ': 'p', 'ₛ': 's', 'ₜ': 't', 'ᵢ': 'i', 'ⱼ': 'j', 'ᵣ': 'r', 'ᵤ': 'u', 'ᵥ': 'v' }

// знаци за отношения и „слаби“ операции: границите на числителя при a / b
const REL = { '=': '=', '≈': '\\approx', '≠': '\\neq', '<': '<', '>': '>', '≤': '\\le', '≥': '\\ge', '→': '\\to', '←': '\\gets', '⇒': '\\Rightarrow', '⇔': '\\Leftrightarrow', '⇄': '\\rightleftarrows', '⇌': '\\rightleftharpoons', '↑': '\\uparrow', '↓': '\\downarrow', '∝': '\\propto', '~': '\\sim', '∼': '\\sim', '≡': '\\equiv', '≅': '\\cong', '∈': '\\in', '∉': '\\notin', '⊂': '\\subset' }
const LOWOP = { '+': '+', '-': '-', '−': '-', '–': '-', '±': '\\pm', '∓': '\\mp', ',': ',', ';': ';', '∪': '\\cup', '∩': '\\cap', '⊕': '\\oplus' }
const MULOP = { '·': '\\cdot', '×': '\\times', '⋅': '\\cdot', '∗': '\\ast', ':': ':' }
const SYM = { '¬': '\\neg', '∞': '\\infty', '∫': '\\int', '∑': '\\sum', '∏': '\\prod', '∂': '\\partial', '∇': '\\nabla', '…': '\\ldots', '⋯': '\\cdots', '∠': '\\angle', '△': '\\triangle', '□': '\\square', '⊥': '\\perp', '∥': '\\parallel', '∅': '\\varnothing', '∀': '\\forall', '∃': '\\exists', 'ħ': '\\hbar', 'ℓ': '\\ell', '%': '\\%', '#': '\\#', '&': '\\&', '!': '!', '★': '\\bigstar', '☉': '\\odot', '½': '\\tfrac12', 'Ā': '\\overline{A}', 'B̄': '\\overline{B}', '|': '|', '\'': "'", '′': "'", '″': "''" }
const OPEN = { '(': '(', '[': '[', '{': '\\{', '⌈': '\\lceil', '⌊': '\\lfloor', '⟨': '\\langle' }
const CLOSE = { ')': ')', ']': ']', '}': '\\}', '⌉': '\\rceil', '⌋': '\\rfloor', '⟩': '\\rangle' }
const FUNCS = new Set(['sin', 'cos', 'tan', 'cot', 'arcsin', 'arccos', 'arctan', 'sinh', 'cosh', 'tanh', 'log', 'ln', 'lg', 'exp', 'lim', 'max', 'min', 'det', 'deg', 'dim', 'gcd', 'sup', 'inf', 'arg'])
const OPNAMES = new Set(['mod', 'const', 'НОК', 'НОД', 'lcm', 'GCD', 'LCM', 'gcd', 'rad', 'sgn', 'Re', 'Im', 'tr'])
const UNITS = new Set(['km', 'cm', 'mm', 'nm', 'pm', 'µm', 'kg', 'mg', 'min', 'Hz', 'kHz', 'MHz', 'Pa', 'kPa', 'hPa', 'mol', 'eV', 'keV', 'MeV', 'kWh', 'Wh', 'kW', 'MW', 'mA', 'kV', 'AU', 'ly', 'pc', 'dB', 'cal', 'kcal', 'rpm', 'mph', 'ml', 'dm', 'cd', 'lm', 'lx', 'Wb', 'kJ', 'MJ'])
const UNIT1 = new Set(['m', 's', 'g', 'N', 'J', 'W', 'V', 'A', 'K', 'C', 'T', 'h', 'l', 'L', 'Ω', 'F', 'H', '°'])
const WORDS = new Set(['and', 'or', 'if', 'of', 'the', 'to', 'for', 'per', 'not', 'all', 'with', 'new', 'key', 'gas', 'red', 'old', 'hot', 'sun', 'day', 'one', 'two', 'six', 'ten', 'yes', 'no', 'way', 'end', 'top', 'low', 'out', 'set', 'map', 'box', 'row', 'ice', 'how', 'net', 'sign'])
// кратки думи, които могат да са и произведение на променливи („at“ във v₀ + at): дума са само между интервали и не до знак
const MAYBE = new Set(['at', 'in', 'is', 'as', 'on', 'an', 'by', 'it', 'so', 'up', 'we', 'be'])
// функции, които KaTeX няма като команди (българско означение)
const OPFUNCS = new Set(['tg', 'cotg', 'lg', 'arctg', 'arccotg'])

const isLatin = c => /[A-Za-z]/.test(c)
const isCyr = c => /[Ѐ-ӿ]/.test(c)
const isGreek = c => /[Ͱ-Ͽ]/.test(c)
const isDigit = c => /[0-9]/.test(c)

// ── 1. токени ──
function tokenize (s) {
  const out = []
  let i = 0; let sp = 0; let bars = 0
  const push = (t, v, extra) => { out.push({ t, v, sp, ...extra }); sp = 0 }
  while (i < s.length) {
    const c = s[i]
    if (c === ' ' || c === ' ' || c === ' ') { let n = 0; while (s[i] === ' ' || s[i] === ' ' || s[i] === ' ') { n++; i++ } sp = n; continue }
    // число: 2 898 000, 1,618, 3.5
    if (isDigit(c)) {
      let j = i; while (j < s.length && (isDigit(s[j]) || ((s[j] === ',' || s[j] === '.') && isDigit(s[j + 1] || '')))) j++
      // хилядите, разделени с интервал (2 898 000)
      while (s[j] === ' ' && /^\d{3}(?!\d)/.test(s.slice(j + 1, j + 5)) && /\d{1,3}$/.test(s.slice(i, j))) j += 4
      let v = s.slice(i, j)
      // „1-ва“, „2-ри“: число с наставка
      if (s[j] === '-' && isCyr(s[j + 1] || '')) { let k = j + 1; while (k < s.length && isCyr(s[k])) k++; push('txt', s.slice(i, k)); i = k; continue }
      push('num', v); i = j; continue
    }
    if (SUP[c] !== undefined) { let j = i; let v = ''; while (j < s.length && SUP[s[j]] !== undefined) { v += SUP[s[j]]; j++ } push('sup', v); i = j; continue }
    if (SUB[c] !== undefined) { let j = i; let v = ''; while (j < s.length && SUB[s[j]] !== undefined) { v += SUB[s[j]]; j++ } push('sub', v); i = j; continue }
    // многобуквен индекс: U_LED → U с индекс LED (прав шрифт)
    if (c === '_' && /^[A-Za-zА-Яа-я]{2,}/.test(s.slice(i + 1))) { const m = s.slice(i + 1).match(/^[A-Za-zА-Яа-я]+/)[0]; push('sub', `\\mathrm{${m}}`, { raw: true }); i += 1 + m.length; continue }
    if (c === '_' && s[i + 1]) { push('sub', s[i + 1]); i += 2; continue }
    if (c === '^' && s[i + 1]) {
      if (s[i + 1] === '(') { const k = s.indexOf(')', i); push('sup', s.slice(i + 2, k)); i = k + 1; continue }
      let j = i + 1; while (j < s.length && /[0-9a-zA-Z+\-−]/.test(s[j]) && !(j > i + 1 && /[+\-−]/.test(s[j]))) j++
      push('sup', s.slice(i + 1, j)); i = j; continue
    }
    if (c === '°') { push('sup', '\\circ', { raw: true }); i++; continue }
    if (s[i + 1] === '̄') { push('id', `\\overline{${c}}`, { raw: true }); i += 2; continue }
    if (isLatin(c)) { let j = i; while (j < s.length && isLatin(s[j])) j++; push('lat', s.slice(i, j)); i = j; continue }
    if (isCyr(c)) {
      let j = i; while (j < s.length && (isCyr(s[j]) || (s[j] === '-' && isCyr(s[j + 1] || '')))) j++
      push('txt', s.slice(i, j)); i = j; continue
    }
    if (isGreek(c)) { push('id', c); i++; continue }
    if (c === '√') { push('sqrt', ''); i++; continue }
    if (c === '∛') { push('sqrt', '3'); i++; continue }
    if (c === '∜') { push('sqrt', '4'); i++; continue }
    if (c === '/' || c === '⁄') { push('slash', '/'); i++; continue }
    // „2–3“: тире между числа (интервал от стойности); „H–O–H“: химична връзка
    if (c === '–' && !sp && s[i + 1] && s[i + 1] !== ' ') { push('sym', '\\text{–}', { ch: '–' }); i++; continue }
    // „|x|“ → \lvert x \rvert; „P(A | B)“ (с интервали) → \mid
    if (c === '|' || c === '∣') {
      if (sp && s[i + 1] === ' ') { push('rel', '\\mid'); i++; continue }
      bars = (bars + 1) % 2; push('sym', bars ? '\\lvert' : '\\rvert', { ch: '|' }); i++; continue
    }
    if (OPEN[c]) { push('open', c); i++; continue }
    if (CLOSE[c]) { push('close', c); i++; continue }
    if (REL[c]) { push('rel', REL[c]); i++; continue }
    if (LOWOP[c]) { push('low', LOWOP[c], { ch: c }); i++; continue }
    if (MULOP[c]) { push('mul', MULOP[c]); i++; continue }
    if (SYM[c] !== undefined) { push('sym', SYM[c], { ch: c }); i++; continue }
    push('sym', c, { ch: c }); i++
  }
  return out
}

// ── 2. дърво: скоби, степени/индекси, корени ──
function parse (toks) {
  let i = 0
  function seq (closer) {
    const items = []
    while (i < toks.length) {
      const tk = toks[i]
      if (tk.t === 'close') { if (closer) { i++; return { items, close: tk.v } } i++; items.push({ t: 'sym', v: CLOSE[tk.v], sp: tk.sp }); continue }
      if (tk.t === 'open') {
        i++
        // „|x|“ и „det (a b; c d)“ остават като обикновени скоби
        const r = seq(true)
        items.push({ t: 'group', open: tk.v, close: r?.close || '', items: r?.items || [], sp: tk.sp })
        continue
      }
      if ((tk.t === 'sup' || tk.t === 'sub') && items.length && !tk.sp) {
        const base = items[items.length - 1]
        base[tk.t] = tk; i++; continue
      }
      if (tk.t === 'sqrt') {
        i++
        const nxt = toks[i]
        let arg
        if (nxt && nxt.t === 'open') { i++; const r = seq(true); arg = { t: 'group', open: '', close: '', items: r?.items || [] } } else if (nxt) { arg = { ...nxt }; i++; while (toks[i] && (toks[i].t === 'sup' || toks[i].t === 'sub') && !toks[i].sp) { arg[toks[i].t] = toks[i]; i++ } } else arg = { t: 'sym', v: '' }
        items.push({ t: 'sqrt', idx: tk.v, arg, sp: tk.sp })
        continue
      }
      items.push({ ...tk }); i++
    }
    return closer ? null : { items }
  }
  return seq(false).items
}

// ── 3. дроби ──
const tightPart = it => it.t !== 'rel' && it.t !== 'low' && it.t !== 'mul' && it.t !== 'slash' && !(it.t === 'sym' && it.v === '\\ldots')
function fractions (items) {
  items.forEach(it => { if (it.t === 'group') it.items = fractions(it.items); if (it.t === 'sqrt' && it.arg.t === 'group') it.arg.items = fractions(it.arg.items) })
  for (let k = 0; k < items.length; k++) {
    const sl = items[k]
    if (sl.t !== 'slash') continue
    const nxt = items[k + 1]
    const spaced = sl.sp > 0 || (nxt && nxt.sp > 0)
    let a = k; let b = k + 1
    if (!spaced) {
      // плътно: назад, докато няма интервал и не е операция
      while (a > 0 && tightPart(items[a - 1]) && (a === k || !items[a].sp)) a--
      while (b < items.length && tightPart(items[b]) && (b === k + 1 || !items[b].sp)) b++
    } else {
      // с интервали: числителят назад до „=“, „+“, „−“ (двоичен), „,“ или голям интервал; знаменателят напред до операция
      while (a > 0) {
        const p = items[a - 1]
        if (p.t === 'rel' || p.t === 'slash' || (p.t === 'low' && !(a - 1 === 0)) || (a < k && items[a].sp >= 2)) break
        if (p.t === 'low' && a - 1 === 0) break
        a--
      }
      while (b < items.length) {
        const q = items[b]
        if (b > k + 1 && (q.t === 'rel' || q.t === 'low' || q.t === 'mul' || q.t === 'slash' || q.sp >= 2)) break
        if (b === k + 1 && (q.t === 'rel' || q.t === 'mul')) break
        b++
      }
    }
    const num = items.slice(a, k); const den = items.slice(k + 1, b)
    if (!num.length || !den.length) continue
    const frac = { t: 'frac', num: strip(num), den: strip(den), sp: items[a].sp }
    items.splice(a, b - a, frac)
    k = a
  }
  return items
}
// „(1 + √5) / 2“: външните скоби на числител/знаменател вече са излишни
function strip (part) {
  if (part.length === 1 && part[0].t === 'group' && part[0].open === '(' && part[0].close === ')' && !part[0].sup && !part[0].sub) return part[0].items.map((x, j) => (j ? x : { ...x, sp: 0 }))
  return part.map((x, j) => (j ? x : { ...x, sp: 0 }))
}

// ── 4. LaTeX ──
function scripts (it, chem) {
  let s = ''
  if (it.sub) s += `_{${scriptTex(it.sub, true, chem)}}`
  if (it.sup) s += `^{${scriptTex(it.sup, false, chem)}}`
  return s
}
function scriptTex (tk, isSub, chem) {
  if (tk.raw) return tk.v
  const v = tk.v
  // думи в индекса (ₘₐₓ, „всички“) са с прав шрифт; отделните букви остават курсив
  if (/^[A-Za-z]{2,}$/.test(v) && isSub) return `\\mathrm{${v}}`
  if (/[Ѐ-ӿ]/.test(v)) return `\\text{${v}}`
  return texify(v, { chem, nested: true })
}
function emitSeq (items, chem) {
  let out = ''
  let prev = null
  for (let k = 0; k < items.length; k++) {
    const it = items[k]
    if (it.sp >= 2 && k > 0 && !(prev && prev.t === 'low' && prev.ch === ',')) out += '\\quad '
    else if (it.sp >= 2 && prev && prev.t === 'low' && prev.ch === ',') out += '\\quad '
    // текст до текст: обединяваме с интервал
    if (it.t === 'txt' || (it.t === 'lat' && isWord(it.v, it, prev, items[k + 1]))) {
      let words = [it.v]; let j = k
      while (items[j + 1] && (items[j + 1].t === 'txt' || (items[j + 1].t === 'lat' && isWord(items[j + 1].v, items[j + 1], items[j], items[j + 2]))) && !items[j + 1].sup && !items[j + 1].sub && !items[j].sup && !items[j].sub) { j++; words.push(items[j].v) }
      const before = prev && it.sp && !['rel', 'low', 'mul', 'slash'].includes(prev.t) ? '\\ ' : ''
      const after = items[j + 1] && items[j + 1].sp && !['rel', 'low', 'mul', 'slash'].includes(items[j + 1].t) ? '\\ ' : ''
      out += `${before}\\text{${words.join(' ')}}${scripts(items[j], chem)}${after}`
      prev = items[j]; k = j; continue
    }
    out += emit(it, prev, chem)
    prev = it
  }
  return out
}
const isWord = (v, it, prev, next) => (MAYBE.has(v) && it && it.sp && next && next.sp && prev && !['rel', 'low', 'mul', 'slash'].includes(prev.t) && !['rel', 'low', 'mul', 'slash'].includes(next.t)) || WORDS.has(v) || (v.length >= 4 && !FUNCS.has(v) && !OPFUNCS.has(v) && !OPNAMES.has(v) && !UNITS.has(v))
function emit (it, prev, chem) {
  const sc = scripts(it, chem)
  switch (it.t) {
    case 'num': return it.v.replace(/,/g, '{,}').replace(/ /g, '\\,') + sc
    case 'id': return it.v + sc
    case 'lat': {
      const v = it.v
      const afterNum = prev && prev.t === 'num' && it.sp
      if (afterNum && (UNITS.has(v) || UNIT1.has(v))) return `\\,\\mathrm{${v}}${sc}~`
      if (FUNCS.has(v)) return `\\${v}${sc} `
      if (OPFUNCS.has(v)) return `\\operatorname{${v}}${sc} `
      if (v === 'mod') return '\\bmod '
      if (OPNAMES.has(v)) return `\\operatorname{${v}}${sc}`
      if (UNITS.has(v) || (afterNum && UNIT1.has(v))) return `${prev && prev.t === 'num' ? '\\,' : ''}\\mathrm{${v}}${sc}~`
      if (chem) return `\\mathrm{${v}}${sc}`
      return v + sc
    }
    case 'txt': return `\\text{${it.v}}${sc}`
    case 'rel': return ` ${it.v} `
    case 'low': return it.v === ',' ? ',\\ ' : it.v === ';' ? ';\\ ' : ` ${it.v} `
    case 'mul': return ` ${it.v} `
    case 'slash': return '/'
    case 'sym': {
      if (it.ch === 'Σ' || it.ch === '∑') return '\\sum ' + sc
      return (/^\\[a-zA-Z]+$/.test(it.v) ? it.v + ' ' : it.v) + sc
    }
    case 'sqrt': {
      const a = it.arg.t === 'group' ? emitSeq(it.arg.items, chem) : emit(it.arg, null, chem)
      return `\\sqrt${it.idx ? `[${it.idx}]` : ''}{${a}}${sc}`
    }
    case 'frac': return `\\${NESTED ? 'frac' : 'dfrac'}{${emitSeq(it.num, chem)}}{${emitSeq(it.den, chem)}}${sc}`
    case 'group': {
      const mat = matrixOf(it, chem)
      if (mat) return (prev && prev.t === 'lat' && prev.v === 'det' ? '' : '') + mat + sc
      const inner = emitSeq(it.items, chem)
      const tall = it.items.some(x => x.t === 'frac' || x.t === 'sqrt' || (x.t === 'group' && /dfrac/.test(emitSeq(x.items, chem))))
      const o = OPEN[it.open] ?? ''; const c = CLOSE[it.close] ?? ''
      if (!o && !c) return `{${inner}}${sc}`
      return tall ? `\\left${o || '.'}${inner}\\right${c || '.'}${sc}` : `${o}${inner}${c}${sc}`
    }
    default: return ''
  }
}

// „(a b; c d)“ → матрица: редовете са разделени с „;“, елементите с интервал
function matrixOf (g, chem) {
  if (g.open !== '(' || !g.items.some(x => x.t === 'low' && x.v === ';')) return ''
  const rows = [[]]
  for (const x of g.items) { if (x.t === 'low' && x.v === ';') rows.push([]); else rows[rows.length - 1].push(x) }
  if (rows.some(r => r.some(x => x.t !== 'id' && x.t !== 'lat' && x.t !== 'num' && !(x.t === 'low' && x.v === '-')))) return ''
  const cells = rows.map(r => { const c = []; r.forEach((x, j) => { if (j === 0 || x.sp) c.push([x]); else c[c.length - 1].push(x) }); return c })
  if (cells.some(r => r.length < 2) || cells.some(r => r.length !== cells[0].length)) return ''
  return `\\begin{pmatrix}${cells.map(r => r.map(c => emitSeq(c.map((x, j) => (j ? x : { ...x, sp: 0 })), chem)).join(' & ')).join(' \\\\ ')}\\end{pmatrix}`
}

// химия: „HCl + NaOH → NaCl + H₂O“, „Na⁺“, „CO₂“ — буквите са прави
export function looksChemical (s) {
  return (/[→⇌⇄]/.test(s) && /(?:^|[\s+(])\d*[A-Z][a-z]?(?:[₀-₉⁺⁻]|[A-Z])/.test(s)) || /[A-Z][a-z][⁺⁻]|[A-Z]–[A-Z]/.test(s)
}

/** Текстова формула → LaTeX. */
let NESTED = false
export function texify (s, { chem, nested, compact } = {}) {
  if (!s) return ''
  const was = NESTED; NESTED = !!(nested || compact) // compact: по-ниски дроби за редове в списъци
  const isChem = chem ?? (!nested && looksChemical(s))
  const items = fractions(parse(tokenize(String(s))))
  const out = emitSeq(items, isChem).replace(/\s+/g, ' ').trim()
    .replace(/~\s*(?=$|[=+\-<>,;)\]]|\\(?:approx|cdot|to|le|ge|quad|right|times|sim|propto))/g, ' ').trim()
  NESTED = was
  return out
}
