<template>
  <SimFrame :title="$t('sims.moon.title')" :hint="$t('sims.moon.hint')" @reset="deg = 45">
    <svg ref="svg" viewBox="0 0 760 340" class="sim-svg no-pan" v-bind="svgEvents">
      <!-- поглед отгоре: слънцето свети отляво -->
      <g transform="translate(200 170)">
        <line v-for="k in 7" :key="k" x1="-190" :y1="-120 + k * 30" x2="-150" :y2="-120 + k * 30" stroke="#ffe7a3" stroke-opacity=".5" stroke-width="2" />
        <text x="-170" y="-140" text-anchor="middle" class="lbl">☉ {{ $t('sims.moon.sun') }}</text>
        <circle r="120" fill="none" stroke="rgba(255,255,255,.15)" stroke-dasharray="4 6" />
        <circle r="26" fill="#62b6ff" /><path d="M0 -26 A26 26 0 0 0 0 26 Z" fill="#ffffff" fill-opacity=".25" />
        <g :transform="`rotate(${-deg})`">
          <g transform="translate(-120 0)" class="grab" @pointerdown="drag">
            <circle r="16" fill="#2a2e5c" /><path d="M0 -16 A16 16 0 0 0 0 16 Z" fill="#e9e6ff" :transform="`rotate(${deg})`" />
            <circle r="24" fill="none" stroke="#ffe7a3" stroke-opacity=".4" />
          </g>
        </g>
      </g>
      <!-- какво виждаме от Земята -->
      <g transform="translate(560 150)">
        <text y="-110" text-anchor="middle" class="lbl">{{ $t('sims.moon.view') }}</text>
        <circle r="80" fill="#2a2e5c" />
        <path :d="litPath" fill="#f2efe3" :transform="waxing ? '' : 'scale(-1 1)'" />
        <text y="118" text-anchor="middle" class="phase">{{ $t('sims.moon.phases.' + phase) }}</text>
        <text y="146" text-anchor="middle" class="lbl">{{ $t('sims.moon.lit', { p: Math.round(frac * 100) }) }} · {{ $t('sims.moon.day', { d: nf(day) }) }}</text>
      </g>
    </svg>
    <template #controls>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">{{ $t('sims.moon.days') }} <b>{{ nf(day) }}</b></div>
          <q-slider :model-value="day" :min="0" :max="29.5" :step="0.5" color="primary" @update:model-value="v => (deg = (v / 29.5) * 360)" /></div>
      </div>
      <div class="row q-gutter-sm justify-center q-mt-sm">
        <q-btn v-for="(p, i) in ['new', 'first', 'full', 'last']" :key="p" outline rounded no-caps color="grey-4" :label="$t('sims.moon.phases.' + p)" @click="deg = i * 90" />
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import { useSvgDrag } from 'src/composables/svg'
import { useReport } from 'src/composables/report'

const { locale } = useI18n()
const nf = v => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 1 }).format(v)
const svg = ref(null); const { begin, svgEvents } = useSvgDrag(svg)
const deg = ref(45) // ъгъл Луна–Земя–Слънце: 0 = новолуние, 180 = пълнолуние
const day = computed(() => Math.round((deg.value / 360) * 29.5 * 2) / 2)
const frac = computed(() => (1 - Math.cos((deg.value * Math.PI) / 180)) / 2)
const waxing = computed(() => deg.value % 360 <= 180)
const phase = computed(() => {
  const d = ((deg.value % 360) + 360) % 360
  const i = Math.round(d / 45) % 8
  return ['new', 'waxCres', 'first', 'waxGib', 'full', 'wanGib', 'last', 'wanCres'][i]
})
// осветената част: дясна полуокръжност + терминатор (елипса)
const litPath = computed(() => {
  const R = 80; const c = Math.cos((deg.value * Math.PI) / 180)
  const rx = Math.abs(c) * R
  const gib = frac.value > 0.5
  return `M0 ${-R} A${R} ${R} 0 0 1 0 ${R} A${rx} ${R} 0 0 ${gib ? 1 : 0} 0 ${-R} Z`
})
function drag (e) {
  begin(e, p => {
    const a = Math.atan2(-(p.y - 170), p.x - 200) * 180 / Math.PI
    deg.value = (a - 180 + 720) % 360
  })
}
useReport('MoonPhaseSim', () => ({ deg: deg.value, phase: phase.value }))
</script>

<style scoped>
.lbl { fill: var(--ink-soft); font-size: 14px; }
.phase { fill: #ffe7a3; font-size: 20px; font-weight: 800; }
.grab { cursor: grab; }
</style>
