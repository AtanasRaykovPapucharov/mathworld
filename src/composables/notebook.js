// Общи помощници за лабораторния дневник: имена на полета, формат на числа, име на източника.
export function nbField (t, te, k) { return te(`nb.f.${k}`) ? t(`nb.f.${k}`) : k }
export function nbFmt (v) {
  if (v === null || v === undefined || v === '') return '-'
  if (typeof v === 'number') { const s = String(Math.round(v * 1000) / 1000); return document.documentElement.lang === 'en' ? s : s.replace('.', ',') }
  return String(v)
}
export function nbSrcLabel (t, te, kind, src) {
  if (kind === 'sensor') return te(`sens.${src}`) ? t(`sens.${src}`) : src
  if (te(`home.items.${src}.t`)) return t(`home.items.${src}.t`)
  return src
}
// за кои уреди има смисъл графика: x и y от записите
export const NB_PLOTS = { pend: { x: 'L', y: 'T2' }, tone: { x: 'f', y: null }, level: { x: 'tilt', y: null } }
