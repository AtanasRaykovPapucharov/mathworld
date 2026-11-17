<template>
  <SimFrame :title="$t('sims.pendulum.title')" :hint="$t('sims.pendulum.hint')" @reset="reset">
    <svg ref="svg" viewBox="0 0 760 420" class="sim-svg no-pan" v-bind="drag.svgEvents">
      <rect x="140" y="22" width="200" height="10" rx="4" fill="#4a4f8a" />
      <path :d="trail" fill="none" stroke="#f5c451" stroke-opacity=".35" stroke-width="2" />
      <line :x1="PX" :y1="PY" :x2="bob.x" :y2="bob.y" stroke="#a9a6d6" stroke-width="2" />
      <g class="handle" @pointerdown="startDrag">
        <circle class="halo" :cx="bob.x" :cy="bob.y" :r="br + 8" fill="#fff" />
        <circle :cx="bob.x" :cy="bob.y" :r="br" fill="#f5c451" stroke="#fff" stroke-width="2" />
      </g>
      <text :x="PX + 12" :y="PY + 40" class="ax">{{ Math.round((th * 180) / Math.PI) }}°</text>
      <!-- θ(t) -->
      <g transform="translate(510, 60)">
        <rect width="240" height="240" fill="rgba(255,255,255,.02)" />
        <line x1="0" y1="120" x2="240" y2="120" stroke="#a9a6d6" />
        <polyline :points="hist.map((v, i) => `${i * 1.2},${120 - v * 110}`).join(' ')" fill="none" stroke="#f5c451" stroke-width="2.5" />
        <text x="4" y="14" class="ax">θ(t)</text>
      </g>
    </svg>
    <template #controls>
      <div class="row justify-center q-gutter-md q-mb-md">
        <div class="readout formula" style="font-size:1.2rem">T = 2π√(L/g) = {{ nf(Tth) }} s</div>
        <div class="readout">{{ $t('sims.pendulum.measured') }}: <b class="q-ml-xs text-gold">{{ Tm ? nf(Tm) + ' s' : '…' }}</b></div>
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">{{ $t('sims.pendulum.length') }} <b>{{ nf(L) }} m</b></div><q-slider v-model="L" :min="0.5" :max="2.4" :step="0.1" color="primary" @update:model-value="Tm = 0" /></div>
        <div class="ctl"><div class="ctl-label">{{ $t('sims.pendulum.mass') }} <b>{{ m }} kg</b></div><q-slider v-model="m" :min="1" :max="5" markers color="accent" /></div>
        <q-btn unelevated rounded color="primary" text-color="dark" no-caps :icon="running ? 'pause' : 'play_arrow'" :label="running ? $t('sims.pendulum.pause') : $t('sims.pendulum.go')" @click="running ? stop() : go()" />
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import { useSvgDrag, clamp } from 'src/composables/svg'

const { locale } = useI18n()
const nf = val => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 2 }).format(val)
const svg = ref(null); const drag = useSvgDrag(svg)
const PX = 240; const PY = 32; const SC = 130
const L = ref(1.5); const m = ref(2); const th = ref(0.5); const w = ref(0); const running = ref(false)
const Tth = computed(() => 2 * Math.PI * Math.sqrt(L.value / 9.81))
const Tm = ref(0); const hist = ref([]); const trailPts = ref([])
const br = computed(() => 10 + m.value * 3)
const bob = computed(() => ({ x: PX + Math.sin(th.value) * L.value * SC, y: PY + Math.cos(th.value) * L.value * SC }))
const trail = computed(() => trailPts.value.length ? 'M' + trailPts.value.join(' L') : '')
let raf = 0; let tAcc = 0; let lastCross = 0
function go () {
  running.value = true; let last = performance.now(); tAcc = 0; lastCross = 0
  const step = now => {
    const dt = Math.min(0.03, (now - last) / 1000); last = now
    const prev = th.value
    for (let k = 0; k < 20; k++) { const h = dt / 20; w.value += -(9.81 / L.value) * Math.sin(th.value) * h; th.value += w.value * h }
    tAcc += dt
    if (prev < 0 && th.value >= 0) { if (lastCross) Tm.value = tAcc - lastCross; lastCross = tAcc }
    hist.value = [...hist.value.slice(-199), th.value]
    trailPts.value = [...trailPts.value.slice(-60), `${bob.value.x.toFixed(1)},${bob.value.y.toFixed(1)}`]
    raf = requestAnimationFrame(step)
  }
  raf = requestAnimationFrame(step)
}
function stop () { running.value = false; cancelAnimationFrame(raf) }
function startDrag (e) { stop(); drag.begin(e, p => { th.value = clamp(Math.atan2(p.x - PX, p.y - PY), -1, 1); w.value = 0; Tm.value = 0; trailPts.value = [] }) }
function reset () { stop(); L.value = 1.5; m.value = 2; th.value = 0.5; w.value = 0; Tm.value = 0; hist.value = []; trailPts.value = [] }
onBeforeUnmount(stop)
</script>

<style scoped>.ax { font-size: 13px; fill: #a9a6d6; font-weight: 700; }</style>
