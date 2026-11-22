// v-live="v => (q = v)": търсачката се обновява при всеки знак.
// Quasar изчаква края на „композицията“ (във Firefox за всяка кирилица, на Android с подсказки),
// затова слушаме събитието input направо в полето.
export const vLive = {
  mounted (el, b) {
    const i = el.matches?.('input, textarea') ? el : el.querySelector('input, textarea')
    if (!i) return
    const h = e => b.value(e.target.value)
    i.addEventListener('input', h); el._live = { i, h }
  },
  updated (el, b) { if (el._live) { el._live.i.removeEventListener('input', el._live.h); el._live.h = e => b.value(e.target.value); el._live.i.addEventListener('input', el._live.h) } },
  unmounted (el) { if (el._live) el._live.i.removeEventListener('input', el._live.h) }
}
