<template>
  <SimFrame :title="$t('un.sims.thermo.title')" :hint="$t('un.sims.thermo.hint')" @reset="reset">
    <svg ref="svg" viewBox="0 0 760 420" class="sim-svg no-pan" v-bind="drag.svgEvents" @pointerdown="drag.begin($event, onDrag)">
      <!-- забележителните температури -->
      <g v-for="m in marks" :key="m.id">
        <line x1="120" :x2="590" :y1="Y(m.c)" :y2="Y(m.c)" stroke="rgba(255,255,255,.18)" stroke-dasharray="4 5" />
        <text x="600" :y="Y(m.c) + 4" class="mk">{{ $t('un.sims.thermo.marks.' + m.id) }} · {{ mn(fx(m.c, m.c % 1 ? (m.id === 'abs' ? 2 : 1) : 0)) }} °C</text>
      </g>
      <!-- трите термометъра -->
      <g v-for="s in SCALES" :key="s.id" :transform="`translate(${s.x} 0)`">
        <text x="0" y="22" text-anchor="middle" class="sc" :style="{ fill: s.color }">{{ s.u }}</text>
        <rect x="-11" :y="TOP - 6" width="22" :height="BOT - TOP + 12" rx="11" fill="rgba(255,255,255,.07)" stroke="rgba(255,255,255,.25)" />
        <circle cx="0" :cy="BOT + 20" r="18" :fill="s.color" stroke="rgba(255,255,255,.25)" />
        <rect x="-6" :y="Y(c)" width="12" :height="BOT + 10 - Y(c)" :fill="s.color" />
        <g v-for="tk in ticks(s)" :key="tk.v">
          <line x1="-18" x2="-11" :y1="Y(tk.c)" :y2="Y(tk.c)" stroke="#a9a6d6" />
          <text x="-22" :y="Y(tk.c) + 4" text-anchor="end" class="tk">{{ mn(tk.v) }}</text>
        </g>
        <!-- стойността -->
        <g :transform="`translate(18 ${Y(c)})`">
          <rect x="0" y="-12" width="76" height="24" rx="8" :fill="s.color" />
          <text x="38" y="5" text-anchor="middle" class="val">{{ mn(fx(s.of(c), s.id === 'K' ? 2 : s.id === 'C' ? 0 : 1)) }}</text>
        </g>
      </g>
    </svg>
    <template #controls>
      <div class="row justify-center q-mb-md">
        <div class="readout formula wrapr">T = t + 273{{ sep }}15 = {{ par(c) }} + 273{{ sep }}15 = <b style="color:#62b6ff">{{ fx(c + 273.15, 2) }} K</b></div>
      </div>
      <div class="row justify-center q-mb-md">
        <div class="readout formula wrapr">t<sub>F</sub> = 1{{ sep }}8 · t + 32 = 1{{ sep }}8 · {{ par(c) }} + 32 = <b style="color:#ff8fa0">{{ mn(fx(c * 1.8 + 32, 1)) }} °F</b></div>
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">t <b>{{ mn(fx(c, 0)) }} °C</b></div><q-slider v-model="c" :min="lo" :max="hi" :step="1" color="primary" /></div>
        <div class="ctl row items-center"><q-toggle v-model="full" color="accent" :label="full ? $t('un.sims.thermo.full') : $t('un.sims.thermo.zoom')" /></div>
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import SimFrame from 'components/ui/SimFrame.vue'
import { useSvgDrag } from 'src/composables/svg'
import { useNum } from 'src/composables/num'
import { useUnitText } from 'src/composables/unitText'

const { fx } = useNum()
const { sep: sepFn } = useUnitText()
const sep = computed(() => sepFn())
const mn = v => String(v).replace('-', '−')
const par = v => (v < 0 ? `(${mn(fx(v, 0))})` : fx(v, 0))
const svg = ref(null); const drag = useSvgDrag(svg)
const TOP = 46; const BOT = 360
const SCALES = [
  { id: 'C', u: '°C', x: 170, color: '#f5c451', of: c => c, step: [50, 20] },
  { id: 'K', u: 'K', x: 330, color: '#62b6ff', of: c => c + 273.15, step: [50, 20] },
  { id: 'F', u: '°F', x: 490, color: '#ff8fa0', of: c => c * 1.8 + 32, step: [100, 40] }
]
const MARKS = [
  { id: 'abs', c: -273.15 }, { id: 'n2', c: -195.8 }, { id: 'co2', c: -78.5 }, { id: 'ice', c: 0 }, { id: 'room', c: 20 }, { id: 'body', c: 37 }, { id: 'boil', c: 100 }
]
const full = ref(false); const c = ref(20)
const lo = computed(() => (full.value ? -273 : -50)); const hi = computed(() => (full.value ? 120 : 110))
const Y = t => BOT - ((t - lo.value) / (hi.value - lo.value)) * (BOT - TOP)
const marks = computed(() => MARKS.filter(m => m.c >= lo.value - 0.2 && m.c <= hi.value).filter(m => !full.value || ['abs', 'n2', 'co2', 'ice', 'boil'].includes(m.id)))
watch(full, () => { c.value = Math.max(lo.value, Math.min(hi.value, c.value)) })
// деленията на всяка скала: стойност в своята единица и съответните °C
function ticks (s) {
  const st = s.step[full.value ? 0 : 1]; const a = s.of(lo.value); const b = s.of(hi.value); const out = []
  for (let v = Math.ceil(a / st) * st; v <= b + 1e-9; v += st) {
    const cc = s.id === 'C' ? v : s.id === 'K' ? v - 273.15 : (v - 32) / 1.8
    out.push({ v, c: cc })
  }
  return out
}
function onDrag (p) {
  const t = lo.value + ((BOT - p.y) / (BOT - TOP)) * (hi.value - lo.value)
  c.value = Math.round(Math.max(lo.value, Math.min(hi.value, t)))
}
function reset () { full.value = false; c.value = 20 }
</script>

<style scoped>
.wrapr { display: block; font-size: 1.15rem; white-space: normal; text-align: center; max-width: 100%; }
@media (max-width: 599px) { .wrapr { font-size: .95rem; } }
.mk { fill: #c9cbe6; font-size: 11.5px; }
.sc { font-size: 20px; font-weight: 900; }
.tk { fill: #a9a6d6; font-size: 11px; }
.val { fill: #141731; font-size: 14px; font-weight: 900; }
</style>
