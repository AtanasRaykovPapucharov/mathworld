// Физични величини и мерни единици: азбучник, учене и задачи за превръщане.
// Стойностите са проверени по SI Brochure (BIPM, 9-то издание, 2019) и CODATA.
// Спрямо стенния плакат „Величини и техните мерни единици“ са поправени:
//   морска миля 1852 m (не 1,852 m), фунт 453,59237 g (не 500 g),
//   физична атмосфера 101 325 Pa (9,81·10⁴ Pa е техническата атмосфера at),
//   възел kn = 1 морска миля/h = 1852 m/h, астрономическа единица 149 597 870 700 m.
// Имената на величините и единиците са в i18n → un.q.<id> и un.u.<id>.

/** Седемте основни единици на SI. def: с коя константа е определена единицата от 2019 г. */
export const BASE_UNITS = [
  { q: 'length', u: 'm', def: 'c = 299 792 458 m/s' },
  { q: 'mass', u: 'kg', def: 'h = 6,626 070 15·10⁻³⁴ J·s' },
  { q: 'time', u: 's', def: 'Δν(¹³³Cs) = 9 192 631 770 Hz' },
  { q: 'current', u: 'A', def: 'e = 1,602 176 634·10⁻¹⁹ C' },
  { q: 'temp', u: 'K', def: 'k = 1,380 649·10⁻²³ J/K' },
  { q: 'amount', u: 'mol', def: 'Nₐ = 6,022 140 76·10²³ mol⁻¹' },
  { q: 'lumint', u: 'cd', def: 'K_cd = 683 lm/W' }
]

/** Представките на SI (24, с добавените през 2022 г. ронна, квета, ронто, квекто). */
export const PREFIXES = [
  { p: 'Q', e: 30, n: 'quetta' }, { p: 'R', e: 27, n: 'ronna' }, { p: 'Y', e: 24, n: 'yotta' }, { p: 'Z', e: 21, n: 'zetta' },
  { p: 'E', e: 18, n: 'exa' }, { p: 'P', e: 15, n: 'peta' }, { p: 'T', e: 12, n: 'tera' }, { p: 'G', e: 9, n: 'giga' },
  { p: 'M', e: 6, n: 'mega' }, { p: 'k', e: 3, n: 'kilo' }, { p: 'h', e: 2, n: 'hecto' }, { p: 'da', e: 1, n: 'deca' },
  { p: 'd', e: -1, n: 'deci' }, { p: 'c', e: -2, n: 'centi' }, { p: 'm', e: -3, n: 'milli' }, { p: 'μ', e: -6, n: 'micro' },
  { p: 'n', e: -9, n: 'nano' }, { p: 'p', e: -12, n: 'pico' }, { p: 'f', e: -15, n: 'femto' }, { p: 'a', e: -18, n: 'atto' },
  { p: 'z', e: -21, n: 'zepto' }, { p: 'y', e: -24, n: 'yocto' }, { p: 'r', e: -27, n: 'ronto' }, { p: 'q', e: -30, n: 'quecto' }
]
/** Най-често срещаните в училище. */
export const SCHOOL_PREFIXES = ['T', 'G', 'M', 'k', 'h', 'da', 'd', 'c', 'm', 'μ', 'n', 'p']

/** „Атоми“ за веригата на превръщане: символ, измерение, множител към единицата на SI. */
export const ATOMS = {
  km: { d: 'L', f: 1e3 }, m: { d: 'L', f: 1 }, dm: { d: 'L', f: 0.1 }, cm: { d: 'L', f: 0.01 }, mm: { d: 'L', f: 1e-3 }, μm: { d: 'L', f: 1e-6 }, nm: { d: 'L', f: 1e-9 },
  t: { d: 'M', f: 1e3 }, kg: { d: 'M', f: 1 }, g: { d: 'M', f: 1e-3 }, mg: { d: 'M', f: 1e-6 },
  s: { d: 'T', f: 1 }, min: { d: 'T', f: 60 }, h: { d: 'T', f: 3600 }, d: { d: 'T', f: 86400 }, ms: { d: 'T', f: 1e-3 },
  l: { d: 'V', f: 1e-3 }, ml: { d: 'V', f: 1e-6 }
}
const SI_ATOM = { L: 'm', M: 'kg', T: 's', V: 'l' }
export { SI_ATOM }

// Мерни единици: s, символ; f, множител към единицата на SI на величината; p, части (за веригата);
// k: 'C' | 'F' за температурните скали (не са пропорционални).
export const UNITS = {
  // дължина
  m: { s: 'm', f: 1, p: { m: 1 } }, km: { s: 'km', f: 1e3, p: { km: 1 } }, dm: { s: 'dm', f: 0.1, p: { dm: 1 } }, cm: { s: 'cm', f: 0.01, p: { cm: 1 } },
  mm: { s: 'mm', f: 1e-3, p: { mm: 1 } }, um: { s: 'μm', f: 1e-6, p: { μm: 1 } }, nm: { s: 'nm', f: 1e-9, p: { nm: 1 } }, ang: { s: 'Å', f: 1e-10 },
  nmi: { s: 'NM', f: 1852 }, mi: { s: 'mi', f: 1609.344 }, ft: { s: 'ft', f: 0.3048 }, inch: { s: 'in', f: 0.0254 },
  au: { s: 'au', f: 149597870700 }, ly: { s: 'ly', f: 9.4607304725808e15 }, pc: { s: 'pc', f: 3.0856775814914e16 },
  // лице
  m2: { s: 'm²', f: 1, p: { m: 2 } }, km2: { s: 'km²', f: 1e6, p: { km: 2 } }, ha: { s: 'ha', f: 1e4 }, ar: { s: 'a', f: 100 }, dka: { s: 'dka', f: 1000 },
  dm2: { s: 'dm²', f: 1e-2, p: { dm: 2 } }, cm2: { s: 'cm²', f: 1e-4, p: { cm: 2 } }, mm2: { s: 'mm²', f: 1e-6, p: { mm: 2 } },
  // обем
  m3: { s: 'm³', f: 1, p: { m: 3 } }, dm3: { s: 'dm³', f: 1e-3, p: { dm: 3 } }, cm3: { s: 'cm³', f: 1e-6, p: { cm: 3 } }, mm3: { s: 'mm³', f: 1e-9, p: { mm: 3 } },
  l: { s: 'l', f: 1e-3, p: { l: 1 } }, ml: { s: 'ml', f: 1e-6, p: { ml: 1 } }, hl: { s: 'hl', f: 0.1 },
  // време
  s: { s: 's', f: 1, p: { s: 1 } }, ms: { s: 'ms', f: 1e-3, p: { ms: 1 } }, us: { s: 'μs', f: 1e-6 }, min: { s: 'min', f: 60, p: { min: 1 } },
  h: { s: 'h', f: 3600, p: { h: 1 } }, d: { s: 'd', f: 86400, p: { d: 1 } }, wk: { s: 'wk', f: 604800 }, yr: { s: 'a', f: 31557600 },
  // маса
  kg: { s: 'kg', f: 1, p: { kg: 1 } }, g: { s: 'g', f: 1e-3, p: { g: 1 } }, mg: { s: 'mg', f: 1e-6, p: { mg: 1 } }, t: { s: 't', f: 1e3, p: { t: 1 } },
  q: { s: 'q', f: 100 }, lb: { s: 'lb', f: 0.45359237 }, oz: { s: 'oz', f: 0.028349523125 }, ct: { s: 'ct', f: 2e-4 }, Da: { s: 'u', f: 1.66053906892e-27 },
  // плътност
  kgm3: { s: 'kg/m³', f: 1, p: { kg: 1, m: -3 } }, gcm3: { s: 'g/cm³', f: 1000, p: { g: 1, cm: -3 } }, kgl: { s: 'kg/l', f: 1000, p: { kg: 1, l: -1 } }, gl: { s: 'g/l', f: 1, p: { g: 1, l: -1 } },
  // скорост, ускорение
  ms1: { s: 'm/s', f: 1, p: { m: 1, s: -1 } }, kmh: { s: 'km/h', f: 1 / 3.6, p: { km: 1, h: -1 } }, kms: { s: 'km/s', f: 1000, p: { km: 1, s: -1 } },
  cms: { s: 'cm/s', f: 0.01, p: { cm: 1, s: -1 } }, mmin: { s: 'm/min', f: 1 / 60, p: { m: 1, min: -1 } }, kn: { s: 'kn', f: 1852 / 3600 }, mph: { s: 'mph', f: 0.44704 },
  ms2: { s: 'm/s²', f: 1, p: { m: 1, s: -2 } }, cms2: { s: 'cm/s²', f: 0.01, p: { cm: 1, s: -2 } }, gn: { s: 'gₙ', f: 9.80665 },
  // сила
  N: { s: 'N', f: 1 }, kN: { s: 'kN', f: 1e3 }, mN: { s: 'mN', f: 1e-3 }, kgf: { s: 'kgf', f: 9.80665 }, dyn: { s: 'dyn', f: 1e-5 },
  // налягане
  Pa: { s: 'Pa', f: 1 }, hPa: { s: 'hPa', f: 100 }, kPa: { s: 'kPa', f: 1e3 }, MPa: { s: 'MPa', f: 1e6 }, bar: { s: 'bar', f: 1e5 }, mbar: { s: 'mbar', f: 100 },
  atm: { s: 'atm', f: 101325 }, at: { s: 'at', f: 98066.5 }, mmHg: { s: 'mmHg', f: 133.322387415 }, mmH2O: { s: 'mmH₂O', f: 9.80665 },
  // енергия, работа, топлина
  J: { s: 'J', f: 1 }, kJ: { s: 'kJ', f: 1e3 }, MJ: { s: 'MJ', f: 1e6 }, Wh: { s: 'W·h', f: 3600 }, kWh: { s: 'kW·h', f: 3.6e6 },
  cal: { s: 'cal', f: 4.1868 }, kcal: { s: 'kcal', f: 4186.8 }, eV: { s: 'eV', f: 1.602176634e-19 }, keV: { s: 'keV', f: 1.602176634e-16 }, MeV: { s: 'MeV', f: 1.602176634e-13 },
  // мощност
  W: { s: 'W', f: 1 }, kW: { s: 'kW', f: 1e3 }, MW: { s: 'MW', f: 1e6 }, mW: { s: 'mW', f: 1e-3 }, hp: { s: 'к.с.', f: 735.49875 },
  // импулс, момент
  kgms: { s: 'kg·m/s', f: 1 }, Ns: { s: 'N·s', f: 1 }, Nm: { s: 'N·m', f: 1 }, kgm2: { s: 'kg·m²', f: 1 }, Nm1: { s: 'N/m', f: 1 }, Pas: { s: 'Pa·s', f: 1 },
  // ъгъл, честота
  rad: { s: 'rad', f: 1 }, deg: { s: '°', f: Math.PI / 180 }, amin: { s: '′', f: Math.PI / 10800 }, asec: { s: '″', f: Math.PI / 648000 }, rev: { s: 'об', f: 2 * Math.PI },
  sr: { s: 'sr', f: 1 }, rads: { s: 'rad/s', f: 1 }, rpm: { s: 'об/min', f: (2 * Math.PI) / 60 }, degs: { s: '°/s', f: Math.PI / 180 }, rads2: { s: 'rad/s²', f: 1 },
  Hz: { s: 'Hz', f: 1 }, kHz: { s: 'kHz', f: 1e3 }, MHz: { s: 'MHz', f: 1e6 }, GHz: { s: 'GHz', f: 1e9 }, permin: { s: 'min⁻¹', f: 1 / 60 },
  // температура и топлина
  K: { s: 'K', f: 1 }, C: { s: '°C', k: 'C' }, F: { s: '°F', k: 'F' },
  JkgK: { s: 'J/(kg·K)', f: 1 }, kJkgK: { s: 'kJ/(kg·K)', f: 1e3 }, JK: { s: 'J/K', f: 1 }, Jkg: { s: 'J/kg', f: 1 }, kJkg: { s: 'kJ/kg', f: 1e3 }, MJkg: { s: 'MJ/kg', f: 1e6 },
  // електричество и магнетизъм
  Cb: { s: 'C', f: 1 }, mAh: { s: 'mA·h', f: 3.6 }, Ah: { s: 'A·h', f: 3600 }, nC: { s: 'nC', f: 1e-9 }, uC: { s: 'μC', f: 1e-6 },
  A: { s: 'A', f: 1 }, mA: { s: 'mA', f: 1e-3 }, uA: { s: 'μA', f: 1e-6 }, kA: { s: 'kA', f: 1e3 },
  V: { s: 'V', f: 1 }, mV: { s: 'mV', f: 1e-3 }, kV: { s: 'kV', f: 1e3 },
  Ohm: { s: 'Ω', f: 1 }, kOhm: { s: 'kΩ', f: 1e3 }, MOhm: { s: 'MΩ', f: 1e6 }, mOhm: { s: 'mΩ', f: 1e-3 },
  S: { s: 'S', f: 1 }, mS: { s: 'mS', f: 1e-3 }, Ohmm: { s: 'Ω·m', f: 1 }, Ohmmm2m: { s: 'Ω·mm²/m', f: 1e-6 }, Sm: { s: 'S/m', f: 1 },
  F_: { s: 'F', f: 1 }, uF: { s: 'μF', f: 1e-6 }, nF: { s: 'nF', f: 1e-9 }, pF: { s: 'pF', f: 1e-12 },
  H: { s: 'H', f: 1 }, mH: { s: 'mH', f: 1e-3 }, Wb: { s: 'Wb', f: 1 }, T: { s: 'T', f: 1 }, mT: { s: 'mT', f: 1e-3 }, uT: { s: 'μT', f: 1e-6 }, Gs: { s: 'G', f: 1e-4 },
  Am: { s: 'A/m', f: 1 }, Vm: { s: 'V/m', f: 1 }, NC: { s: 'N/C', f: 1 }, Cm2: { s: 'C/m²', f: 1 },
  // светлина
  cd: { s: 'cd', f: 1 }, lm: { s: 'lm', f: 1 }, lx: { s: 'lx', f: 1 }, cdm2: { s: 'cd/m²', f: 1 }, dpt: { s: 'dpt', f: 1 },
  // химия
  mol: { s: 'mol', f: 1 }, mmol: { s: 'mmol', f: 1e-3 }, kmol: { s: 'kmol', f: 1e3 }, kgmol: { s: 'kg/mol', f: 1 }, gmol: { s: 'g/mol', f: 1e-3 },
  molm3: { s: 'mol/m³', f: 1 }, moll: { s: 'mol/l', f: 1000 }, mmoll: { s: 'mmol/l', f: 1 }, m3mol: { s: 'm³/mol', f: 1 }, lmol: { s: 'l/mol', f: 1e-3 },
  // радиация
  Bq: { s: 'Bq', f: 1 }, kBq: { s: 'kBq', f: 1e3 }, Ci: { s: 'Ci', f: 3.7e10 }, Gy: { s: 'Gy', f: 1 }, radd: { s: 'rad', f: 0.01 },
  Sv: { s: 'Sv', f: 1 }, mSv: { s: 'mSv', f: 1e-3 }, uSv: { s: 'μSv', f: 1e-6 }, rem: { s: 'rem', f: 0.01 },
  // звук, други
  Wm2: { s: 'W/m²', f: 1 }, dB: { s: 'dB' }, pct: { s: '%', f: 0.01 }, one: { s: '1', f: 1 }, gm3: { s: 'g/m³', f: 1e-3 }
}

// Величини: sym, означение; si, единица в SI; b, израз чрез основните единици; g, група;
// u, други единици (за азбучника и превръщането); lv, от кое ниво на задачите участва (0 = не участва).
export const GROUPS = ['base', 'mech', 'thermo', 'elec', 'light', 'chem', 'nuclear']
export const QUANTITIES = [
  // основни
  { id: 'length', sym: 'l, s, d, r', si: 'm', b: 'm', g: 'base', u: ['km', 'dm', 'cm', 'mm', 'um', 'nm', 'ang', 'inch', 'ft', 'mi', 'nmi', 'au', 'ly', 'pc'], lv: 1 },
  { id: 'mass', sym: 'm', si: 'kg', b: 'kg', g: 'base', u: ['t', 'q', 'g', 'mg', 'lb', 'oz', 'ct', 'Da'], lv: 1 },
  { id: 'time', sym: 't', si: 's', b: 's', g: 'base', u: ['ms', 'us', 'min', 'h', 'd', 'wk', 'yr'], lv: 1 },
  { id: 'current', sym: 'I', si: 'A', b: 'A', g: 'base', u: ['kA', 'mA', 'uA'], lv: 2 },
  { id: 'temp', sym: 'T, t', si: 'K', b: 'K', g: 'base', u: ['C', 'F'], lv: 2 },
  { id: 'amount', sym: 'n, ν', si: 'mol', b: 'mol', g: 'base', u: ['kmol', 'mmol'], lv: 2 },
  { id: 'lumint', sym: 'I_v', si: 'cd', b: 'cd', g: 'base', u: [], lv: 0 },
  // механика
  { id: 'area', sym: 'S', si: 'm2', b: 'm²', g: 'mech', u: ['km2', 'ha', 'dka', 'ar', 'dm2', 'cm2', 'mm2'], lv: 1 },
  { id: 'volume', sym: 'V', si: 'm3', b: 'm³', g: 'mech', u: ['hl', 'dm3', 'l', 'cm3', 'ml', 'mm3'], lv: 1 },
  { id: 'density', sym: 'ρ', si: 'kgm3', b: 'kg·m⁻³', g: 'mech', u: ['gcm3', 'kgl', 'gl'], lv: 2 },
  { id: 'speed', sym: 'v, u', si: 'ms1', b: 'm·s⁻¹', g: 'mech', u: ['kmh', 'kms', 'cms', 'mmin', 'kn', 'mph'], lv: 2 },
  { id: 'accel', sym: 'a', si: 'ms2', b: 'm·s⁻²', g: 'mech', u: ['cms2', 'gn'], lv: 2 },
  { id: 'force', sym: 'F', si: 'N', b: 'kg·m·s⁻²', g: 'mech', u: ['kN', 'mN', 'kgf', 'dyn'], lv: 2 },
  { id: 'weight', sym: 'P, G', si: 'N', b: 'kg·m·s⁻²', g: 'mech', u: ['kN'], lv: 0 },
  { id: 'pressure', sym: 'p', si: 'Pa', b: 'kg·m⁻¹·s⁻²', g: 'mech', u: ['hPa', 'kPa', 'MPa', 'bar', 'mbar', 'atm', 'at', 'mmHg', 'mmH2O'], lv: 2 },
  { id: 'work', sym: 'A, W', si: 'J', b: 'kg·m²·s⁻²', g: 'mech', u: ['kJ', 'MJ', 'Wh', 'kWh'], lv: 2 },
  { id: 'energy', sym: 'E', si: 'J', b: 'kg·m²·s⁻²', g: 'mech', u: ['kJ', 'MJ', 'Wh', 'kWh', 'kcal', 'cal', 'eV', 'keV', 'MeV'], lv: 3 },
  { id: 'power', sym: 'P', si: 'W', b: 'kg·m²·s⁻³', g: 'mech', u: ['mW', 'kW', 'MW', 'hp'], lv: 2 },
  { id: 'momentum', sym: 'p', si: 'kgms', b: 'kg·m·s⁻¹', g: 'mech', u: ['Ns'], lv: 0 },
  { id: 'impulse', sym: 'I', si: 'Ns', b: 'kg·m·s⁻¹', g: 'mech', u: [], lv: 0 },
  { id: 'torque', sym: 'M', si: 'Nm', b: 'kg·m²·s⁻²', g: 'mech', u: [], lv: 0 },
  { id: 'inertia', sym: 'I', si: 'kgm2', b: 'kg·m²', g: 'mech', u: [], lv: 0 },
  { id: 'stiffness', sym: 'k', si: 'Nm1', b: 'kg·s⁻²', g: 'mech', u: [], lv: 0 },
  { id: 'surftension', sym: 'σ', si: 'Nm1', b: 'kg·s⁻²', g: 'mech', u: [], lv: 0 },
  { id: 'viscosity', sym: 'η', si: 'Pas', b: 'kg·m⁻¹·s⁻¹', g: 'mech', u: [], lv: 0 },
  { id: 'angle', sym: 'α, β, φ', si: 'rad', b: 'm·m⁻¹ = 1', g: 'mech', u: ['deg', 'amin', 'asec', 'rev'], lv: 3 },
  { id: 'solidangle', sym: 'Ω', si: 'sr', b: 'm²·m⁻² = 1', g: 'mech', u: [], lv: 0 },
  { id: 'angvel', sym: 'ω', si: 'rads', b: 's⁻¹', g: 'mech', u: ['rpm', 'degs'], lv: 3 },
  { id: 'angacc', sym: 'ε, α', si: 'rads2', b: 's⁻²', g: 'mech', u: [], lv: 0 },
  { id: 'freq', sym: 'f, ν', si: 'Hz', b: 's⁻¹', g: 'mech', u: ['kHz', 'MHz', 'GHz', 'permin'], lv: 2 },
  { id: 'period', sym: 'T', si: 's', b: 's', g: 'mech', u: ['ms', 'min'], lv: 0 },
  { id: 'wavelength', sym: 'λ', si: 'm', b: 'm', g: 'mech', u: ['cm', 'mm', 'um', 'nm'], lv: 0 },
  { id: 'efficiency', sym: 'η', si: 'one', b: '1', g: 'mech', u: ['pct'], lv: 0 },
  // топлина
  { id: 'heat', sym: 'Q', si: 'J', b: 'kg·m²·s⁻²', g: 'thermo', u: ['kJ', 'MJ', 'cal', 'kcal'], lv: 3 },
  { id: 'heatcap', sym: 'C', si: 'JK', b: 'kg·m²·s⁻²·K⁻¹', g: 'thermo', u: [], lv: 0 },
  { id: 'specheat', sym: 'c', si: 'JkgK', b: 'm²·s⁻²·K⁻¹', g: 'thermo', u: ['kJkgK'], lv: 3 },
  { id: 'latent', sym: 'λ, L, q', si: 'Jkg', b: 'm²·s⁻²', g: 'thermo', u: ['kJkg', 'MJkg'], lv: 3 },
  { id: 'entropy', sym: 'S', si: 'JK', b: 'kg·m²·s⁻²·K⁻¹', g: 'thermo', u: [], lv: 0 },
  { id: 'abshum', sym: 'ρ_v', si: 'kgm3', b: 'kg·m⁻³', g: 'thermo', u: ['gm3'], lv: 0 },
  { id: 'relhum', sym: 'φ', si: 'one', b: '1', g: 'thermo', u: ['pct'], lv: 0 },
  // електричество
  { id: 'charge', sym: 'q, Q', si: 'Cb', b: 'A·s', g: 'elec', u: ['uC', 'nC', 'mAh', 'Ah'], lv: 3 },
  { id: 'voltage', sym: 'U', si: 'V', b: 'kg·m²·s⁻³·A⁻¹', g: 'elec', u: ['mV', 'kV'], lv: 2 },
  { id: 'resistance', sym: 'R', si: 'Ohm', b: 'kg·m²·s⁻³·A⁻²', g: 'elec', u: ['mOhm', 'kOhm', 'MOhm'], lv: 2 },
  { id: 'conductance', sym: 'G', si: 'S', b: 'kg⁻¹·m⁻²·s³·A²', g: 'elec', u: ['mS'], lv: 0 },
  { id: 'resistivity', sym: 'ρ', si: 'Ohmm', b: 'kg·m³·s⁻³·A⁻²', g: 'elec', u: ['Ohmmm2m'], lv: 3 },
  { id: 'conductivity', sym: 'σ, γ', si: 'Sm', b: 'kg⁻¹·m⁻³·s³·A²', g: 'elec', u: [], lv: 0 },
  { id: 'capacitance', sym: 'C', si: 'F_', b: 'kg⁻¹·m⁻²·s⁴·A²', g: 'elec', u: ['uF', 'nF', 'pF'], lv: 3 },
  { id: 'efield', sym: 'E', si: 'Vm', b: 'kg·m·s⁻³·A⁻¹', g: 'elec', u: ['NC'], lv: 0 },
  { id: 'displacement', sym: 'D', si: 'Cm2', b: 'A·s·m⁻²', g: 'elec', u: [], lv: 0 },
  { id: 'inductance', sym: 'L', si: 'H', b: 'kg·m²·s⁻²·A⁻²', g: 'elec', u: ['mH'], lv: 0 },
  { id: 'flux', sym: 'Φ', si: 'Wb', b: 'kg·m²·s⁻²·A⁻¹', g: 'elec', u: [], lv: 0 },
  { id: 'bfield', sym: 'B', si: 'T', b: 'kg·s⁻²·A⁻¹', g: 'elec', u: ['mT', 'uT', 'Gs'], lv: 3 },
  { id: 'hfield', sym: 'H', si: 'Am', b: 'A·m⁻¹', g: 'elec', u: [], lv: 0 },
  // светлина и звук
  { id: 'lumflux', sym: 'Φ_v', si: 'lm', b: 'cd·sr', g: 'light', u: [], lv: 0 },
  { id: 'illum', sym: 'E_v', si: 'lx', b: 'cd·sr·m⁻²', g: 'light', u: [], lv: 0 },
  { id: 'luminance', sym: 'L_v', si: 'cdm2', b: 'cd·m⁻²', g: 'light', u: [], lv: 0 },
  { id: 'optpower', sym: 'D', si: 'dpt', b: 'm⁻¹', g: 'light', u: [], lv: 0 },
  { id: 'refindex', sym: 'n', si: 'one', b: '1', g: 'light', u: [], lv: 0 },
  { id: 'soundint', sym: 'I', si: 'Wm2', b: 'kg·s⁻³', g: 'light', u: [], lv: 0 },
  { id: 'soundlevel', sym: 'L', si: 'dB', b: '-', g: 'light', u: [], lv: 0 },
  // химия
  { id: 'molarmass', sym: 'M', si: 'kgmol', b: 'kg·mol⁻¹', g: 'chem', u: ['gmol'], lv: 3 },
  { id: 'concentration', sym: 'c', si: 'molm3', b: 'mol·m⁻³', g: 'chem', u: ['moll', 'mmoll'], lv: 3 },
  { id: 'molarvol', sym: 'V_m', si: 'm3mol', b: 'm³·mol⁻¹', g: 'chem', u: ['lmol'], lv: 3 },
  { id: 'massfrac', sym: 'w', si: 'one', b: '1', g: 'chem', u: ['pct'], lv: 0 },
  // атом и ядро
  { id: 'activity', sym: 'A', si: 'Bq', b: 's⁻¹', g: 'nuclear', u: ['kBq', 'Ci'], lv: 3 },
  { id: 'dose', sym: 'D', si: 'Gy', b: 'm²·s⁻²', g: 'nuclear', u: ['radd'], lv: 3 },
  { id: 'eqdose', sym: 'H', si: 'Sv', b: 'm²·s⁻²', g: 'nuclear', u: ['mSv', 'uSv', 'rem'], lv: 3 }
]
export const Q_BY_ID = Object.fromEntries(QUANTITIES.map(q => [q.id, q]))

// Производни единици със собствено име: как се изразяват чрез други (за картите и азбучника).
export const NAMED = {
  N: 'kg·m/s²', Pa: 'N/m²', J: 'N·m', W: 'J/s', Cb: 'A·s', V: 'W/A', Ohm: 'V/A', S: 'A/V', F_: 'C/V',
  Wb: 'V·s', T: 'Wb/m²', H: 'Wb/A', Hz: '1/s', lm: 'cd·sr', lx: 'lm/m²', Bq: '1/s', Gy: 'J/kg', Sv: 'J/kg', dpt: '1/m'
}

/** Температура към келвини и обратно. */
export function toSI (uId, v) {
  const u = UNITS[uId]
  if (u.k === 'C') return v + 273.15
  if (u.k === 'F') return (v - 32) * 5 / 9 + 273.15
  return v * u.f
}
export function fromSI (uId, v) {
  const u = UNITS[uId]
  if (u.k === 'C') return v - 273.15
  if (u.k === 'F') return (v - 273.15) * 9 / 5 + 32
  return v / u.f
}
export const convert = (v, from, to) => fromSI(to, toSI(from, v))
export const isLinear = id => !UNITS[id].k && UNITS[id].f != null

const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' }
export const sup = n => String(n).split('').map(c => SUP[c] || c).join('')

/**
 * Число за показване: до 4 значещи цифри, групи от по 3 цифри и степени на 10 за много големи и малки.
 * sep, десетичният знак (',' или '.').
 */
export function fmtNum (x, sep = ',', sig = 4) {
  if (x === 0) return '0'
  const neg = x < 0; const a = Math.abs(x)
  const e = Math.floor(Math.log10(a))
  let out
  if (e >= 7 || e <= -4) {
    let m = a / 10 ** e
    m = Number(m.toPrecision(sig))
    let ee = e
    if (m >= 10) { m /= 10; ee++ }
    const ms = String(m).replace('.', sep)
    out = (ms === '1' ? '' : ms + '·') + '10' + sup(ee)
  } else {
    const r = Number(a.toPrecision(Math.max(sig, e + 1)))
    let [i, f] = String(r).split('.')
    if (i.length > 4) i = i.replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
    out = f ? i + sep + f : i
  }
  return (neg ? '−' : '') + out
}

/**
 * Разпознава отговор: 2,5 · 2.5 · 2,5·10^3 · 2,5·10³ · 2.5e3 · 2 500.
 * Връща NaN, ако не е число.
 */
export function parseNum (s) {
  if (s == null) return NaN
  let t = String(s).trim().replace(/[\s  ]/g, '').replace(/−/g, '-').replace(/,/g, '.')
  const SUPR = { '⁻': '-', '⁰': 0, '¹': 1, '²': 2, '³': 3, '⁴': 4, '⁵': 5, '⁶': 6, '⁷': 7, '⁸': 8, '⁹': 9 }
  t = t.replace(/10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)/, (_, g) => '10^' + g.split('').map(c => SUPR[c]).join(''))
  const m = t.match(/^(-?\d*\.?\d+)?(?:[*·x×]?10\^([+-]?\d+))?$/)
  if (m && (m[1] || m[2])) return (m[1] ? Number(m[1]) : 1) * (m[2] ? 10 ** Number(m[2]) : 1)
  if (/^[+-]?\d*\.?\d+(e[+-]?\d+)?$/i.test(t)) return Number(t)
  return NaN
}

/** Верига на превръщане по „атомите“; null, ако единиците не са сглобени от атоми с еднакви измерения. */
export function chainOf (from, to) {
  const A = UNITS[from].p; const B = UNITS[to].p
  if (!A || !B) return null
  const dimA = {}; const dimB = {}
  for (const [k, e] of Object.entries(A)) dimA[ATOMS[k].d] = { k, e }
  for (const [k, e] of Object.entries(B)) dimB[ATOMS[k].d] = { k, e }
  const ds = Object.keys(dimA)
  if (ds.length !== Object.keys(dimB).length || ds.some(d => !dimB[d] || dimB[d].e !== dimA[d].e)) return null
  return ds.filter(d => dimA[d].k !== dimB[d].k).map(d => ({ a: dimA[d].k, b: dimB[d].k, e: dimA[d].e, r: ATOMS[dimA[d].k].f / ATOMS[dimB[d].k].f }))
}

/**
 * Дроб, равна на 1, за една стъпка от веригата: единицата „1“ стои при по-голямата мярка.
 * Връща { nuN, nuU, deN, deU, aUp }; aUp: старата единица е в числителя.
 */
export function stepFrac (c) {
  const a = c.a; const b = c.b; const r = c.r
  if (c.e > 0) return r >= 1 ? { nuN: r, nuU: b, deN: 1, deU: a, aUp: false } : { nuN: 1, nuU: b, deN: 1 / r, deU: a, aUp: false }
  return r >= 1 ? { nuN: 1, nuU: a, deN: r, deU: b, aUp: true } : { nuN: 1 / r, nuU: a, deN: 1, deU: b, aUp: true }
}
