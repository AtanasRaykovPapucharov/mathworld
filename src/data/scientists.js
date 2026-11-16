// Картички на учените: математици, физици и химици.
// Портретите са илюстрации, сглобени с редактора на аватари (не са снимки).
// Ако искаш истинска снимка, сложи файл public/scientists/<id>.jpg и добави id-то в PHOTOS.
// Текстовете (име, „известен с“, най-важното) са в i18n → sci.people.<id>.
import { AVATAR_OPTIONS } from 'components/avatar/avatar'

export const PHOTOS = [] // напр. ['newton', 'curie'] — само за файловете, които наистина са в public/scientists/

const SK = AVATAR_OPTIONS.skin; const HC = AVATAR_OPTIONS.hairColor
// f(кожа, коса, цвят на косата, брада, очила, шапка)
const f = (skin, hair, hc, facial = 'none', eyewear = 'none', headwear = 'none') => ({
  skin: SK[skin], hair, hairColor: HC[hc], browColor: HC[hc] === '#f2f2f2' ? '#c0c0c8' : HC[Math.min(hc, 5)], brows: 'soft',
  eyes: 'calm', eyeColor: '#3b2a1c', nose: 'soft', mouth: 'line', facial, eyewear, headwear, ears: 'none', extras: 'none', shirt: '#1f2347', background: '#141731'
})
const W = 8; const G = 5; const B = 0; const D = 1; const BR = 2; const A = 3; const BL = 4 // цветове на косата

// fields: math | phys | chem; born/died: години (отрицателни = пр.н.е.); chapters: свързани глави
export const SCIENTISTS = [
  // ── древност ──
  { id: 'thales', fields: ['math'], born: -624, died: -546, emblem: '∠ = 90°', chapters: ['thales'], face: f(1, 'side', W, 'longBeard', 'none', 'laurel') },
  { id: 'pythagoras', fields: ['math'], born: -570, died: -495, emblem: 'a² + b² = c²', chapters: ['pythagoras'], face: f(1, 'curly', G, 'longBeard', 'none', 'laurel') },
  { id: 'democritus', fields: ['chem'], born: -460, died: -370, emblem: 'ἄτομος', chapters: ['atom'], face: f(1, 'curly', BR, 'beard', 'none', 'laurel') },
  { id: 'euclid', fields: ['math'], born: -325, died: -265, emblem: '∞ простих', chapters: ['sieve', 'fields'], face: f(1, 'short', G, 'beard', 'none', 'laurel') },
  { id: 'archimedes', fields: ['math', 'phys'], born: -287, died: -212, emblem: 'Еврика!', chapters: ['lever', 'archimedes', 'lake', 'integral'], face: f(1, 'curly', W, 'beard', 'none', 'laurel') },
  { id: 'eratosthenes', fields: ['math'], born: -276, died: -194, emblem: '40 000 km', chapters: ['sieve', 'seasons'], face: f(1, 'short', BR, 'beard', 'none', 'laurel') },
  { id: 'hypatia', fields: ['math'], born: 360, died: 415, emblem: '◯ конични сечения', chapters: ['fountain'], face: f(1, 'long', D, 'none', 'none', 'laurel') },
  { id: 'brahmagupta', fields: ['math'], born: 598, died: 668, emblem: '0, −1', chapters: ['harbor'], face: f(3, 'bun', B, 'beard') },
  { id: 'alkhwarizmi', fields: ['math'], born: 780, died: 850, emblem: 'ал-джабр', chapters: ['scales'], face: f(2, 'short', B, 'beard') },
  { id: 'khayyam', fields: ['math'], born: 1048, died: 1131, emblem: 'x³', chapters: ['scales'], face: f(2, 'short', G, 'beard') },
  { id: 'fibonacci', fields: ['math'], born: 1170, died: 1250, emblem: '1, 1, 2, 3, 5, 8', chapters: ['stairs', 'abacus'], face: f(1, 'wave', BR) },
  // ── ренесанс и XVII век ──
  { id: 'copernicus', fields: ['phys'], born: 1473, died: 1543, emblem: '☉ в центъра', chapters: ['orbits', 'planets'], face: f(1, 'wave', D) },
  { id: 'cardano', fields: ['math'], born: 1501, died: 1576, emblem: '√−1', chapters: ['complex', 'dice'], face: f(1, 'short', D, 'longBeard') },
  { id: 'napier', fields: ['math'], born: 1550, died: 1617, emblem: 'log', chapters: ['explog'], face: f(1, 'short', BR, 'beard') },
  { id: 'galileo', fields: ['phys'], born: 1564, died: 1642, emblem: '🔭', chapters: ['galileo', 'pendulum', 'lens', 'cannon', 'moonphases'], face: f(1, 'side', A, 'beard') },
  { id: 'kepler', fields: ['phys'], born: 1571, died: 1630, emblem: 'T² ∝ a³', chapters: ['orbits', 'planets', 'exoplanet'], face: f(1, 'short', D, 'goatee') },
  { id: 'snell', fields: ['phys'], born: 1580, died: 1626, emblem: 'n₁ sin α = n₂ sin β', chapters: ['prism'], face: f(1, 'short', BR, 'goatee') },
  { id: 'descartes', fields: ['math'], born: 1596, died: 1650, emblem: '(x; y)', chapters: ['machine', 'polar'], face: f(1, 'long', B, 'mustache') },
  { id: 'fermat', fields: ['math'], born: 1601, died: 1665, emblem: 'xⁿ + yⁿ ≠ zⁿ', chapters: ['coins'], face: f(1, 'long', D, 'mustache') },
  { id: 'pascal', fields: ['math', 'phys'], born: 1623, died: 1662, emblem: '△ на Паскал', chapters: ['galton', 'pressure', 'coins'], face: f(1, 'long', BR) },
  { id: 'boyle', fields: ['chem', 'phys'], born: 1627, died: 1691, emblem: 'p·V = const', chapters: ['gas'], face: f(1, 'wig', G) },
  { id: 'huygens', fields: ['phys', 'math'], born: 1629, died: 1695, emblem: '〰 вълни', chapters: ['waves', 'pendulum'], face: f(1, 'wig', BR, 'mustache') },
  { id: 'hooke', fields: ['phys'], born: 1635, died: 1703, emblem: 'F = k·x', chapters: ['springs'], face: f(1, 'long', BR) },
  { id: 'newton', fields: ['phys', 'math'], born: 1643, died: 1727, emblem: 'F = m·a', chapters: ['newton', 'prism', 'orbits', 'derivative', 'weight'], face: f(1, 'wig', W) },
  { id: 'leibniz', fields: ['math'], born: 1646, died: 1716, emblem: '∫ dx', chapters: ['derivative', 'integral'], face: f(1, 'wig', B) },
  { id: 'jbernoulli', fields: ['math'], born: 1655, died: 1705, emblem: 'закон за големите числа', chapters: ['coins'], face: f(1, 'wig', BR) },
  // ── XVIII век ──
  { id: 'franklin', fields: ['phys'], born: 1706, died: 1790, emblem: '⚡', chapters: ['coulomb'], face: f(1, 'side', G, 'none', 'round') },
  { id: 'euler', fields: ['math'], born: 1707, died: 1783, emblem: 'e^{iπ} + 1 = 0', chapters: ['complex', 'explog'], face: f(1, 'wig', W) },
  { id: 'coulomb', fields: ['phys'], born: 1736, died: 1806, emblem: 'F = k·q₁q₂/r²', chapters: ['coulomb'], face: f(1, 'wig', W) },
  { id: 'lagrange', fields: ['math'], born: 1736, died: 1813, emblem: 'f′(x)', chapters: ['analysis'], face: f(1, 'wig', W) },
  { id: 'lavoisier', fields: ['chem'], born: 1743, died: 1794, emblem: 'm₁ = m₂', chapters: ['equation'], face: f(1, 'wig', W) },
  { id: 'volta', fields: ['phys'], born: 1745, died: 1827, emblem: '1 V', chapters: ['ohm'], face: f(1, 'wave', G) },
  { id: 'laplace', fields: ['math'], born: 1749, died: 1827, emblem: 'P(A)', chapters: ['events'], face: f(1, 'wig', W) },
  { id: 'dalton', fields: ['chem'], born: 1766, died: 1844, emblem: '● атоми', chapters: ['atom', 'mole'], face: f(1, 'side', W) },
  { id: 'fourier', fields: ['math', 'phys'], born: 1768, died: 1830, emblem: 'Σ sin nx', chapters: ['fourier'], face: f(1, 'wave', D) },
  { id: 'young', fields: ['phys'], born: 1773, died: 1829, emblem: '|| ивици', chapters: ['interference'], face: f(1, 'short', BR) },
  { id: 'ampere', fields: ['phys'], born: 1775, died: 1836, emblem: '1 A', chapters: ['circuits'], face: f(1, 'wave', D) },
  { id: 'avogadro', fields: ['chem', 'phys'], born: 1776, died: 1856, emblem: '6,022·10²³', chapters: ['mole'], face: f(1, 'short', D) },
  { id: 'gauss', fields: ['math', 'phys'], born: 1777, died: 1855, emblem: '1 + … + 100 = 5050', chapters: ['stairs', 'galton', 'regression'], face: f(1, 'short', W) },
  { id: 'davy', fields: ['chem'], born: 1778, died: 1829, emblem: 'Na, K', chapters: ['bonds'], face: f(1, 'curly', BR) },
  { id: 'berzelius', fields: ['chem'], born: 1779, died: 1848, emblem: 'H₂O', chapters: ['equation'], face: f(1, 'short', G) },
  { id: 'ohm', fields: ['phys'], born: 1789, died: 1854, emblem: 'I = U / R', chapters: ['ohm'], face: f(1, 'short', D) },
  { id: 'faraday', fields: ['phys', 'chem'], born: 1791, died: 1867, emblem: 'ε = −NΔΦ/Δt', chapters: ['faraday'], face: f(1, 'wave', G) },
  { id: 'lobachevsky', fields: ['math'], born: 1792, died: 1856, emblem: '△ < 180°', chapters: ['meadow'], face: f(1, 'short', D) },
  // ── XIX век ──
  { id: 'beron', bg: true, fields: ['phys'], born: 1799, died: 1871, emblem: 'Рибен буквар', chapters: ['abacus'], face: f(1, 'side', G, 'mustache') },
  { id: 'doppler', fields: ['phys'], born: 1803, died: 1853, emblem: 'f′ = f·v/(v − vₛ)', chapters: ['doppler', 'hubble'], face: f(1, 'short', BR) },
  { id: 'galois', fields: ['math'], born: 1811, died: 1832, emblem: 'групи', chapters: ['scales'], face: f(1, 'wave', D) },
  { id: 'lovelace', fields: ['math'], born: 1815, died: 1852, emblem: 'първа програма', chapters: ['stairs'], face: f(1, 'bun', B) },
  { id: 'boole', fields: ['math'], born: 1815, died: 1864, emblem: '1 ∧ 0 = 0', chapters: ['events'], face: f(1, 'short', D) },
  { id: 'joule', fields: ['phys'], born: 1818, died: 1889, emblem: '1 J', chapters: ['heat', 'coaster'], face: f(1, 'short', BR, 'beard') },
  { id: 'chebyshev', fields: ['math'], born: 1821, died: 1894, emblem: 'P(|X − μ| ≥ kσ) ≤ 1/k²', chapters: ['average'], face: f(1, 'short', G, 'beard') },
  { id: 'pasteur', fields: ['chem'], born: 1822, died: 1895, emblem: '🧪 ваксини', chapters: ['rate'], face: f(1, 'short', G, 'beard') },
  { id: 'kelvin', fields: ['phys'], born: 1824, died: 1907, emblem: '0 K', chapters: ['heat', 'gas'], face: f(1, 'short', W, 'beard') },
  { id: 'riemann', fields: ['math'], born: 1826, died: 1866, emblem: 'Σ f(xᵢ)·Δx', chapters: ['integral'], face: f(1, 'short', D, 'beard', 'glasses') },
  { id: 'kekule', fields: ['chem'], born: 1829, died: 1896, emblem: '⬡ бензен', chapters: ['bonds'], face: f(1, 'side', G, 'beard') },
  { id: 'maxwell', fields: ['phys'], born: 1831, died: 1879, emblem: 'c = 1/√(ε₀μ₀)', chapters: ['waves', 'faraday'], face: f(1, 'curly', D, 'beard') },
  { id: 'nobel', fields: ['chem'], born: 1833, died: 1896, emblem: '🏅', chapters: ['rate'], face: f(1, 'side', BR, 'beard') },
  { id: 'mendeleev', fields: ['chem'], born: 1834, died: 1907, emblem: '118 ▦', chapters: ['table', 'atom'], face: f(1, 'wild', G, 'longBeard') },
  { id: 'boltzmann', fields: ['phys'], born: 1844, died: 1906, emblem: 'S = k log W', chapters: ['gas'], face: f(1, 'side', BR, 'longBeard', 'round') },
  { id: 'cantor', fields: ['math'], born: 1845, died: 1918, emblem: 'ℵ₀', chapters: ['urn'], face: f(1, 'short', D, 'beard') },
  { id: 'rontgen', fields: ['phys'], born: 1845, died: 1923, emblem: 'X', chapters: ['spectrum'], face: f(1, 'short', G, 'beard') },
  { id: 'kovalevskaya', fields: ['math'], born: 1850, died: 1891, emblem: '1-ва професорка', chapters: ['analysis'], face: f(1, 'wave', BR) },
  { id: 'michelson', fields: ['phys'], born: 1852, died: 1931, emblem: 'c = const', chapters: ['michelson'], face: f(1, 'short', D, 'mustache') },
  { id: 'poincare', fields: ['math', 'phys'], born: 1854, died: 1912, emblem: 'хаос', chapters: ['orbits'], face: f(1, 'short', BR, 'beard', 'glasses') },
  { id: 'tesla', fields: ['phys'], born: 1856, died: 1943, emblem: '∿ AC', chapters: ['faraday'], face: f(1, 'short', B, 'mustache') },
  { id: 'hertz', fields: ['phys'], born: 1857, died: 1894, emblem: '1 Hz', chapters: ['waves'], face: f(1, 'short', D, 'beard') },
  { id: 'planck', fields: ['phys'], born: 1858, died: 1947, emblem: 'E = h·f', chapters: ['photoelectric', 'spectrum', 'starcolor'], face: f(1, 'side', G, 'mustache', 'round') },
  { id: 'arrhenius', fields: ['chem'], born: 1859, died: 1927, emblem: 'H⁺', chapters: ['ph', 'rate'], face: f(1, 'short', BL, 'mustache') },
  { id: 'hilbert', fields: ['math'], born: 1862, died: 1943, emblem: '23 задачи', chapters: ['matrix'], face: f(1, 'side', G, 'goatee', 'round') },
  { id: 'leavitt', fields: ['phys'], born: 1868, died: 1921, emblem: 'P ↔ L', chapters: ['parallax'], face: f(1, 'bun', BR) },
  { id: 'curie', fields: ['phys', 'chem'], born: 1867, died: 1934, emblem: 'Po, Ra ☢', chapters: ['atom', 'table'], face: f(1, 'bun', BR) },
  { id: 'sorensen', fields: ['chem'], born: 1868, died: 1939, emblem: 'pH', chapters: ['ph'], face: f(1, 'side', G, 'mustache') },
  { id: 'haber', fields: ['chem'], born: 1868, died: 1934, emblem: 'N₂ + 3H₂ → 2NH₃', chapters: ['equation'], face: f(1, 'bald', G, 'mustache', 'round') },
  { id: 'rutherford', fields: ['phys', 'chem'], born: 1871, died: 1937, emblem: '⊕ ядро', chapters: ['atom'], face: f(1, 'short', G, 'mustache') },
  { id: 'meitner', fields: ['phys'], born: 1878, died: 1968, emblem: 'деление на ядро', chapters: ['atom'], face: f(1, 'bun', D) },
  { id: 'einstein', fields: ['phys'], born: 1879, died: 1955, emblem: 'E = mc²', chapters: ['relativity', 'photoelectric', 'pairprod', 'blackhole'], face: f(1, 'wild', W, 'mustache') },
  { id: 'noether', fields: ['math', 'phys'], born: 1882, died: 1935, emblem: 'симетрия ⇒ закон', chapters: ['collisions'], face: f(1, 'bun', D, 'none', 'round') },
  { id: 'bohr', fields: ['phys'], born: 1885, died: 1962, emblem: 'Eₙ = −13,6/n²', chapters: ['spectrum'], face: f(1, 'short', BR) },
  { id: 'chakalov', bg: true, fields: ['math'], born: 1886, died: 1963, emblem: 'z ∈ ℂ', chapters: ['complex'], face: f(1, 'short', G, 'none', 'glasses') },
  { id: 'schrodinger', fields: ['phys'], born: 1887, died: 1961, emblem: 'ψ', chapters: ['qbox'], face: f(1, 'short', BR, 'none', 'round') },
  { id: 'ramanujan', fields: ['math'], born: 1887, died: 1920, emblem: '1729', chapters: ['sieve'], face: f(3, 'short', B) },
  { id: 'hubble', fields: ['phys'], born: 1889, died: 1953, emblem: 'v = H₀·d', chapters: ['hubble'], face: f(1, 'side', D) },
  { id: 'compton', fields: ['phys'], born: 1892, died: 1962, emblem: 'Δλ', chapters: ['compton'], face: f(1, 'short', D, 'mustache') },
  { id: 'nadjakov', bg: true, fields: ['phys'], born: 1896, died: 1981, emblem: 'фотоелектрет', chapters: ['photoelectric'], face: f(1, 'short', G, 'none', 'glasses') },
  { id: 'payne', fields: ['phys', 'chem'], born: 1900, died: 1979, emblem: 'H, He ★', chapters: ['starcolor'], face: f(1, 'wave', BR) },
  { id: 'pauli', fields: ['phys'], born: 1900, died: 1958, emblem: '↑↓', chapters: ['sterngerlach'], face: f(1, 'short', D) },
  { id: 'heisenberg', fields: ['phys'], born: 1901, died: 1976, emblem: 'Δx·Δp ≥ ħ/2', chapters: ['uncertainty'], face: f(1, 'wave', BL) },
  { id: 'fermi', fields: ['phys'], born: 1901, died: 1954, emblem: '⚛ реактор', chapters: ['atom'], face: f(1, 'side', D) },
  { id: 'pauling', fields: ['chem'], born: 1901, died: 1994, emblem: 'χ', chapters: ['bonds'], face: f(1, 'wild', W, 'none', 'none', 'beret') },
  { id: 'dirac', fields: ['phys'], born: 1902, died: 1984, emblem: 'e⁺', chapters: ['pairprod', 'annihilation'], face: f(1, 'short', D) },
  { id: 'kolmogorov', fields: ['math'], born: 1903, died: 1987, emblem: '0 ≤ P ≤ 1', chapters: ['events', 'urn'], face: f(1, 'side', G) },
  { id: 'vonneumann', fields: ['math'], born: 1903, died: 1957, emblem: 'CPU + RAM', chapters: ['matrix'], face: f(1, 'side', D) },
  { id: 'atanasoff', bg: true, fields: ['phys', 'math'], born: 1903, died: 1995, emblem: '1001₂', chapters: ['folding'], face: f(1, 'short', D, 'none', 'glasses') },
  { id: 'godel', fields: ['math'], born: 1906, died: 1978, emblem: '⊬', chapters: ['events'], face: f(1, 'short', B, 'none', 'round') },
  { id: 'hodgkin', fields: ['chem'], born: 1910, died: 1994, emblem: '🔬 инсулин', chapters: ['bonds'], face: f(1, 'wave', G) },
  { id: 'chandrasekhar', fields: ['phys'], born: 1910, died: 1995, emblem: '1,4 M☉', chapters: ['blackhole'], face: f(3, 'side', B, 'none', 'glasses') },
  { id: 'turing', fields: ['math'], born: 1912, died: 1954, emblem: '0 1 0 1', chapters: ['folding'], face: f(1, 'short', D) },
  { id: 'seaborg', fields: ['chem'], born: 1912, died: 1999, emblem: 'Sg', chapters: ['table'], face: f(1, 'short', BR, 'none', 'glasses') },
  { id: 'feynman', fields: ['phys'], born: 1918, died: 1988, emblem: '〰⟿ диаграми', chapters: ['doubleslit'], face: f(1, 'wave', D) },
  { id: 'rfranklin', fields: ['chem'], born: 1920, died: 1958, emblem: 'ДНК ✕', chapters: ['bonds'], face: f(1, 'wave', B) },
  { id: 'hawking', fields: ['phys'], born: 1942, died: 2018, emblem: '● черни дупки', chapters: ['blackhole', 'relativity'], face: f(1, 'short', BR, 'none', 'glasses') },
  { id: 'mirzakhani', fields: ['math'], born: 1977, died: 2017, emblem: 'медал „Филдс“', chapters: ['polar'], face: f(1, 'short', BR) }
]

export const FIELD_COLOR = { math: '#f5c451', phys: '#62b6ff', chem: '#ffb86b' }
export const fmtYear = (y, bc) => (y < 0 ? `${-y} ${bc}` : String(y))
