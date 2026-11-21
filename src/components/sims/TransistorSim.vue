<template>
  <SimFrame :title="$t('sims.tr.title')" :hint="$t('sims.tr.hint')" @reset="reset">
    <svg viewBox="0 0 700 360" class="sim-svg">
      <!-- верига на базата (малък ток) отляво, верига на колектора (голям ток) отдясно -->
      <path d="M70,250 V120 H150 M200,120 H250 V180" fill="none" :stroke="IB > 0 ? '#9ff0e6' : '#4a4f8a'" stroke-width="3" />
      <path d="M380,40 H290 V80 M290,150 V160" fill="none" :stroke="IC > 0.5 ? '#ffd76a' : '#4a4f8a'" :stroke-width="2 + Math.min(6, IC / 25)" />
      <path d="M290,240 V300 H70 V270 M380,40 V300 H290" fill="none" stroke="#4a4f8a" stroke-width="3" />
      <!-- батерия за базата и за товара -->
      <g transform="translate(70 260)"><rect x="-16" y="-10" width="32" height="20" rx="4" fill="#1b1f48" stroke="#9ff0e6" stroke-width="2" /><text x="-24" y="5" text-anchor="end" class="lbl tiny">U<tspan baseline-shift="sub" font-size="70%">B</tspan></text></g>
      <g transform="translate(380 170)"><rect x="-26" y="-34" width="52" height="68" rx="8" fill="#1b1f48" stroke="#8f95d6" stroke-width="2" /><text y="5" text-anchor="middle" class="lbl tiny">9 V</text></g>
      <!-- резистор на базата -->
      <path d="M150,120 l5,-10 l10,20 l10,-20 l10,20 l10,-20 l5,10" fill="none" stroke="#e9e6ff" stroke-width="2.5" />
      <text x="175" y="98" text-anchor="middle" class="lbl tiny">R<tspan baseline-shift="sub" font-size="70%">B</tspan></text>
      <!-- лампа (товар) -->
      <g transform="translate(290 115)">
        <circle r="32" :fill="`rgba(255,231,163,${Math.min(1, IC / ISAT)})`" stroke="#f5c451" stroke-width="2.5" :class="{ glow: IC > ISAT * 0.6 }" />
        <path d="M-12,8 Q-6,-16 0,4 Q6,-16 12,8" fill="none" stroke="#c47f00" stroke-width="2.5" />
      </g>
      <!-- NPN транзистор -->
      <g transform="translate(270 200)">
        <circle cx="10" r="34" fill="#1b1f48" stroke="#e9e6ff" stroke-width="2.5" />
        <line x1="-20" y1="-20" x2="-20" y2="20" stroke="#e9e6ff" stroke-width="5" />
        <line x1="-20" y1="-8" x2="20" y2="-40" stroke="#e9e6ff" stroke-width="3" />
        <line x1="-20" y1="8" x2="20" y2="40" stroke="#e9e6ff" stroke-width="3" />
        <path d="M8,30 L20,40 L5,40" fill="#e9e6ff" />
        <text x="-30" y="-24" class="lbl tiny" text-anchor="end">B</text><text x="30" y="-36" class="lbl tiny">C</text><text x="30" y="46" class="lbl tiny">E</text>
      </g>
      <!-- графика: I_C спрямо I_B -->
      <g transform="translate(450 60)">
        <rect width="220" height="200" rx="10" fill="#0b0d22" />
        <line x1="20" y1="180" x2="210" y2="180" stroke="#4a4f8a" /><line x1="20" y1="10" x2="20" y2="180" stroke="#4a4f8a" />
        <polyline :points="curve" fill="none" stroke="#ffd76a" stroke-width="2.5" />
        <line x1="20" :y1="180 - 160" x2="210" :y2="180 - 160" stroke="#ff9f5a" stroke-dasharray="4 4" />
        <circle :cx="20 + IB / IBMAX * 190" :cy="180 - IC / ISAT * 160" r="7" fill="#7fe0a8" />
        <text x="205" y="196" text-anchor="end" class="lbl tiny">I<tspan baseline-shift="sub" font-size="70%">B</tspan></text><text x="26" y="22" class="lbl tiny">I<tspan baseline-shift="sub" font-size="70%">C</tspan></text>
        <text x="205" y="14" text-anchor="end" class="lbl tiny" style="fill:#ff9f5a">{{ $t('sims.tr.sat') }}</text>
      </g>
      <text x="560" y="290" text-anchor="middle" class="lbl" :style="{ fill: ZONE_C[zone] }">{{ $t(`sims.tr.z.${zone}`) }}</text>
      <text x="350" y="340" text-anchor="middle" class="lbl expr">I<tspan baseline-shift="sub" font-size="70%">C</tspan> = β · I<tspan baseline-shift="sub" font-size="70%">B</tspan> = {{ beta }} · {{ nf(IB, 2) }} mA = {{ nf(beta * IB, 0) }} mA{{ zone === 'sat' ? ` → ${nf(IC, 0)} mA (max)` : '' }}</text>
    </svg>
    <template #controls>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">I<sub>B</sub> <b>{{ nf(IB, 2) }} mA</b></div><q-slider v-model="IB" :min="0" :max="IBMAX" :step="0.05" color="teal-3" /></div>
        <q-btn-toggle v-model="beta" rounded unelevated no-caps toggle-color="primary" toggle-text-color="dark" color="grey-9" text-color="grey-4" :options="[50, 100, 200].map(b => ({ label: 'β = ' + b, value: b }))" />
        <div class="readout">I<sub>C</sub> = <b>{{ nf(IC, 0) }} mA</b></div>
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import { useReport } from 'src/composables/report'

// Транзисторът като ключ и усилвател: малкият ток в базата управлява β пъти по-голям ток през колектора,
// докато товарът не позволи повече (насищане). Лампата е 9 V / 60 Ω, затова токът е най-много около 150 mA.
const { locale } = useI18n()
const nf = (n, d = 1) => { const s = Number(n).toFixed(d); return locale.value === 'en' ? s : s.replace('.', ',') }
const ISAT = 147; const IBMAX = 4
const IB = ref(0.5); const beta = ref(100)
const IC = computed(() => Math.min(beta.value * IB.value, ISAT))
const zone = computed(() => (IB.value < 0.01 ? 'off' : beta.value * IB.value >= ISAT ? 'sat' : 'act'))
const ZONE_C = { off: '#8f95d6', act: '#9ff0e6', sat: '#ffd76a' }
const curve = computed(() => Array.from({ length: 41 }, (_, i) => { const ib = i / 40 * IBMAX; return `${(20 + i / 40 * 190).toFixed(1)},${(180 - Math.min(beta.value * ib, ISAT) / ISAT * 160).toFixed(1)}` }).join(' '))
const sawOff = ref(false); const sawAct = ref(false); const sawSat = ref(false)
watch([IB, beta], () => {
  if (zone.value === 'off') sawOff.value = true
  if (zone.value === 'act' && IC.value > ISAT * 0.2 && IC.value < ISAT * 0.8) sawAct.value = true
  if (zone.value === 'sat' && beta.value * IB.value <= ISAT * 1.5) sawSat.value = true
})
function reset () { IB.value = 0.5; beta.value = 100; sawOff.value = false; sawAct.value = false; sawSat.value = false }
useReport('TransistorSim', () => ({ off: sawOff.value, act: sawAct.value, sat: sawSat.value }))
</script>

<style scoped>
.tiny { font-size: 13px; }
.expr { font-size: 17px; fill: #ffe7a3; }
.glow { filter: drop-shadow(0 0 16px #f5c451); }
</style>
