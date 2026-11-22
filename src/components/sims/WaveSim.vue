<template>
  <SimFrame :title="$t('sims.wave.title')" :hint="$t('sims.wave.hint')" @reset="reset">
    <svg viewBox="0 0 760 360" class="sim-svg">
      <line x1="40" x2="720" y1="180" y2="180" stroke="#a9a6d6" stroke-dasharray="4 6" stroke-opacity=".4" />
      <rect x="20" :y="180 + y(0) - 30" width="24" height="60" rx="6" fill="#4a4f8a" />
      <rect v-if="mode === 'standing'" x="716" y="120" width="16" height="120" rx="4" fill="#4a4f8a" />
      <polyline :points="beads.map(b => `${b.x},${b.y}`).join(' ')" fill="none" stroke="#9d8cff" stroke-width="3" />
      <circle v-for="(b, i) in beads" :key="i" :cx="b.x" :cy="b.y" :r="i === 20 ? 8 : 5" :fill="i === 20 ? '#ff6b81' : '#d4ccff'" />
      <!-- дължина на вълната -->
      <g v-if="mode === 'travel' && lambdaPx < 640">
        <path :d="`M${crest} 70 V80 H${crest + lambdaPx} V70`" fill="none" stroke="#f5c451" stroke-width="2" />
        <text :x="crest + lambdaPx / 2" y="62" text-anchor="middle" class="lbl">λ = {{ nf(lambda) }} m</text>
      </g>
      <text x="40" y="340" class="ax">{{ mode === 'travel' ? $t('sims.wave.redNote') : $t('sims.wave.nodes') }}</text>
    </svg>
    <template #controls>
      <div class="row justify-center q-gutter-md q-mb-md">
        <div class="readout formula" style="font-size:1.2rem">λ = v / f = {{ nf(vel) }} m/s / {{ nf(f) }} Hz = {{ nf(lambda) }} m</div>
      </div>
      <div class="sim-controls">
        <q-btn-toggle v-model="mode" rounded unelevated no-caps toggle-color="primary" toggle-text-color="dark" color="dark" text-color="grey-4"
          :options="[{ label: $t('sims.wave.travel'), value: 'travel' }, { label: $t('sims.wave.standing'), value: 'standing' }]" @update:model-value="restart" />
        <div class="ctl"><div class="ctl-label">{{ $t('sims.wave.freq') }} f <b>{{ nf(f) }} Hz</b></div><q-slider v-model="f" :min="0.5" :max="3" :step="0.25" color="primary" /></div>
        <div class="ctl"><div class="ctl-label">{{ $t('sims.wave.amp') }} <b>{{ Math.round(A / PXM * 100) }} cm</b></div><q-slider v-model="A" :min="10" :max="70" color="secondary" /></div>
        <div class="ctl"><div class="ctl-label">{{ $t('sims.wave.speed') }} v <b>{{ nf(vel) }} m/s</b></div><q-slider v-model="vel" :min="1" :max="4" :step="0.5" color="accent" /></div>
        <q-toggle v-model="slow" color="warning" :label="$t('sims.wave.slow')" />
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'

const { locale } = useI18n()
const nf = val => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 2 }).format(val)
const PXM = 170 // px за 1 m
const mode = ref('travel'); const f = ref(1); const A = ref(40); const vel = ref(2); const slow = ref(false)
const t = ref(0)
const lambda = computed(() => vel.value / f.value)
const lambdaPx = computed(() => lambda.value * PXM)
const L = 680
function y (xPx) {
  const w = 2 * Math.PI * f.value; const k = (2 * Math.PI) / lambdaPx.value; const tt = t.value
  if (mode.value === 'travel') { if (xPx > vel.value * PXM * tt) return 0; return -A.value * Math.sin(w * tt - k * xPx) }
  // стояща вълна: падаща + отразена от закрепения край
  const kL = (2 * Math.PI) / lambdaPx.value
  return -A.value * (Math.sin(w * tt - kL * xPx) - Math.sin(w * tt + kL * xPx - 2 * kL * L))
}
const beads = computed(() => Array.from({ length: 41 }, (_, i) => { const xp = (i * L) / 40; return { x: 40 + xp, y: 180 + y(xp) } }))
const crest = computed(() => {
  const w = 2 * Math.PI * f.value; const k = (2 * Math.PI) / lambdaPx.value
  let x = (w * t.value - Math.PI / 2) / k; while (x > 40 + lambdaPx.value) x -= lambdaPx.value; while (x < 0) x += lambdaPx.value
  return 40 + x
})
let raf = 0
let last = 0
function loop (now) { const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now; t.value += dt * (slow.value ? 0.25 : 1); raf = requestAnimationFrame(loop) }
function restart () { t.value = 0 }
function reset () { f.value = 1; A.value = 40; vel.value = 2; mode.value = 'travel'; slow.value = false; t.value = 0 }
onMounted(() => { raf = requestAnimationFrame(loop) })
onBeforeUnmount(() => cancelAnimationFrame(raf))
</script>

<style scoped>
.lbl { font-size: 15px; font-weight: 800; fill: #f5c451; }
.ax { font-size: 13px; fill: #a9a6d6; }
</style>
