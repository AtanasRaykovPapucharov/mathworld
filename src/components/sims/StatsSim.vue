<template>
  <SimFrame :title="$t('sims.stats.title')" :hint="$t('sims.stats.hint')" @reset="reset">
    <svg ref="svg" viewBox="0 0 760 330" class="sim-svg no-pan" v-bind="drag.svgEvents">
      <!-- лост с опора в средното -->
      <line x1="40" x2="720" :y1="LY" :y2="LY" stroke="#ffe7a3" stroke-width="6" stroke-linecap="round" />
      <polygon :points="`${X(meanT)},${LY + 4} ${X(meanT) - 18},${LY + 34} ${X(meanT) + 18},${LY + 34}`" fill="#f5c451" />
      <text :x="X(meanT)" :y="LY + 56" text-anchor="middle" class="lbl" style="fill:#f5c451">x̄ = {{ nf(mean) }}</text>
      <g v-for="v in 11" :key="'t' + v">
        <line :x1="X(v - 1)" :x2="X(v - 1)" :y1="LY + 6" :y2="LY + 14" stroke="#a9a6d6" />
        <text :x="X(v - 1)" :y="LY + 82" text-anchor="middle" class="ax">{{ v - 1 }}</text>
      </g>
      <!-- отклонения -->
      <line v-for="(p, i) in placed" :key="'d' + i" :x1="X(meanT)" :x2="X(p.v)" :y1="p.y + 4" :y2="p.y + 4" :stroke="p.v < mean ? '#62b6ff' : '#ff8fa0'" stroke-opacity=".5" stroke-dasharray="3 4" />
      <!-- медиана -->
      <line :x1="X(medianT)" :x2="X(medianT)" y1="20" :y2="LY - 4" stroke="#3dd6c6" stroke-width="3" stroke-dasharray="8 6" />
      <text :x="X(medianT)" y="16" text-anchor="middle" class="lbl" style="fill:#3dd6c6">{{ $t('sims.stats.median') }} = {{ nf(median) }}</text>
      <g v-for="p in placed" :key="p.id" class="handle" @pointerdown="drag.begin($event, q => move(p.id, q))">
        <circle class="halo" :cx="X(p.v)" :cy="p.y" r="17" fill="#fff" />
        <circle :cx="X(p.v)" :cy="p.y" r="12" fill="#9d8cff" stroke="#fff" stroke-width="2" />
      </g>
    </svg>
    <template #controls>
      <div class="row justify-center q-gutter-md q-mb-md">
        <div class="readout formula" style="font-size:1.1rem;white-space:normal">x̄ = ({{ vals.join(' + ') }}) / {{ vals.length }} = <span class="text-gold">{{ nf(mean) }}</span></div>
        <div class="readout" style="color:#3dd6c6">{{ $t('sims.stats.median') }}: {{ nf(median) }}</div>
        <div class="readout text-soft">{{ $t('sims.stats.mode') }}: {{ modes }}</div>
      </div>
      <div class="sim-controls">
        <q-btn unelevated rounded color="secondary" no-caps icon="add" :label="$t('sims.stats.add')" :disable="pts.length >= 12" @click="add" />
        <q-btn outline rounded color="grey-4" no-caps icon="remove" :label="$t('sims.stats.remove')" :disable="pts.length <= 2" @click="pts.pop()" />
        <q-btn flat rounded color="pink-3" no-caps icon="trending_up" :label="$t('sims.stats.outlier')" @click="outlier" />
        <div class="text-soft">{{ $t('sims.stats.note') }}</div>
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import { useSvgDrag, useTween, clamp } from 'src/composables/svg'

const { locale } = useI18n()
const nf = v => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 2 }).format(v)
const svg = ref(null); const drag = useSvgDrag(svg)
const LY = 210; const X = v => 60 + v * 64
let uid = 0
const START = [2, 3, 3, 5, 6, 8, 9]
const pts = ref(START.map(v => ({ id: ++uid, v })))
const vals = computed(() => pts.value.map(p => p.v).sort((a, b) => a - b))
const mean = computed(() => vals.value.reduce((s, v) => s + v, 0) / vals.value.length)
const median = computed(() => { const s = vals.value; const n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2 })
const meanT = useTween(() => mean.value, 500); const medianT = useTween(() => median.value, 500)
const modes = computed(() => {
  const c = {}; vals.value.forEach(v => { c[v] = (c[v] || 0) + 1 })
  const m = Math.max(...Object.values(c)); return m === 1 ? '—' : Object.keys(c).filter(k => c[k] === m).join(', ')
})
const placed = computed(() => {
  const seen = {}
  return pts.value.map(p => { seen[p.v] = (seen[p.v] || 0) + 1; return { ...p, y: LY - 18 - (seen[p.v] - 1) * 28 } })
})
function move (id, q) { const p = pts.value.find(x => x.id === id); p.v = clamp(Math.round((q.x - 60) / 64), 0, 10) }
function add () { pts.value.push({ id: ++uid, v: Math.floor(Math.random() * 11) }) }
function outlier () { pts.value.push({ id: ++uid, v: 10 }) }
function reset () { pts.value = START.map(v => ({ id: ++uid, v })) }
</script>

<style scoped>
.lbl { font-size: 15px; font-weight: 800; }
.ax { font-size: 14px; fill: #a9a6d6; }
</style>
