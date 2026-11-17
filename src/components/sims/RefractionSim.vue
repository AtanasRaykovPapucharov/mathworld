<template>
  <SimFrame :title="$t('sims.refraction.title')" :hint="$t('sims.refraction.hint')" @reset="reset">
    <svg ref="svg" viewBox="0 0 760 440" class="sim-svg no-pan" v-bind="drag.svgEvents">
      <rect x="0" y="0" width="760" :height="OY" :fill="M1.color" :fill-opacity="M1.op" />
      <rect x="0" :y="OY" width="760" :height="440 - OY" :fill="M2.color" :fill-opacity="M2.op" />
      <text x="16" y="28" class="med">{{ $t('sims.refraction.m.' + M1.id) }} · n₁ = {{ nf(M1.n) }}</text>
      <text x="16" :y="OY + 30" class="med">{{ $t('sims.refraction.m.' + M2.id) }} · n₂ = {{ nf(M2.n) }}</text>
      <line :x1="OX" :x2="OX" y1="10" y2="430" stroke="#fff" stroke-dasharray="6 6" stroke-opacity=".4" />
      <!-- лъчи -->
      <line :x1="src.x" :y1="src.y" :x2="OX" :y2="OY" stroke="#ff3355" stroke-width="5" class="ray" />
      <line :x1="OX" :y1="OY" :x2="refl.x" :y2="refl.y" stroke="#ff3355" stroke-width="4" :stroke-opacity="0.15 + Rf * 0.85" class="ray" />
      <line v-if="!tir" :x1="OX" :y1="OY" :x2="refr.x" :y2="refr.y" stroke="#ff3355" stroke-width="5" :stroke-opacity="0.2 + (1 - Rf) * 0.8" class="ray" />
      <path :d="arcA" fill="rgba(245,196,81,.3)" stroke="#f5c451" />
      <path v-if="!tir" :d="arcB" fill="rgba(61,214,198,.3)" stroke="#3dd6c6" />
      <text :x="OX - 50" :y="OY - 70" text-anchor="end" class="ang" style="fill:#f5c451">α = {{ Math.round(alpha) }}°</text>
      <text v-if="!tir" :x="OX + 40" :y="OY + 90" class="ang" style="fill:#3dd6c6">β = {{ Math.round(beta) }}°</text>
      <text v-else :x="OX + 30" :y="OY + 60" class="ang" style="fill:#ff8fa0">{{ $t('sims.refraction.tir') }}</text>
      <g class="handle" @pointerdown="drag.begin($event, onDrag)">
        <circle class="halo" :cx="src.x" :cy="src.y" r="22" fill="#ff3355" />
        <rect :x="src.x - 16" :y="src.y - 9" width="32" height="18" rx="4" fill="#141731" stroke="#ff3355" stroke-width="3" :transform="`rotate(${laserRot} ${src.x} ${src.y})`" />
      </g>
    </svg>
    <template #controls>
      <div class="row justify-center q-mb-md">
        <div class="readout formula" style="font-size:1.25rem">n₁ · sin α = n₂ · sin β &nbsp;→&nbsp; {{ nf(M1.n) }} · {{ nf(Math.sin(rad(alpha))) }} = {{ tir ? '—' : nf(M2.n) + ' · ' + nf(Math.sin(rad(beta))) }}</div>
      </div>
      <div class="sim-controls">
        <div><div class="ctl-label q-mb-xs">{{ $t('sims.refraction.top') }}</div><q-btn-toggle v-model="i1" dense rounded unelevated no-caps toggle-color="primary" toggle-text-color="dark" color="dark" text-color="grey-4" :options="MED.map((m, i) => ({ label: $t('sims.refraction.m.' + m.id), value: i }))" /></div>
        <div><div class="ctl-label q-mb-xs">{{ $t('sims.refraction.bottom') }}</div><q-btn-toggle v-model="i2" dense rounded unelevated no-caps toggle-color="accent" toggle-text-color="dark" color="dark" text-color="grey-4" :options="MED.map((m, i) => ({ label: $t('sims.refraction.m.' + m.id), value: i }))" /></div>
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import { useSvgDrag, clamp } from 'src/composables/svg'

const { locale } = useI18n()
const nf = val => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 2 }).format(val)
const rad = d => (d * Math.PI) / 180
const svg = ref(null); const drag = useSvgDrag(svg)
// показатели на пречупване (за жълта светлина)
const MED = [
  { id: 'air', n: 1.0, color: '#62b6ff', op: 0.04 }, { id: 'ice', n: 1.31, color: '#cfe8ff', op: 0.22 }, { id: 'water', n: 1.33, color: '#62b6ff', op: 0.3 },
  { id: 'alcohol', n: 1.36, color: '#d6f0ff', op: 0.22 }, { id: 'oil', n: 1.47, color: '#f5c451', op: 0.25 }, { id: 'glass', n: 1.5, color: '#b5fff6', op: 0.25 },
  { id: 'sapphire', n: 1.77, color: '#4d7bff', op: 0.3 }, { id: 'zirconia', n: 2.15, color: '#e9d8ff', op: 0.28 }, { id: 'diamond', n: 2.42, color: '#ffffff', op: 0.3 }
]
const OX = 380; const OY = 220; const RR = 200
const i1 = ref(0); const i2 = ref(2); const alpha = ref(40)
const M1 = computed(() => MED[i1.value]); const M2 = computed(() => MED[i2.value])
const sinB = computed(() => (M1.value.n * Math.sin(rad(alpha.value))) / M2.value.n)
const tir = computed(() => sinB.value > 1)
const beta = computed(() => (tir.value ? 90 : (Math.asin(sinB.value) * 180) / Math.PI))
const src = computed(() => ({ x: OX - RR * Math.sin(rad(alpha.value)), y: OY - RR * Math.cos(rad(alpha.value)) }))
const refl = computed(() => ({ x: OX + RR * Math.sin(rad(alpha.value)), y: OY - RR * Math.cos(rad(alpha.value)) }))
const refr = computed(() => ({ x: OX + 260 * Math.sin(rad(beta.value)), y: OY + 260 * Math.cos(rad(beta.value)) }))
const laserRot = computed(() => (Math.atan2(OY - src.value.y, OX - src.value.x) * 180) / Math.PI)
const Rf = computed(() => {
  if (tir.value) return 1
  const ca = Math.cos(rad(alpha.value)); const cb = Math.cos(rad(beta.value)); const n1 = M1.value.n; const n2 = M2.value.n
  return ((n1 * ca - n2 * cb) / (n1 * ca + n2 * cb)) ** 2
})
const arcA = computed(() => { const r = 50; const a = rad(alpha.value); return `M${OX},${OY} L${OX},${OY - r} A${r},${r} 0 0,0 ${OX - r * Math.sin(a)},${OY - r * Math.cos(a)} Z` })
const arcB = computed(() => { const r = 60; const b = rad(beta.value); return `M${OX},${OY} L${OX},${OY + r} A${r},${r} 0 0,0 ${OX + r * Math.sin(b)},${OY + r * Math.cos(b)} Z` })
function onDrag (p) { alpha.value = clamp((Math.atan2(OX - p.x, OY - p.y) * 180) / Math.PI, 0, 85) }
function reset () { i1.value = 0; i2.value = 2; alpha.value = 40 }
</script>

<style scoped>
.med { font-size: 15px; font-weight: 800; fill: #e9e6ff; }
.ang { font-size: 17px; font-weight: 800; }
.ray { filter: drop-shadow(0 0 6px #ff3355); }
</style>
