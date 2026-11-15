<template>
  <SimFrame :title="$t('sims.orbit.title')" :hint="$t('sims.orbit.hint')" @reset="reset">
    <svg viewBox="0 0 760 440" class="sim-svg">
      <circle v-for="(s, i) in stars" :key="'s' + i" :cx="s[0]" :cy="s[1]" r="1" fill="#fff" opacity=".5" />
      <polygon v-for="(sec, i) in sectors" :key="'sec' + i" :points="sec.pts" :fill="i % 2 ? '#62b6ff' : '#f5c451'" fill-opacity=".18" />
      <polyline v-if="trail.length > 1" :points="trail.join(' ')" fill="none" stroke="#62b6ff" stroke-opacity=".5" stroke-width="2" />
      <circle :cx="CX" :cy="CY" r="26" fill="url(#sunG)" />
      <defs><radialGradient id="sunG"><stop offset="0" stop-color="#fff6d5" /><stop offset=".6" stop-color="#f5c451" /><stop offset="1" stop-color="#ff8a3d" /></radialGradient></defs>
      <line :x1="P.x" :y1="P.y" :x2="P.x + V.x * 0.35" :y2="P.y + V.y * 0.35" stroke="#5be39b" stroke-width="3" />
      <line :x1="P.x" :y1="P.y" :x2="P.x + Fd.x * 40" :y2="P.y + Fd.y * 40" stroke="#ff6b81" stroke-width="3" />
      <circle :cx="P.x" :cy="P.y" r="9" fill="#62b6ff" stroke="#fff" stroke-width="2" />
      <text x="20" y="30" class="ax" style="fill:#5be39b">v = {{ nf(speed * 0.25) }} km/s</text>
      <text x="20" y="50" class="ax" style="fill:#ff6b81">F ~ 1/r² · r = {{ nf(r / 150) }} AU</text>
      <text v-if="escaped" x="380" y="40" text-anchor="middle" class="esc">{{ $t('sims.orbit.escaped') }}</text>
    </svg>
    <template #controls>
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
  </SimFrame>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'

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
function launch () { P.x = CX + R0; P.y = CY; V.x = 0; V.y = -v0.value; trail.value = []; sectors.value = []; escaped.value = false; secStart = null; frame = 0 }
let raf = 0; let last = 0; let frame = 0; let secStart = null
function acc (x, y) { const dx = CX - x; const dy = CY - y; const d2 = dx * dx + dy * dy; const d = Math.sqrt(d2); const a = GM / d2; return { ax: (a * dx) / d, ay: (a * dy) / d } }
function loop (now) {
  const dt = Math.min(0.03, (now - (last || now)) / 1000); last = now
  if (!escaped.value) {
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
.esc { font-size: 18px; font-weight: 800; fill: #ff8fa0; }
</style>
