import { useI18n } from 'vue-i18n'
import { UNITS, fmtNum } from 'src/data/units'

/** Имена и символи на величини и единици, числа според езика. */
export function useUnitText () {
  const { t, te, locale } = useI18n()
  const sep = () => (locale.value === 'en' ? '.' : ',')
  const uSym = id => UNITS[id]?.s ?? id
  const uName = id => (te('un.u.' + id) ? t('un.u.' + id) : uSym(id))
  const uFull = id => (id === 'one' ? t('un.u.one') : `${uName(id)} (${uSym(id)})`)
  const qName = id => t('un.q.' + id)
  const num = (x, sig = 4) => fmtNum(x, sep(), sig)
  return { t, te, locale, sep, uSym, uName, uFull, qName, num }
}
