<template>
  <SimFrame :title="$t('sims.spring.title')" :hint="$t('sims.spring.hint')" @reset="reset">
    <svg ref="svg" viewBox="0 0 760 440" class="sim-svg no-pan" v-bind="drag.svgEvents">
      <rect x="150" y="14" width="200" height="14" rx="4" fill="#4a4f8a" />
      <path :d="springPath" fill="none" stroke="#a9a6d6" stroke-width="3" stroke-linejoin="round" />
      <line x1="120" x2="120" :y1="TOP" :y2="TOP + L0" stroke="#6f6ca3" stroke-dasharray="4 4" />
      <line x1="110" x2="130" :y1="TOP + L0" :y2="TOP + L0" stroke="#6f6ca3" />
      <line x1="112" x2="128" :y1="yEq" :y2="yEq" stroke="#5be39b" stroke-width="2" />
      <text x="104" :y="yEq + 4" text-anchor="end" class="ax" style="fill:#5be39b">{{ $t('sims.spring.eq') }}</text>
      <path :d="`M135 ${TOP + L0} V${yMass}`" stroke="#f5c451" stroke-width="3" />
      <text x="142" :y="(TOP + L0 + yMass) / 2 + 4" class="ax" style="fill:#f5c451">x = {{ nf(x * 100) }} cm</text>
      <g class="handle" @pointerdown="startDrag">
        <rect :x="250 - box / 2" :y="yMass" :width="box" :height="box" rx="6" fill="#62b6ff" stroke="#fff" stroke-width="2" />
        <text x="250" :y="yMass + box / 2 + 5" text-anchor="middle" class="m">{{ nf(m) }} kg</text>
      </g>
      <!-- F(x) -->
      <g transform="translate(450, 40)">
        <rect width="280" height="260" fill="rgba(255,255,255,.02)" />
        <line x1="0" y1="260" x2="280" y2="260" stroke="#a9a6d6" /><line x1="0" y1="0" x2="0" y2="260" stroke="#a9a6d6" />
        <line x1="0" y1="260" :x2="280" :y2="260 - (k * 1.4) / FMAX * 260" stroke="#f5c451" stroke-width="3" />
        <circle :cx="Math.max(0, x) / 1.4 * 280" :cy="260 - (k * Math.max(0, x)) / FMAX * 260" r="7" fill="#fff" />
        <text x="276" y="276" text-anchor="end" class="ax">x, m</text><text x="6" y="12" class="ax">F = k·x, N</text>
      </g>
    </svg>
    <template #controls>
      <div class="row justify-center q-gutter-md q-mb-md">
        <div class="readout formula" style="font-size:1.15rem">F = k · x = {{ k }} N/m · {{ nf3(x) }} m = {{ nf(k * x) }} N</div>
        <div class="readout formula" style="font-size:1.05rem">T = 2π√(m/k) = {{ nf(2 * Math.PI * Math.sqrt(m / k)) }} s</div>
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">{{ $t('sims.spring.k') }} <b>{{ k }} N/m</b></div><q-slider v-model="k" :min="10" :max="60" :step="5" markers color="primary" /></div>
        <div class="ctl"><div class="ctl-label">{{ $t('sims.spring.mass') }} <b>{{ nf(m) }} kg</b></div><q-slider v-model="m" :min="0.1" :max="1" :step="0.1" markers color="info" /></div>
        <q-toggle v-model="damp" color="warning" :label="$t('sims.spring.damping')" />
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import { useSvgDrag, clamp } from 'src/composables/svg'

const { locale } = useI18n()
const nf3 = v => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 3 }).format(v)
const nf = v => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 2 }).format(v)
const svg = ref(null); const drag = useSvgDrag(svg)
const TOP = 28; const L0 = 110; const PX = 200; const FMAX = 84
const k = ref(20); const m = ref(0.5); const damp = ref(true)
const x = ref(0.245); const v = ref(0); let dragging = false
const xEq = computed(() => (m.value * 9.8) / k.value)
const yEq = computed(() => TOP + L0 + xEq.value * PX)
const yMass = computed(() => TOP + L0 + x.value * PX)
const box = computed(() => 30 + m.value * 30)
const springPath = computed(() => {
  const y0 = TOP; const y1 = yMass.value; const n = 16; let d = `M250 ${y0} V${y0 + 8}`
  for (let i = 0; i < n; i++) d += ` L${250 + (i % 2 ? -14 : 14)} ${y0 + 8 + ((y1 - y0 - 16) * (i + 0.5)) / n}`
  return d + ` L250 ${y1 - 8} V${y1}`
})
function startDrag (e) { dragging = true; drag.begin(e, p => { x.value = clamp((p.y - TOP - L0) / PX, -0.3, 1.25); v.value = 0 }) }
let raf = 0; let last = 0
function loop (now) {
  const dt = Math.min(0.03, (now - (last || now)) / 1000); last = now
  if (!drag.active.value) {
    dragging = false
    for (let i = 0; i < 8; i++) { const h = dt / 8; const a = -(k.value / m.value) * (x.value - xEq.value) - (damp.value ? 0.6 : 0) * v.value; v.value += a * h; x.value += v.value * h }
  }
  raf = requestAnimationFrame(loop)
}
function reset () { k.value = 20; m.value = 0.5; x.value = 0.245; v.value = 0; damp.value = true }
onMounted(() => { raf = requestAnimationFrame(loop) })
onBeforeUnmount(() => cancelAnimationFrame(raf))
void dragging
</script>

<style scoped>
.ax { font-size: 12px; fill: #a9a6d6; }
.m { font-size: 13px; font-weight: 800; fill: #141731; }
</style>
