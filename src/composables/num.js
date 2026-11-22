import { useI18n } from 'vue-i18n'

/** Числа според езика: 2,5 на български и 2.5 на английски. fx(v, d) — точно d знака след запетаята. */
export function useNum () {
  const { locale } = useI18n()
  const fx = (v, d = 1) => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: false }).format(v)
  return { fx }
}
