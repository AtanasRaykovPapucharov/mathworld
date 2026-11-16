<template>
  <SimFrame :title="$t('sims.qbox.title')" :hint="$t('sims.qbox.hint')" @reset="reset">
    <svg viewBox="0 0 760 420" class="sim-svg">
      <!-- стени -->
      <rect x="40" y="30" width="30" height="360" fill="#3a3f73" /><rect x="530" y="30" width="30" height="360" fill="#3a3f73" />
      <line x1="70" y1="390" x2="530" y2="390" stroke="#a9a6d6" stroke-opacity=".5" />
      <text x="70" y="410" text-anchor="middle" class="tk">0</text><text x="530" y="410" text-anchor="middle" class="tk">L</text>
      <!-- нива и функции -->
      <g v-for="k in 6" :key="k">
        <line x1="70" :y1="base(k)" x2="530" :y2="base(k)" stroke="#a9a6d6" :stroke-opacity="k === n ? .5 : .15" stroke-dasharray="3 5" />
        <path v-if="k === n || all" :d="wave(k)" :fill="mode === 'p' ? col(k) : 'none'" :fill-opacity="mode === 'p' ? .35 : 0" :stroke="col(k)" :stroke-width="k === n ? 3.5 : 2" :stroke-opacity="k === n ? 1 : .55" />
      </g>
      <!-- стълба на енергиите -->
      <g transform="translate(600, 0)">
        <line x1="20" y1="390" x2="20" y2="30" stroke="#a9a6d6" stroke-opacity=".5" />
        <text x="26" y="36" class="tk">E</text>
        <g v-for="k in 6" :key="k" style="cursor: pointer" @click="pick(k)">
          <line x1="10" :y1="ey(k)" x2="120" :y2="ey(k)" :stroke="col(k)" :stroke-width="k === n ? 5 : 2.5" />
          <text x="126" :y="ey(k) + 5" class="tk" :style="{ fill: k === n ? '#fff' : '#a9a6d6' }">{{ k * k }}E₁</text>
        </g>
      </g>
    </svg>
    <template #controls>
      <div class="row justify-center q-gutter-sm q-mb-md">
        <q-btn-toggle v-model="mode" rounded unelevated no-caps toggle-color="primary" toggle-text-color="dark" color="dark" :options="[{ label: 'ψ(x, t)', value: 'w' }, { label: '|ψ(x)|²', value: 'p' }]" />
        <q-toggle v-model="all" color="info" :label="$t('sims.qbox.all')" />
      </div>
      <div class="row justify-center q-gutter-md q-mb-md">
        <div class="readout formula" style="font-size:1.05rem">ψₙ(x) = sin(nπx / L)</div>
        <div class="readout formula" style="font-size:1.05rem">Eₙ = n² · h² / (8mL²) = {{ n * n }} E₁</div>
        <div class="readout">{{ $t('sims.qbox.nodes') }}: <b class="q-ml-xs">{{ n - 1 }}</b></div>
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label"><i class="sym">n</i> <b>{{ n }}</b></div><q-slider v-model="n" :min="1" :max="6" markers color="warning" /></div>
        <div class="text-soft">{{ $t('sims.qbox.note') }}</div>
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import SimFrame from 'components/ui/SimFrame.vue'
import { sfx } from 'src/composables/sound'

const n = ref(1); const mode = ref('w'); const all = ref(false); const t = ref(0)
const COLS = ['#62b6ff', '#5be39b', '#f5c451', '#ffb86b', '#ff6b81', '#c58cff']
const col = k => COLS[k - 1]
const ey = k => 380 - (k * k / 36) * 340
const base = k => (all.value ? 380 - (k - 0.5) * 58 : 260)
watch(n, () => sfx('tick'))
function wave (k) {
  const A = all.value ? 24 : 110; const b = base(k); const ph = Math.cos(k * k * t.value)
  let d = mode.value === 'p' ? `M70 ${b}` : ''
  for (let i = 0; i <= 120; i++) {
    const x = i / 120; const s = Math.sin(k * Math.PI * x)
    const y = mode.value === 'p' ? b - s * s * A : b - s * ph * A
    d += `${i === 0 && mode.value !== 'p' ? 'M' : ' L'}${(70 + x * 460).toFixed(1)} ${y.toFixed(1)}`
  }
  return mode.value === 'p' ? d + ' Z' : d
}
function pick (k) { n.value = k }
let raf = 0; let last = 0
function loop (now) { t.value += Math.min(0.05, (now - (last || now)) / 1000) * 1.4; last = now; raf = requestAnimationFrame(loop) }
function reset () { n.value = 1; mode.value = 'w'; all.value = false }
onMounted(() => { raf = requestAnimationFrame(loop) })
onBeforeUnmount(() => cancelAnimationFrame(raf))
</script>

<style scoped>.tk { font-size: 13px; fill: #a9a6d6; font-weight: 700; }</style>
