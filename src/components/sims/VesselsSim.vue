<template>
  <SimFrame :title="$t('sims.vessels.title')" :hint="$t('sims.vessels.hint')" @reset="reset">
    <div class="row justify-center q-mb-sm">
      <q-btn-toggle v-model="mode" rounded unelevated no-caps toggle-color="primary" toggle-text-color="dark" color="grey-10" text-color="grey-4"
        :options="[{ label: $t('sims.vessels.mVessels'), value: 'v', icon: 'science' }, { label: $t('sims.vessels.mU'), value: 'u', icon: 'u_turn_left' }]" />
    </div>

    <!-- четири съда с различна форма, свързани отдолу -->
    <svg v-if="mode === 'v'" viewBox="0 0 700 420" class="sim-svg">
      <defs>
        <linearGradient id="vs-water" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#7cc8ff" /><stop offset="1" stop-color="#2f7fd0" /></linearGradient>
      </defs>
      <!-- тръбата -->
      <rect :x="XS[0] - 8" :y="BASE + 6" :width="XS[3] - XS[0] + 16" height="20" rx="8" fill="#2a2e5c" stroke="#6f73b8" stroke-width="2" />
      <rect :x="XS[0] - 2" :y="BASE + 11" :width="XS[3] - XS[0] + 4" height="10" fill="url(#vs-water)" :opacity="anyWater ? 0.9 : 0.15" />
      <!-- кранът между първия и втория съд -->
      <g class="tap" role="button" tabindex="0" :aria-label="open ? $t('sims.vessels.close') : $t('sims.vessels.open')" @click="toggleTap" @keydown.enter="toggleTap">
        <rect :x="TAP - 14" :y="BASE + 1" width="28" height="30" rx="6" :fill="open ? '#2f9e6b' : '#b0414f'" />
        <rect :x="TAP - 3" :y="BASE - 22" width="6" height="24" fill="#c9cbe6" />
        <rect :x="TAP - 16" :y="BASE - 28" width="32" height="8" rx="4" fill="#c9cbe6" :transform="open ? `rotate(90 ${TAP} ${BASE - 24})` : ''" />
        <text :x="TAP" :y="BASE + 48" text-anchor="middle" class="lbl small">{{ open ? $t('sims.vessels.isOpen') : $t('sims.vessels.isClosed') }}</text>
      </g>
      <!-- съдовете -->
      <g v-for="(sh, i) in SHAPES" :key="i">
        <path :d="waterPath(i)" fill="url(#vs-water)" opacity=".9" />
        <path :d="outline(i)" fill="none" stroke="#c9cbe6" stroke-width="3" stroke-linejoin="round" />
        <rect :x="XS[i] - 22" :y="TOP - 44" width="44" height="26" rx="13" class="pour" role="button" tabindex="0" :aria-label="$t('sims.vessels.pour')" @click="pour(i)" @keydown.enter="pour(i)" />
        <text :x="XS[i]" :y="TOP - 26" text-anchor="middle" class="lbl" style="fill:#141731; pointer-events:none">+💧</text>
        <text :x="XS[i]" :y="BASE + 70" text-anchor="middle" class="lbl small">{{ fx(h[i] / 10, 1) }} cm</text>
        <line v-if="pouring[i] > 0" :x1="XS[i]" :y1="TOP - 16" :x2="XS[i]" :y2="BASE - h[i]" stroke="#7cc8ff" stroke-width="4" stroke-dasharray="6 4" class="stream" />
      </g>
      <!-- общото ниво -->
      <line v-if="equal" x1="20" :y1="BASE - h[1]" x2="680" :y2="BASE - h[1]" stroke="#7fe0a8" stroke-dasharray="8 6" stroke-width="1.5" />
      <text v-if="equal" x="676" :y="BASE - h[1] - 6" text-anchor="end" class="lbl" style="fill:#7fe0a8">{{ $t('sims.vessels.same') }}</text>
    </svg>

    <!-- U-тръба с две течности -->
    <svg v-else viewBox="0 0 700 420" class="sim-svg">
      <path :d="`M${UL - UW / 2} ${UTOP} V${UBOT - 40} A${(UR - UL) / 2 + UW / 2} ${(UR - UL) / 2 + UW / 2} 0 0 0 ${UR + UW / 2} ${UBOT - 40} V${UTOP}`" fill="none" stroke="#c9cbe6" stroke-width="3" />
      <path :d="`M${UL + UW / 2} ${UTOP} V${UBOT - 40} A${(UR - UL) / 2 - UW / 2} ${(UR - UL) / 2 - UW / 2} 0 0 0 ${UR - UW / 2} ${UBOT - 40} V${UTOP}`" fill="none" stroke="#c9cbe6" stroke-width="3" />
      <!-- водата: от лявата повърхност през дъното до границата в дясното рамо -->
      <path :d="uWater" fill="#4a9be8" opacity=".9" />
      <!-- втората течност отгоре в дясното рамо -->
      <rect v-if="oil > 0" :x="UR - UW / 2 + 2" :y="yIface - oil" :width="UW - 4" :height="oil" :fill="LIQ[liq].color" opacity=".95" />
      <!-- линийки -->
      <g class="lbl small">
        <line :x1="UL - UW / 2 - 30" :y1="yIface" :x2="UR + UW / 2 + 30" :y2="yIface" stroke="#f5c451" stroke-dasharray="5 5" />
        <text :x="UL - UW / 2 - 34" :y="yIface + 4" text-anchor="end" style="fill:#f5c451">{{ $t('sims.vessels.iface') }}</text>
        <line :x1="UL - UW / 2 - 14" :y1="yIface" :x2="UL - UW / 2 - 14" :y2="yLeft" stroke="#7cc8ff" stroke-width="3" />
        <text :x="UL - UW / 2 - 20" :y="(yIface + yLeft) / 2 + 4" text-anchor="end" style="fill:#7cc8ff">h₁ = {{ fx(hW / 10, 1) }} cm</text>
        <line v-if="oil > 0" :x1="UR + UW / 2 + 14" :y1="yIface" :x2="UR + UW / 2 + 14" :y2="yIface - oil" :stroke="LIQ[liq].color" stroke-width="3" />
        <text v-if="oil > 0" :x="UR + UW / 2 + 20" :y="yIface - oil / 2 + 4" :style="{ fill: LIQ[liq].color }">h₂ = {{ fx(oil / 10, 1) }} cm</text>
      </g>
      <text x="350" y="30" text-anchor="middle" class="lbl">ρ₁ · h₁ = ρ₂ · h₂</text>
      <text x="350" y="54" text-anchor="middle" class="lbl small">1000 · {{ fx(hW / 10, 1) }} ≈ {{ LIQ[liq].rho }} · {{ fx(oil / 10, 1) }}</text>
    </svg>

    <template #controls>
      <div v-if="mode === 'v'" class="sim-controls">
        <q-btn unelevated rounded no-caps :color="open ? 'negative' : 'positive'" text-color="dark" :icon="open ? 'block' : 'water'" :label="open ? $t('sims.vessels.close') : $t('sims.vessels.open')" @click="toggleTap" />
        <q-btn outline rounded no-caps color="grey-4" icon="water_drop" :label="$t('sims.vessels.drain')" @click="drain" />
        <div class="readout">{{ equal ? $t('sims.vessels.equalYes') : $t('sims.vessels.equalNo') }}</div>
      </div>
      <div v-else class="sim-controls">
        <div class="ctl"><div class="ctl-label">{{ $t('sims.vessels.liquid') }}</div>
          <q-btn-toggle v-model="liq" dense rounded unelevated no-caps toggle-color="primary" toggle-text-color="dark" color="grey-10" text-color="grey-4"
            :options="Object.keys(LIQ).map(k => ({ label: `${$t('sims.vessels.liq.' + k)} (${LIQ[k].rho})`, value: k }))" />
        </div>
        <div class="ctl"><div class="ctl-label">{{ $t('sims.vessels.pourOil') }} <b>{{ fx(oil / 10, 1) }} cm</b></div><q-slider v-model="oilT" :min="0" :max="160" :step="5" color="amber" /></div>
        <div class="readout">{{ $t('sims.vessels.diff') }}: <b>{{ fx((oil - hW) / 10, 1) }} cm</b></div>
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { useNum } from 'src/composables/num'
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import SimFrame from 'components/ui/SimFrame.vue'
import { sfx } from 'src/composables/sound'
import { useReport } from 'src/composables/report'
const { fx } = useNum()

// Скачени съдове: съдовете са свързани отдолу; когато кранът е отворен, водата тече от по-високото ниво
// към по-ниското (налягането на дъното е ρ·g·h), докато нивата се изравнят, независимо от формата.
// U-тръба: втора, по-лека течност отгоре; равновесие при ρ₁·h₁ = ρ₂·h₂ (над нивото на границата).
const mode = ref('v')
const BASE = 340; const TOP = 90; const HMAX = BASE - TOP
const XS = [110, 260, 410, 570]; const TAP = 185
// полуширина на съда на височина y (0 = дъно)
const SHAPES = [y => 30, y => 58, y => 11, y => 14 + y * 0.2]
const AREA = SHAPES.map(f => { const a = [0]; for (let y = 1; y <= HMAX; y++) a.push(a[y - 1] + 2 * f(y - 0.5)); return a }) // обем до височина y
const hOf = (i, V) => { const a = AREA[i]; let lo = 0; let hi = HMAX; if (V >= a[HMAX]) return HMAX; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (a[m] <= V) lo = m; else hi = m } return lo + (V - a[lo]) / (a[hi] - a[lo] || 1) }
const vol = ref([AREA[0][200], 0, 0, 0]); const open = ref(false); const pouring = ref([0, 0, 0, 0])
const h = computed(() => vol.value.map((V, i) => hOf(i, V)))
const anyWater = computed(() => vol.value.some(v => v > 1))
const equal = computed(() => open.value && anyWater.value && Math.max(...h.value) - Math.min(...h.value) < 1.2)
const everEqual = ref(false); const pouredNarrow = ref(false)

function outline (i) {
  const f = SHAPES[i]; const x = XS[i]; const L = []; const R = []
  for (let y = 0; y <= HMAX; y += 10) { L.push(`${x - f(y)} ${BASE - y}`); R.unshift(`${x + f(y)} ${BASE - y}`) }
  return `M${L.join(' L')} M${R.join(' L')} M${x - f(0)} ${BASE} H${x - 8} M${x + 8} ${BASE} H${x + f(0)}`
}
function waterPath (i) {
  const f = SHAPES[i]; const x = XS[i]; const top = h.value[i]; if (top < 0.5) return ''
  const L = []; const R = []
  for (let y = 0; y < top; y += 5) { L.push(`${x - f(y) + 1.5} ${BASE - y}`); R.unshift(`${x + f(y) - 1.5} ${BASE - y}`) }
  L.push(`${x - f(top) + 1.5} ${BASE - top}`); R.unshift(`${x + f(top) - 1.5} ${BASE - top}`)
  return `M${L.join(' L')} L${R.join(' L')} Z`
}
function pour (i) {
  pouring.value[i] = 40; if (i === 2) pouredNarrow.value = true; sfx('bubble')
}
function toggleTap () { open.value = !open.value; sfx('click') }
function drain () { vol.value = [0, 0, 0, 0]; sfx('whoosh') }

// течението: между съседни съдове през тръбата, пропорционално на разликата в налягането (височините)
let raf = 0; let last = 0
function frame (now) {
  const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now
  const V = [...vol.value]
  for (let s = 0; s < 12; s++) {
    const hh = V.map((v, i) => hOf(i, v)); const d = dt / 12
    for (let i = 0; i < 3; i++) {
      if (i === 0 && !open.value) continue
      const q = 140 * (hh[i] - hh[i + 1]) * d
      V[i] -= q; V[i + 1] += q
    }
    for (let i = 0; i < 4; i++) { if (pouring.value[i] > 0) V[i] += 1400 * d; V[i] = Math.max(0, Math.min(AREA[i][HMAX], V[i])) }
  }
  pouring.value = pouring.value.map(p => Math.max(0, p - dt * 60))
  vol.value = V
  if (equal.value) everEqual.value = true
  raf = requestAnimationFrame(frame)
}
onMounted(() => { raf = requestAnimationFrame(frame) })
onBeforeUnmount(() => cancelAnimationFrame(raf))

// ── U-тръба ──
const LIQ = { oil: { rho: 920, color: '#f5c451' }, petrol: { rho: 740, color: '#ffb0d0' } }
const liq = ref('oil'); const oilT = ref(0); const UL = 270; const UR = 430; const UW = 44; const UTOP = 70; const UBOT = 330; const L0 = 210
const oil = computed(() => oilT.value)
// втората течност избутва границата надолу с d; водата вляво се качва с d: ρ₁·2d = ρ₂·h₂
const d = computed(() => (LIQ[liq.value].rho * oil.value) / (2 * 1000))
const yIface = computed(() => L0 + d.value); const yLeft = computed(() => L0 - d.value)
const hW = computed(() => yIface.value - yLeft.value)
const uWater = computed(() => {
  const rO = (UR - UL) / 2 + UW / 2 - 2; const rI = (UR - UL) / 2 - UW / 2 + 2
  return `M${UL - UW / 2 + 2} ${yLeft.value} V${UBOT - 40} A${rO} ${rO} 0 0 0 ${UR + UW / 2 - 2} ${UBOT - 40} V${yIface.value} H${UR - UW / 2 + 2} V${UBOT - 40} A${rI} ${rI} 0 0 1 ${UL + UW / 2 - 2} ${UBOT - 40} V${yLeft.value} Z`
})
const usedLiq = ref({})
function reset () { mode.value = 'v'; vol.value = [AREA[0][200], 0, 0, 0]; open.value = false; oilT.value = 0; liq.value = 'oil' }
useReport('VesselsSim', () => {
  if (mode.value === 'u' && oil.value >= 100) usedLiq.value[liq.value] = true
  return { equal: everEqual.value, narrow: pouredNarrow.value && everEqual.value, liquids: Object.keys(usedLiq.value).length, oil: mode.value === 'u' ? oil.value : 0 }
})
</script>

<style scoped>
.small { font-size: 12px; }
.pour { fill: #7cc8ff; cursor: pointer; }
.pour:hover { fill: #a8dcff; }
.tap { cursor: pointer; }
.stream { animation: fall .4s linear infinite; }
@keyframes fall { to { stroke-dashoffset: -10; } }
</style>
