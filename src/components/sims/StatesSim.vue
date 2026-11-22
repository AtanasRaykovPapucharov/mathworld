<template>
  <SimFrame :title="$t('sims.states.title')" :hint="$t('sims.states.hint')" @reset="reset">
    <svg viewBox="0 0 760 400" class="sim-svg">
      <rect x="40" y="40" width="360" height="320" rx="10" fill="rgba(255,255,255,.03)" stroke="#a9a6d6" stroke-width="2" />
      <circle v-for="(p, i) in parts" :key="i" :cx="p.x" :cy="p.y" r="8" :fill="COL[p.s]" :stroke="p.s === 0 ? '#cfe8ff' : 'none'" stroke-width="1.5" />
      <text x="220" y="30" text-anchor="middle" class="state" :style="{ fill: COL[phaseIdx] }">{{ si === 0 ? $t('sims.states.phase.' + phase) : $t('sims.states.phaseG.' + phase) + ' · ' + $t('sims.states.subs.' + S.k) }}</text>
      <!-- крива на нагряване -->
      <g transform="translate(450, 40)">
        <rect width="290" height="280" fill="rgba(255,255,255,.02)" />
        <line x1="0" y1="280" x2="290" y2="280" stroke="#a9a6d6" /><line x1="0" y1="0" x2="0" y2="280" stroke="#a9a6d6" />
        <line x1="0" :y1="ty(S.mp)" x2="290" :y2="ty(S.mp)" stroke="#62b6ff" stroke-dasharray="4 5" stroke-opacity=".5" />
        <line x1="0" :y1="ty(S.bp)" x2="290" :y2="ty(S.bp)" stroke="#ff8fa0" stroke-dasharray="4 5" stroke-opacity=".5" />
        <text x="-6" :y="ty(S.mp) + 4" text-anchor="end" class="ax">{{ S.mp }}°</text>
        <text x="-6" :y="ty(S.bp) + 4" text-anchor="end" class="ax">{{ S.bp }}°</text>
        <polyline :points="curve" fill="none" stroke="#ffb86b" stroke-width="3" />
        <circle :cx="Q * 2.9" :cy="ty(T)" r="8" fill="#fff" stroke="#ffb86b" stroke-width="3" />
        <text x="290" y="300" text-anchor="end" class="ax">{{ $t('sims.states.heat') }} →</text>
        <text x="6" y="-8" class="ax">T, °C</text>
      </g>
    </svg>
    <template #controls>
      <div class="row justify-center q-gutter-md q-mb-md">
        <div class="readout"><q-icon name="thermostat" color="warning" /> <b class="q-ml-xs">{{ Math.round(T) }} °C</b></div>
        <div class="readout text-soft">{{ si === 0 ? $t('sims.states.note.' + phase) : $t('sims.states.noteG.' + phase, { mp: S.mp, bp: S.bp }) }}</div>
      </div>
      <div class="row justify-center q-gutter-xs q-mb-md">
        <q-btn v-for="(s, i) in SUBS" :key="s.k" dense rounded unelevated no-caps class="q-px-sm" :color="si === i ? 'primary' : 'dark'" :text-color="si === i ? 'dark' : 'grey-4'"
          :label="`${$t('sims.states.subs.' + s.k)} (${s.mp}° / ${s.bp}°)`" @click="si = i" />
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">{{ $t('sims.states.heat') }} <b>{{ Q }} {{ $t('un.au') }}</b></div><q-slider v-model="Q" :min="0" :max="100" color="warning" /></div>
        <q-btn unelevated rounded color="warning" text-color="dark" no-caps :icon="auto ? 'pause' : 'local_fire_department'" :label="$t('sims.states.heatUp')" @click="toggle" />
        <q-btn outline rounded color="info" no-caps icon="ac_unit" :label="$t('sims.states.cool')" @click="Q = 0" />
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import SimFrame from 'components/ui/SimFrame.vue'

const COL = ['#cfe8ff', '#62b6ff', '#ffb0c0']
const N = 36
const Q = ref(5); const auto = ref(false)
// вещества: температура на топене и на кипене (°C, при нормално налягане)
const SUBS = [
  { k: 'water', mp: 0, bp: 100 }, { k: 'ethanol', mp: -114, bp: 78 }, { k: 'mercury', mp: -39, bp: 357 },
  { k: 'nitrogen', mp: -210, bp: -196 }, { k: 'oxygen', mp: -218, bp: -183 }, { k: 'salt', mp: 801, bp: 1465 },
  { k: 'iron', mp: 1538, bp: 2862 }, { k: 'gold', mp: 1064, bp: 2970 }, { k: 'tungsten', mp: 3422, bp: 5555 }
]
const si = ref(0); const S = computed(() => SUBS[si.value])
const span = computed(() => { const D = S.value.bp - S.value.mp; return { lo: S.value.mp - 0.4 * D, hi: S.value.bp + 0.5 * D } })
// крива на нагряване: Q → T и дял на прехода
function curveAt (q) {
  const { mp, bp } = S.value; const { lo, hi } = span.value
  if (q < 10) return { T: lo + ((mp - lo) * q) / 10, a: 0, f: 0 }
  if (q < 30) return { T: mp, a: 0, f: (q - 10) / 20 }
  if (q < 60) return { T: mp + ((q - 30) * (bp - mp)) / 30, a: 1, f: 0 }
  if (q < 85) return { T: bp, a: 1, f: (q - 60) / 25 }
  return { T: bp + ((q - 85) * (hi - bp)) / 15, a: 2, f: 0 }
}
// за движението на частиците, „еквивалентна“ температура в скалата на водата
const Tw = computed(() => -40 + ((T.value - span.value.lo) / (span.value.hi - span.value.lo)) * 190)
const st = computed(() => curveAt(Q.value))
const T = computed(() => st.value.T)
const phase = computed(() => { const q = Q.value; return q < 10 ? 'solid' : q < 30 ? 'melting' : q < 60 ? 'liquid' : q < 85 ? 'boiling' : 'gas' })
const phaseIdx = computed(() => ({ solid: 0, melting: 0, liquid: 1, boiling: 1, gas: 2 })[phase.value])
const ty = t => 280 - ((t - span.value.lo) / (span.value.hi - span.value.lo)) * 280
const curve = computed(() => { const p = []; for (let q = 0; q <= 100; q += 1) p.push(`${q * 2.9},${ty(curveAt(q).T).toFixed(1)}`); return p.join(' ') })

function stateOf (i) {
  const { a, f } = st.value
  return a === 0 ? (i < Math.round(N * (1 - f)) ? 0 : 1) : a === 1 ? (i < Math.round(N * (1 - f)) ? 1 : 2) : 2
}
const parts = ref(Array.from({ length: N }, (_, i) => ({ x: 130 + (i % 6) * 26, y: 340 - Math.floor(i / 6) * 26, vx: 0, vy: 0, s: 0 })))
let raf = 0; let t = 0; let autoT = 0
function step () {
  t += 1
  if (auto.value && ++autoT % 6 === 0) { Q.value = Math.min(100, Q.value + 1); if (Q.value >= 100) auto.value = false }
  const Tk = Tw.value + 273
  const P = parts.value
  const nLiq = P.filter((p, i) => stateOf(i) === 1).length
  const liqTop = 360 - Math.ceil(nLiq / 12) * 22 - 14
  P.forEach((p, i) => {
    p.s = stateOf(i)
    if (p.s === 0) {
      const amp = 0.6 + ((T.value + 40) / 40) * 1.8
      const tx = 154 + (i % 6) * 22 + Math.sin(t * 0.7 + i) * amp; const tyy = 340 - Math.floor(i / 6) * 22 + Math.cos(t * 0.9 + i * 2) * amp
      p.x += (tx - p.x) * 0.15; p.y += (tyy - p.y) * 0.15; p.vx = 0; p.vy = 0
      return
    }
    const sp = p.s === 1 ? 1.2 * Math.sqrt(Tk / 300) : 3.2 * Math.sqrt(Tk / 373)
    p.vx += (Math.random() - 0.5) * sp * 0.6; p.vy += (Math.random() - 0.5) * sp * 0.6
    if (p.s === 1) { p.vy += 0.12; if (p.y < liqTop) p.vy += 0.6 }
    const v = Math.hypot(p.vx, p.vy) || 1
    if (p.s === 2 || v > sp * 1.5) { p.vx *= sp / v; p.vy *= sp / v }
    p.x += p.vx; p.y += p.vy
    if (p.x < 50) { p.x = 50; p.vx = Math.abs(p.vx) } if (p.x > 390) { p.x = 390; p.vx = -Math.abs(p.vx) }
    if (p.y < 50) { p.y = 50; p.vy = Math.abs(p.vy) } if (p.y > 350) { p.y = 350; p.vy = -Math.abs(p.vy) * 0.6 }
  })
  for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
    const a = P[i]; const b = P[j]; if (a.s === 0 && b.s === 0) continue
    const dx = b.x - a.x; const dy = b.y - a.y; const d = Math.hypot(dx, dy)
    if (d > 0 && d < 17) { const k = (17 - d) / 2 / d; if (a.s) { a.x -= dx * k; a.y -= dy * k } if (b.s) { b.x += dx * k; b.y += dy * k } }
  }
  parts.value = [...P]
  raf = requestAnimationFrame(step)
}
function toggle () { auto.value = !auto.value; if (Q.value >= 100) Q.value = 0 }
function reset () { Q.value = 5; auto.value = false }
onMounted(() => { raf = requestAnimationFrame(step) })
onBeforeUnmount(() => cancelAnimationFrame(raf))
</script>

<style scoped>
.state { font-family: 'Philosopher', serif; font-size: 20px; font-weight: 700; }
.ax { font-size: 12px; fill: #a9a6d6; }
</style>
