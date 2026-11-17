<template>
  <SimFrame :title="$t('sims.derivative.title')" :hint="$t('sims.derivative.hint')" @reset="reset">
    <svg ref="svg" viewBox="0 0 760 420" class="sim-svg no-pan" v-bind="svgEvents">
      <defs><clipPath id="dv-clip"><rect x="20" y="10" width="720" height="400" /></clipPath></defs>
      <g stroke="#a9a6d6" stroke-opacity=".12"><line v-for="k in 9" :key="'v' + k" :x1="X(k - 5)" y1="10" :x2="X(k - 5)" y2="410" /><line v-for="k in 9" :key="'h' + k" x1="20" :y1="Y(k - 5)" x2="740" :y2="Y(k - 5)" /></g>
      <line x1="20" :y1="Y(0)" x2="740" :y2="Y(0)" stroke="#a9a6d6" stroke-opacity=".5" /><line :x1="X(0)" y1="10" :x2="X(0)" y2="410" stroke="#a9a6d6" stroke-opacity=".5" />
      <g clip-path="url(#dv-clip)">
        <polyline v-if="showD" :points="curve(F.d)" fill="none" stroke="#5be39b" stroke-width="2" stroke-dasharray="6 5" />
        <polyline :points="curve(F.f)" fill="none" stroke="#62b6ff" stroke-width="3.5" />
        <line :x1="X(-5)" :y1="Y(y0 + sec * (-5 - x0))" :x2="X(5)" :y2="Y(y0 + sec * (5 - x0))" stroke="#ffb86b" stroke-width="2.5" />
        <line :x1="X(-5)" :y1="Y(y0 + tan * (-5 - x0))" :x2="X(5)" :y2="Y(y0 + tan * (5 - x0))" stroke="#ff6b81" stroke-width="2" stroke-dasharray="7 6" />
        <!-- Δx, Δy -->
        <path :d="`M${X(x0)} ${Y(y0)} H${X(x0 + h)} V${Y(F.f(x0 + h))}`" fill="none" stroke="#f5c451" stroke-width="2" stroke-dasharray="3 4" />
        <circle v-if="showD" :cx="X(x0)" :cy="Y(tan)" r="6" fill="#5be39b" />
      </g>
      <text v-if="h > 0.35" :x="(X(x0) + X(x0 + h)) / 2" :y="Y(y0) + 18" text-anchor="middle" class="lbl" style="fill:#f5c451">Δx</text>
      <circle :cx="X(x0 + h)" :cy="Y(F.f(x0 + h))" r="7" fill="#ffb86b" />
      <circle :cx="X(x0)" :cy="Y(y0)" r="11" fill="#ff6b81" stroke="#fff" stroke-width="2" style="cursor: grab" @pointerdown="grab" />
      <text x="30" y="34" class="lbl" style="fill:#62b6ff">f(x) = {{ F.name }}</text>
      <text v-if="showD" x="30" y="56" class="lbl" style="fill:#5be39b">f′(x) = {{ F.dname }}</text>
    </svg>
    <template #controls>
      <div class="row justify-center q-gutter-sm q-mb-md">
        <q-btn-toggle v-model="fi" rounded unelevated no-caps toggle-color="primary" toggle-text-color="dark" color="dark" :options="FUNCS.map((f, i) => ({ label: f.name, value: i }))" />
      </div>
      <div class="row justify-center q-gutter-md q-mb-md">
        <div class="readout formula" style="font-size:1.05rem"><span style="color:#ffb86b">Δy / Δx = {{ nf(sec) }}</span></div>
        <div class="readout formula" style="font-size:1.05rem"><span style="color:#ff6b81">f′({{ nf(x0) }}) = lim<sub>Δx→0</sub> Δy/Δx = {{ nf(tan) }}</span></div>
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label"><i class="sym">Δx</i> <b>{{ nf(h) }}</b></div><q-slider v-model="h" :min="0.01" :max="2.5" :step="0.01" color="warning" /></div>
        <q-btn outline rounded no-caps color="warning" icon="compress" :label="$t('sims.derivative.shrink')" @click="shrink" />
        <q-toggle v-model="showD" color="positive" :label="$t('sims.derivative.showD')" />
        <div class="text-soft">{{ $t('sims.derivative.note') }}</div>
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import { useSvgDrag, animate } from 'src/composables/svg'
import { sfx } from 'src/composables/sound'

const { locale } = useI18n()
const nf = v => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 2, minimumFractionDigits: 2 }).format(v)
const svg = ref(null); const { begin, svgEvents } = useSvgDrag(svg)
const SX = 72; const SY = 40
const X = x => 380 + x * SX; const Y = y => 210 - y * SY
const FUNCS = [
  { name: 'x²/2', f: x => x * x / 2, d: x => x, dname: 'x' },
  { name: 'sin x', f: Math.sin, d: Math.cos, dname: 'cos x' },
  { name: 'x³/3 − x', f: x => x ** 3 / 3 - x, d: x => x * x - 1, dname: 'x² − 1' },
  { name: 'eˣ/2', f: x => Math.exp(x) / 2, d: x => Math.exp(x) / 2, dname: 'eˣ/2' }
]
const fi = ref(0); const F = computed(() => FUNCS[fi.value])
const x0 = ref(1); const h = ref(1.5); const showD = ref(false)
const y0 = computed(() => F.value.f(x0.value))
const sec = computed(() => (F.value.f(x0.value + h.value) - y0.value) / h.value)
const tan = computed(() => F.value.d(x0.value))
function curve (fn) { const p = []; for (let i = 0; i <= 200; i++) { const x = -5.2 + i * 0.052; const y = Math.max(-8, Math.min(8, fn(x))); p.push(`${X(x).toFixed(1)},${Y(y).toFixed(1)}`) } return p.join(' ') }
function grab (e) { begin(e, p => { x0.value = Math.max(-4.5, Math.min(4.5, (p.x - 380) / SX)) }) }
async function shrink () { const h0 = h.value; sfx('whoosh'); await animate(1600, k => { h.value = h0 + (0.01 - h0) * k }); sfx('ding') }
function reset () { fi.value = 0; x0.value = 1; h.value = 1.5; showD.value = false }
</script>

<style scoped>.lbl { font-size: 15px; font-weight: 800; }</style>
