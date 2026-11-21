<template>
  <SimFrame :title="$t('sims.cap.title')" :hint="$t('sims.cap.hint')" @reset="reset">
    <svg viewBox="0 0 700 360" class="sim-svg">
      <!-- верига: батерия, превключвател, резистор, кондензатор -->
      <path d="M60,120 V50 H120 M160,50 H210 M300,50 H330 V105 M330,135 V300 H60 V200" fill="none" :stroke="Math.abs(I) > 0.02 ? '#ffd76a' : '#4a4f8a'" stroke-width="3.5" />
      <path d="M140,20 H390 V300 H330" fill="none" :stroke="mode === 'discharge' && Math.abs(I) > 0.02 ? '#ffd76a' : '#4a4f8a'" stroke-width="2.5" stroke-dasharray="5 4" />
      <g transform="translate(60 160)"><rect x="-26" y="-40" width="52" height="80" rx="8" fill="#1b1f48" stroke="#8f95d6" stroke-width="2" /><text y="5" text-anchor="middle" class="lbl tiny">{{ U0 }} V</text></g>
      <!-- превключвател: зареждане (към батерията) или разреждане (накъсо през R) -->
      <circle cx="120" cy="50" r="5" fill="#e9e6ff" /><circle cx="160" cy="50" r="5" fill="#e9e6ff" />
      <line :x1="160" y1="50" :x2="mode === 'charge' ? 120 : mode === 'discharge' ? 140 : 130" :y2="mode === 'charge' ? 50 : mode === 'discharge' ? 20 : 30" stroke="#e9e6ff" stroke-width="4" stroke-linecap="round" />
      <path d="M210,50 l5,-10 l10,20 l10,-20 l10,20 l10,-20 l10,20 l10,-20 l10,20 l5,-10" fill="none" stroke="#e9e6ff" stroke-width="2.5" />
      <text x="255" y="84" text-anchor="middle" class="lbl tiny">R = {{ R }} kΩ</text>
      <!-- кондензатор: плочите се „пълнят“ -->
      <g transform="translate(330 120)">
        <line x1="-34" x2="34" y1="-15" y2="-15" stroke="#e9e6ff" stroke-width="5" /><line x1="-34" x2="34" y1="15" y2="15" stroke="#e9e6ff" stroke-width="5" />
        <rect x="-34" y="-12" width="68" height="24" :fill="`rgba(98,182,255,${Uc / U0 * 0.8})`" />
        <text x="-44" y="32" text-anchor="end" class="lbl tiny">C = {{ C }} μF</text>
        <text x="-44" y="5" text-anchor="end" class="lbl" style="fill:#9fd0ff">{{ nf(Uc, 2) }} V</text>
      </g>
      <!-- графика U(t) -->
      <g transform="translate(420 40)">
        <rect width="260" height="230" rx="10" fill="#0b0d22" />
        <line x1="30" y1="200" x2="250" y2="200" stroke="#4a4f8a" /><line x1="30" y1="15" x2="30" y2="200" stroke="#4a4f8a" />
        <line x1="30" :y1="200 - 0.632 * 170" x2="250" :y2="200 - 0.632 * 170" stroke="#ff9f5a" stroke-dasharray="4 4" />
        <text x="246" :y="194 - 0.632 * 170" text-anchor="end" class="lbl tiny" style="fill:#ff9f5a">63%</text>
        <line v-for="k in 5" :key="k" :x1="30 + k * 44" :x2="30 + k * 44" y1="200" y2="206" stroke="#8f95d6" />
        <text v-for="k in 5" :key="'t' + k" :x="30 + k * 44" y="220" text-anchor="middle" class="lbl tiny">{{ k }}τ</text>
        <polyline :points="trace" fill="none" stroke="#62b6ff" stroke-width="2.5" />
        <text x="36" y="28" class="lbl tiny">U<tspan baseline-shift="sub" font-size="70%">C</tspan></text>
      </g>
      <text x="350" y="300" text-anchor="middle" class="lbl expr">τ = R · C = {{ R }} kΩ · {{ C }} μF = {{ nf(tau, 2) }} s</text>
      <text x="350" y="330" text-anchor="middle" class="lbl tiny" style="fill:#c9cbe6">t = {{ nf(t, 1) }} s · I = {{ nf(Math.abs(I) < 0.005 ? 0 : I, 2) }} mA</text>
    </svg>
    <template #controls>
      <div class="sim-controls">
        <q-btn-toggle v-model="mode" rounded unelevated no-caps toggle-color="primary" toggle-text-color="dark" color="grey-9" text-color="grey-4" :options="[{ label: $t('sims.cap.charge'), value: 'charge' }, { label: $t('sims.cap.discharge'), value: 'discharge' }]" />
        <div class="ctl"><div class="ctl-label">R <b>{{ R }} kΩ</b></div><q-slider v-model="R" :min="1" :max="20" color="accent" /></div>
        <q-btn-toggle v-model="C" rounded unelevated no-caps toggle-color="primary" toggle-text-color="dark" color="grey-9" text-color="grey-4" :options="[100, 220, 470, 1000].map(c => ({ label: c + ' μF', value: c }))" />
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import { sfx } from 'src/composables/sound'
import { useReport } from 'src/composables/report'

// RC верига: кондензаторът се зарежда по U(t) = U₀ · (1 − e^(−t/τ)), τ = R·C. За време τ стига 63% от U₀, за 5τ е почти пълен.
// Времето тече истинско: при 10 kΩ и 1000 μF τ е 10 секунди.
const { locale } = useI18n()
const nf = (n, d = 1) => { const s = Number(n).toFixed(d); return locale.value === 'en' ? s : s.replace('.', ',') }
const U0 = 9
const mode = ref(null); const R = ref(10); const C = ref(220)
const tau = computed(() => R.value * C.value / 1000)
const Uc = ref(0); const U1 = ref(0); const t = ref(0); const pts = ref([])
const I = computed(() => (!mode.value ? 0 : mode.value === 'charge' ? (U0 - Uc.value) : -Uc.value) / R.value)
const trace = computed(() => pts.value.map(([tt, u]) => `${(30 + Math.min(5, tt / tau.value) * 44).toFixed(1)},${(200 - u / U0 * 170).toFixed(1)}`).join(' '))
const atTau = ref(false); const full = ref(false); const emptied = ref(false); let wasHigh = false
let raf = 0; let last = 0
function step (now) {
  const dt = Math.min(0.1, (now - last) / 1000); last = now
  if (!mode.value) { raf = requestAnimationFrame(step); return }
  t.value += dt
  Uc.value = mode.value === 'charge' ? U0 - (U0 - U1.value) * Math.exp(-t.value / tau.value) : U1.value * Math.exp(-t.value / tau.value)
  const lp = pts.value[pts.value.length - 1]
  if (t.value / tau.value <= 5.05 && (!lp || t.value - lp[0] > tau.value / 60)) pts.value = [...pts.value, [t.value, Uc.value]]
  if (mode.value === 'charge' && U1.value < 0.5 && Uc.value >= 0.632 * U0) atTau.value = true
  if (Uc.value >= 0.99 * U0) full.value = true
  if (Uc.value > 0.5 * U0) wasHigh = true
  if (mode.value === 'discharge' && wasHigh && Uc.value < 0.05 * U0) emptied.value = true
  raf = requestAnimationFrame(step)
}
function restart () { U1.value = Uc.value; t.value = 0; pts.value = [[0, Uc.value]] }
watch(mode, () => { restart(); sfx('click') })
watch([R, C], restart)
watch(atTau, v => { if (v) sfx('ding') })
onMounted(() => { last = performance.now(); restart(); raf = requestAnimationFrame(step) })
onBeforeUnmount(() => cancelAnimationFrame(raf))
function reset () { mode.value = null; R.value = 10; C.value = 220; Uc.value = 0; restart(); atTau.value = false; full.value = false; emptied.value = false; wasHigh = false }
useReport('CapacitorSim', () => ({ tau: atTau.value, full: full.value, empty: emptied.value }))
</script>

<style scoped>
.tiny { font-size: 13px; }
.expr { font-size: 18px; fill: #ffe7a3; }
</style>
