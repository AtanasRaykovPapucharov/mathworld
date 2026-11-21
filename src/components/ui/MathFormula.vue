<template>
  <!-- Математическа формула, изобразена с KaTeX: дроби, корени, степени, индекси, функции и мерни единици.
       text: формула в обикновен запис („Fₐ = ρ · g · V“), която се превръща в LaTeX; tex: готов LaTeX. -->
  <span class="math-formula" :class="{ block }" role="math" :aria-label="text || tex" v-html="html" />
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
const html = computed(() => {
  const src = props.tex || texify(props.text, { chem: props.chem, compact: props.compact })
  const key = src
  if (cache.has(key)) return cache.get(key)
  let out
  try {
    out = katex.renderToString(src, { throwOnError: true, strict: 'ignore', output: 'htmlAndMathml', displayMode: false })
  } catch (e) {
    // ако нещо не се разбере, показваме формулата така, както е написана
    out = String(props.text || props.tex).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]))
  }
  if (cache.size > 500) cache.clear()
  cache.set(key, out)
  return out
})
</script>

<style>
.math-formula { display: inline; }
.math-formula.block { display: block; text-align: center; }
.math-formula .katex { font-size: 1.12em; line-height: 1.5; white-space: normal; }
/* KaTeX няма кирилица: думите в \text{} взимат шрифта на заглавията */
.math-formula .katex .text, .math-formula .katex .textrm, .math-formula .katex .mord.text { font-family: KaTeX_Main, 'Philosopher', 'Times New Roman', serif; }
/* дробите да не се залепват за съседните редове */
.math-formula .katex .mfrac .frac-line { border-bottom-width: 0.06em; }
</style>
