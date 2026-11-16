<template>
  <SimFrame :title="$t('sims.transit.title')" :hint="$t('sims.transit.hint')" @reset="reset">
    <svg viewBox="0 0 760 340" class="sim-svg">
      <defs><radialGradient id="tstar"><stop offset="0" stop-color="#fff6d0" /><stop offset=".85" stop-color="#ffc56b" /><stop offset="1" stop-color="#ff9e3d" /></radialGradient></defs>
      <circle cx="380" cy="100" :r="RS" fill="url(#tstar)" />
      <circle :cx="380 + px" cy="110" :r="k * RS" fill="#0b0d22" />
      <!-- светлинна крива -->
      <g transform="translate(60 210)">
        <rect width="640" height="110" fill="rgba(255,255,255,.03)" rx="8" />
        <text x="6" y="-6" class="lbl">{{ $t('sims.transit.curve') }}</text>
        <polyline :points="curvePts" fill="none" stroke="#ffe7a3" stroke-width="2.5" />
        <circle v-if="running || done" :cx="tx(px)" :cy="ty(bright(px))" r="5" fill="#ff6b81" />
        <text x="640" y="104" text-anchor="end" class="lbl">{{ $t('sims.transit.time') }}</text>
        <text x="-8" :y="ty(1) + 4" text-anchor="end" class="lbl">100%</text>
        <text x="-8" :y="ty(1 - k * k) + 4" text-anchor="end" class="lbl dip">{{ nf((1 - k * k) * 100, 2) }}%</text>
      </g>
    </svg>
    <template #controls>
      <div class="row justify-center q-mb-md">
        <div class="readout formula" style="font-size:1.2rem">{{ $t('sims.transit.depth') }} = (Rₚ / R★)² = {{ nf(k, 3) }}² = <b class="text-positive">{{ nf(k * k * 100, 2) }}%</b></div>
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">Rₚ / R★ <b>{{ nf(k, 3) }}</b></div><q-slider v-model="k" :min="0.01" :max="0.3" :step="0.005" color="amber" :disable="running" /></div>
        <q-btn unelevated rounded no-caps color="primary" text-color="dark" icon="play_arrow" :label="$t('sims.transit.run')" :disable="running" @click="run" />
      </div>
      <div class="row q-gutter-sm justify-center q-mt-sm">
        <q-btn outline rounded no-caps color="grey-4" :label="$t('sims.transit.earth')" @click="k = 0.01" />
        <q-btn outline rounded no-caps color="grey-4" :label="$t('sims.transit.jupiter')" @click="k = 0.1" />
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

const { locale } = useI18n()
const nf = (v, d) => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: d }).format(v)
const RS = 80
const k = ref(0.1); const px = ref(-260); const running = ref(false); const done = ref(false); const runs = ref([])
// закрита площ на звездата: застъпване на два кръга (звездата R = 1, планетата r = k), на разстояние s
function overlap (s, r) {
  const R = 1
  if (s >= R + r) return 0
  if (s <= R - r) return Math.PI * r * r
  const a = r * r * Math.acos((s * s + r * r - R * R) / (2 * s * r))
  const b = R * R * Math.acos((s * s + R * R - r * r) / (2 * s * R))
  const c = 0.5 * Math.sqrt((-s + r + R) * (s + r - R) * (s - r + R) * (s + r + R))
  return a + b - c
}
const bright = x => 1 - overlap(Math.hypot(x / RS, 10 / RS), k.value) / Math.PI
const tx = x => ((x + 260) / 520) * 640
const ty = b => 10 + (1 - b) / 0.1 * 90
const curvePts = computed(() => Array.from({ length: 161 }, (_, i) => { const x = -260 + i * 3.25; return `${tx(x)},${ty(bright(x))}` }).join(' '))
let raf = 0
function run () {
  running.value = true; done.value = false; const t0 = performance.now(); sfx('whoosh')
  const step = now => {
    const q = Math.min(1, (now - t0) / 4000)
    px.value = -260 + 520 * q
    if (q < 1) raf = requestAnimationFrame(step)
    else { running.value = false; done.value = true; runs.value = [...runs.value, k.value]; sfx('ding') }
  }
  raf = requestAnimationFrame(step)
}
onBeforeUnmount(() => cancelAnimationFrame(raf))
function reset () { k.value = 0.1; px.value = -260; done.value = false }
useReport('TransitSim', () => ({ k: k.value, runs: [...runs.value] }))
</script>

<style scoped>
.lbl { fill: var(--ink-soft); font-size: 12px; }
.dip { fill: #ff8fa0; }
</style>
