<template>
  <SimFrame :title="$t('sims.trig.title')" :hint="$t('sims.trig.hint')" @reset="reset">
    <svg ref="svg" viewBox="0 0 780 380" class="sim-svg no-pan" v-bind="drag.svgEvents">
      <!-- единична окръжност -->
      <line :x1="CX - R - 20" :x2="CX + R + 20" :y1="CY" :y2="CY" stroke="#a9a6d6" />
      <line :x1="CX" :x2="CX" :y1="CY - R - 20" :y2="CY + R + 20" stroke="#a9a6d6" />
      <circle :cx="CX" :cy="CY" :r="R" fill="rgba(98,182,255,.06)" stroke="#62b6ff" stroke-width="2" />
      <path :d="arc" fill="rgba(255,143,160,.25)" stroke="#ff8fa0" />
      <line :x1="CX" :y1="CY" :x2="P.x" :y2="P.y" stroke="#fff" stroke-width="2.5" />
      <line :x1="CX" :y1="CY" :x2="P.x" :y2="CY" stroke="#3dd6c6" stroke-width="6" stroke-linecap="round" />
      <line :x1="P.x" :y1="CY" :x2="P.x" :y2="P.y" stroke="#f5c451" stroke-width="6" stroke-linecap="round" />
      <line :x1="P.x" :y1="P.y" :x2="GX + (th / (2 * Math.PI)) * GW" :y2="P.y" stroke="#f5c451" stroke-dasharray="4 5" stroke-opacity=".6" />
      <g class="handle" @pointerdown="drag.begin($event, onDrag)">
        <circle class="halo" :cx="P.x" :cy="P.y" r="18" fill="#fff" /><circle :cx="P.x" :cy="P.y" r="9" fill="#fff" stroke="#ff8fa0" stroke-width="4" />
      </g>
      <text :x="CX + 28" :y="CY - 10" class="lbl" style="fill:#ff8fa0">{{ Math.round(deg) }}°</text>
      <!-- графика -->
      <line :x1="GX" :x2="GX + GW + 10" :y1="CY" :y2="CY" stroke="#a9a6d6" />
      <line :x1="GX" :x2="GX" :y1="CY - R - 10" :y2="CY + R + 10" stroke="#a9a6d6" />
      <text v-for="(lb, i) in ['90°', '180°', '270°', '360°']" :key="lb" :x="GX + ((i + 1) * GW) / 4" :y="CY + 18" text-anchor="middle" class="ax">{{ lb }}</text>
      <text :x="GX - 6" :y="CY - R + 4" text-anchor="end" class="ax">1</text><text :x="GX - 6" :y="CY + R + 4" text-anchor="end" class="ax">−1</text>
      <path :d="wave(Math.sin, 2 * Math.PI)" fill="none" stroke="#f5c451" stroke-opacity=".18" stroke-width="2" />
      <path :d="wave(Math.sin, th)" fill="none" stroke="#f5c451" stroke-width="4" />
      <path v-if="showCos" :d="wave(Math.cos, th)" fill="none" stroke="#3dd6c6" stroke-width="3" />
      <circle :cx="GX + (th / (2 * Math.PI)) * GW" :cy="P.y" r="7" fill="#f5c451" />
    </svg>
    <template #controls>
      <div class="row justify-center q-gutter-md q-mb-md">
        <div class="readout formula" style="font-size:1.2rem"><span style="color:#f5c451">sin {{ Math.round(deg) }}° = {{ nf(Math.sin(th)) }}</span></div>
        <div class="readout formula" style="font-size:1.2rem"><span style="color:#3dd6c6">cos {{ Math.round(deg) }}° = {{ nf(Math.cos(th)) }}</span></div>
        <div class="readout formula" style="font-size:1.1rem">sin² + cos² = 1</div>
      </div>
      <div class="sim-controls">
        <q-btn unelevated rounded color="primary" text-color="dark" no-caps :icon="playing ? 'pause' : 'play_arrow'" :label="$t('sims.trig.play')" @click="toggle" />
        <q-btn-group outline rounded><q-btn v-for="v in [0, 30, 45, 60, 90, 180, 270]" :key="v" outline color="grey-4" :label="v + '°'" @click="goTo(v)" /></q-btn-group>
        <q-toggle v-model="showCos" color="accent" :label="$t('sims.trig.cos')" />
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import { useSvgDrag, animate } from 'src/composables/svg'

const { locale } = useI18n()
const nf = v => { const s = new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 3 }).format(Math.abs(v)); return (v < -5e-4 ? '−' : '') + s }
const svg = ref(null); const drag = useSvgDrag(svg)
const CX = 170; const CY = 190; const R = 130; const GX = 360; const GW = 400
const th = ref(Math.PI / 6); const playing = ref(false); const showCos = ref(false)
const deg = computed(() => (th.value * 180) / Math.PI)
const P = computed(() => ({ x: CX + R * Math.cos(th.value), y: CY - R * Math.sin(th.value) }))
const arc = computed(() => { const r = 26; return `M${CX},${CY} L${CX + r},${CY} A${r},${r} 0 ${th.value > Math.PI ? 1 : 0},0 ${CX + r * Math.cos(th.value)},${CY - r * Math.sin(th.value)} Z` })
const wave = (fn, upto) => { let d = ''; for (let t = 0; t <= upto + 1e-6; t += 0.05) d += (d ? ' L' : 'M') + `${(GX + (t / (2 * Math.PI)) * GW).toFixed(1)},${(CY - R * fn(t)).toFixed(1)}`; return d }
function onDrag (p) { stop(); let a = Math.atan2(CY - p.y, p.x - CX); if (a < 0) a += 2 * Math.PI; th.value = a }
let raf = 0
function toggle () {
  if (playing.value) { stop(); return }
  playing.value = true; let last = performance.now()
  const step = now => { th.value = (th.value + (now - last) * 0.0012) % (2 * Math.PI); last = now; raf = requestAnimationFrame(step) }
  raf = requestAnimationFrame(step)
}
function stop () { playing.value = false; cancelAnimationFrame(raf) }
async function goTo (v) { stop(); const f = th.value; const t = (v * Math.PI) / 180; await animate(600, e => { th.value = f + (t - f) * e }) }
onBeforeUnmount(stop)
function reset () { stop(); th.value = Math.PI / 6; showCos.value = false }
</script>

<style scoped>
.lbl { font-size: 16px; font-weight: 800; }
.ax { font-size: 12px; fill: #6f6ca3; }
</style>
