<template>
  <SimFrame :title="$t('sims.magnus.title')" :hint="$t('sims.magnus.hint')" @reset="reset">
    <svg viewBox="0 0 700 420" class="sim-svg">
      <!-- игрището (поглед отгоре) -->
      <rect x="0" y="0" width="700" height="420" fill="#1f5a36" />
      <rect v-for="k in 7" :key="k" :x="(k - 1) * 100" y="0" width="50" height="420" fill="#226040" />
      <line :x1="X(46)" y1="0" :x2="X(46)" y2="420" stroke="#e8f5e9" stroke-width="2" stroke-opacity=".8" />
      <rect :x="X(46) - 1" :y="Y(GOAL[0])" :width="X(48) - X(46)" :height="Y(GOAL[1]) - Y(GOAL[0])" fill="#e8f5e9" fill-opacity=".15" stroke="#fff" stroke-width="3" />
      <path :d="`M${X(46)} ${Y(9)} H${X(40.5)} V${Y(25)} H${X(46)}`" fill="none" stroke="#e8f5e9" stroke-opacity=".6" stroke-width="2" />
      <!-- стена от защитници -->
      <g v-for="k in 5" :key="'w' + k">
        <circle :cx="X(WALL_X)" :cy="Y(WALL[0] + 0.44 + (k - 1) * 0.88)" r="11" fill="#c0392b" stroke="#fff" stroke-width="1.5" />
      </g>
      <!-- вратар -->
      <circle :cx="X(45.3)" :cy="Y(17)" r="10" fill="#f5c451" stroke="#fff" stroke-width="1.5" />
      <!-- прав удар без въртене (за сравнение) -->
      <path v-if="aimPath" :d="aimPath" fill="none" stroke="#fff" stroke-opacity=".35" stroke-dasharray="6 6" stroke-width="2" />
      <!-- следа на топката -->
      <path v-for="(tr, i) in trails" :key="i" :d="tr.d" fill="none" :stroke="tr.goal ? '#7fe0a8' : '#ffe7a3'" :stroke-opacity="i === trails.length - 1 ? 0.95 : 0.3" stroke-width="2.5" />
      <!-- топката -->
      <g :transform="`translate(${X(ball.x)} ${Y(ball.y)}) rotate(${ball.rot})`">
        <circle r="8" fill="#fff" stroke="#222" stroke-width="1" />
        <path d="M-8 0 H8 M0 -8 V8" stroke="#222" stroke-width="1.2" />
      </g>
      <text v-if="result" x="350" y="40" text-anchor="middle" class="big" :style="{ fill: result === 'goal' ? '#7fe0a8' : '#ffb86b' }">{{ $t(`sims.magnus.r.${result}`) }}</text>
      <!-- малка схема: въртене и въздушен поток -->
      <g transform="translate(70 70)">
        <circle r="44" fill="#0b0d22" fill-opacity=".7" />
        <circle r="16" fill="#fff" />
        <path v-if="spin" :d="spin > 0 ? 'M-10 -12 A16 16 0 0 1 14 -8' : 'M10 -12 A16 16 0 0 0 -14 -8'" fill="none" stroke="#c0392b" stroke-width="3" marker-end="url(#mg-ar)" />
        <!-- по-бърз въздух → по-ниско налягане (по-дебела линия) -->
        <path d="M40 -26 H-40" stroke="#62b6ff" :stroke-width="spin < 0 ? 3.5 : spin > 0 ? 1 : 2" stroke-opacity=".85" />
        <path d="M40 26 H-40" stroke="#62b6ff" :stroke-width="spin > 0 ? 3.5 : spin < 0 ? 1 : 2" stroke-opacity=".85" />
        <path v-if="vec && spin" :d="spin > 0 ? 'M0 22 V38' : 'M0 -22 V-38'" stroke="#7fe0a8" stroke-width="3" marker-end="url(#mg-ar2)" />
        <text y="58" text-anchor="middle" class="lbl tiny">{{ $t('sims.magnus.force') }}</text>
      </g>
      <defs>
        <marker id="mg-ar" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L10 5 L0 10z" fill="#c0392b" /></marker>
        <marker id="mg-ar2" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L10 5 L0 10z" fill="#7fe0a8" /></marker>
      </defs>
    </svg>
    <template #controls>
      <div class="row justify-center q-gutter-md q-mb-md">
        <div class="readout">{{ $t('sims.magnus.shots') }}: <b>{{ shots }}</b> · {{ $t('sims.magnus.goals') }}: <b>{{ goals }}</b></div>
        <div class="readout">{{ $t('sims.magnus.curve') }}: <b>{{ fx(Math.abs(K * spin * speed), 1) }} m/s²</b></div>
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">{{ $t('sims.magnus.speed') }} <b>{{ speed }} m/s</b></div><q-slider v-model="speed" :min="15" :max="35" color="primary" :disable="flying" /></div>
        <div class="ctl"><div class="ctl-label">{{ $t('sims.magnus.aim') }} <b>{{ aim }}°</b></div><q-slider v-model="aim" :min="-30" :max="15" color="teal" :disable="flying" /></div>
        <div class="ctl"><div class="ctl-label">{{ $t('sims.magnus.spin') }} <b>{{ spin > 0 ? '↻' : spin < 0 ? '↺' : '' }} {{ Math.abs(spin) }} {{ $t('sims.magnus.rps') }}</b></div><q-slider v-model="spin" :min="-10" :max="10" markers color="red-4" :disable="flying" /></div>
        <q-btn rounded unelevated no-caps color="primary" text-color="dark" icon="sports_soccer" :label="$t('sims.magnus.kick')" :disable="flying" @click="kick" />
      </div>
      <div class="row justify-center q-mt-sm"><VectorToggle forces /></div>
    </template>
  </SimFrame>
</template>

<script setup>
import VectorToggle from 'components/ui/VectorToggle.vue'
import { useVectors } from 'src/composables/vectors'
import { useNum } from 'src/composables/num'
import { ref, computed, onBeforeUnmount } from 'vue'
import SimFrame from 'components/ui/SimFrame.vue'
import { sfx } from 'src/composables/sound'
import { useReport } from 'src/composables/report'
const vec = useVectors()
const { fx } = useNum()

// Ефект на Магнус: въртящата се топка завлича въздуха около себе си. От едната страна въздухът тече по-бързо,
// налягането там е по-ниско и топката завива. Поглед отгоре, метри; y расте надолу.
const K = 0.031 // странично ускорение ≈ K · обороти/s · скорост
const KD = 0.013 // въздушно съпротивление
const SC = 13; const X = x => 25 + x * SC; const Y = y => 15 + y * SC * 0.97
const START = { x: 6, y: 23 }; const WALL_X = 15.15; const WALL = [19.2, 23.6]; const GOAL = [13.3, 20.7]
const speed = ref(25); const aim = ref(-10); const spin = ref(0)
const ball = ref({ ...START, rot: 0 }); const flying = ref(false); const result = ref('')
const trails = ref([]); const shots = ref(0); const goals = ref(0); const goalTop = ref(false); const goalBottom = ref(false)
const aimPath = computed(() => {
  if (flying.value) return ''
  const a = (aim.value * Math.PI) / 180
  return `M${X(START.x)} ${Y(START.y)} L${X(START.x + 14 * Math.cos(a))} ${Y(START.y + 14 * Math.sin(a))}`
})
let raf = 0
function kick () {
  const a = (aim.value * Math.PI) / 180; const s = spin.value
  let x = START.x; let y = START.y; let vx = speed.value * Math.cos(a); let vy = speed.value * Math.sin(a)
  let d = `M${X(x).toFixed(1)} ${Y(y).toFixed(1)}`; let rot = 0; let last = performance.now()
  flying.value = true; result.value = ''; shots.value++; sfx('whoosh')
  const step = now => {
    let dt = Math.min(0.05, (now - last) / 1000); last = now
    let out = ''
    while (dt > 0 && !out) {
      const h = Math.min(0.004, dt); dt -= h
      const v = Math.hypot(vx, vy)
      const ax = -KD * v * vx - K * s * vy; const ay = -KD * v * vy + K * s * vx
      const px = x; vx += ax * h; vy += ay * h; x += vx * h; y += vy * h; rot += s * 360 * h
      if (px < WALL_X && x >= WALL_X && y > WALL[0] - 0.11 && y < WALL[1] + 0.11) out = 'wall'
      else if (x >= 46) out = y > GOAL[0] + 0.11 && y < GOAL[1] - 0.11 ? 'goal' : 'miss'
      else if (y < 0 || y > 30 || Math.hypot(vx, vy) < 3) out = 'miss'
    }
    d += `L${X(x).toFixed(1)} ${Y(y).toFixed(1)}`
    ball.value = { x, y, rot }
    const tr = trails.value.slice(-5); tr[tr.length - 1] = { d, goal: out === 'goal' }; trails.value = tr
    if (out) {
      flying.value = false; result.value = out
      if (out === 'goal') { goals.value++; if (s > 0) goalTop.value = true; if (s < 0) goalBottom.value = true; sfx('success') } else sfx('boing')
      setTimeout(() => { if (!flying.value) ball.value = { ...START, rot: 0 } }, 1400)
      return
    }
    raf = requestAnimationFrame(step)
  }
  trails.value = [...trails.value.slice(-4), { d, goal: false }]
  raf = requestAnimationFrame(step)
}
onBeforeUnmount(() => cancelAnimationFrame(raf))
function reset () { cancelAnimationFrame(raf); flying.value = false; result.value = ''; trails.value = []; ball.value = { ...START, rot: 0 }; speed.value = 25; aim.value = -10; spin.value = 0 }
useReport('MagnusSim', () => ({ shots: shots.value, goals: goals.value, top: goalTop.value, bottom: goalBottom.value }))
</script>

<style scoped>
.big { font-family: 'Philosopher', serif; font-size: 30px; font-weight: 700; }
.tiny { font-size: 10px; }
</style>
