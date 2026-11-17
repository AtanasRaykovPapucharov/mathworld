<template>
  <SimFrame :title="$t('sims.regression.title')" :hint="$t('sims.regression.hint')" @reset="randomize">
    <svg ref="svg" viewBox="0 0 640 440" class="sim-svg no-pan" v-bind="drag.svgEvents" @dblclick="addAt">
      <rect x="50" y="20" width="560" height="380" fill="rgba(255,255,255,.02)" />
      <line x1="50" y1="400" x2="610" y2="400" stroke="#a9a6d6" /><line x1="50" y1="20" x2="50" y2="400" stroke="#a9a6d6" />
      <text v-for="k in [0, 2, 4, 6, 8, 10]" :key="'x' + k" :x="X(k)" y="418" text-anchor="middle" class="ax">{{ k }}</text>
      <text v-for="k in [0, 2, 4, 6, 8, 10]" :key="'y' + k" x="42" :y="Y(k) + 4" text-anchor="end" class="ax">{{ k }}</text>
      <!-- квадрати на остатъците -->
      <g v-if="squares && fit">
        <rect v-for="(p, i) in pts" :key="'sq' + i" :x="X(p.x)" :y="Math.min(Y(p.y), Y(fit.a * p.x + fit.b))" :width="Math.abs(Y(p.y) - Y(fit.a * p.x + fit.b))" :height="Math.abs(Y(p.y) - Y(fit.a * p.x + fit.b))" fill="#ff8fa0" fill-opacity=".14" stroke="#ff8fa0" stroke-opacity=".4" />
      </g>
      <g v-if="fit">
        <line v-for="(p, i) in pts" :key="'r' + i" :x1="X(p.x)" :x2="X(p.x)" :y1="Y(p.y)" :y2="Y(fit.a * p.x + fit.b)" stroke="#ff8fa0" stroke-width="2" />
        <line :x1="X(0)" :y1="Y(fit.b)" :x2="X(10)" :y2="Y(fit.a * 10 + fit.b)" stroke="#f5c451" stroke-width="4" style="filter: drop-shadow(0 0 5px #f5c451)" />
      </g>
      <g v-for="(p, i) in pts" :key="p.id" class="handle" @pointerdown.stop="drag.begin($event, q => move(i, q))" @dblclick.stop="pts.splice(i, 1)">
        <circle class="halo" :cx="X(p.x)" :cy="Y(p.y)" r="16" fill="#9d8cff" />
        <circle :cx="X(p.x)" :cy="Y(p.y)" r="8" fill="#9d8cff" stroke="#fff" stroke-width="2" />
      </g>
    </svg>
    <template #controls>
      <div class="row justify-center q-gutter-md q-mb-md">
        <div class="readout formula" style="font-size:1.2rem">{{ fit ? `y = ${nf(fit.a)}x ${fit.b < 0 ? '−' : '+'} ${nf(Math.abs(fit.b))}` : '-' }}</div>
        <div class="readout">r = <b class="q-ml-xs" :class="Math.abs(rr) > 0.7 ? 'text-positive' : 'text-gold'">{{ fit ? nf(rr) : '-' }}</b></div>
        <div class="readout text-soft">Σ e² = {{ fit ? nf(sse) : '-' }}</div>
      </div>
      <div class="sim-controls">
        <q-btn unelevated rounded color="secondary" no-caps icon="scatter_plot" :label="$t('sims.regression.random')" @click="randomize" />
        <q-btn outline rounded color="grey-4" no-caps icon="delete_sweep" :label="$t('sims.regression.clear')" @click="pts = []" />
        <q-toggle v-model="squares" color="pink-3" :label="$t('sims.regression.squares')" />
        <div class="text-soft">{{ $t('sims.regression.note') }}</div>
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import { useSvgDrag, toSvgPoint, clamp } from 'src/composables/svg'

const { locale } = useI18n()
const nf = val => { const s = new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 2 }).format(Math.abs(val)); return (val < -0.005 ? '−' : '') + s }
const svg = ref(null); const drag = useSvgDrag(svg)
const X = v => 50 + v * 56; const Y = v => 400 - v * 38
let uid = 0
const pts = ref([]); const squares = ref(false)
function randomize () {
  const a = 0.3 + Math.random() * 0.8; const b = 1 + Math.random() * 2
  pts.value = Array.from({ length: 9 }, () => { const x = 0.5 + Math.random() * 9; return { id: ++uid, x, y: clamp(a * x + b + (Math.random() - 0.5) * 3, 0.2, 9.8) } })
}
randomize()
const fit = computed(() => {
  const n = pts.value.length; if (n < 2) return null
  const mx = pts.value.reduce((s, p) => s + p.x, 0) / n; const my = pts.value.reduce((s, p) => s + p.y, 0) / n
  const sxy = pts.value.reduce((s, p) => s + (p.x - mx) * (p.y - my), 0); const sxx = pts.value.reduce((s, p) => s + (p.x - mx) ** 2, 0)
  if (!sxx) return null
  const a = sxy / sxx; return { a, b: my - a * mx, mx, my }
})
const rr = computed(() => {
  if (!fit.value) return 0
  const { mx, my } = fit.value; const sxy = pts.value.reduce((s, p) => s + (p.x - mx) * (p.y - my), 0)
  const sxx = pts.value.reduce((s, p) => s + (p.x - mx) ** 2, 0); const syy = pts.value.reduce((s, p) => s + (p.y - my) ** 2, 0)
  return syy ? sxy / Math.sqrt(sxx * syy) : 0
})
const sse = computed(() => (fit.value ? pts.value.reduce((s, p) => s + (p.y - (fit.value.a * p.x + fit.value.b)) ** 2, 0) : 0))
function move (i, q) { const p = pts.value[i]; p.x = clamp((q.x - 50) / 56, 0, 10); p.y = clamp((400 - q.y) / 38, 0, 10) }
function addAt (e) { const q = toSvgPoint(svg.value, e); const x = (q.x - 50) / 56; const y = (400 - q.y) / 38; if (x >= 0 && x <= 10 && y >= 0 && y <= 10) pts.value.push({ id: ++uid, x, y }) }
</script>

<style scoped>.ax { font-size: 12px; fill: #a9a6d6; }</style>
