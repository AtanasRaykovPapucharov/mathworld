// Първите 20 елемента + няколко допълнителни, нужни в уравненията. Имената са на двата езика.
// group = номер на A-група (1–8), metal: 'm' метал, 'n' неметал, 's' полуметал, 'g' благороден газ.
// n = брой неутрони на най-разпространения изотоп.
export const ELEMENTS = [
  { Z: 1, sym: 'H', bg: 'Водород', en: 'Hydrogen', mass: 1.008, group: 1, period: 1, kind: 'n', n: 0 },
  { Z: 2, sym: 'He', bg: 'Хелий', en: 'Helium', mass: 4.003, group: 8, period: 1, kind: 'g', n: 2 },
  { Z: 3, sym: 'Li', bg: 'Литий', en: 'Lithium', mass: 6.94, group: 1, period: 2, kind: 'm', n: 4 },
  { Z: 4, sym: 'Be', bg: 'Берилий', en: 'Beryllium', mass: 9.012, group: 2, period: 2, kind: 'm', n: 5 },
  { Z: 5, sym: 'B', bg: 'Бор', en: 'Boron', mass: 10.81, group: 3, period: 2, kind: 's', n: 6 },
  { Z: 6, sym: 'C', bg: 'Въглерод', en: 'Carbon', mass: 12.011, group: 4, period: 2, kind: 'n', n: 6 },
  { Z: 7, sym: 'N', bg: 'Азот', en: 'Nitrogen', mass: 14.007, group: 5, period: 2, kind: 'n', n: 7 },
  { Z: 8, sym: 'O', bg: 'Кислород', en: 'Oxygen', mass: 15.999, group: 6, period: 2, kind: 'n', n: 8 },
  { Z: 9, sym: 'F', bg: 'Флуор', en: 'Fluorine', mass: 18.998, group: 7, period: 2, kind: 'n', n: 10 },
  { Z: 10, sym: 'Ne', bg: 'Неон', en: 'Neon', mass: 20.18, group: 8, period: 2, kind: 'g', n: 10 },
  { Z: 11, sym: 'Na', bg: 'Натрий', en: 'Sodium', mass: 22.99, group: 1, period: 3, kind: 'm', n: 12 },
  { Z: 12, sym: 'Mg', bg: 'Магнезий', en: 'Magnesium', mass: 24.305, group: 2, period: 3, kind: 'm', n: 12 },
  { Z: 13, sym: 'Al', bg: 'Алуминий', en: 'Aluminium', mass: 26.98, group: 3, period: 3, kind: 'm', n: 14 },
  { Z: 14, sym: 'Si', bg: 'Силиций', en: 'Silicon', mass: 28.085, group: 4, period: 3, kind: 's', n: 14 },
  { Z: 15, sym: 'P', bg: 'Фосфор', en: 'Phosphorus', mass: 30.974, group: 5, period: 3, kind: 'n', n: 16 },
  { Z: 16, sym: 'S', bg: 'Сяра', en: 'Sulfur', mass: 32.06, group: 6, period: 3, kind: 'n', n: 16 },
  { Z: 17, sym: 'Cl', bg: 'Хлор', en: 'Chlorine', mass: 35.45, group: 7, period: 3, kind: 'n', n: 18 },
  { Z: 18, sym: 'Ar', bg: 'Аргон', en: 'Argon', mass: 39.95, group: 8, period: 3, kind: 'g', n: 22 },
  { Z: 19, sym: 'K', bg: 'Калий', en: 'Potassium', mass: 39.098, group: 1, period: 4, kind: 'm', n: 20 },
  { Z: 20, sym: 'Ca', bg: 'Калций', en: 'Calcium', mass: 40.078, group: 2, period: 4, kind: 'm', n: 20 }
]

/** Електронни слоеве по опростения модел на Бор (до Z = 20): 2, 8, 8, 2. */
export function shells (e) {
  const caps = [2, 8, 8, 2]; const out = []
  let left = e
  for (const c of caps) { if (left <= 0) break; out.push(Math.min(c, left)); left -= c }
  return out
}

// Цветове (CPK) и атомни маси за молекулите в уравненията.
export const ATOM = {
  H: { c: '#f2f2f2', m: 1 }, O: { c: '#ff4d4d', m: 16 }, C: { c: '#4a4a4a', m: 12 }, N: { c: '#4d7bff', m: 14 },
  Cl: { c: '#3ddc5a', m: 35.5 }, Na: { c: '#b06cff', m: 23 }, Fe: { c: '#e08a3c', m: 56 }, S: { c: '#ffd23d', m: 32 }
}

/** „H2O“ → { H: 2, O: 1 } */
export function parseFormula (f) {
  const out = {}
  for (const [, el, n] of f.matchAll(/([A-Z][a-z]?)(\d*)/g)) out[el] = (out[el] || 0) + (n ? +n : 1)
  return out
}
export const molarMass = f => Object.entries(parseFormula(f)).reduce((s, [el, n]) => s + ATOM[el].m * n, 0)
export const sub = f => f.replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[+d])
