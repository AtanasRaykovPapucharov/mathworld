<template>
  <SimFrame :title="$t('sims.golden.title')" :hint="$t('sims.golden.hint')" @reset="reset">
    <div class="row justify-center q-mb-sm">
      <q-btn-toggle v-model="mode" rounded unelevated no-caps toggle-color="primary" toggle-text-color="dark" color="grey-10" text-color="grey-4"
        :options="[{ label: $t('sims.golden.rect'), value: 'rect', icon: 'crop_landscape' }, { label: $t('sims.golden.flower'), value: 'flower', icon: 'filter_vintage' }, { label: $t('sims.golden.fib'), value: 'fib', icon: 'show_chart' }]" />
    </div>

    <!-- златен правоъгълник и спирала -->
    <svg v-if="mode === 'rect'" viewBox="0 0 700 420" class="sim-svg">
      <g :transform="fit.tr">
        <g v-for="(q, i) in squares" :key="i">
          <rect :x="q.x" :y="q.y" :width="q.s" :height="q.s" :fill="sqColor(i)" fill-opacity=".22" stroke="#ffe7a3" :stroke-width="1.4 / fit.k" />
          <text v-if="q.s * fit.k > 26" :x="q.x + q.s / 2" :y="q.y + q.s / 2" text-anchor="middle" dominant-baseline="central"
            :font-size="Math.min(q.s * 0.32, 34 / fit.k)" fill="#ffe7a3" fill-opacity=".8" font-weight="700">{{ q.s }}</text>
        </g>
        <path v-if="spiral" :d="arcs" fill="none" stroke="#ff9fb6" :stroke-width="3 / fit.k" stroke-linecap="round" />
      </g>
    </svg>

    <!-- слънчоглед: всяко ново семе се завърта на един и същ ъгъл -->
    <svg v-else-if="mode === 'flower'" viewBox="0 0 700 420" class="sim-svg">
      <circle cx="350" cy="210" r="200" fill="#3a2a10" fill-opacity=".35" />
      <circle v-for="p in seeds" :key="p.k" :cx="p.x" :cy="p.y" :r="p.r" :fill="p.c" />
      <text x="16" y="30" class="lbl" style="fill:#ffe7a3">{{ $t('sims.golden.angleIs', { a: angle.toFixed(1) }) }}</text>
      <text v-if="Math.abs(angle - GOLDEN_ANGLE) < 0.15" x="16" y="54" class="lbl" style="fill:#7fe0a8">{{ $t('sims.golden.perfect') }}</text>
    </svg>

    <!-- отношенията на Фибоначи клонят към φ -->
    <svg v-else viewBox="0 0 700 420" class="sim-svg">
      <line x1="60" :y1="yR(PHI)" x2="680" :y2="yR(PHI)" stroke="#f5c451" stroke-dasharray="6 5" />
      <text x="684" :y="yR(PHI) - 8" text-anchor="end" class="lbl" style="fill:#f5c451">φ ≈ 1,618</text>
      <line x1="60" y1="30" x2="60" y2="380" stroke="#3b3f78" /><line x1="60" y1="380" x2="680" y2="380" stroke="#3b3f78" />
      <text v-for="v in [1, 1.5, 2]" :key="v" x="52" :y="yR(v) + 4" text-anchor="end" class="lbl small">{{ v.toString().replace('.', ',') }}</text>
      <polyline :points="ratioPts.map(p => p.join(',')).join(' ')" fill="none" stroke="#62b6ff" stroke-width="2" />
      <g v-for="(p, i) in ratioPts" :key="i">
        <circle :cx="p[0]" :cy="p[1]" r="5" :fill="i === ratioPts.length - 1 ? '#ffe7a3' : '#62b6ff'" />
        <text :x="p[0]" y="400" text-anchor="middle" class="lbl small">{{ fibs[i + 1] }}/{{ fibs[i] }}</text>
      </g>
    </svg>

    <template #controls>
      <div class="row justify-center q-gutter-md q-mb-md">
        <div class="readout">φ = <b>(1 + √5) / 2 ≈ 1,6180</b></div>
        <div v-if="mode === 'rect'" class="readout">{{ $t('sims.golden.sides') }}: <b>{{ fit.w }} : {{ fit.h }} ≈ {{ (Math.max(fit.w, fit.h) / Math.min(fit.w, fit.h)).toFixed(4) }}</b></div>
        <div v-if="mode === 'flower'" class="readout">{{ $t('sims.golden.goldenAngle') }}: <b>360° / φ² ≈ 137,5°</b></div>
        <div v-if="mode === 'fib'" class="readout">{{ fibs[n] }} / {{ fibs[n - 1] }} = <b>{{ (fibs[n] / fibs[n - 1]).toFixed(6) }}</b> · {{ $t('sims.golden.diff') }} <b>{{ Math.abs(fibs[n] / fibs[n - 1] - PHI).toExponential(1) }}</b></div>
      </div>
      <div class="sim-controls">
        <template v-if="mode === 'rect'">
          <div class="ctl"><div class="ctl-label">{{ $t('sims.golden.squares') }} <b>{{ count }}</b></div><q-slider v-model="count" :min="1" :max="12" markers color="primary" /></div>
          <q-toggle v-model="spiral" color="pink-3" :label="$t('sims.golden.spiral')" />
        </template>
        <template v-else-if="mode === 'flower'">
          <div class="ctl"><div class="ctl-label">{{ $t('sims.golden.angle') }} <b>{{ angle.toFixed(1) }}°</b></div><q-slider v-model="angle" :min="90" :max="180" :step="0.1" color="amber" /></div>
          <div class="ctl"><div class="ctl-label">{{ $t('sims.golden.seeds') }} <b>{{ nSeeds }}</b></div><q-slider v-model="nSeeds" :min="20" :max="800" :step="10" color="teal" /></div>
          <div class="row q-gutter-sm items-center">
            <q-btn v-for="a in [90, 120, 135, 137.5]" :key="a" rounded outline no-caps size="sm" :color="a === 137.5 ? 'amber' : 'grey-4'" :label="a.toString().replace('.', ',') + '°'" @click="angle = a" />
            <q-toggle v-model="paint" color="accent" :label="$t('sims.golden.paint')" />
          </div>
        </template>
        <div v-else class="ctl"><div class="ctl-label">{{ $t('sims.golden.terms') }} <b>{{ n }}</b></div><q-slider v-model="n" :min="2" :max="15" markers color="primary" /></div>
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed } from 'vue'
import SimFrame from 'components/ui/SimFrame.vue'
import { useReport } from 'src/composables/report'

// Златното сечение φ = (1 + √5)/2: квадрати на Фибоначи, златна спирала, слънчоглед и отношенията Fₙ₊₁/Fₙ.
const PHI = (1 + Math.sqrt(5)) / 2
const GOLDEN_ANGLE = 360 / (PHI * PHI) // ≈ 137,508°
const mode = ref('rect'); const count = ref(8); const spiral = ref(true)
const angle = ref(120); const nSeeds = ref(400); const paint = ref(false); const n = ref(6)
const fibs = [1, 1]; while (fibs.length < 20) fibs.push(fibs.at(-1) + fibs.at(-2))

// квадратите се лепят около досегашния правоъгълник: надясно, надолу, наляво, нагоре
const squares = computed(() => {
  const out = [{ x: 0, y: 0, s: 1, d: 3 }]; let x0 = 0; let y0 = 0; let x1 = 1; let y1 = 1
  for (let i = 1; i < count.value; i++) {
    const s = fibs[i]; const d = (i - 1) % 4
    let q
    if (d === 0) { q = { x: x1, y: y0, s }; x1 += s } else if (d === 1) { q = { x: x0, y: y1, s }; y1 += s } else if (d === 2) { q = { x: x0 - s, y: y0, s }; x0 -= s } else { q = { x: x0, y: y0 - s, s }; y0 -= s }
    out.push({ ...q, d })
  }
  return out
})
// всяка четвърт окръжност продължава предишната (по часовниковата стрелка)
const arcs = computed(() => squares.value.map((q, i) => {
  const { x, y, s, d } = q
  const [from, to] = d === 0 ? [[x, y], [x + s, y + s]] : d === 1 ? [[x + s, y], [x, y + s]] : d === 2 ? [[x + s, y + s], [x, y]] : [[x, y + s], [x + s, y]]
  return (i ? '' : `M${from[0]} ${from[1]}`) + `A${s} ${s} 0 0 1 ${to[0]} ${to[1]}`
}).join(''))
const fit = computed(() => {
  const qs = squares.value
  const x0 = Math.min(...qs.map(q => q.x)); const y0 = Math.min(...qs.map(q => q.y))
  const x1 = Math.max(...qs.map(q => q.x + q.s)); const y1 = Math.max(...qs.map(q => q.y + q.s))
  const w = x1 - x0; const h = y1 - y0; const k = Math.min(640 / w, 380 / h)
  return { w, h, k, tr: `translate(${350 - (w * k) / 2} ${210 - (h * k) / 2}) scale(${k}) translate(${-x0} ${-y0})` }
})
const sqColor = i => `hsl(${(i * 37) % 360}, 70%, 60%)`

// модел на Фогел: k-тото семе е на ъгъл k·α и разстояние ∝ √k
const seeds = computed(() => {
  const a = (angle.value * Math.PI) / 180; const c = 196 / Math.sqrt(nSeeds.value); const out = []
  for (let k = 1; k <= nSeeds.value; k++) {
    const r = c * Math.sqrt(k)
    const col = paint.value ? `hsl(${(k % 21) * 17}, 75%, 62%)` : `hsl(${40 + (k / nSeeds.value) * 20}, 85%, ${45 + (k / nSeeds.value) * 20}%)`
    out.push({ k, x: 350 + r * Math.cos(k * a), y: 210 + r * Math.sin(k * a), r: Math.max(1.6, c * 0.42), c: col })
  }
  return out
})

const yR = v => 380 - (v - 0.8) * 250
const ratioPts = computed(() => Array.from({ length: n.value - 1 }, (_, i) => [90 + i * (570 / 13), yR(fibs[i + 2] / fibs[i + 1])]))

function reset () { mode.value = 'rect'; count.value = 8; spiral.value = true; angle.value = 120; nSeeds.value = 400; paint.value = false; n.value = 6 }
useReport('GoldenRatioSim', () => ({ mode: mode.value, count: count.value, angle: angle.value, n: n.value }))
</script>

<style scoped>
.small { font-size: 11px; }
</style>
