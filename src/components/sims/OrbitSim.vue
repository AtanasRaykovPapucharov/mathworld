<template>
  <SimFrame :title="$t('sims.orbit.title')" :hint="$t('sims.orbit.hint')" @reset="reset">
    <div class="row justify-center q-mb-sm">
      <q-btn-toggle v-model="mode" rounded unelevated no-caps toggle-color="primary" toggle-text-color="dark" color="dark" text-color="grey-4"
        :options="[{ label: $t('sims.orbit.modeOne'), value: 'one' }, { label: $t('sims.orbit.modeSys'), value: 'sys' }]" />
    </div>
    <!-- Слънчевата система: разстоянията са в мащаб √a, за да се виждат и вътрешните планети -->
    <svg v-if="mode === 'sys'" viewBox="0 0 760 440" class="sim-svg">
      <circle v-for="(s, i) in stars" :key="'ss' + i" :cx="s[0]" :cy="s[1]" r="1" fill="#fff" opacity=".5" />
      <circle v-for="pl in PLANETS" :key="'o' + pl.k" :cx="CX" :cy="CY" :r="orbR(pl.a)" fill="none" :stroke="pl.c" :stroke-opacity="selP === pl.k ? .7 : .2" :stroke-width="selP === pl.k ? 2 : 1" />
      <circle :cx="CX" :cy="CY" r="16" fill="url(#sunG2)" />
      <defs><radialGradient id="sunG2"><stop offset="0" stop-color="#fff6d5" /><stop offset=".6" stop-color="#f5c451" /><stop offset="1" stop-color="#ff8a3d" /></radialGradient></defs>
      <g v-for="pl in PLANETS" :key="pl.k" style="cursor: pointer" @click="selP = pl.k">
        <ellipse v-if="pl.k === 'saturn'" :cx="pos(pl).x" :cy="pos(pl).y" :rx="pl.r * 1.9" :ry="pl.r * 0.6" fill="none" stroke="#e8d48a" stroke-width="1.5" />
        <circle :cx="pos(pl).x" :cy="pos(pl).y" :r="pl.r + 6" fill="transparent" />
        <circle :cx="pos(pl).x" :cy="pos(pl).y" :r="pl.r" :fill="pl.c" :stroke="selP === pl.k ? '#fff' : 'none'" stroke-width="2" />
      </g>
      <text x="20" y="30" class="ax" style="fill:#f5c451">{{ $t('sims.orbit.years', { y: nf(years) }) }}</text>
      <text x="20" y="420" class="ax" style="fill:#a9a6d6">{{ $t('sims.orbit.scaleNote') }}</text>
    </svg>
    <svg v-else viewBox="0 0 760 440" class="sim-svg">
      <circle v-for="(s, i) in stars" :key="'s' + i" :cx="s[0]" :cy="s[1]" r="1" fill="#fff" opacity=".5" />
      <polygon v-for="(sec, i) in sectors" :key="'sec' + i" :points="sec.pts" :fill="i % 2 ? '#62b6ff' : '#f5c451'" fill-opacity=".18" />
      <polyline v-if="trail.length > 1" :points="trail.join(' ')" fill="none" stroke="#62b6ff" stroke-opacity=".5" stroke-width="2" />
      <circle :cx="CX" :cy="CY" r="26" fill="url(#sunG)" />
      <defs><radialGradient id="sunG"><stop offset="0" stop-color="#fff6d5" /><stop offset=".6" stop-color="#f5c451" /><stop offset="1" stop-color="#ff8a3d" /></radialGradient></defs>
      <line v-if="vec" :x1="P.x" :y1="P.y" :x2="P.x + V.x * 0.35" :y2="P.y + V.y * 0.35" stroke="#5be39b" stroke-width="3" />
      <line v-if="vec" :x1="P.x" :y1="P.y" :x2="P.x + Fd.x * 40" :y2="P.y + Fd.y * 40" stroke="#ff6b81" stroke-width="3" />
      <circle :cx="P.x" :cy="P.y" r="9" fill="#62b6ff" stroke="#fff" stroke-width="2" />
      <text x="20" y="30" class="ax" style="fill:#5be39b">v = {{ nf(speed * 0.25) }} km/s</text>
      <text x="20" y="50" class="ax" style="fill:#ff6b81">F ~ 1/r² · r = {{ nf(r / 150) }} AU</text>
      <text v-if="escaped" x="380" y="40" text-anchor="middle" class="esc">{{ $t('sims.orbit.escaped') }}</text>
    </svg>
    <template #controls>
      <template v-if="mode === 'sys'">
        <div class="ptab thin-scroll q-mb-md">
          <table>
            <thead><tr><th>{{ $t('sims.orbit.planet') }}</th><th>a, AU</th><th>T, {{ $t('sims.orbit.yr') }}</th><th>T² / a³</th><th>Ø (⊕ = 1)</th></tr></thead>
            <tbody>
              <tr v-for="pl in PLANETS" :key="pl.k" :class="{ on: selP === pl.k }" @click="selP = pl.k">
                <td><span class="pd" :style="{ background: pl.c }" />{{ $t('sims.orbit.planets.' + pl.k) }}</td>
                <td>{{ nf(pl.a) }}</td><td>{{ nf(pl.T) }}</td><td class="text-gold">{{ nf(pl.T * pl.T / pl.a ** 3) }}</td><td>{{ nf(pl.d) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="sim-controls">
          <div class="ctl"><div class="ctl-label">{{ $t('sims.orbit.speed') }} <b>{{ nf(rate) }} {{ $t('sims.orbit.yr') }}/s</b></div><q-slider v-model="rate" :min="0.1" :max="20" :step="0.1" color="warning" /></div>
          <div class="text-soft">{{ $t('sims.orbit.keplerNote') }}</div>
        </div>
      </template>
      <template v-else>
      <div class="row justify-center q-gutter-md q-mb-md">
        <div class="readout formula" style="font-size:1.15rem">F = G · M · m / r²</div>
        <div class="readout text-soft">{{ $t('sims.orbit.kepler') }}</div>
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">{{ $t('sims.orbit.v0') }} <b>{{ nf(v0 * 0.25) }} km/s</b></div><q-slider v-model="v0" :min="60" :max="190" :step="5" color="positive" @change="launch" /></div>
        <q-btn unelevated rounded color="primary" text-color="dark" no-caps icon="radio_button_unchecked" :label="$t('sims.orbit.circular')" @click="v0 = 120; launch()" />
        <q-btn outline rounded color="grey-4" no-caps icon="rocket_launch" :label="$t('sims.orbit.launch')" @click="launch" />
        <q-toggle v-model="areas" color="warning" :label="$t('sims.orbit.areas')" />
      </div>
      </template>
      <div class="row justify-center q-mt-sm"><VectorToggle /></div>
    </template>
  </SimFrame>
</template>

<script setup>
import VectorToggle from 'components/ui/VectorToggle.vue'
import { useVectors } from 'src/composables/vectors'
import { useReport } from 'src/composables/report'
import { ref, reactive, computed, onMounted, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
const vec = useVectors()

const { locale } = useI18n()
const nf = val => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 2 }).format(val)
const CX = 380; const CY = 220; const R0 = 150; const GM = 120 * 120 * R0
const v0 = ref(140); const areas = ref(true); const escaped = ref(false)
const P = reactive({ x: CX + R0, y: CY }); const V = reactive({ x: 0, y: -140 })
const trail = ref([]); const sectors = ref([])
let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }
const stars = Array.from({ length: 60 }, () => [rnd() * 760, rnd() * 440])
const r = computed(() => Math.hypot(P.x - CX, P.y - CY))
const speed = computed(() => Math.hypot(V.x, V.y))
const Fd = computed(() => { const d = r.value; const f = Math.min(2.5, (GM / (d * d)) / 100); return { x: ((CX - P.x) / d) * f, y: ((CY - P.y) / d) * f } })
// данни за планетите: голяма полуос a (AU), период T (години), диаметър спрямо Земята
const PLANETS = [
  { k: 'mercury', a: 0.387, T: 0.241, d: 0.38, c: '#b8a99a', r: 3 },
  { k: 'venus', a: 0.723, T: 0.615, d: 0.95, c: '#e8c27a', r: 5 },
  { k: 'earth', a: 1, T: 1, d: 1, c: '#62b6ff', r: 5 },
  { k: 'mars', a: 1.524, T: 1.881, d: 0.53, c: '#ff6b4a', r: 4 },
  { k: 'jupiter', a: 5.203, T: 11.86, d: 11.2, c: '#e0b080', r: 10 },
  { k: 'saturn', a: 9.537, T: 29.45, d: 9.45, c: '#e8d48a', r: 8 },
  { k: 'uranus', a: 19.19, T: 84.02, d: 4.01, c: '#9ee8f0', r: 6 },
  { k: 'neptune', a: 30.07, T: 164.8, d: 3.88, c: '#5b7cff', r: 6 }
]
const mode = ref('one'); const selP = ref('earth'); const rate = ref(1); const years = ref(0)
const orbR = a => 26 + 34 * Math.sqrt(a)
const pos = pl => { const th = (2 * Math.PI * years.value) / pl.T + pl.a * 2; return { x: CX + orbR(pl.a) * Math.cos(th), y: CY - orbR(pl.a) * Math.sin(th) } }
useReport('OrbitSim', () => ({ escaped: escaped.value, mode: mode.value, v0: v0.value, years: Math.floor(years.value) }))
function launch () { P.x = CX + R0; P.y = CY; V.x = 0; V.y = -v0.value; trail.value = []; sectors.value = []; escaped.value = false; secStart = null; frame = 0 }
let raf = 0; let last = 0; let frame = 0; let secStart = null
function acc (x, y) { const dx = CX - x; const dy = CY - y; const d2 = dx * dx + dy * dy; const d = Math.sqrt(d2); const a = GM / d2; return { ax: (a * dx) / d, ay: (a * dy) / d } }
function loop (now) {
  const dt = Math.min(0.03, (now - (last || now)) / 1000); last = now
  if (mode.value === 'sys') years.value += dt * rate.value
  if (mode.value === 'one' && !escaped.value) {
    for (let i = 0; i < 20; i++) {
      const h = dt / 20; const a1 = acc(P.x, P.y)
      P.x += V.x * h + 0.5 * a1.ax * h * h; P.y += V.y * h + 0.5 * a1.ay * h * h
      const a2 = acc(P.x, P.y); V.x += 0.5 * (a1.ax + a2.ax) * h; V.y += 0.5 * (a1.ay + a2.ay) * h
    }
    if (r.value < 28) { launch() }
    if (P.x < -60 || P.x > 820 || P.y < -60 || P.y > 500) escaped.value = true
    frame++
    if (frame % 2 === 0) trail.value = [...trail.value.slice(-400), `${P.x.toFixed(1)},${P.y.toFixed(1)}`]
    if (areas.value) {
      if (!secStart) secStart = { f: frame, pts: [`${CX},${CY}`] }
      if (frame % 3 === 0) secStart.pts.push(`${P.x.toFixed(1)},${P.y.toFixed(1)}`)
      if (frame - secStart.f >= 45) { sectors.value = [...sectors.value.slice(-9), { pts: secStart.pts.join(' ') }]; secStart = { f: frame, pts: [`${CX},${CY}`, `${P.x.toFixed(1)},${P.y.toFixed(1)}`] } }
    } else sectors.value = []
  }
  raf = requestAnimationFrame(loop)
}
function reset () { v0.value = 140; areas.value = true; launch() }
onMounted(() => { launch(); raf = requestAnimationFrame(loop) })
onBeforeUnmount(() => cancelAnimationFrame(raf))
</script>

<style scoped>
.ax { font-size: 13px; font-weight: 800; }
.ptab { overflow-x: auto; }
.ptab table { width: 100%; border-collapse: collapse; font-size: .9rem; }
.ptab th { text-align: right; color: var(--ink-soft); font-weight: 700; padding: 4px 8px; border-bottom: 1px solid var(--line); }
.ptab th:first-child, .ptab td:first-child { text-align: left; }
.ptab td { text-align: right; padding: 4px 8px; border-bottom: 1px solid rgba(255,255,255,.04); cursor: pointer; }
.ptab tr.on td { background: rgba(245,196,81,.1); color: var(--gold-hi); }
.pd { display: inline-block; width: 10px; height: 10px; border-radius: 50%; margin-right: 6px; vertical-align: middle; }
.esc { font-size: 18px; font-weight: 800; fill: #ff8fa0; }
</style>
