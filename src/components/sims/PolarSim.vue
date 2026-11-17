<template>
  <SimFrame :title="$t('sims.polar.title')" :hint="$t('sims.polar.hint')" @reset="reset">
    <svg ref="svg" viewBox="0 0 760 420" class="sim-svg no-pan" v-bind="svgEvents">
      <!-- декартова мрежа -->
      <g v-if="grid !== 'polar'" stroke="#62b6ff" stroke-opacity=".14"><line v-for="i in 21" :key="'v' + i" :x1="X(i - 11)" y1="0" :x2="X(i - 11)" y2="420" /><line v-for="i in 13" :key="'h' + i" x1="0" :y1="Y(i - 7)" x2="760" :y2="Y(i - 7)" /></g>
      <!-- полярна мрежа -->
      <g v-if="grid !== 'cart'" stroke="#ffb86b" stroke-opacity=".2" fill="none">
        <circle v-for="i in 6" :key="'c' + i" :cx="X(0)" :cy="Y(0)" :r="i * S" />
        <line v-for="i in 12" :key="'r' + i" :x1="X(0)" :y1="Y(0)" :x2="X(0) + 6.4 * S * Math.cos((i * Math.PI) / 6)" :y2="Y(0) - 6.4 * S * Math.sin((i * Math.PI) / 6)" />
      </g>
      <line x1="0" :y1="Y(0)" x2="760" :y2="Y(0)" stroke="#a9a6d6" stroke-opacity=".6" /><line :x1="X(0)" y1="0" :x2="X(0)" y2="420" stroke="#a9a6d6" stroke-opacity=".6" />
      <template v-if="mode === 'point'">
        <line :x1="X(px)" :y1="Y(0)" :x2="X(px)" :y2="Y(py)" stroke="#62b6ff" stroke-width="2.5" stroke-dasharray="5 4" />
        <line :x1="X(0)" :y1="Y(py)" :x2="X(px)" :y2="Y(py)" stroke="#62b6ff" stroke-width="2.5" stroke-dasharray="5 4" />
        <line :x1="X(0)" :y1="Y(0)" :x2="X(px)" :y2="Y(py)" stroke="#ffb86b" stroke-width="3.5" />
        <path :d="arc" fill="#ffb86b" fill-opacity=".15" stroke="#ffb86b" stroke-width="2" />
        <circle :cx="X(px)" :cy="Y(py)" r="11" fill="#f5c451" stroke="#fff" stroke-width="2" style="cursor: grab" @pointerdown="grab" />
        <text :x="X(px) + 14" :y="Y(py) - 12" class="lbl" style="fill:#62b6ff">({{ nf(px) }}; {{ nf(py) }})</text>
        <text :x="X(px) + 14" :y="Y(py) + 26" class="lbl" style="fill:#ffb86b">[r = {{ nf(r) }}; θ = {{ nf(thDeg) }}°]</text>
      </template>
      <template v-else>
        <polyline :points="curvePts" fill="none" stroke="#ff6b81" stroke-width="3" />
        <line :x1="X(0)" :y1="Y(0)" :x2="tip.x" :y2="tip.y" stroke="#ffb86b" stroke-width="2.5" />
        <circle :cx="tip.x" :cy="tip.y" r="7" fill="#f5c451" stroke="#fff" stroke-width="2" />
        <text x="20" y="30" class="lbl" style="fill:#ff6b81">r = {{ CURVES[ci].name }}</text>
      </template>
    </svg>
    <template #controls>
      <div class="row justify-center q-gutter-sm q-mb-md">
        <q-btn-toggle v-model="mode" rounded unelevated no-caps toggle-color="primary" toggle-text-color="dark" color="dark" :options="[{ label: $t('sims.polar.point'), value: 'point' }, { label: $t('sims.polar.curves'), value: 'curves' }]" />
        <q-btn-toggle v-model="grid" rounded unelevated no-caps toggle-color="info" toggle-text-color="dark" color="dark" :options="[{ label: $t('sims.polar.cart'), value: 'cart' }, { label: $t('sims.polar.polar'), value: 'polar' }, { label: $t('sims.polar.both'), value: 'both' }]" />
      </div>
      <div v-if="mode === 'point'" class="row justify-center q-gutter-md q-mb-md">
        <div class="readout formula" style="font-size:1.05rem">x = r cos θ, &nbsp; y = r sin θ</div>
        <div class="readout formula" style="font-size:1.05rem">r = √(x² + y²), &nbsp; tg θ = y / x</div>
      </div>
      <div v-else class="row justify-center q-gutter-sm q-mb-md">
        <q-btn v-for="(c, i) in CURVES" :key="i" dense outline rounded no-caps :color="ci === i ? 'warning' : 'grey-5'" class="q-px-sm" :label="$t('sims.polar.c.' + c.k)" @click="pick(i)" />
      </div>
      <div class="sim-controls">
        <div class="text-soft">{{ mode === 'point' ? $t('sims.polar.notePoint') : $t('sims.polar.noteCurves') }}</div>
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import { useSvgDrag } from 'src/composables/svg'

const { locale } = useI18n()
const nf = v => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 1 }).format(Math.abs(v) < 1e-9 ? 0 : v)
const svg = ref(null); const { begin, svgEvents } = useSvgDrag(svg)
const S = 32; const X = u => 380 + u * S; const Y = v => 210 - v * S
const mode = ref('point'); const grid = ref('both'); const px = ref(3); const py = ref(4)
const r = computed(() => Math.hypot(px.value, py.value))
const thDeg = computed(() => { let a = (Math.atan2(py.value, px.value) * 180) / Math.PI; if (a < 0) a += 360; return a })
const arc = computed(() => { const rr = 28; const a = (thDeg.value * Math.PI) / 180; if (a < 1e-6) return ''; return `M${X(0)} ${Y(0)} L${X(0) + rr} ${Y(0)} A${rr} ${rr} 0 ${a > Math.PI ? 1 : 0} 0 ${X(0) + rr * Math.cos(a)} ${Y(0) - rr * Math.sin(a)} Z` })
function grab (e) { begin(e, p => { px.value = Math.max(-11, Math.min(11, Math.round((p.x - 380) / S * 2) / 2)); py.value = Math.max(-6, Math.min(6, Math.round((210 - p.y) / S * 2) / 2)) }) }
// полярни криви r(θ)
const CURVES = [
  { k: 'circle', name: '4 cos θ', f: t => 4 * Math.cos(t), T: Math.PI },
  { k: 'cardioid', name: '3 (1 + cos θ)', f: t => 3 * (1 + Math.cos(t)), T: 2 * Math.PI },
  { k: 'rose3', name: '5 cos 3θ', f: t => 5 * Math.cos(3 * t), T: Math.PI },
  { k: 'rose4', name: '5 sin 2θ', f: t => 5 * Math.sin(2 * t), T: 2 * Math.PI },
  { k: 'spiral', name: 'θ / 2', f: t => t / 2, T: 4 * Math.PI },
  { k: 'lemniscate', name: '√(25 cos 2θ)', f: t => Math.sqrt(Math.max(0, 25 * Math.cos(2 * t))), T: 2 * Math.PI }
]
const ci = ref(1); const t = ref(0)
const pt = th => { const rr = CURVES[ci.value].f(th); return { x: X(rr * Math.cos(th)), y: Y(rr * Math.sin(th)) } }
const curvePts = computed(() => { const n = Math.max(2, Math.floor((t.value / CURVES[ci.value].T) * 400)); const out = []; for (let i = 0; i <= n; i++) { const p = pt((i / 400) * CURVES[ci.value].T); out.push(`${p.x.toFixed(1)},${p.y.toFixed(1)}`) } return out.join(' ') })
const tip = computed(() => pt(t.value))
function pick (i) { ci.value = i; t.value = 0 }
let raf = 0; let last = 0
function loop (now) {
  const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now
  if (mode.value === 'curves') { t.value += dt * 1.3; if (t.value > CURVES[ci.value].T + 1.5) t.value = 0 }
  raf = requestAnimationFrame(loop)
}
function reset () { mode.value = 'point'; grid.value = 'both'; px.value = 3; py.value = 4; ci.value = 1; t.value = 0 }
onMounted(() => { raf = requestAnimationFrame(loop) })
onBeforeUnmount(() => cancelAnimationFrame(raf))
</script>

<style scoped>.lbl { font-size: 15px; font-weight: 800; }</style>
