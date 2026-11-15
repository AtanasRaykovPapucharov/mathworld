<template>
  <SimFrame :title="$t('sims.pi.title')" :hint="$t('sims.pi.hint')" @reset="reset">
    <svg viewBox="0 0 820 340" class="sim-svg">
      <!-- земя -->
      <line x1="20" x2="800" :y1="G" :y2="G" stroke="#a9a6d6" stroke-width="2" />
      <line :x1="X0" :x2="X0 + r * theta" :y1="G" :y2="G" stroke="#f5c451" stroke-width="7" stroke-linecap="round" class="unrolled" />
      <!-- следа на точката (циклоида) -->
      <polyline v-if="trace && path.length > 1" :points="path.join(' ')" fill="none" stroke="#ff6b81" stroke-width="2" stroke-dasharray="4 4" opacity=".8" />

      <!-- линийка с диаметри -->
      <g v-if="done">
        <g v-for="i in 3" :key="i" class="seg" :style="{ animationDelay: (i - 1) * 0.35 + 's' }">
          <rect :x="X0 + (i - 1) * 2 * r + 2" :y="G + 16" :width="2 * r - 4" height="22" rx="6" fill="#9d8cff" fill-opacity=".8" />
          <text :x="X0 + (i - 0.5) * 2 * r" :y="G + 32" text-anchor="middle" class="seglbl">d</text>
        </g>
        <g class="seg" style="animation-delay: 1.05s">
          <rect :x="X0 + 6 * r + 2" :y="G + 16" :width="Math.max(2, (2 * Math.PI - 6) * r - 2)" height="22" rx="4" fill="#ff6b81" />
          <text :x="X0 + 6 * r + 8" :y="G + 62" class="seglbl2">≈ {{ nf(0.14) }} d</text>
        </g>
        <text :x="X0" :y="G + 62" class="seglbl2" style="fill:#c9bfff">3 d</text>
      </g>

      <!-- колелото -->
      <g :transform="`translate(${cx}, ${G - r})`">
        <circle :r="r" fill="rgba(98,182,255,.08)" stroke="rgba(255,255,255,.25)" stroke-width="5" />
        <path :d="remainingArc" fill="none" stroke="#f5c451" stroke-width="7" stroke-linecap="round" />
        <g :transform="`rotate(${(theta * 180) / Math.PI})`" stroke="#a9a6d6" stroke-width="2">
          <line v-for="k in 6" :key="k" x1="0" y1="0" :x2="r * Math.cos((k * Math.PI) / 3)" :y2="r * Math.sin((k * Math.PI) / 3)" />
          <line :x1="0" :y1="-r" :x2="0" :y2="r" stroke="#62b6ff" stroke-width="3" />
        </g>
        <circle r="6" fill="#fff" />
        <circle :cx="-r * Math.sin(theta)" :cy="r * Math.cos(theta)" r="8" fill="#ff6b81" stroke="#fff" stroke-width="2" />
      </g>
      <!-- диаметър етикет -->
      <text :x="cx + 12" :y="G - r - 6" class="dl">d = {{ nf(d) }} {{ $t('sims.pi.m') }}</text>
    </svg>

    <template #controls>
      <div class="row justify-center q-gutter-md q-mb-md">
        <div class="readout"><span class="text-soft">{{ $t('sims.pi.travelled') }}</span> <b class="text-gold">{{ nf((theta / (2 * Math.PI)) * Math.PI * d) }} {{ $t('sims.pi.m') }}</b></div>
        <div class="readout formula" style="font-size:1.15rem">C = π · d = {{ nf(3.14) }}… · {{ nf(d) }} ≈ {{ nf(Math.PI * d) }}</div>
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">{{ $t('sims.pi.diameter') }} <b>{{ nf(d) }} {{ $t('sims.pi.m') }}</b></div>
          <q-slider v-model="d" :min="0.5" :max="1.75" :step="0.25" markers color="info" :disable="rolling" @update:model-value="rewind" /></div>
        <q-toggle v-model="trace" color="negative" :label="$t('sims.pi.trace')" />
        <q-btn unelevated rounded color="primary" text-color="dark" no-caps icon="trip_origin" :label="$t('sims.pi.roll')" :disable="rolling" @click="roll" />
      </div>
      <p class="q-mt-md q-mb-none text-faint pi-digits">π = {{ nf(3.14) }}159 26535 89793 23846 26433 83279 50288…</p>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import { animate } from 'src/composables/svg'

const { locale } = useI18n()
const nf = x => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 2 }).format(x)
const G = 240; const X0 = 70; const PX_PER_M = 100
const d = ref(1)
const theta = ref(0)
const rolling = ref(false)
const done = ref(false)
const trace = ref(true)
const path = ref([])
const r = computed(() => (d.value * PX_PER_M) / 2)
const cx = computed(() => X0 + r.value * theta.value)

// Оставащата (още неразвита) част от обиколката — жълта дъга
const remainingArc = computed(() => {
  const R = r.value; const t = theta.value
  if (t >= 2 * Math.PI - 1e-3) return ''
  const a0 = Math.PI / 2 + t; const a1 = Math.PI / 2 + 2 * Math.PI
  const sweep = a1 - a0
  const p0 = [R * Math.cos(a0), R * Math.sin(a0)]; const p1 = [R * Math.cos(a1 - 1e-4), R * Math.sin(a1 - 1e-4)]
  return `M${p0[0].toFixed(2)},${p0[1].toFixed(2)} A${R},${R} 0 ${sweep > Math.PI ? 1 : 0},1 ${p1[0].toFixed(2)},${p1[1].toFixed(2)}`
})

function rewind () { theta.value = 0; done.value = false; path.value = [] }
async function roll () {
  rewind(); rolling.value = true
  await animate(3200, t => {
    theta.value = t * 2 * Math.PI
    const px = X0 + r.value * theta.value - r.value * Math.sin(theta.value)
    const py = G - r.value + r.value * Math.cos(theta.value)
    path.value.push(`${px.toFixed(1)},${py.toFixed(1)}`)
  })
  rolling.value = false; done.value = true
}
function reset () { d.value = 1; trace.value = true; rewind() }
</script>

<style scoped>
.unrolled { filter: drop-shadow(0 0 6px rgba(245,196,81,.6)); }
.seg { opacity: 0; animation: popIn .5s var(--ease-spring) forwards; transform-box: fill-box; transform-origin: center; }
.seglbl { font-family: 'Philosopher', serif; font-style: italic; font-size: 16px; font-weight: 700; fill: #141731; }
.seglbl2 { font-size: 15px; font-weight: 800; fill: #ff8fa0; }
.dl { font-size: 15px; font-weight: 800; fill: #62b6ff; }
.pi-digits { font-family: 'Philosopher', serif; letter-spacing: .06em; text-align: center; }
</style>
