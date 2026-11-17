<template>
  <SimFrame :title="$t('sims.vecops.title')" :hint="$t('sims.vecops.hint')" @reset="reset">
    <svg ref="svg" viewBox="0 0 760 420" class="sim-svg no-pan" v-bind="svgEvents">
      <defs>
        <marker v-for="(c, k) in COLS" :id="'vo-' + k" :key="k" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4.5" markerHeight="4.5" orient="auto"><path d="M0,0 L10,5 L0,10 z" :fill="c" /></marker>
      </defs>
      <g stroke="#a9a6d6" stroke-opacity=".1"><line v-for="k in 19" :key="'v' + k" :x1="X(k - 10)" y1="0" :x2="X(k - 10)" y2="420" /><line v-for="k in 11" :key="'h' + k" x1="0" :y1="Y(k - 6)" x2="760" :y2="Y(k - 6)" /></g>
      <line x1="0" :y1="Y(0)" x2="760" :y2="Y(0)" stroke="#a9a6d6" stroke-opacity=".5" /><line :x1="X(0)" y1="0" :x2="X(0)" y2="420" stroke="#a9a6d6" stroke-opacity=".5" />

      <!-- сбор: успоредник -->
      <template v-if="mode === 'sum'">
        <polygon :points="[[0, 0], [a.x, a.y], [a.x + b.x, a.y + b.y], [b.x, b.y]].map(([u, v]) => X(u) + ',' + Y(v)).join(' ')" fill="#5be39b" fill-opacity=".08" />
        <line :x1="X(a.x)" :y1="Y(a.y)" :x2="X(a.x + b.x)" :y2="Y(a.y + b.y)" stroke="#62b6ff" stroke-opacity=".5" stroke-dasharray="5 5" stroke-width="2.5" />
        <line :x1="X(b.x)" :y1="Y(b.y)" :x2="X(a.x + b.x)" :y2="Y(a.y + b.y)" stroke="#ff6b81" stroke-opacity=".5" stroke-dasharray="5 5" stroke-width="2.5" />
        <line :x1="X(0)" :y1="Y(0)" :x2="X(a.x + b.x)" :y2="Y(a.y + b.y)" stroke="#5be39b" stroke-width="4" marker-end="url(#vo-r)" />
        <text :x="X(a.x + b.x) + 10" :y="Y(a.y + b.y) - 8" class="lbl" style="fill:#5be39b">a + b</text>
      </template>
      <template v-else-if="mode === 'diff'">
        <line :x1="X(b.x)" :y1="Y(b.y)" :x2="X(a.x)" :y2="Y(a.y)" stroke="#5be39b" stroke-width="4" marker-end="url(#vo-r)" />
        <text :x="X((a.x + b.x) / 2) + 10" :y="Y((a.y + b.y) / 2) - 8" class="lbl" style="fill:#5be39b">a − b</text>
      </template>
      <template v-else-if="mode === 'scalar'">
        <line :x1="X(0)" :y1="Y(0)" :x2="X(k * a.x)" :y2="Y(k * a.y)" stroke="#5be39b" stroke-width="7" stroke-opacity=".7" marker-end="url(#vo-r)" />
        <text :x="X(k * a.x) + 10" :y="Y(k * a.y) + 20" class="lbl" style="fill:#5be39b">{{ nf(k) }}·a</text>
      </template>
      <template v-else-if="mode === 'dot'">
        <line :x1="X(-a.x * 3)" :y1="Y(-a.y * 3)" :x2="X(a.x * 3)" :y2="Y(a.y * 3)" stroke="#62b6ff" stroke-opacity=".2" />
        <line :x1="X(b.x)" :y1="Y(b.y)" :x2="X(proj.x)" :y2="Y(proj.y)" stroke="#a9a6d6" stroke-dasharray="4 4" />
        <line :x1="X(0)" :y1="Y(0)" :x2="X(proj.x)" :y2="Y(proj.y)" stroke="#5be39b" stroke-width="7" stroke-opacity=".75" />
        <path :d="angArc" fill="none" stroke="#f5c451" stroke-width="2.5" />
        <text :x="X(proj.x) + 8" :y="Y(proj.y) + 22" class="lbl" style="fill:#5be39b">{{ $t('sims.vecops.proj') }}</text>
      </template>
      <template v-else>
        <polygon :points="[[0, 0], [a.x, a.y], [a.x + b.x, a.y + b.y], [b.x, b.y]].map(([u, v]) => X(u) + ',' + Y(v)).join(' ')" :fill="cross >= 0 ? '#f5c451' : '#ff6b81'" fill-opacity=".3" stroke="#f5c451" stroke-width="1.5" />
        <text :x="X((a.x + b.x) / 2)" :y="Y((a.y + b.y) / 2) + 5" text-anchor="middle" class="lbl" style="fill:#ffe7a3">S = {{ nf(Math.abs(cross)) }}</text>
      </template>

      <line :x1="X(0)" :y1="Y(0)" :x2="X(a.x)" :y2="Y(a.y)" stroke="#62b6ff" stroke-width="4" marker-end="url(#vo-a)" />
      <line :x1="X(0)" :y1="Y(0)" :x2="X(b.x)" :y2="Y(b.y)" stroke="#ff6b81" stroke-width="4" marker-end="url(#vo-b)" />
      <circle :cx="X(a.x)" :cy="Y(a.y)" r="11" fill="#62b6ff" fill-opacity=".35" stroke="#62b6ff" stroke-width="2" style="cursor: grab" @pointerdown="e => grab(e, a)" />
      <circle :cx="X(b.x)" :cy="Y(b.y)" r="11" fill="#ff6b81" fill-opacity=".35" stroke="#ff6b81" stroke-width="2" style="cursor: grab" @pointerdown="e => grab(e, b)" />
      <text :x="X(a.x) + 14" :y="Y(a.y) - 10" class="lbl" style="fill:#62b6ff">a ({{ nf(a.x) }}; {{ nf(a.y) }})</text>
      <text :x="X(b.x) + 14" :y="Y(b.y) - 10" class="lbl" style="fill:#ff6b81">b ({{ nf(b.x) }}; {{ nf(b.y) }})</text>
    </svg>
    <template #controls>
      <div class="row justify-center q-gutter-sm q-mb-md">
        <q-btn-toggle v-model="mode" rounded unelevated no-caps toggle-color="primary" toggle-text-color="dark" color="dark" :options="MODES.map(m => ({ label: $t('sims.vecops.' + m), value: m }))" />
      </div>
      <div class="row justify-center q-gutter-md q-mb-md">
        <div class="readout formula" style="font-size:1.05rem">{{ formula }}</div>
        <div class="readout">|a| = <b class="q-ml-xs">{{ nf(la) }}</b></div>
        <div class="readout">|b| = <b class="q-ml-xs">{{ nf(lb) }}</b></div>
        <div v-if="mode === 'dot'" class="readout">φ = <b class="q-ml-xs text-gold">{{ nf(phi) }}°</b></div>
      </div>
      <div class="sim-controls">
        <div v-if="mode === 'scalar'" class="ctl"><div class="ctl-label"><i class="sym">k</i> <b>{{ nf(k) }}</b></div><q-slider v-model="k" :min="-2" :max="3" :step="0.25" color="positive" /></div>
        <div class="text-soft">{{ $t('sims.vecops.note.' + mode) }}</div>
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { useReport } from 'src/composables/report'
import { ref, reactive, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import { useSvgDrag } from 'src/composables/svg'

const { locale } = useI18n()
const nf = v => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 2 }).format(Math.abs(v) < 1e-9 ? 0 : v)
const svg = ref(null); const { begin, svgEvents } = useSvgDrag(svg)
const S = 40; const X = u => 380 + u * S; const Y = v => 220 - v * S
const COLS = { a: '#62b6ff', b: '#ff6b81', r: '#5be39b' }
const MODES = ['sum', 'diff', 'scalar', 'dot', 'cross']
const mode = ref('sum'); const k = ref(1.5)
const a = reactive({ x: 4, y: 1 }); const b = reactive({ x: 1, y: 3 })
const la = computed(() => Math.hypot(a.x, a.y)); const lb = computed(() => Math.hypot(b.x, b.y))
const dot = computed(() => a.x * b.x + a.y * b.y)
const cross = computed(() => a.x * b.y - a.y * b.x)
useReport('VectorOpsSim', () => ({ mode: mode.value, dot: dot.value, cross: cross.value, la: la.value, lb: lb.value, sx: a.x + b.x, sy: a.y + b.y }))
const phi = computed(() => (la.value && lb.value ? (Math.acos(Math.max(-1, Math.min(1, dot.value / (la.value * lb.value)))) * 180) / Math.PI : 0))
const proj = computed(() => { const t = la.value ? dot.value / (la.value * la.value) : 0; return { x: a.x * t, y: a.y * t } })
const angArc = computed(() => {
  const r = 36; const t1 = Math.atan2(a.y, a.x); const t2 = Math.atan2(b.y, b.x)
  let d = t2 - t1; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI
  return `M${X(0) + r * Math.cos(t1)} ${Y(0) - r * Math.sin(t1)} A${r} ${r} 0 0 ${d > 0 ? 0 : 1} ${X(0) + r * Math.cos(t2)} ${Y(0) - r * Math.sin(t2)}`
})
const formula = computed(() => ({
  sum: `a + b = (${nf(a.x + b.x)}; ${nf(a.y + b.y)})`,
  diff: `a − b = (${nf(a.x - b.x)}; ${nf(a.y - b.y)})`,
  scalar: `${nf(k.value)}·a = (${nf(k.value * a.x)}; ${nf(k.value * a.y)}),  |${nf(k.value)}·a| = ${nf(Math.abs(k.value) * la.value)}`,
  dot: `a·b = a₁b₁ + a₂b₂ = ${nf(dot.value)} = |a||b| cos φ`,
  cross: `S = |a₁b₂ − a₂b₁| = |${nf(cross.value)}|`
})[mode.value])
function grab (e, v) { begin(e, p => { v.x = Math.max(-9, Math.min(9, Math.round(((p.x - 380) / S) * 2) / 2)); v.y = Math.max(-5, Math.min(5, Math.round(((220 - p.y) / S) * 2) / 2)) }) }
function reset () { mode.value = 'sum'; k.value = 1.5; Object.assign(a, { x: 4, y: 1 }); Object.assign(b, { x: 1, y: 3 }) }
</script>

<style scoped>.lbl { font-size: 15px; font-weight: 800; }</style>
