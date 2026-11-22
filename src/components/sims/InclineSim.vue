<template>
  <SimFrame :title="$t('sims.incline.title')" :hint="$t('sims.incline.hint')" @reset="reset">
    <svg viewBox="0 0 700 420" class="sim-svg">
      <!-- наклонената плоскост: от горе вляво надолу вдясно, дължина L метра -->
      <polygon :points="`${P0.x},${P0.y} ${P1.x},${P1.y} ${P0.x},${P1.y}`" fill="#3b3f78" fill-opacity=".55" stroke="#8a8fd0" stroke-width="2" />
      <path :d="angleArc" fill="none" stroke="#f5c451" stroke-width="2" />
      <text :x="P1.x - 78" :y="P1.y - 10" class="lbl" style="fill:#f5c451">α = {{ deg }}°</text>
      <!-- звънчетата -->
      <g v-for="(b, i) in bells" :key="'b' + i">
        <line :x1="along(b).x" :y1="along(b).y" :x2="along(b).x + 14 * Math.sin(rad)" :y2="along(b).y - 14 * Math.cos(rad) - 22" stroke="#c9cbe6" />
        <text :x="along(b).x + 14 * Math.sin(rad)" :y="along(b).y - 14 * Math.cos(rad) - 22" text-anchor="middle" class="bell" :class="{ rang: rang[i] }">🔔</text>
        <text :x="along(b).x" :y="along(b).y + 22" text-anchor="middle" class="lbl tiny">{{ fmt(b) }} m</text>
      </g>
      <!-- тялото -->
      <g :transform="`translate(${body.x} ${body.y}) rotate(${deg})`">
        <circle v-if="shape === 'ball'" cx="0" cy="-14" r="14" fill="#ffe7a3" />
        <line v-if="shape === 'ball'" x1="0" y1="-14" :x2="14 * Math.cos(spin)" :y2="-14 + 14 * Math.sin(spin)" stroke="#141731" stroke-width="2" />
        <rect v-else x="-16" y="-28" width="32" height="28" rx="4" fill="#62b6ff" />
      </g>
      <!-- графика v(t) -->
      <g transform="translate(440 196)">
        <rect x="0" y="0" width="240" height="160" rx="10" fill="#0b0d22" fill-opacity=".6" />
        <line x1="30" y1="135" x2="230" y2="135" stroke="#6f73b8" /><line x1="30" y1="12" x2="30" y2="135" stroke="#6f73b8" />
        <text x="226" y="152" text-anchor="end" class="lbl tiny">t, s</text><text x="6" y="14" class="lbl tiny">v, m/s</text>
        <polyline v-for="(tr, i) in traces" :key="i" :points="tr.pts" fill="none" :stroke="tr.color" stroke-width="2" :stroke-opacity="i === traces.length - 1 ? 1 : 0.45" />
        <text x="130" y="28" text-anchor="middle" class="lbl small" style="fill:#ffe7a3">a = Δv / Δt</text>
      </g>
    </svg>
    <template #controls>
      <div class="row justify-center q-gutter-md q-mb-md">
        <div class="readout">a = <b>{{ fmt(acc) }} m/s²</b></div>
        <div class="readout">v = <b>{{ fmt(vNow) }} m/s</b> · t = <b>{{ fmt(tNow) }} s</b></div>
        <div v-if="acc === 0" class="readout text-orange-3">{{ $t('sims.incline.stuck') }}</div>
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">{{ $t('sims.incline.angle') }} <b>{{ deg }}°</b></div><q-slider v-model="deg" :min="5" :max="45" :step="5" markers color="amber" :disable="running" /></div>
        <div class="ctl"><div class="ctl-label">{{ $t('sims.incline.body') }}</div>
          <q-btn-toggle v-model="shape" dense rounded unelevated no-caps toggle-color="primary" toggle-text-color="dark" color="grey-10" text-color="grey-4" :disable="running"
            :options="[{ label: $t('sims.incline.block'), value: 'block' }, { label: $t('sims.incline.ballBody'), value: 'ball' }]" />
        </div>
        <div class="ctl"><div class="ctl-label">{{ $t('sims.incline.friction') }} μ = <b>{{ fmt(mu) }}</b></div><q-slider v-model="mu" :min="0" :max="0.5" :step="0.05" color="red-4" :disable="running || shape === 'ball'" /></div>
        <q-toggle v-model="galileo" color="amber" :label="$t('sims.incline.galileo')" :disable="running" />
        <q-btn unelevated rounded no-caps color="primary" text-color="dark" icon="play_arrow" :label="$t('sims.incline.go')" :disable="running || acc === 0" @click="go" />
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import { sfx } from 'src/composables/sound'
import { useReport } from 'src/composables/report'

// Закон за ускорението: по наклонена плоскост тялото се движи равноускорително, a = Δv/Δt = const.
// Кубче без триене: a = g·sin α; с триене: a = g(sin α − μ·cos α); търкаляща се топка: a = 5/7·g·sin α.
// Звънчетата на Галилей са на разстояния 1 : 4 : 9 : 16, тогава звънят през равни интервали от време.
const { locale } = useI18n()
const G = 9.8; const L = 8 // дължина на плоскостта, m
const deg = ref(20); const shape = ref('block'); const mu = ref(0); const galileo = ref(true)
const rad = computed(() => (deg.value * Math.PI) / 180)
const PX = 52 // пиксела за метър по плоскостта
const P0 = computed(() => ({ x: 40, y: 380 - L * PX * Math.sin(rad.value) }))
const P1 = computed(() => ({ x: 40 + L * PX * Math.cos(rad.value), y: 380 }))
const along = s => ({ x: P0.value.x + s * PX * Math.cos(rad.value), y: P0.value.y + s * PX * Math.sin(rad.value) })
const angleArc = computed(() => { const r = 70; const x = P1.value.x; const y = P1.value.y; return `M${x - r} ${y} A${r} ${r} 0 0 1 ${x - r * Math.cos(rad.value)} ${y - r * Math.sin(rad.value)}` })
const acc = computed(() => {
  const s = Math.sin(rad.value); const c = Math.cos(rad.value)
  if (shape.value === 'ball') return Math.round((5 / 7) * G * s * 100) / 100
  const a = G * (s - mu.value * c)
  return a > 0.01 ? Math.round(a * 100) / 100 : 0 // статичното триене задържа кубчето
})
const bells = computed(() => (galileo.value ? [0.5, 2, 4.5, 8] : [2, 4, 6, 8]))
const rang = ref([false, false, false, false])
const fmt = n => { const s = Math.abs(n - Math.round(n)) < 1e-9 ? String(Math.round(n)) : n.toFixed(2).replace(/0$/, ''); return locale.value === 'en' ? s : s.replace('.', ',') }
const sNow = ref(0); const tNow = ref(0); const running = ref(false); const traces = ref([]); const ringTimes = ref([])
const vNow = computed(() => acc.value * tNow.value)
const spin = computed(() => sNow.value / 0.27)
const body = computed(() => along(sNow.value))
const seen = ref({ galileo: false, steep: false, ball: false, block: false })
let raf = 0; let last = 0; let pts = []
const gxy = (t, v) => `${(30 + t * 38).toFixed(1)},${(135 - v * 12).toFixed(1)}`
function go () {
  sNow.value = 0; tNow.value = 0; running.value = true; rang.value = [false, false, false, false]; ringTimes.value = []; last = 0; pts = [gxy(0, 0)]
  traces.value = [...traces.value.slice(-3), { pts: pts.join(' '), color: shape.value === 'ball' ? '#ffe7a3' : '#62b6ff' }]
  raf = requestAnimationFrame(frame)
}
function frame (now) {
  const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now
  tNow.value += dt
  sNow.value = Math.min(L, (acc.value * tNow.value * tNow.value) / 2)
  bells.value.forEach((b, i) => { if (!rang.value[i] && sNow.value >= b) { rang.value[i] = true; ringTimes.value.push(tNow.value); sfx('ding') } })
  pts.push(gxy(tNow.value, vNow.value))
  traces.value[traces.value.length - 1] = { ...traces.value[traces.value.length - 1], pts: pts.join(' ') }
  if (sNow.value >= L) {
    running.value = false
    if (galileo.value) seen.value.galileo = true
    if (deg.value >= 40) seen.value.steep = true
    seen.value[shape.value] = true
    return
  }
  raf = requestAnimationFrame(frame)
}
onBeforeUnmount(() => cancelAnimationFrame(raf))
function reset () { cancelAnimationFrame(raf); running.value = false; deg.value = 20; shape.value = 'block'; mu.value = 0; galileo.value = true; sNow.value = 0; tNow.value = 0; traces.value = [] }
useReport('InclineSim', () => ({ ...seen.value }))
</script>

<style scoped>
.tiny { font-size: 10px; }
.small { font-size: 12px; }
.bell { font-size: 20px; transition: transform .2s; transform-box: fill-box; transform-origin: center; }
.bell.rang { animation: ring .6s ease-in-out; }
@keyframes ring { 25% { transform: rotate(-25deg); } 75% { transform: rotate(25deg); } }
</style>
