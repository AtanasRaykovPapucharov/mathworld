<template>
  <SimFrame :title="$t('sims.robot.title')" :hint="$t('sims.robot.hint')" @reset="reset">
    <svg viewBox="0 0 700 420" class="sim-svg">
      <path :d="trackD" fill="none" stroke="#2a2e5c" stroke-width="34" stroke-linejoin="round" />
      <path :d="trackD" fill="none" stroke="#f4f2ff" stroke-width="5" stroke-linejoin="round" />
      <path :d="`M${START.x} ${START.y - 22} V${START.y + 22}`" stroke="#7fe0a8" stroke-width="4" stroke-dasharray="4 4" />
      <polyline :points="trail" fill="none" stroke="#ff9f5a" stroke-width="2" stroke-opacity=".7" />
      <g :transform="`translate(${bot.x} ${bot.y}) rotate(${(bot.th * 180) / Math.PI})`">
        <rect x="-16" y="-11" width="30" height="22" rx="5" fill="#62b6ff" />
        <rect x="-12" y="-15" width="10" height="5" rx="2" fill="#141731" /><rect x="-12" y="10" width="10" height="5" rx="2" fill="#141731" />
        <circle :cx="LOOK" cy="0" r="4" :fill="Math.abs(err) < 4 ? '#7fe0a8' : '#ff6b81'" />
        <line x1="14" y1="0" :x2="LOOK" y2="0" stroke="#c9cbe6" />
      </g>
      <!-- графика на грешката -->
      <g transform="translate(470 300)">
        <rect width="215" height="105" rx="8" fill="#0b0d22" fill-opacity=".7" />
        <line x1="8" y1="52" x2="208" y2="52" stroke="#4a4f8a" />
        <polyline :points="errLine" fill="none" stroke="#ff6b81" stroke-width="1.6" />
        <text x="10" y="16" class="lbl tiny">{{ $t('sims.robot.error') }}</text>
      </g>
      <text x="16" y="28" class="lbl">{{ $t('sims.robot.laps', { n: laps }) }} · {{ $t('sims.robot.off', { n: offs }) }}</text>
      <text v-if="banner" x="350" y="215" text-anchor="middle" class="banner">{{ banner }}</text>
    </svg>
    <template #controls>
      <div class="row justify-center q-gutter-md q-mb-md">
        <div class="readout">ω = K<sub>p</sub>·e + K<sub>d</sub>·Δe/Δt</div>
        <div class="readout">{{ $t('sims.robot.mean') }}: <b>{{ fx(meanErr, 1) }} px</b></div>
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">K<sub>p</sub> <b>{{ fx(kp, 2) }}</b></div><q-slider v-model="kp" :min="0" :max="1" :step="0.05" color="amber" /></div>
        <div class="ctl"><div class="ctl-label">K<sub>d</sub> <b>{{ fx(kd, 3) }}</b></div><q-slider v-model="kd" :min="0" :max="0.05" :step="0.005" color="teal" /></div>
        <div class="ctl"><div class="ctl-label">{{ $t('sims.robot.speed') }} <b>{{ speed }} px/s</b></div><q-slider v-model="speed" :min="80" :max="260" :step="10" color="primary" /></div>
        <q-btn unelevated rounded no-caps color="primary" text-color="dark" :icon="running ? 'pause' : 'play_arrow'" :label="running ? $t('sims.robot.pause') : $t('sims.robot.go')" @click="running = !running" />
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { useNum } from 'src/composables/num'
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import { sfx } from 'src/composables/sound'
import { useReport } from 'src/composables/report'
const { fx } = useNum()

// Робот, който следва линия: датчикът отпред мери колко е встрани от линията (грешката e).
// Регулаторът завива с ω = Kp·e + Kd·Δe/Δt (най-много 4 rad/s). Малко Kp, роботът изостава на завоите;
// твърде голямо при висока скорост, лъкатуши заради закъснението и излиза; Kd „успокоява“ трептенето.
const { t } = useI18n()
const LOOK = 26
// пистата: затворена „боб“ крива
const PTS = []
for (let i = 0; i < 480; i++) {
  const u = (i / 480) * Math.PI * 2
  const r = 1 + 0.18 * Math.sin(2 * u) + 0.12 * Math.cos(3 * u)
  PTS.push({ x: 340 + 250 * r * Math.cos(u), y: 210 + 150 * r * Math.sin(u) })
}
const trackD = 'M' + PTS.map(p => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' L') + ' Z'
const START = PTS[0]
const kp = ref(0.1); const kd = ref(0); const speed = ref(120); const running = ref(false)
const bot = ref({ x: START.x, y: START.y, th: Math.PI / 2 }); const err = ref(0)
const trail = ref(''); const errHist = ref([]); const laps = ref(0); const offs = ref(0); const banner = ref('')
let trailPts = []; let idx = 0; let progress = 0; let errSum = 0; let errN = 0
const meanErr = computed(() => (errN ? errSum / errN : 0) + 0 * laps.value)
const records = ref({ lap: false, fast: false, pd: false })
// знакова дистанция от точката на датчика до линията (+ вляво от посоката на пистата)
function signedDist (x, y) {
  let best = 1e9; let bi = idx
  for (let k = -40; k <= 40; k++) { const j = (idx + k + PTS.length) % PTS.length; const d = (PTS[j].x - x) ** 2 + (PTS[j].y - y) ** 2; if (d < best) { best = d; bi = j } }
  idx = bi; const a = PTS[bi]; const b = PTS[(bi + 1) % PTS.length]
  const tx = b.x - a.x; const ty = b.y - a.y; const L = Math.hypot(tx, ty)
  return { d: ((x - a.x) * ty - (y - a.y) * tx) / L, i: bi }
}
function restart (msg) {
  bot.value = { x: START.x, y: START.y, th: Math.PI / 2 }; idx = 0; progress = 0; buf = []; trailPts = []; errSum = 0; errN = 0
  if (msg) { banner.value = msg; setTimeout(() => { banner.value = '' }, 1400) }
}
let raf = 0; let last = 0; let accT = 0; const H = 1 / 240; const DELAY_N = Math.round(0.06 / H); const WMAX = 4; let buf = []
function frame (now) {
  const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now
  if (running.value) {
    accT += dt
    while (accT >= H) {
      accT -= H; const b = bot.value
      const sx = b.x + Math.cos(b.th) * LOOK; const sy = b.y + Math.sin(b.th) * LOOK
      const { d: dTrue, i } = signedDist(sx, sy); err.value = dTrue
      // датчикът и моторите реагират със закъснение 0,06 s, затова голямото Kp може да разклати робота
      buf.push(dTrue); if (buf.length > DELAY_N + 2) buf.shift()
      const d = buf.length > DELAY_N ? buf[buf.length - 1 - DELAY_N] : 0
      const dPrev = buf.length > DELAY_N + 1 ? buf[buf.length - 2 - DELAY_N] : d
      const omega = Math.max(-WMAX, Math.min(WMAX, kp.value * d + kd.value * (d - dPrev) / H))
      b.th += omega * H; b.x += Math.cos(b.th) * speed.value * H; b.y += Math.sin(b.th) * speed.value * H
      const step = (i - (progress % PTS.length) + PTS.length) % PTS.length
      if (step < 40) progress += step
      errSum += Math.abs(dTrue); errN++
      if (Math.abs(dTrue) > 30) { offs.value++; sfx('error'); restart(t('sims.robot.offTrack')); break }
      if (progress >= PTS.length) {
        laps.value++; progress -= PTS.length; sfx('success')
        records.value.lap = true
        if (speed.value >= 240) records.value.fast = true
        if (kd.value > 0 && speed.value >= 160 && errSum / errN < 3) records.value.pd = true
        banner.value = t('sims.robot.lapDone'); setTimeout(() => { banner.value = '' }, 1200)
        errSum = 0; errN = 0
      }
    }
    trailPts.push(`${bot.value.x.toFixed(1)},${bot.value.y.toFixed(1)}`); if (trailPts.length > 260) trailPts.shift()
    trail.value = trailPts.join(' ')
    errHist.value = [...errHist.value.slice(-199), err.value]
    bot.value = { ...bot.value }
  }
  raf = requestAnimationFrame(frame)
}
const errLine = computed(() => errHist.value.map((e, i) => `${8 + i},${(52 - Math.max(-45, Math.min(45, e)) * 1.4).toFixed(1)}`).join(' '))
onMounted(() => { raf = requestAnimationFrame(frame) })
onBeforeUnmount(() => cancelAnimationFrame(raf))
function reset () { running.value = false; kp.value = 0.1; kd.value = 0; speed.value = 120; laps.value = 0; offs.value = 0; errHist.value = []; restart() }
useReport('RobotSim', () => ({ ...records.value }))
</script>

<style scoped>
.tiny { font-size: 10px; }
.banner { font-size: 26px; font-weight: 800; fill: #ffe7a3; paint-order: stroke; stroke: #141731; stroke-width: 4px; }
</style>
