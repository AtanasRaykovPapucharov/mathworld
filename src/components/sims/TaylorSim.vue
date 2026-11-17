<template>
  <SimFrame :title="$t('sims.taylor.title')" :hint="$t('sims.taylor.hint')" @reset="reset">
    <svg viewBox="0 0 760 400" class="sim-svg">
      <defs><clipPath id="ty-clip"><rect width="760" height="400" /></clipPath></defs>
      <g stroke="#a9a6d6" stroke-opacity=".1"><line v-for="k in 21" :key="'v' + k" :x1="X(k - 11)" y1="0" :x2="X(k - 11)" y2="400" /><line v-for="k in 9" :key="'h' + k" x1="0" :y1="Y(k - 5)" x2="760" :y2="Y(k - 5)" /></g>
      <line x1="0" :y1="Y(0)" x2="760" :y2="Y(0)" stroke="#a9a6d6" stroke-opacity=".55" /><line :x1="X(0)" y1="0" :x2="X(0)" y2="400" stroke="#a9a6d6" stroke-opacity=".55" />
      <g clip-path="url(#ty-clip)">
        <!-- областта, в която приближението е добро (грешка < 0,05) -->
        <rect :x="X(good[0])" y="0" :width="Math.max(0, X(good[1]) - X(good[0]))" height="400" fill="#5be39b" fill-opacity=".06" />
        <path :d="path(F.f)" fill="none" stroke="#62b6ff" stroke-width="4" />
        <path :d="path(T)" fill="none" stroke="#f5c451" stroke-width="3" />
        <line :x1="X(x0)" :y1="Y(F.f(x0))" :x2="X(x0)" :y2="Y(Math.max(-5, Math.min(5, T(x0))))" stroke="#ff6b81" stroke-width="3" />
        <circle :cx="X(x0)" :cy="Y(F.f(x0))" r="6" fill="#62b6ff" />
      </g>
      <text x="20" y="28" class="lbl" style="fill:#62b6ff">f(x) = {{ F.name }}</text>
      <text x="20" y="52" class="lbl" style="fill:#f5c451">Tₙ(x) = {{ polyStr }}</text>
    </svg>
    <template #controls>
      <div class="row justify-center q-gutter-sm q-mb-md">
        <q-btn-toggle v-model="fi" rounded unelevated no-caps toggle-color="primary" toggle-text-color="dark" color="dark" :options="FUNCS.map((f, i) => ({ label: f.name, value: i }))" />
      </div>
      <div class="row justify-center q-gutter-md q-mb-md">
        <div class="readout formula" style="font-size:1.05rem">f(x) ≈ f(0) + f′(0)x + f″(0)x²/2! + … + f⁽ⁿ⁾(0)xⁿ/n!</div>
        <div class="readout">x = {{ nf(x0) }}: f = <b class="q-ml-xs">{{ nf4(F.f(x0)) }}</b>, Tₙ = <b class="q-ml-xs text-gold">{{ nf4(T(x0)) }}</b></div>
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">{{ $t('sims.taylor.degree') }} <b>n = {{ n }}</b></div><q-slider v-model="n" :min="0" :max="15" markers color="warning" /></div>
        <div class="ctl"><div class="ctl-label"><i class="sym">x</i> <b>{{ nf(x0) }}</b></div><q-slider v-model="x0" :min="-6" :max="6" :step="0.1" color="negative" /></div>
        <div class="text-soft">{{ $t('sims.taylor.note') }}</div>
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'

const { locale } = useI18n()
const fmt = (v, d) => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: d }).format(v)
const nf = v => fmt(v, 2); const nf4 = v => (Number.isFinite(v) ? fmt(v, 4) : '-')
const S = 34; const X = u => 380 + u * S; const Y = v => 200 - v * 40
const fact = k => (k <= 1 ? 1 : k * fact(k - 1))
// коефициенти на реда на Маклорен (около 0)
const FUNCS = [
  { name: 'sin x', f: Math.sin, c: k => (k % 2 ? ((k - 1) / 2 % 2 ? -1 : 1) / fact(k) : 0) },
  { name: 'cos x', f: Math.cos, c: k => (k % 2 ? 0 : (k / 2 % 2 ? -1 : 1) / fact(k)) },
  { name: 'eˣ', f: Math.exp, c: k => 1 / fact(k) },
  { name: 'ln(1 + x)', f: x => (x > -1 ? Math.log(1 + x) : NaN), c: k => (k === 0 ? 0 : (k % 2 ? 1 : -1) / k) },
  { name: '1 / (1 − x)', f: x => (Math.abs(1 - x) < 1e-6 ? NaN : 1 / (1 - x)), c: () => 1 }
]
const fi = ref(0); const F = computed(() => FUNCS[fi.value])
const n = ref(3); const x0 = ref(1.5)
const T = x => { let s = 0; for (let k = 0; k <= n.value; k++) s += F.value.c(k) * x ** k; return s }
function path (fn) { let d = ''; let pen = false; for (let i = 0; i <= 760; i += 2) { const x = (i - 380) / S; const y = fn(x); if (!Number.isFinite(y) || Math.abs(y) > 8) { pen = false; continue } d += `${pen ? 'L' : 'M'}${i} ${Y(y).toFixed(1)} `; pen = true } return d }
const good = computed(() => {
  const ok = x => { const y = F.value.f(x); return Number.isFinite(y) && Math.abs(y - T(x)) < 0.05 }
  let lo = 0; let hi = 0; while (lo > -11 && ok(lo - 0.05)) lo -= 0.05; while (hi < 11 && ok(hi + 0.05)) hi += 0.05
  return [lo, hi]
})
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹'
const sup = k => String(k).split('').map(d => SUP[+d]).join('')
const polyStr = computed(() => {
  const parts = []
  for (let k = 0; k <= n.value; k++) {
    const c = F.value.c(k); if (Math.abs(c) < 1e-12) continue
    const den = Math.round(1 / Math.abs(c)); const coef = den === 1 ? '' : `/${den}`
    const xs = k === 0 ? '' : k === 1 ? 'x' : 'x' + sup(k)
    const body = k === 0 ? String(den === 1 ? 1 : '1' + coef) : xs + coef
    parts.push({ s: c < 0 ? '−' : '+', body })
  }
  if (!parts.length) return '0'
  const shown = parts.slice(0, 6)
  return shown.map((p, i) => (i === 0 ? (p.s === '−' ? '−' : '') : ` ${p.s} `) + p.body).join('') + (parts.length > 6 ? ' + …' : '')
})
function reset () { fi.value = 0; n.value = 3; x0.value = 1.5 }
</script>

<style scoped>.lbl { font-size: 15px; font-weight: 800; }</style>
