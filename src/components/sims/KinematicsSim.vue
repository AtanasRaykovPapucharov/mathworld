<template>
  <SimFrame :title="$t('sims.kinematics.title')" :hint="$t('sims.kinematics.hint')" @reset="reset">
    <svg viewBox="0 0 760 440" class="sim-svg">
      <!-- път -->
      <rect x="20" y="20" width="720" height="60" rx="10" fill="#2a2f55" />
      <line v-for="i in 11" :key="i" :x1="40 + (i - 1) * 68" y1="80" :x2="40 + (i - 1) * 68" y2="88" stroke="#a9a6d6" />
      <text v-for="i in 11" :key="'t' + i" :x="40 + (i - 1) * 68" y="102" text-anchor="middle" class="tk">{{ (i - 1) * 10 }}</text>
      <g :transform="`translate(${40 + clampX(xt) * 6.8}, 50)`">
        <rect x="-22" y="-14" width="44" height="22" rx="6" fill="#ffb86b" /><rect x="-12" y="-24" width="22" height="12" rx="4" fill="#ffb86b" />
        <circle cx="-12" cy="10" r="6" fill="#141731" /><circle cx="12" cy="10" r="6" fill="#141731" />
      </g>
      <!-- три графики -->
      <g v-for="(g, k) in graphs" :key="k" :transform="`translate(${30 + k * 245}, 130)`">
        <rect width="225" height="290" rx="10" fill="#1b1f3f" stroke="#3a3f73" />
        <text x="12" y="22" class="gt" :style="{ fill: g.col }">{{ g.name }}</text>
        <line x1="20" :y1="g.zero" x2="215" :y2="g.zero" stroke="#a9a6d6" stroke-opacity=".5" />
        <line x1="20" y1="35" x2="20" y2="280" stroke="#a9a6d6" stroke-opacity=".5" />
        <polyline :points="g.full" fill="none" :stroke="g.col" stroke-opacity=".25" stroke-width="2" />
        <polyline :points="g.live" fill="none" :stroke="g.col" stroke-width="3" />
        <text x="215" :y="g.zero + 16" text-anchor="end" class="tk">t, s</text>
      </g>
    </svg>
    <template #controls>
      <div class="row justify-center q-gutter-md q-mb-md">
        <div class="readout formula" style="font-size:1.05rem">x = x₀ + v₀t + at²/2 = {{ nf(xt) }} m</div>
        <div class="readout formula" style="font-size:1.05rem">v = v₀ + at = {{ nf(v0 + a * t) }} m/s</div>
        <div class="readout">t = <b class="q-ml-xs">{{ nf(t) }} s</b></div>
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label"><span><i class="sym">x₀</i></span> <b>{{ x0 }} m</b></div><q-slider v-model="x0" :min="0" :max="40" :step="5" color="warning" :disable="running" /></div>
        <div class="ctl"><div class="ctl-label"><span><i class="sym">v₀</i></span> <b>{{ v0 }} m/s</b></div><q-slider v-model="v0" :min="-10" :max="15" color="positive" :disable="running" /></div>
        <div class="ctl"><div class="ctl-label"><span><i class="sym">a</i></span> <b>{{ a }} m/s²</b></div><q-slider v-model="a" :min="-4" :max="4" :step="0.5" color="negative" :disable="running" /></div>
        <q-btn unelevated rounded no-caps color="primary" text-color="dark" :icon="running ? 'pause' : 'play_arrow'" :label="$t('sims.kinematics.go')" @click="toggle" />
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import { sfx } from 'src/composables/sound'

const { locale } = useI18n()
const nf = v => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 1 }).format(v)
const TMAX = 10
const x0 = ref(0); const v0 = ref(5); const a = ref(1); const t = ref(0); const running = ref(false)
const X = tt => x0.value + v0.value * tt + (a.value * tt * tt) / 2
const xt = computed(() => X(t.value))
const clampX = v => Math.max(-3, Math.min(103, v))
function curve (fn, lo, hi, until) {
  const pts = []
  for (let i = 0; i <= 100; i++) {
    const tt = (i / 100) * TMAX; if (tt > until + 1e-9) break
    const y = Math.max(lo, Math.min(hi, fn(tt)))
    pts.push(`${(20 + (tt / TMAX) * 195).toFixed(1)},${(280 - ((y - lo) / (hi - lo)) * 245).toFixed(1)}`)
  }
  return pts.join(' ')
}
const zeroY = (lo, hi) => 280 - ((0 - lo) / (hi - lo)) * 245
const graphs = computed(() => [
  { name: 'x(t), m', col: '#ffb86b', lo: -50, hi: 150, fn: X },
  { name: 'v(t), m/s', col: '#5be39b', lo: -30, hi: 30, fn: tt => v0.value + a.value * tt },
  { name: 'a(t), m/s²', col: '#ff6b81', lo: -5, hi: 5, fn: () => a.value }
].map(g => ({ ...g, zero: zeroY(g.lo, g.hi), full: curve(g.fn, g.lo, g.hi, TMAX), live: curve(g.fn, g.lo, g.hi, t.value) })))
let raf = 0; let last = 0
function step (now) {
  t.value = Math.min(TMAX, t.value + Math.max(0, Math.min(0.05, (now - last) / 1000))); last = now
  if (t.value < TMAX) raf = requestAnimationFrame(step); else { running.value = false; sfx('ding') }
}
function toggle () {
  if (running.value) { running.value = false; cancelAnimationFrame(raf); return }
  if (t.value >= TMAX) t.value = 0
  running.value = true; last = performance.now(); sfx('click'); raf = requestAnimationFrame(step)
}
function reset () { cancelAnimationFrame(raf); running.value = false; t.value = 0; x0.value = 0; v0.value = 5; a.value = 1 }
onBeforeUnmount(() => cancelAnimationFrame(raf))
</script>

<style scoped>.tk { font-size: 11px; fill: #a9a6d6; } .gt { font-size: 14px; font-weight: 800; }</style>
