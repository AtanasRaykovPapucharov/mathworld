<template>
  <SimFrame :title="$t('sims.linear.title')" :hint="$t('sims.linear.hint')" @reset="reset">
    <div class="row">
      <div class="col-12 col-sm-8">
        <svg ref="svg" viewBox="0 0 520 520" class="sim-svg no-pan" v-bind="drag.svgEvents">
          <defs><clipPath id="lf-clip"><rect x="10" y="10" width="500" height="500" rx="10" /></clipPath></defs>
          <g clip-path="url(#lf-clip)">
            <line v-for="i in 13" :key="'v' + i" :x1="px(i - 7)" :x2="px(i - 7)" y1="0" y2="520" stroke="rgba(255,255,255,.07)" />
            <line v-for="i in 13" :key="'h' + i" :y1="py(i - 7)" :y2="py(i - 7)" x1="0" x2="520" stroke="rgba(255,255,255,.07)" />
            <line x1="0" x2="520" :y1="py(0)" :y2="py(0)" stroke="#a9a6d6" stroke-width="2" />
            <line y1="0" y2="520" :x1="px(0)" :x2="px(0)" stroke="#a9a6d6" stroke-width="2" />
            <text v-for="i in [-6,-4,-2,2,4,6]" :key="'tx' + i" :x="px(i)" :y="py(0) + 20" text-anchor="middle" class="ax">{{ fmt(i) }}</text>
            <text v-for="i in [-6,-4,-2,2,4,6]" :key="'ty' + i" :x="px(0) - 10" :y="py(i) + 5" text-anchor="end" class="ax">{{ fmt(i) }}</text>
            <text x="505" :y="py(0) - 8" text-anchor="end" class="axn">x</text>
            <text :x="px(0) + 10" y="26" class="axn">y</text>

            <!-- правата -->
            <line :x1="px(-8)" :y1="py(f(-8))" :x2="px(8)" :y2="py(f(8))" stroke="#9d8cff" stroke-width="5" stroke-linecap="round" class="glow" />
            <!-- триъгълник на наклона -->
            <g v-if="showTri">
              <path :d="`M${px(P)},${py(f(P))} H${px(P + 1)} V${py(f(P + 1))}`" fill="none" stroke="#f5c451" stroke-width="3" stroke-dasharray="6 5" />
              <text :x="px(P + 0.5)" :y="py(f(P)) + (kT >= 0 ? 22 : -10)" text-anchor="middle" class="lbl" style="fill:#f5c451">1</text>
              <text :x="px(P + 1) + 10" :y="(py(f(P)) + py(f(P + 1))) / 2 + 5" class="lbl" style="fill:#f5c451">k = {{ fmtN(k) }}</text>
            </g>
            <!-- b -->
            <circle :cx="px(0)" :cy="py(bT)" r="8" fill="#3dd6c6" />
            <text :x="px(0) - 14" :y="py(bT) - 10" text-anchor="end" class="lbl" style="fill:#3dd6c6">b = {{ fmt(b) }}</text>
            <!-- подвижна точка -->
            <g class="handle" @pointerdown="drag.begin($event, onDrag)">
              <circle class="halo" :cx="px(P)" :cy="py(f(P))" r="18" fill="#fff" />
              <circle :cx="px(P)" :cy="py(f(P))" r="10" fill="#fff" stroke="#9d8cff" stroke-width="4" />
            </g>
            <g>
              <rect :x="labelX - 4" :y="py(f(P)) - 46" width="128" height="30" rx="15" fill="rgba(11,13,34,.85)" stroke="rgba(255,255,255,.2)" />
              <text :x="labelX + 60" :y="py(f(P)) - 26" text-anchor="middle" class="lbl">({{ fmtN(P) }}; {{ fmtN(k * P + b) }})</text>
            </g>
          </g>
        </svg>
      </div>
      <div class="col-12 col-sm-4 q-pa-md column q-gutter-md">
        <div class="formula text-center" style="font-size:1.7rem">y = <span style="color:#f5c451">{{ fmtN(k) }}</span>x {{ b < 0 ? '−' : '+' }} <span style="color:#3dd6c6">{{ Math.abs(b) }}</span></div>
        <table class="vt">
          <thead><tr><th>x</th><th>y</th></tr></thead>
          <tbody>
            <tr v-for="x in [-2, -1, 0, 1, 2]" :key="x" :class="{ hl: Math.abs(x - P) < 1e-6 }">
              <td>{{ fmt(x) }}</td><td>{{ fmtN(k * x + b) }}</td>
            </tr>
          </tbody>
        </table>
        <p class="text-faint q-mb-none" style="font-size:.9rem">{{ $t('sims.linear.tableHint') }}</p>
      </div>
    </div>
    <template #controls>
      <div class="sim-controls">
        <div class="ctl">
          <div class="ctl-label">{{ $t('sims.linear.slope') }} <b>{{ fmtN(k) }}</b></div>
          <q-slider v-model="k" :min="-3" :max="3" :step="0.5" markers color="primary" />
        </div>
        <div class="ctl">
          <div class="ctl-label">{{ $t('sims.linear.intercept') }} <b style="color:#3dd6c6">{{ fmt(b) }}</b></div>
          <q-slider v-model="b" :min="-5" :max="5" :step="1" markers color="accent" />
        </div>
        <q-toggle v-model="showTri" color="primary" :label="$t('sims.linear.triangle')" />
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
const svg = ref(null)
const drag = useSvgDrag(svg)
const U = 40
const px = x => 260 + x * U
const py = y => 260 - y * U
const M = '−'
const fmt = n => (n < 0 ? M + Math.abs(n) : String(n))
const fmtN = n => {
  const s = new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 2 }).format(Math.abs(n))
  return (n < -1e-9 ? M : '') + s
}

const k = ref(2)
const b = ref(1)
const P = ref(1)
const showTri = ref(true)
const kT = useTween(() => k.value, 500)
const bT = useTween(() => b.value, 500)
const f = x => kT.value * x + bT.value
const labelX = computed(() => clamp(px(P.value) + 14, 14, 380))

function onDrag (p) { P.value = clamp(Math.round(((p.x - 260) / U) * 2) / 2, -5, 5) }
function reset () { k.value = 2; b.value = 1; P.value = 1; showTri.value = true }
</script>

<style scoped>
.ax { font-size: 13px; fill: #6f6ca3; }
.axn { font-size: 18px; font-style: italic; font-weight: 800; fill: #a9a6d6; }
.glow { filter: drop-shadow(0 0 6px rgba(157,140,255,.7)); }
.vt { width: 100%; border-collapse: collapse; font-weight: 700; text-align: center; }
.vt th { color: var(--ink-soft); font-family: 'Philosopher', serif; font-style: italic; font-size: 1.2rem; border-bottom: 1px solid rgba(255,255,255,.15); padding: 6px; }
.vt td { padding: 6px; border-bottom: 1px solid rgba(255,255,255,.05); transition: background .3s; }
.vt tr.hl td { background: rgba(157,140,255,.18); color: #fff; }
</style>
