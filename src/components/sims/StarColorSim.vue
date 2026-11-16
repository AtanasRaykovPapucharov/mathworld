<template>
  <SimFrame :title="$t('sims.starcolor.title')" :hint="$t('sims.starcolor.hint')" @reset="T = 4500">
    <svg viewBox="0 0 760 330" class="sim-svg">
      <defs>
        <radialGradient id="sglow"><stop offset="0" :stop-color="rgb" /><stop offset=".55" :stop-color="rgb" stop-opacity=".55" /><stop offset="1" :stop-color="rgb" stop-opacity="0" /></radialGradient>
        <linearGradient id="vis" x1="0" x2="1">
          <stop offset="0" stop-color="#7a00ff" /><stop offset=".2" stop-color="#0040ff" /><stop offset=".4" stop-color="#00d0ff" /><stop offset=".55" stop-color="#3cff3c" />
          <stop offset=".7" stop-color="#ffee00" /><stop offset=".85" stop-color="#ff8c00" /><stop offset="1" stop-color="#ff0000" />
        </linearGradient>
      </defs>
      <!-- звездата -->
      <circle cx="130" cy="150" r="110" fill="url(#sglow)" />
      <circle cx="130" cy="150" :r="40 + Math.sqrt(T) / 4" :fill="rgb" />
      <text x="130" y="305" text-anchor="middle" class="tt">{{ nf(T) }} K</text>
      <!-- спектър на топлинното излъчване -->
      <g transform="translate(290 30)">
        <rect :x="X(380)" y="0" :width="X(750) - X(380)" height="250" fill="url(#vis)" opacity=".18" />
        <line x1="0" y1="250" x2="440" y2="250" stroke="rgba(255,255,255,.3)" />
        <text v-for="w in [200, 500, 1000, 1500, 2000]" :key="w" :x="X(w)" y="268" text-anchor="middle" class="ax">{{ w }}</text>
        <text x="440" y="288" text-anchor="end" class="ax">λ, nm</text>
        <path :d="curve" fill="none" stroke="#ffe7a3" stroke-width="3" />
        <line :x1="X(peak)" y1="250" :x2="X(peak)" y2="14" stroke="#ff6b81" stroke-dasharray="5 4" />
        <text :x="Math.min(400, X(peak) + 6)" y="12" class="pk">λ<tspan dy="4" font-size="11">max</tspan><tspan dy="-4"> = {{ nf(peak) }} nm</tspan></text>
      </g>
    </svg>
    <template #controls>
      <div class="row justify-center q-mb-md">
        <div class="readout formula" style="font-size:1.2rem">λₘₐₓ = 2 898 000 / T = 2 898 000 / {{ nf(T) }} ≈ <b class="text-positive">{{ nf(peak) }} nm</b></div>
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">{{ $t('sims.starcolor.temp') }} <b>{{ nf(T) }} K</b></div><q-slider v-model="T" :min="2500" :max="30000" :step="100" color="amber" /></div>
      </div>
      <div class="row q-gutter-sm justify-center q-mt-sm">
        <q-btn v-for="s in STARS" :key="s.k" outline rounded no-caps color="grey-4" :label="`${$t('sims.starcolor.stars.' + s.k)} · ${nf(s.T)} K`" @click="T = s.T" />
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import { useReport } from 'src/composables/report'

const STARS = [{ k: 'betelgeuse', T: 3500 }, { k: 'sun', T: 5800 }, { k: 'sirius', T: 9900 }, { k: 'rigel', T: 12100 }]
const { locale } = useI18n()
const nf = v => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 0 }).format(v)
const T = ref(4500)
const peak = computed(() => Math.round(2898000 / T.value))
const X = w => ((w - 100) / 1900) * 440
// закон на Планк (нормиран към върха)
const planck = (w, t) => { const l = w * 1e-9; return 1 / (l ** 5 * (Math.exp(0.014388 / (l * t)) - 1)) }
const curve = computed(() => {
  const mx = planck(Math.max(100, Math.min(2000, peak.value)), T.value)
  let d = ''
  for (let w = 100; w <= 2000; w += 10) { const y = 250 - Math.min(1.05, planck(w, T.value) / mx) * 230; d += `${w === 100 ? 'M' : 'L'}${X(w).toFixed(1)} ${y.toFixed(1)}` }
  return d
})
// приблизителен цвят на звезда с температура T
const rgb = computed(() => {
  const t = T.value / 100; let r; let g; let b
  if (t <= 66) { r = 255; g = 99.47 * Math.log(t) - 161.12; b = t <= 19 ? 0 : 138.52 * Math.log(t - 10) - 305.04 } else { r = 329.7 * (t - 60) ** -0.1332; g = 288.12 * (t - 60) ** -0.0755; b = 255 }
  const c = v => Math.max(0, Math.min(255, Math.round(v)))
  return `rgb(${c(r)}, ${c(g)}, ${c(b)})`
})
useReport('StarColorSim', () => ({ T: T.value }))
</script>

<style scoped>
.tt { fill: #fff; font-size: 20px; font-weight: 800; }
.ax { fill: var(--ink-faint); font-size: 12px; }
.pk { fill: #ff8fa0; font-size: 14px; font-weight: 800; }
</style>
