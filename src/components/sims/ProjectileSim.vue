<template>
  <SimFrame :title="$t('sims.projectile.title')" :hint="$t('sims.projectile.hint')" @reset="reset">
    <svg viewBox="0 0 780 420" class="sim-svg">
      <rect x="0" :y="G" width="780" height="40" fill="#2a2f66" />
      <text v-for="m in [20, 40, 60, 80, 100]" :key="m" :x="X(m)" :y="G + 18" text-anchor="middle" class="ax">{{ m }} m</text>
      <!-- мишена -->
      <g :transform="`translate(${X(target)}, ${G})`">
        <rect x="-18" y="-10" width="36" height="10" :fill="hit ? '#5be39b' : '#ff6b81'" />
        <line x1="0" y1="-10" x2="0" y2="-60" stroke="#a9a6d6" stroke-width="2" />
        <path d="M0 -60 l26 8 l-26 8 z" :fill="hit ? '#5be39b' : '#ff6b81'" />
      </g>
      <polyline v-for="(tr, i) in trails" :key="i" :points="tr.pts" fill="none" :stroke="tr.c" stroke-width="2.5" :stroke-opacity="i === trails.length - 1 ? 1 : 0.3" stroke-dasharray="2 5" />
      <!-- топ -->
      <g :transform="`translate(${X(0)}, ${G})`">
        <rect x="-6" y="-14" width="56" height="18" rx="9" fill="#62b6ff" :transform="`rotate(${-angle})`" />
        <circle r="16" fill="#4a4f8a" stroke="#a9a6d6" stroke-width="3" />
      </g>
      <g v-if="ball">
        <circle :cx="X(ball.x)" :cy="Y(ball.y)" r="8" fill="#ffe7a3" />
        <line v-if="vec" :x1="X(ball.x)" :y1="Y(ball.y)" :x2="X(ball.x) + ball.vx * 3" :y2="Y(ball.y)" stroke="#3dd6c6" stroke-width="3" />
        <line v-if="vec" :x1="X(ball.x)" :y1="Y(ball.y)" :x2="X(ball.x)" :y2="Y(ball.y) - ball.vy * 3" stroke="#f5c451" stroke-width="3" />
      </g>
      <text v-if="hit" x="390" y="60" text-anchor="middle" class="hit pop-in">{{ $t('sims.projectile.hit') }}</text>
    </svg>
    <template #controls>
      <div class="row justify-center q-gutter-md q-mb-md">
        <div class="readout formula" style="font-size:1.15rem">R = v²·sin 2α / g = {{ nf(R) }} m</div>
        <div class="readout formula" style="font-size:1.05rem">H = {{ nf(Hmax) }} m · t = {{ nf(T) }} s</div>
        <div class="readout"><span style="color:#3dd6c6">vₓ</span>&nbsp;/&nbsp;<span style="color:#f5c451">v_y</span></div>
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">{{ $t('sims.projectile.angle') }} <b>{{ angle }}°</b></div><q-slider v-model="angle" :min="5" :max="85" color="primary" :disable="flying" /></div>
        <div class="ctl"><div class="ctl-label">{{ $t('sims.projectile.speed') }} <b>{{ v0 }} m/s</b></div><q-slider v-model="v0" :min="5" :max="30" color="info" :disable="flying" /></div>
        <q-btn unelevated rounded color="negative" no-caps icon="rocket_launch" :label="$t('sims.projectile.fire')" :disable="flying" @click="fire" />
        <q-btn flat rounded color="grey-5" no-caps icon="flag" :label="$t('sims.projectile.newTarget')" :disable="flying" @click="newTarget" />
      </div>
      <div class="row justify-center q-mt-sm"><VectorToggle /></div>
    </template>
  </SimFrame>
</template>

<script setup>
import VectorToggle from 'components/ui/VectorToggle.vue'
import { useVectors } from 'src/composables/vectors'
import { ref, computed, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import { sfx } from 'src/composables/sound'
const vec = useVectors()

const { locale } = useI18n()
const nf = val => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 1 }).format(val)
const G = 380; const SCALE = 6.6
const X = m => 50 + m * SCALE
const Y = m => G - m * SCALE
const angle = ref(45); const v0 = ref(20); const flying = ref(false); const ball = ref(null); const trails = ref([]); const target = ref(55); const hit = ref(false)
const COL = ['#ffe7a3', '#ff8fa0', '#9d8cff', '#3dd6c6']
const a = computed(() => (angle.value * Math.PI) / 180)
const R = computed(() => (v0.value ** 2 * Math.sin(2 * a.value)) / 10)
const Hmax = computed(() => (v0.value * Math.sin(a.value)) ** 2 / 20)
const T = computed(() => (2 * v0.value * Math.sin(a.value)) / 10)
let raf = 0
function fire () {
  flying.value = true; hit.value = false; sfx('whoosh')
  const tr = { c: COL[trails.value.length % COL.length], pts: `${X(0)},${G}` }
  trails.value = [...trails.value.slice(-3), tr]
  let t = 0; let last = performance.now()
  const vx = v0.value * Math.cos(a.value); const vy0 = v0.value * Math.sin(a.value)
  const step = now => {
    t += Math.min(0.04, (now - last) / 1000) * 1.3; last = now
    const x = vx * t; const y = vy0 * t - 5 * t * t
    if (y < 0 && t > 0.05) {
      const xl = vx * T.value
      ball.value = null; flying.value = false
      tr.pts += ` ${X(xl)},${G}`; trails.value = [...trails.value]
      hit.value = Math.abs(xl - target.value) <= 3; sfx(hit.value ? 'win' : 'land')
      return
    }
    ball.value = { x, y, vx, vy: vy0 - 10 * t }
    tr.pts += ` ${X(x).toFixed(1)},${Y(y).toFixed(1)}`; trails.value = [...trails.value]
    raf = requestAnimationFrame(step)
  }
  raf = requestAnimationFrame(step)
}
function newTarget () { target.value = 15 + Math.round(Math.random() * 70); hit.value = false }
function reset () { cancelAnimationFrame(raf); flying.value = false; ball.value = null; trails.value = []; angle.value = 45; v0.value = 20; hit.value = false }
onBeforeUnmount(() => cancelAnimationFrame(raf))
</script>

<style scoped>
.ax { font-size: 12px; fill: #a9a6d6; }
.hit { font-family: 'Philosopher', serif; font-size: 34px; font-weight: 700; fill: #5be39b; }
</style>
