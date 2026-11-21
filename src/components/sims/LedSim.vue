<template>
  <SimFrame :title="$t('sims.led.title')" :hint="$t('sims.led.hint')" @reset="reset">
    <svg viewBox="0 0 700 340" class="sim-svg">
      <g :stroke="I > 0 && !burnt ? '#ffd76a' : '#4a4f8a'" stroke-width="4" fill="none">
        <path d="M110,130 V70 H230 M370,70 H560 V130 M560,210 V290 H110 V210" />
      </g>
      <!-- батерия -->
      <g transform="translate(110 170)">
        <rect x="-34" y="-40" width="68" height="80" rx="10" fill="#1b1f48" stroke="#8f95d6" stroke-width="2" />
        <text y="-8" text-anchor="middle" class="lbl">{{ nf(U) }} V</text>
        <text y="20" text-anchor="middle" class="lbl tiny">+ ↑</text>
      </g>
      <!-- резистор -->
      <g transform="translate(230 70)">
        <path d="M0,0 h12 l8,-14 l16,28 l16,-28 l16,28 l16,-28 l16,28 l16,-28 l8,14 h16" fill="none" stroke="#e9e6ff" stroke-width="3" stroke-linejoin="round" />
        <text x="70" y="-24" text-anchor="middle" class="lbl">R = {{ R }} Ω</text>
        <text x="70" y="44" text-anchor="middle" class="lbl tiny">U<tspan baseline-shift="sub" font-size="70%">R</tspan> = {{ nf(I * R / 1000, 2) }} V</text>
      </g>
      <!-- светодиод -->
      <g transform="translate(560 170)">
        <circle v-if="I > 0 && !burnt" r="70" :fill="col.glow" :opacity="Math.min(0.85, I / 25)" class="halo" />
        <path d="M-22,-24 H22 L0,14 Z" :fill="burnt ? '#3a3a3a' : I > 0 ? col.c : '#2a2e55'" :stroke="burnt ? '#777' : col.c" stroke-width="3" stroke-linejoin="round" />
        <line x1="-22" x2="22" y1="18" y2="18" :stroke="burnt ? '#777' : col.c" stroke-width="4" />
        <path d="M26,-10 l16,-14 m-6,0 h6 v6 M30,6 l16,-14 m-6,0 h6 v6" fill="none" :stroke="I > 0 && !burnt ? col.c : '#4a4f8a'" stroke-width="2.5" />
        <text v-if="burnt" y="64" text-anchor="middle" class="lbl" style="fill:#ff9fae">{{ $t('sims.led.burnt') }}</text>
        <text v-else x="-34" y="4" text-anchor="end" class="lbl tiny">{{ nf(col.u, 1) }} V</text>
      </g>
      <text x="350" y="160" text-anchor="middle" class="lbl expr">I = ({{ nf(U) }} − {{ nf(col.u, 1) }}) V / {{ R }} Ω = {{ nf(I, 1) }} mA</text>
      <g transform="translate(350 210)">
        <rect x="-110" y="-12" width="220" height="16" rx="8" fill="#262a55" />
        <rect x="-110" y="-12" :width="Math.min(220, I / 40 * 220)" height="16" rx="8" :fill="I > MAX ? '#ff6b81' : I >= 5 ? '#7fe0a8' : '#8f95d6'" />
        <line :x1="-110 + 20 / 40 * 220" :x2="-110 + 20 / 40 * 220" y1="-18" y2="10" stroke="#ffe7a3" stroke-width="2" />
        <text y="30" text-anchor="middle" class="lbl tiny">{{ $t('sims.led.ideal') }}</text>
      </g>
      <text x="350" y="326" text-anchor="middle" class="lbl tiny" style="fill:#c9cbe6">{{ $t('sims.led.need', { r: needR }) }}</text>
    </svg>
    <template #controls>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">U <b>{{ nf(U) }} V</b></div><q-slider v-model="U" :min="3" :max="12" :step="0.5" markers color="primary" /></div>
        <div class="ctl"><div class="ctl-label">R <b>{{ R }} Ω</b></div><q-slider v-model="ri" :min="0" :max="E.length - 1" color="accent" /></div>
        <q-btn-toggle v-model="color" rounded unelevated no-caps toggle-color="primary" toggle-text-color="dark" color="grey-9" text-color="grey-4" :options="Object.keys(COLORS).map(k => ({ label: $t(`sims.led.c.${k}`), value: k }))" />
        <q-btn v-if="burnt" unelevated rounded no-caps color="positive" icon="autorenew" :label="$t('sims.led.newLed')" @click="burnt = false" />
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import { sfx } from 'src/composables/sound'
import { useReport } from 'src/composables/report'

// Светодиод с резистор. Светодиодът „изяжда“ почти постоянно напрежение (червен около 2 V, син и бял около 3,2 V),
// а останалото пада върху резистора, който ограничава тока: I = (U − U_LED) / R. Над около 30 mA обикновеният светодиод изгаря.
const { locale } = useI18n()
const nf = (n, d = 1) => { const s = Number(n).toFixed(d).replace(/\.0+$/, ''); return locale.value === 'en' ? s : s.replace('.', ',') }
const COLORS = { red: { u: 2.0, c: '#ff5b5b', glow: 'rgba(255,91,91,.35)' }, yellow: { u: 2.1, c: '#ffd23f', glow: 'rgba(255,210,63,.35)' }, blue: { u: 3.2, c: '#5b9bff', glow: 'rgba(91,155,255,.35)' }, white: { u: 3.2, c: '#f2f4ff', glow: 'rgba(242,244,255,.35)' } }
const E = [10, 22, 47, 68, 100, 150, 220, 330, 470, 680, 1000, 1500, 2200]
const MAX = 30
const U = ref(9); const ri = ref(8); const color = ref('red'); const burnt = ref(false)
const R = computed(() => E[ri.value]); const col = computed(() => COLORS[color.value])
const I = computed(() => (burnt.value ? 0 : Math.max(0, (U.value - col.value.u) / R.value * 1000)))
const needR = computed(() => Math.round((U.value - col.value.u) / 0.02))
const good = ref(false); const fried = ref(false); const exact = ref(false)
watch(I, v => {
  if (v > MAX) { burnt.value = true; fried.value = true; sfx('error') }
  if (v >= 5 && v <= 25) good.value = true
  if (U.value === 9 && v >= 18 && v <= 22) exact.value = true
})
function reset () { U.value = 9; ri.value = 8; color.value = 'red'; burnt.value = false; good.value = false; fried.value = false; exact.value = false }
useReport('LedSim', () => ({ on: good.value, burnt: fried.value, exact: exact.value }))
</script>

<style scoped>
.tiny { font-size: 13px; }
.expr { font-size: 19px; fill: #ffe7a3; }
.halo { filter: blur(14px); transition: opacity .3s; }
</style>
