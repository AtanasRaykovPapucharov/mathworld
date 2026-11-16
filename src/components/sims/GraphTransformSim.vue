<template>
  <SimFrame :title="$t('sims.gtrans.title')" :hint="$t('sims.gtrans.hint')" @reset="reset">
    <svg viewBox="0 0 760 420" class="sim-svg">
      <defs><clipPath id="gt-clip"><rect width="760" height="420" /></clipPath></defs>
      <g stroke="#a9a6d6" stroke-opacity=".1"><line v-for="k in 21" :key="'v' + k" :x1="X(k - 11)" y1="0" :x2="X(k - 11)" y2="420" /><line v-for="k in 13" :key="'h' + k" x1="0" :y1="Y(k - 7)" x2="760" :y2="Y(k - 7)" /></g>
      <line x1="0" :y1="Y(0)" x2="760" :y2="Y(0)" stroke="#a9a6d6" stroke-opacity=".55" /><line :x1="X(0)" y1="0" :x2="X(0)" y2="420" stroke="#a9a6d6" stroke-opacity=".55" />
      <g clip-path="url(#gt-clip)">
        <path :d="path(x => F.f(x))" fill="none" stroke="#a9a6d6" stroke-opacity=".55" stroke-width="2.5" stroke-dasharray="6 5" />
        <path :d="path(g)" fill="none" stroke="#f5c451" stroke-width="4" />
        <!-- отместване на „опорната точка“ -->
        <line :x1="X(F.px)" :y1="Y(F.py)" :x2="X(F.px / b + c)" :y2="Y(a * F.py + d)" stroke="#5be39b" stroke-dasharray="3 4" stroke-width="2" />
        <circle :cx="X(F.px)" :cy="Y(F.py)" r="5" fill="#a9a6d6" />
        <circle :cx="X(F.px / b + c)" :cy="Y(a * F.py + d)" r="7" fill="#5be39b" stroke="#fff" stroke-width="1.5" />
      </g>
      <text x="20" y="30" class="lbl" style="fill:#a9a6d6">y = {{ F.name.replace('□', 'x') }}</text>
      <text x="20" y="54" class="lbl" style="fill:#f5c451">y = {{ formula }}</text>
    </svg>
    <template #controls>
      <div class="row justify-center q-gutter-sm q-mb-md">
        <q-btn-toggle v-model="fi" rounded unelevated no-caps toggle-color="primary" toggle-text-color="dark" color="dark" :options="FUNCS.map((f, i) => ({ label: f.name.replace('□', 'x'), value: i }))" />
      </div>
      <div class="row justify-center q-mb-md"><div class="readout formula" style="font-size:1.1rem">y = a · f(b · (x − c)) + d</div></div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label"><span>{{ $t('sims.gtrans.a') }} <i class="sym">a</i></span> <b>{{ nf(a) }}</b></div><q-slider v-model="a" :min="-3" :max="3" :step="0.25" color="warning" /></div>
        <div class="ctl"><div class="ctl-label"><span>{{ $t('sims.gtrans.b') }} <i class="sym">b</i></span> <b>{{ nf(b) }}</b></div><q-slider v-model="b" :min="-3" :max="3" :step="0.25" color="info" @update:model-value="fixB" /></div>
        <div class="ctl"><div class="ctl-label"><span>{{ $t('sims.gtrans.c') }} <i class="sym">c</i></span> <b>{{ nf(c) }}</b></div><q-slider v-model="c" :min="-6" :max="6" :step="0.5" color="positive" /></div>
        <div class="ctl"><div class="ctl-label"><span>{{ $t('sims.gtrans.d') }} <i class="sym">d</i></span> <b>{{ nf(d) }}</b></div><q-slider v-model="d" :min="-5" :max="5" :step="0.5" color="negative" /></div>
      </div>
      <div class="text-soft text-center q-mt-sm">{{ $t('sims.gtrans.note') }}</div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'

const { locale } = useI18n()
const nf = v => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 2 }).format(v)
const S = 32; const X = u => 380 + u * S; const Y = v => 210 - v * S
// px, py — характерна точка на основната функция (връх, начало…)
const FUNCS = [
  { name: '□²', f: x => x * x, px: 0, py: 0 },
  { name: '|□|', f: x => Math.abs(x), px: 0, py: 0 },
  { name: '√□', f: x => (x >= 0 ? Math.sqrt(x) : NaN), px: 0, py: 0 },
  { name: 'sin □', f: Math.sin, px: Math.PI / 2, py: 1 },
  { name: '□³', f: x => x ** 3, px: 1, py: 1 },
  { name: '1/□', f: x => (Math.abs(x) < 1e-3 ? NaN : 1 / x), px: 1, py: 1 }
]
const fi = ref(0); const F = computed(() => FUNCS[fi.value])
const a = ref(1); const b = ref(1); const c = ref(0); const d = ref(0)
const g = x => a.value * F.value.f(b.value * (x - c.value)) + d.value
function path (fn) {
  let dStr = ''; let pen = false
  for (let i = 0; i <= 760; i += 2) {
    const x = (i - 380) / S; const y = fn(x)
    if (!Number.isFinite(y) || Math.abs(y) > 40) { pen = false; continue }
    dStr += `${pen ? 'L' : 'M'}${i} ${Y(y).toFixed(1)} `; pen = true
  }
  return dStr
}
const sgn = (v, plus = true) => (v < 0 ? ` − ${nf(-v)}` : plus ? ` + ${nf(v)}` : nf(v))
const formula = computed(() => {
  const inner = (b.value === 1 ? '' : nf(b.value) + '·') + (c.value === 0 ? 'x' : `(x${sgn(-c.value)})`)
  const body = F.value.name.replace('□', inner.includes('·') || inner.includes('(') ? (F.value.name === '□²' || F.value.name === '□³' ? `(${inner})` : inner) : inner)
  const A = a.value === 1 ? '' : a.value === -1 ? '−' : nf(a.value) + '·'
  return A + body + (d.value === 0 ? '' : sgn(d.value))
})
function fixB (v) { if (v === 0) b.value = 0.25 } // b = 0 сплесква графиката до права
function reset () { fi.value = 0; a.value = 1; b.value = 1; c.value = 0; d.value = 0 }
</script>

<style scoped>.lbl { font-size: 16px; font-weight: 800; }</style>
