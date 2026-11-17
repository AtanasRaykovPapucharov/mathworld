<template>
  <SimFrame :title="$t('sims.integral.title')" :hint="$t('sims.integral.hint')" @reset="reset">
    <svg ref="svg" viewBox="0 0 760 420" class="sim-svg no-pan" v-bind="svgEvents">
      <line x1="40" :y1="Y(0)" x2="740" :y2="Y(0)" stroke="#a9a6d6" stroke-opacity=".6" /><line :x1="X(0)" y1="20" :x2="X(0)" :y2="Y(0)" stroke="#a9a6d6" stroke-opacity=".6" />
      <text v-for="k in 5" :key="k" :x="X(k - 1)" :y="Y(0) + 20" text-anchor="middle" class="tk">{{ k - 1 }}</text>
      <path :d="area" fill="#62b6ff" fill-opacity=".18" />
      <rect v-for="(r, i) in rects" :key="i" :x="X(r.x)" :y="Math.min(Y(r.h), Y(0))" :width="Math.max(0.5, r.w * SX)" :height="Math.abs(Y(r.h) - Y(0))"
        fill="#f5c451" fill-opacity=".38" stroke="#f5c451" stroke-width="1.2" />
      <circle v-for="(r, i) in rects.length <= 40 ? rects : []" :key="'p' + i" :cx="X(r.px)" :cy="Y(r.h)" r="3.5" fill="#ff6b81" />
      <polyline :points="curve" fill="none" stroke="#62b6ff" stroke-width="3.5" />
      <g v-for="(v, k) in { a, b }" :key="k" style="cursor: ew-resize" @pointerdown="e => grab(e, k)">
        <line :x1="X(v)" y1="40" :x2="X(v)" :y2="Y(0)" stroke="#ff6b81" stroke-width="2" stroke-dasharray="5 5" />
        <circle :cx="X(v)" :cy="Y(0)" r="10" fill="#ff6b81" stroke="#fff" stroke-width="2" />
        <text :x="X(v)" y="34" text-anchor="middle" class="lbl" style="fill:#ff6b81">{{ k }}</text>
      </g>
      <text x="740" y="34" text-anchor="end" class="lbl" style="fill:#62b6ff">f(x) = {{ F.name }}</text>
    </svg>
    <template #controls>
      <div class="row justify-center q-gutter-sm q-mb-md">
        <q-btn-toggle v-model="fi" rounded unelevated no-caps toggle-color="primary" toggle-text-color="dark" color="dark" :options="FUNCS.map((f, i) => ({ label: f.name, value: i }))" />
        <q-btn-toggle v-model="mode" rounded unelevated no-caps toggle-color="info" toggle-text-color="dark" color="dark" :options="['left', 'mid', 'right'].map(m => ({ label: $t('sims.integral.' + m), value: m }))" />
      </div>
      <div class="row justify-center q-gutter-md q-mb-md">
        <div class="readout formula" style="font-size:1.05rem"><span style="color:#f5c451">Σ f(xᵢ)·Δx = {{ nf(sum) }}</span></div>
        <div class="readout formula" style="font-size:1.05rem"><span style="color:#62b6ff">∫<sub>{{ nf(a) }}</sub><sup>{{ nf(b) }}</sup> f(x) dx = {{ nf(exact) }}</span></div>
        <div class="readout">{{ $t('sims.integral.error') }}: <b class="q-ml-xs">{{ nf(Math.abs(sum - exact)) }}</b></div>
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label"><i class="sym">n</i> <b>{{ n }}</b></div><q-slider v-model="n" :min="1" :max="100" color="warning" /></div>
        <div class="text-soft">{{ $t('sims.integral.note') }}</div>
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import { useSvgDrag } from 'src/composables/svg'

const { locale } = useI18n()
const nf = v => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 3 }).format(v)
const svg = ref(null); const { begin, svgEvents } = useSvgDrag(svg)
const SX = 160; const SY = 80
const X = x => 60 + x * SX; const Y = y => 380 - y * SY
const FUNCS = [
  { name: 'x²/4', f: x => x * x / 4, F: x => x ** 3 / 12 },
  { name: 'sin x + 1,5', f: x => Math.sin(x) + 1.5, F: x => -Math.cos(x) + 1.5 * x },
  { name: '2√x', f: x => 2 * Math.sqrt(x), F: x => (4 / 3) * x ** 1.5 }
]
const fi = ref(0); const F = computed(() => FUNCS[fi.value])
const a = ref(0.5); const b = ref(3.5); const n = ref(6); const mode = ref('left')
const lo = computed(() => Math.min(a.value, b.value)); const hi = computed(() => Math.max(a.value, b.value))
const rects = computed(() => {
  const w = (hi.value - lo.value) / n.value; const off = { left: 0, mid: 0.5, right: 1 }[mode.value]
  return Array.from({ length: n.value }, (_, i) => { const x = lo.value + i * w; const px = x + off * w; return { x, w, px, h: F.value.f(px) } })
})
const sum = computed(() => rects.value.reduce((s, r) => s + r.h * r.w, 0))
const exact = computed(() => F.value.F(hi.value) - F.value.F(lo.value))
const curve = computed(() => Array.from({ length: 141 }, (_, i) => { const x = i * 4.3 / 140; return `${X(x).toFixed(1)},${Y(F.value.f(x)).toFixed(1)}` }).join(' '))
const area = computed(() => { let d = `M${X(lo.value)} ${Y(0)}`; for (let i = 0; i <= 80; i++) { const x = lo.value + (hi.value - lo.value) * i / 80; d += ` L${X(x).toFixed(1)} ${Y(F.value.f(x)).toFixed(1)}` } return d + ` L${X(hi.value)} ${Y(0)} Z` })
function grab (e, k) { begin(e, p => { const v = Math.round(Math.max(0, Math.min(4.2, (p.x - 60) / SX)) * 10) / 10; if (k === 'a') a.value = v; else b.value = v }) }
function reset () { fi.value = 0; a.value = 0.5; b.value = 3.5; n.value = 6; mode.value = 'left' }
</script>

<style scoped>.lbl { font-size: 16px; font-weight: 800; } .tk { font-size: 12px; fill: #a9a6d6; }</style>
