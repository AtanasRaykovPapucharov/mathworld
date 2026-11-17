<template>
  <SimFrame :title="$t('sims.logistic.title')" :hint="$t('sims.logistic.hint')" @reset="reset">
    <div class="row q-col-gutter-sm">
      <div class="col-12 col-md-6">
        <div class="cap">{{ $t('sims.logistic.series') }}</div>
        <svg viewBox="0 0 360 240" class="sim-svg no-pan box">
          <line v-for="k in 5" :key="k" x1="30" :x2="350" :y1="20 + (k - 1) * 50" :y2="20 + (k - 1) * 50" stroke="rgba(255,255,255,.07)" />
          <text x="24" y="24" text-anchor="end" class="ax">1</text><text x="24" y="224" text-anchor="end" class="ax">0</text>
          <polyline v-if="twin" :points="line(seriesB)" fill="none" stroke="#ff6b81" stroke-width="1.6" opacity=".9" />
          <polyline :points="line(seriesA)" fill="none" stroke="#ffe7a3" stroke-width="2" />
          <circle v-for="(v, i) in seriesA" :key="i" :cx="X(i)" :cy="Y(v)" r="2.2" fill="#ffe7a3" />
          <text x="350" y="236" text-anchor="end" class="ax">n →</text>
        </svg>
      </div>
      <div class="col-12 col-md-6">
        <div class="cap">{{ $t('sims.logistic.bif') }}</div>
        <div class="bifwrap" @pointerdown="pickR">
          <canvas ref="cv" width="360" height="240" class="box" />
          <div class="rline" :style="{ left: ((r - RMIN) / (RMAX - RMIN)) * 100 + '%' }" />
        </div>
      </div>
    </div>
    <template #controls>
      <div class="row justify-center q-gutter-md q-mb-md">
        <div class="readout formula">x<sub>n+1</sub> = r · x<sub>n</sub> · (1 − x<sub>n</sub>)</div>
        <div class="readout">{{ $t('sims.logistic.regime') }}: <b :style="{ color: period ? '#5be39b' : '#ff8fa0' }">{{ period ? $t('sims.logistic.period', { p: period }) : $t('sims.logistic.chaos') }}</b></div>
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">r <b>{{ r.toFixed(3) }}</b></div><q-slider v-model="r" :min="RMIN" :max="RMAX" :step="0.001" color="amber" /></div>
        <div class="ctl"><div class="ctl-label">x₀ <b>{{ x0.toFixed(3) }}</b></div><q-slider v-model="x0" :min="0.01" :max="0.99" :step="0.001" color="teal" /></div>
        <q-toggle v-model="twin" color="pink-3" :label="$t('sims.logistic.twin')" />
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import SimFrame from 'components/ui/SimFrame.vue'
import { useReport } from 'src/composables/report'

// Логистично отображение — най-простият пример как от едно правило се ражда хаос.
const RMIN = 2.5; const RMAX = 4
const r = ref(2.8); const x0 = ref(0.2); const twin = ref(false)
const cv = ref(null)
const N = 50
const iterate = (x, k) => { const out = [x]; for (let i = 0; i < k; i++) { x = r.value * x * (1 - x); out.push(x) } return out }
const seriesA = computed(() => iterate(x0.value, N))
const seriesB = computed(() => iterate(x0.value + 0.001, N))
const X = i => 30 + (i / N) * 320
const Y = v => 220 - v * 200
const line = s => s.map((v, i) => `${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(' ')
// период: след „загряване“ търсим кога стойностите се повтарят
const period = computed(() => {
  let x = 0.3; for (let i = 0; i < 2000; i++) x = r.value * x * (1 - x)
  const base = x
  for (let p = 1; p <= 32; p++) { x = r.value * x * (1 - x); if (Math.abs(x - base) < 1e-5) return p }
  return 0
})
// бифуркационната диаграма се рисува веднъж
function drawBif () {
  const ctx = cv.value.getContext('2d')
  ctx.fillStyle = '#0d1233'; ctx.fillRect(0, 0, 360, 240)
  ctx.fillStyle = 'rgba(255, 231, 163, .35)'
  for (let px = 0; px < 360; px++) {
    const rr = RMIN + (px / 360) * (RMAX - RMIN); let x = 0.5
    for (let i = 0; i < 300; i++) x = rr * x * (1 - x)
    for (let i = 0; i < 160; i++) { x = rr * x * (1 - x); ctx.fillRect(px, 230 - x * 220, 1, 1) }
  }
}
function pickR (e) {
  const b = e.currentTarget.getBoundingClientRect()
  r.value = Math.round((RMIN + ((e.clientX - b.left) / b.width) * (RMAX - RMIN)) * 1000) / 1000
}
onMounted(drawBif)
function reset () { r.value = 2.8; x0.value = 0.2; twin.value = false }
useReport('LogisticSim', () => ({ r: r.value, period: period.value, twin: twin.value }))
</script>

<style scoped>
.cap { font-size: .8rem; color: var(--ink-soft); margin-bottom: 4px; font-weight: 700; }
.box { width: 100%; height: auto; display: block; border-radius: 10px; background: #0d1233; }
.ax { fill: var(--ink-faint); font-size: 11px; }
.bifwrap { position: relative; cursor: crosshair; }
.rline { position: absolute; top: 0; bottom: 0; width: 2px; background: #ff6b81; box-shadow: 0 0 8px #ff6b81; pointer-events: none; }
</style>
