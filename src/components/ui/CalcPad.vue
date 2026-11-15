<template>
  <div class="calc glass q-pa-sm">
    <q-input v-model="expr" dense outlined dark color="primary" class="q-mb-xs" :placeholder="'2·(3+4)'" @keyup.enter="eq" />
    <div class="disp">{{ result }}</div>
    <div class="keys">
      <q-btn v-for="k in KEYS" :key="k" dense unelevated no-caps :color="'=C'.includes(k) ? 'primary' : 'dark'" :text-color="'=C'.includes(k) ? 'dark' : 'grey-3'" :label="k" @click="press(k)" />
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
const KEYS = ['7', '8', '9', '÷', '√', '4', '5', '6', '×', '^', '1', '2', '3', '−', 'π', '0', ',', '(', ')', '+', 'C', '=']
const expr = ref(''); const result = ref('0')
// Безопасно пресмятане: само цифри, оператори, скоби, √, π, ^
function evaluate (s) {
  const t = s.replace(/×|·/g, '*').replace(/÷|:/g, '/').replace(/−/g, '-').replace(/,/g, '.').replace(/π/g, '(Math.PI)').replace(/\^/g, '**').replace(/√\s*\(/g, 'Math.sqrt(').replace(/√\s*([\d.]+)/g, 'Math.sqrt($1)')
    .replace(/([\d)])\s*(?=\(|Math)/g, '$1*') // неявно умножение: 2π, 3√9, (1)(2)
  if (!/^[\d\s+\-*/().]*$/.test(t.replace(/Math\.(PI|sqrt)/g, ''))) throw new Error('bad')
  // eslint-disable-next-line no-new-func
  const v = Function(`"use strict"; return (${t || 0})`)()
  if (!Number.isFinite(v)) throw new Error('nan')
  return v
}
function eq () { try { const v = evaluate(expr.value); result.value = new Intl.NumberFormat('bg-BG', { maximumFractionDigits: 6 }).format(v) } catch (e) { result.value = '…?' } }
function press (k) { if (k === '=') eq(); else if (k === 'C') { expr.value = ''; result.value = '0' } else expr.value += k === '√' ? '√(' : k }
</script>

<style scoped>
.calc { width: 260px; }
.disp { text-align: right; font-family: monospace; font-size: 1.4rem; color: #5be39b; padding: 2px 6px 6px; }
.keys { display: grid; grid-template-columns: repeat(5, 1fr); gap: 4px; }
</style>
