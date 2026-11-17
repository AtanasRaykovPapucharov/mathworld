<template>
  <SimFrame :title="$t('sims.pressure.title')" :hint="$t('sims.pressure.hint')" @reset="reset">
    <svg ref="svg" viewBox="0 0 760 420" class="sim-svg no-pan" v-bind="drag.svgEvents">
      <g v-for="(v, i) in VESSELS" :key="i">
        <polygon :points="v.liquid" :fill="liq.color" fill-opacity=".45" />
        <polyline :points="v.wall" fill="none" stroke="#cfe8ff" stroke-width="4" stroke-linejoin="round" />
      </g>
      <line x1="20" x2="740" :y1="SURF" :y2="SURF" stroke="#fff" stroke-dasharray="4 6" stroke-opacity=".3" />
      <g v-for="m in 6" :key="'m' + m">
        <line x1="22" x2="34" :y1="SURF + (m - 1) * 52" :y2="SURF + (m - 1) * 52" stroke="#a9a6d6" />
        <text x="38" :y="SURF + (m - 1) * 52 + 4" class="ax">{{ (m - 1) * 2 }} m</text>
      </g>
      <!-- сонда -->
      <g class="handle" @pointerdown="drag.begin($event, onDrag)">
        <line :x1="probe.x" :y1="probe.y - 60" :x2="probe.x" :y2="probe.y" stroke="#a9a6d6" stroke-width="2" />
        <circle class="halo" :cx="probe.x" :cy="probe.y" r="18" fill="#fff" />
        <circle :cx="probe.x" :cy="probe.y" r="8" fill="#fff" stroke="#ff6b81" stroke-width="3" />
        <g :transform="`translate(${probe.x}, ${probe.y - 86})`">
          <circle r="26" fill="#141731" stroke="#a9a6d6" stroke-width="2" />
          <line x1="0" y1="0" :x2="20 * Math.cos(needle)" :y2="20 * Math.sin(needle)" stroke="#ff6b81" stroke-width="3" class="needle" />
          <circle r="3" fill="#fff" />
        </g>
        <text :x="probe.x + 34" :y="probe.y - 82" class="val">{{ inside ? nf(p / 1000) + ' kPa' : '—' }}</text>
      </g>
    </svg>
    <template #controls>
      <div class="row justify-center q-gutter-md q-mb-md">
        <div class="readout formula" style="font-size:1.15rem">p = {{ atm ? 'p₀ + ' : '' }}ρ · g · h = {{ atm ? '101 + ' : '' }}{{ liq.rho }} · 10 · {{ nf(h) }} / 1000 = {{ nf(p / 1000) }} kPa</div>
      </div>
      <div class="sim-controls">
        <q-btn-toggle v-model="li" rounded unelevated no-caps toggle-color="info" toggle-text-color="dark" color="dark" text-color="grey-4" :options="LIQ.map((l, i) => ({ label: $t('sims.pressure.l.' + l.id), value: i }))" />
        <q-toggle v-model="atm" color="primary" :label="$t('sims.pressure.atm')" />
        <div class="text-soft">{{ $t('sims.pressure.note') }}</div>
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import { useSvgDrag, clamp } from 'src/composables/svg'

const { locale } = useI18n()
const nf = val => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 1 }).format(val)
const svg = ref(null); const drag = useSvgDrag(svg)
const SURF = 120; const BOT = 380; const PXM = 26
const LIQ = [{ id: 'water', rho: 1000, color: '#62b6ff' }, { id: 'salt', rho: 1200, color: '#3dd6c6' }, { id: 'oil', rho: 900, color: '#f5c451' }, { id: 'honey', rho: 1400, color: '#ffb86b' }]
// три съда с различна форма — едно и също ниво
const shapes = [
  [[90, 60], [90, BOT], [220, BOT], [220, 60]],
  [[260, 60], [330, BOT], [420, BOT], [490, 60]],
  [[560, 60], [580, 300], [520, BOT], [720, BOT], [660, 300], [680, 60]]
]
function clipAt (pts) { // многоъгълникът на течността = частта под SURF
  const out = []
  for (let i = 0; i < pts.length - 1; i++) {
    const [a, b] = [pts[i], pts[i + 1]]
    if (a[1] >= SURF) out.push(a)
    if ((a[1] - SURF) * (b[1] - SURF) < 0) { const k = (SURF - a[1]) / (b[1] - a[1]); out.push([a[0] + (b[0] - a[0]) * k, SURF]) }
  }
  const last = pts[pts.length - 1]; if (last[1] >= SURF) out.push(last)
  return out
}
const VESSELS = shapes.map(s => ({ wall: s.map(p => p.join(',')).join(' '), liquid: clipAt(s).map(p => p.join(',')).join(' '), poly: clipAt(s) }))
const li = ref(0); const atm = ref(false)
const liq = computed(() => LIQ[li.value])
const probe = reactive({ x: 155, y: 300 })
function inPoly (pt, poly) { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i]; const [xj, yj] = poly[j]; if ((yi > pt.y) !== (yj > pt.y) && pt.x < ((xj - xi) * (pt.y - yi)) / (yj - yi) + xi) c = !c } return c }
const inside = computed(() => VESSELS.some(v => inPoly(probe, v.poly)))
const h = computed(() => (inside.value ? (probe.y - SURF) / PXM : 0))
const p = computed(() => (atm.value ? 101000 : 0) + liq.value.rho * 10 * h.value)
const needle = computed(() => Math.PI * 0.75 + Math.min(1, p.value / 200000) * Math.PI * 1.5)
function onDrag (pt) { probe.x = clamp(pt.x, 30, 730); probe.y = clamp(pt.y, 100, BOT - 6) }
function reset () { probe.x = 155; probe.y = 300; li.value = 0; atm.value = false }
</script>

<style scoped>
.ax { font-size: 12px; fill: #a9a6d6; }
.val { font-size: 15px; font-weight: 800; fill: #ffe7a3; }
.needle { transition: all .3s var(--ease-out); }
</style>
