<template>
  <!-- Математическа формула, изобразена с KaTeX: дроби, корени, степени, индекси, функции и мерни единици.
       text: формула в обикновен запис („Fₐ = ρ · g · V“), която се превръща в LaTeX; tex: готов LaTeX. -->
  <span class="math-formula" :class="{ block, multi: html.multi }" role="math" :aria-label="text || tex" v-html="html.out" />
</template>

<script setup>
import { computed } from 'vue'
import katex from 'katex'
import 'katex/dist/katex.min.css'
import { texify } from 'src/composables/texify'

const props = defineProps({
  text: { type: String, default: '' },
  tex: { type: String, default: '' },
  chem: { type: Boolean, default: undefined }, // химични формули: буквите са прави (H₂O, NaCl)
  block: Boolean,
  compact: Boolean // по-ниски дроби, за формула в ред с текст (списъци, карти)
})
const cache = new Map()
const esc = t => String(t).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]))
const render = src => katex.renderToString(src, { throwOnError: true, strict: 'ignore', output: 'htmlAndMathml', displayMode: false })
// Няколко формули в един ред („a = b,  c = d“ или \qquad) се делят на части. Всяка част е цяла
// и минава на нов ред само ако не се побира до предишната.
function splitTop (src) {
  const parts = []; let depth = 0; let start = 0
  for (let i = 0; i < src.length; i++) {
    const c = src[i]
    if (c === '{') depth++
    else if (c === '}') depth--
    else if (depth === 0) {
      const rest = src.slice(i)
      const m = rest.match(/^,\\ \\quad ?/) || rest.match(/^\\qquad ?/)
      if (m) { parts.push(src.slice(start, i) + (m[0][0] === ',' ? ',' : '')); start = i + m[0].length; i += m[0].length - 1 }
    }
  }
  parts.push(src.slice(start))
  return parts.map(x => x.trim()).filter(Boolean)
}
const html = computed(() => {
  const src = props.tex || texify(props.text, { chem: props.chem, compact: props.compact })
  if (cache.has(src)) return cache.get(src)
  let res
  try {
    const parts = splitTop(src)
    res = parts.length > 1
      ? { multi: true, out: parts.map(p => `<span class="mf-part">${render(p)}</span>`).join('') }
      : { multi: false, out: render(src) }
  } catch (e) {
    // ако нещо не се разбере, показваме формулата така, както е написана
    res = { multi: false, out: esc(props.text || props.tex) }
  }
  if (cache.size > 500) cache.clear()
  cache.set(src, res)
  return res
})
</script>

<style>
.math-formula { display: inline; }
.math-formula.block { display: block; text-align: center; }
.math-formula.multi { display: inline-flex; flex-wrap: wrap; align-items: baseline; column-gap: 1.2em; row-gap: .25em; max-width: 100%; }
.math-formula.multi.block { display: flex; justify-content: center; }
.math-formula .mf-part { display: inline-block; max-width: 100%; }
.math-formula .katex { font-size: 1.12em; line-height: 1.5; white-space: normal; }
/* KaTeX няма кирилица: думите в \text{} взимат шрифта на заглавията */
.math-formula .katex .text, .math-formula .katex .textrm, .math-formula .katex .mord.text { font-family: KaTeX_Main, 'Philosopher', 'Times New Roman', serif; }
/* дробите да не се залепват за съседните редове */
.math-formula .katex .mfrac .frac-line { border-bottom-width: 0.06em; }
</style>
