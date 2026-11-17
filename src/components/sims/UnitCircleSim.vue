<template>
  <SimFrame :title="$t('sims.unitcircle.title')" :hint="$t('sims.unitcircle.hint')" @reset="reset">
    <svg ref="svg" viewBox="0 0 760 420" class="sim-svg no-pan" v-bind="svgEvents">
      <defs><clipPath id="uc-clip"><rect x="20" y="20" width="370" height="380" /></clipPath></defs>
      <!-- оси и окръжност -->
      <line x1="30" :y1="CY" x2="390" :y2="CY" stroke="#a9a6d6" stroke-opacity=".5" /><line :x1="CX" y1="25" :x2="CX" y2="395" stroke="#a9a6d6" stroke-opacity=".5" />
      <circle :cx="CX" :cy="CY" :r="R" fill="none" stroke="#a9a6d6" stroke-width="2" />
      <g v-for="a in 24" :key="a"><circle :cx="CX + R * Math.cos((a * Math.PI) / 12)" :cy="CY - R * Math.sin((a * Math.PI) / 12)" r="2.2" fill="#a9a6d6" opacity=".6" /></g>
      <text v-for="q in [[1, 1, 'I'], [-1, 1, 'II'], [-1, -1, 'III'], [1, -1, 'IV']]" :key="q[2]" :x="CX + q[0] * 120" :y="CY - q[1] * 120" text-anchor="middle" class="quad">{{ q[2] }}</text>
      <g clip-path="url(#uc-clip)">
        <!-- tg: допирателна x = 1; cotg: допирателна y = 1 -->
        <template v-if="showTan">
          <line :x1="CX + R" y1="20" :x2="CX + R" y2="400" stroke="#5be39b" stroke-opacity=".25" />
          <line :x1="CX" :y1="CY" :x2="CX + R" :y2="CY - R * clampT(tg)" stroke="#5be39b" stroke-opacity=".45" stroke-dasharray="4 4" />
          <line :x1="CX + R" :y1="CY" :x2="CX + R" :y2="CY - R * clampT(tg)" stroke="#5be39b" stroke-width="5" />
          <line x1="20" :y1="CY - R" x2="390" :y2="CY - R" stroke="#ffb86b" stroke-opacity=".25" />
          <line :x1="CX" :y1="CY" :x2="CX + R * clampT(ctg)" :y2="CY - R" stroke="#ffb86b" stroke-opacity=".45" stroke-dasharray="4 4" />
          <line :x1="CX" :y1="CY - R" :x2="CX + R * clampT(ctg)" :y2="CY - R" stroke="#ffb86b" stroke-width="5" />
        </template>
      </g>
      <path :d="arc" fill="#f5c451" fill-opacity=".15" stroke="#f5c451" stroke-width="2" />
      <line :x1="CX" :y1="CY" :x2="P.x" :y2="P.y" stroke="#fff" stroke-width="2.5" />
      <line :x1="CX" :y1="CY" :x2="P.x" :y2="CY" stroke="#62b6ff" stroke-width="5" />
      <line :x1="P.x" :y1="CY" :x2="P.x" :y2="P.y" stroke="#ff6b81" stroke-width="5" />
      <line :x1="P.x" :y1="P.y" :x2="GX0 + (rad / (2 * Math.PI)) * GW" :y2="P.y" stroke="#ff6b81" stroke-opacity=".35" stroke-dasharray="3 5" />
      <circle :cx="P.x" :cy="P.y" r="11" fill="#f5c451" stroke="#fff" stroke-width="2" style="cursor: grab" @pointerdown="grab" />
      <!-- графики на sin и cos (развита окръжност) -->
      <line :x1="GX0" :y1="CY" :x2="GX0 + GW" :y2="CY" stroke="#a9a6d6" stroke-opacity=".5" />
      <text v-for="k in 4" :key="'t' + k" :x="GX0 + (k / 4) * GW" :y="CY + 18" text-anchor="middle" class="tk">{{ ['π/2', 'π', '3π/2', '2π'][k - 1] }}</text>
      <polyline :points="curve(Math.sin)" fill="none" stroke="#ff6b81" stroke-width="2.5" />
      <polyline :points="curve(Math.cos)" fill="none" stroke="#62b6ff" stroke-width="2.5" stroke-dasharray="6 4" />
      <line :x1="GX0 + (rad / (2 * Math.PI)) * GW" y1="50" :x2="GX0 + (rad / (2 * Math.PI)) * GW" y2="370" stroke="#f5c451" stroke-opacity=".5" />
      <circle :cx="GX0 + (rad / (2 * Math.PI)) * GW" :cy="CY - sn * 110" r="6" fill="#ff6b81" />
      <circle :cx="GX0 + (rad / (2 * Math.PI)) * GW" :cy="CY - cs * 110" r="6" fill="#62b6ff" />
      <text :x="GX0" y="40" class="lbl" style="fill:#ff6b81">sin x</text><text :x="GX0 + 60" y="40" class="lbl" style="fill:#62b6ff">cos x</text>
    </svg>
    <template #controls>
      <div class="row justify-center q-gutter-sm q-mb-md">
        <div class="readout formula" style="font-size:1.05rem">α = {{ deg }}° = {{ radStr }}</div>
        <div class="readout" style="color:#ff6b81">sin α = <b class="q-ml-xs">{{ exact(sn) }}</b></div>
        <div class="readout" style="color:#62b6ff">cos α = <b class="q-ml-xs">{{ exact(cs) }}</b></div>
        <div class="readout" style="color:#5be39b">{{ $t('sims.unitcircle.tg') }} α = <b class="q-ml-xs">{{ Math.abs(cs) < 1e-9 ? '∄' : exact(tg) }}</b></div>
        <div class="readout" style="color:#ffb86b">{{ $t('sims.unitcircle.cotg') }} α = <b class="q-ml-xs">{{ Math.abs(sn) < 1e-9 ? '∄' : exact(ctg) }}</b></div>
      </div>
      <div class="row justify-center q-mb-md"><div class="readout formula" style="font-size:1rem">sin²α + cos²α = 1 &nbsp;·&nbsp; {{ $t('sims.unitcircle.tg') }} α = sin α / cos α</div></div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label"><i class="sym">α</i> <b>{{ deg }}°</b></div><q-slider v-model="deg" :min="0" :max="360" :step="snap ? 15 : 1" color="warning" /></div>
        <q-toggle v-model="snap" color="primary" :label="$t('sims.unitcircle.snap')" />
        <q-toggle v-model="showTan" color="positive" :label="$t('sims.unitcircle.showTan')" />
        <q-btn outline rounded no-caps color="warning" :icon="spinning ? 'pause' : 'play_arrow'" :label="$t('sims.unitcircle.spin')" @click="toggleSpin" />
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { useReport } from 'src/composables/report'
import { ref, computed, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import { useSvgDrag } from 'src/composables/svg'

const { locale } = useI18n()
const nf = v => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 3 }).format(v)
const svg = ref(null); const { begin, svgEvents } = useSvgDrag(svg)
const CX = 205; const CY = 210; const R = 140; const GX0 = 420; const GW = 320
const deg = ref(30); const snap = ref(true); const showTan = ref(true); const spinning = ref(false)
const rad = computed(() => (deg.value * Math.PI) / 180)
const sn = computed(() => Math.sin(rad.value)); const cs = computed(() => Math.cos(rad.value))
const tg = computed(() => sn.value / cs.value); const ctg = computed(() => cs.value / sn.value)
const P = computed(() => ({ x: CX + R * cs.value, y: CY - R * sn.value }))
useReport('UnitCircleSim', () => ({ deg: deg.value }))
const clampT = v => Math.max(-1.5, Math.min(1.5, v))
const arc = computed(() => { const r = 34; const a = rad.value; if (a < 1e-6) return ''; return `M${CX} ${CY} L${CX + r} ${CY} A${r} ${r} 0 ${a > Math.PI ? 1 : 0} 0 ${CX + r * Math.cos(a)} ${CY - r * Math.sin(a)} Z` })
const curve = fn => Array.from({ length: 121 }, (_, i) => { const x = (i / 120) * 2 * Math.PI; return `${(GX0 + (i / 120) * GW).toFixed(1)},${(CY - fn(x) * 110).toFixed(1)}` }).join(' ')
// точни стойности за стандартните ъгли
const EX = [[0, '0'], [0.5, '1/2'], [Math.SQRT1_2, '√2/2'], [Math.sqrt(3) / 2, '√3/2'], [1, '1'], [Math.sqrt(3), '√3'], [Math.sqrt(3) / 3, '√3/3']]
function exact (v) {
  const hit = EX.find(([x]) => Math.abs(Math.abs(v) - x) < 1e-6)
  if (!hit) return nf(v)
  return (v < -1e-9 && hit[1] !== '0' ? '−' : '') + hit[1]
}
const radStr = computed(() => {
  for (const q of [1, 2, 3, 4, 6, 12]) {
    const p = (deg.value * q) / 180
    if (Math.abs(p - Math.round(p)) < 1e-9) {
      const n = Math.round(p); if (n === 0) return '0'
      return `${n === 1 ? '' : n}π${q === 1 ? '' : '/' + q}`
    }
  }
  return nf(rad.value) + ' rad'
})
function grab (e) {
  spinning.value = false
  begin(e, p => {
    let a = (Math.atan2(CY - p.y, p.x - CX) * 180) / Math.PI; if (a < 0) a += 360
    deg.value = snap.value ? (Math.round(a / 15) * 15) % 361 : Math.round(a)
  })
}
let raf = 0; let last = 0
function step (now) { const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now; deg.value = Math.round((deg.value + dt * 40) % 360 * 10) / 10; if (spinning.value) raf = requestAnimationFrame(step) }
function toggleSpin () { spinning.value = !spinning.value; if (spinning.value) { snap.value = false; last = 0; raf = requestAnimationFrame(step) } else { cancelAnimationFrame(raf); deg.value = Math.round(deg.value) } }
function reset () { cancelAnimationFrame(raf); spinning.value = false; deg.value = 30; snap.value = true; showTan.value = true }
onBeforeUnmount(() => cancelAnimationFrame(raf))
</script>

<style scoped>.lbl { font-size: 15px; font-weight: 800; } .tk { font-size: 12px; fill: #a9a6d6; } .quad { font-size: 16px; fill: #a9a6d6; opacity: .35; font-weight: 800; }</style>
