<template>
  <SimFrame :title="$t('sims.thermo.title')" :hint="$t('sims.thermo.hint')" @reset="reset">
    <div class="row justify-center q-mb-sm">
      <q-btn-toggle v-model="mode" rounded unelevated no-caps toggle-color="primary" toggle-text-color="dark" color="grey-10" text-color="grey-4"
        :options="[{ label: $t('sims.thermo.open'), value: 'open', icon: 'trending_flat' }, { label: $t('sims.thermo.onoff'), value: 'onoff', icon: 'toggle_on' }, { label: $t('sims.thermo.prop'), value: 'prop', icon: 'tune' }]" />
    </div>
    <svg viewBox="0 0 700 330" class="sim-svg">
      <!-- стаята -->
      <rect x="20" y="40" width="200" height="200" rx="12" :fill="roomColor" stroke="#6f73b8" stroke-width="3" />
      <rect x="150" y="70" width="56" height="70" rx="4" :fill="windowOpen ? '#9fd2ff' : '#3b3f78'" stroke="#c9cbe6" stroke-width="2" />
      <text x="178" y="160" text-anchor="middle" class="lbl tiny">{{ windowOpen ? $t('sims.thermo.winOpen') : $t('sims.thermo.winClosed') }}</text>
      <g transform="translate(40 180)">
        <rect width="80" height="44" rx="6" fill="#3b3f78" />
        <rect v-for="k in 5" :key="k" :x="6 + (k - 1) * 15" y="6" width="10" height="32" rx="3" :fill="`rgba(255,${120 - power * 60},60,${0.25 + power * 0.75})`" />
        <text x="40" y="-8" text-anchor="middle" class="lbl tiny">{{ $t('sims.thermo.heater') }} {{ Math.round(power * 100) }}%</text>
      </g>
      <text x="82" y="112" text-anchor="middle" class="temp">{{ T.toFixed(1).replace('.', sep) }} °C</text>
      <!-- диаграма на обратната връзка -->
      <g transform="translate(20 268)" class="lbl tiny">
        <text x="0" y="12">🎯 {{ target }} °C</text><text x="64" y="12">→ ⊖ →</text><text x="116" y="12">{{ $t('sims.thermo.brain') }}</text>
        <text x="116" y="30">→ 🔥 → 🏠 → 🌡️</text>
        <path v-if="mode !== 'open'" d="M216 26 C 250 50, 30 60, 50 18" fill="none" stroke="#7fe0a8" stroke-dasharray="4 4" />
        <text v-if="mode !== 'open'" x="110" y="58" style="fill:#7fe0a8">{{ $t('sims.thermo.loop') }}</text>
      </g>
      <!-- графика T(t) -->
      <g transform="translate(250 30)">
        <rect width="430" height="250" rx="10" fill="#0b0d22" fill-opacity=".6" />
        <line x1="30" :y1="gy(target)" x2="425" :y2="gy(target)" stroke="#7fe0a8" stroke-dasharray="6 5" />
        <rect x="30" :y="gy(target + 0.5)" width="395" :height="gy(target - 0.5) - gy(target + 0.5)" fill="#7fe0a8" fill-opacity=".08" />
        <text v-for="v in [10, 15, 20, 25, 30]" :key="v" x="24" :y="gy(v) + 4" text-anchor="end" class="lbl tiny">{{ v }}</text>
        <polyline :points="tLine" fill="none" stroke="#ff9f5a" stroke-width="2" />
        <polyline :points="pLine" fill="none" stroke="#ff6b81" stroke-opacity=".5" stroke-width="1.5" />
        <text x="420" y="18" text-anchor="end" class="lbl tiny">T(t), °C · <tspan style="fill:#ff6b81">{{ $t('sims.thermo.heater') }}</tspan></text>
      </g>
    </svg>
    <template #controls>
      <div class="row justify-center q-gutter-md q-mb-md">
        <div class="readout" :class="{ 'text-positive': holding }">{{ holding ? $t('sims.thermo.holding', { s: Math.floor(holdT) }) : $t('sims.thermo.notYet') }}</div>
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">{{ $t('sims.thermo.target') }} <b>{{ target }} °C</b></div><q-slider v-model="target" :min="16" :max="26" markers color="positive" /></div>
        <div v-if="mode === 'open'" class="ctl"><div class="ctl-label">{{ $t('sims.thermo.manual') }} <b>{{ Math.round(manual * 100) }}%</b></div><q-slider v-model="manual" :min="0" :max="1" :step="0.05" color="red-4" /></div>
        <div v-if="mode === 'prop'" class="ctl"><div class="ctl-label">{{ $t('sims.thermo.gain') }} K = <b>{{ gain }}</b></div><q-slider v-model="gain" :min="0.05" :max="1" :step="0.05" color="red-4" /></div>
        <q-btn unelevated rounded no-caps :color="windowOpen ? 'light-blue-3' : 'grey-8'" :text-color="windowOpen ? 'dark' : 'white'" icon="window" :label="windowOpen ? $t('sims.thermo.close') : $t('sims.thermo.openWin')" @click="toggleWindow" />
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

// Обратна връзка (кибернетика): регулаторът мери температурата, сравнява я с желаната и решава колко да грее.
// Модел: dT/dt = 6·P − c·(T − T_вън), T_вън = 5 °C; при отворен прозорец топлината изтича 2,5 пъти по-бързо.
// Без обратна връзка (ръчно) стаята изстива, щом отвориш прозореца; с регулатор, сама се връща.
const { locale } = useI18n(); const sep = computed(() => (locale.value === 'en' ? '.' : ','))
const mode = ref('open'); const target = ref(21); const manual = ref(0.25); const gain = ref(0.4); const windowOpen = ref(false)
const T = ref(14); const power = ref(0); const hist = ref([]); const holdT = ref(0)
const OUT = 5; const HYST = 0.4
const seen = ref({ onoff: false, window: false, prop: false })
let heaterOn = false; let windowAt = -1; let tSim = 0
const holding = computed(() => Math.abs(T.value - target.value) <= 0.5)
const gy = v => 240 - ((v - 8) / 24) * 230
const tLine = computed(() => hist.value.map((h, i) => `${30 + i * (395 / 299)},${gy(h.T).toFixed(1)}`).join(' '))
const pLine = computed(() => hist.value.map((h, i) => `${30 + i * (395 / 299)},${(240 - h.P * 60).toFixed(1)}`).join(' '))
const roomColor = computed(() => { const k = Math.max(0, Math.min(1, (T.value - 10) / 20)); return `rgb(${Math.round(60 + 140 * k)},${Math.round(80 + 20 * k)},${Math.round(160 - 110 * k)})` })
function toggleWindow () { windowOpen.value = !windowOpen.value; if (windowOpen.value) windowAt = tSim; sfx('whoosh') }
let raf = 0; let last = 0; let acc = 0
function frame (now) {
  const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now
  tSim += dt
  // регулаторът
  if (mode.value === 'open') power.value = manual.value
  else if (mode.value === 'onoff') { if (T.value < target.value - HYST) heaterOn = true; if (T.value > target.value + HYST) heaterOn = false; power.value = heaterOn ? 1 : 0 } else power.value = Math.max(0, Math.min(1, gain.value * (target.value - T.value) + 0.35))
  const c = windowOpen.value ? 0.25 : 0.1
  T.value += (6 * power.value - c * (T.value - OUT)) * dt
  holdT.value = holding.value ? holdT.value + dt : 0
  if (holdT.value > 8 && mode.value === 'onoff') seen.value.onoff = true
  if (holdT.value > 8 && mode.value === 'prop') seen.value.prop = true
  if (windowOpen.value && mode.value !== 'open' && tSim - windowAt > 6 && holdT.value > 4) seen.value.window = true
  acc += dt
  if (acc > 0.1) { acc = 0; hist.value = [...hist.value.slice(-299), { T: T.value, P: power.value }] }
  raf = requestAnimationFrame(frame)
}
watch(mode, () => { holdT.value = 0 })
onMounted(() => { raf = requestAnimationFrame(frame) })
onBeforeUnmount(() => cancelAnimationFrame(raf))
function reset () { mode.value = 'open'; target.value = 21; manual.value = 0.25; gain.value = 0.4; windowOpen.value = false; T.value = 14; hist.value = [] }
useReport('ThermostatSim', () => ({ ...seen.value }))
</script>

<style scoped>
.temp { font-size: 30px; font-weight: 800; fill: #fff; }
.tiny { font-size: 11px; }
</style>
