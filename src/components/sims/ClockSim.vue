<template>
  <SimFrame :title="$t('sims.clock.title')" :hint="$t('sims.clock.hint')" @reset="set(7 * 60 + 30)">
    <svg ref="svg" viewBox="0 0 640 380" class="sim-svg no-pan" v-bind="svgEvents">
      <g transform="translate(200 190)">
        <circle r="168" fill="#1b1f42" stroke="#f5c451" stroke-width="8" />
        <!-- минутни деления -->
        <line v-for="k in 60" :key="'m' + k" :x1="0" :y1="-158" :x2="0" :y2="k % 5 ? -150 : -140" :transform="`rotate(${k * 6})`" :stroke="k % 5 ? 'rgba(255,255,255,.3)' : '#fff'" :stroke-width="k % 5 ? 2 : 4" />
        <text v-for="h in 12" :key="'h' + h" :x="122 * Math.sin((h * Math.PI) / 6)" :y="-122 * Math.cos((h * Math.PI) / 6) + 10" text-anchor="middle" class="hnum">{{ h }}</text>
        <text v-for="h in 12" :key="'mm' + h" :x="186 * Math.sin((h * Math.PI) / 6)" :y="-186 * Math.cos((h * Math.PI) / 6) + 5" text-anchor="middle" class="mnum">{{ (h * 5) % 60 }}</text>
        <!-- изминатата част от часа -->
        <path :d="sector" fill="#3dd6c6" fill-opacity=".18" />
        <line x1="0" y1="0" x2="0" y2="-82" stroke="#f5c451" stroke-width="10" stroke-linecap="round" :transform="`rotate(${hourDeg})`" />
        <g :transform="`rotate(${minDeg})`" class="grab" @pointerdown="drag">
          <line x1="0" y1="0" x2="0" y2="-138" stroke="#3dd6c6" stroke-width="6" stroke-linecap="round" />
          <circle cx="0" cy="-138" r="14" fill="#3dd6c6" fill-opacity=".35" stroke="#3dd6c6" />
        </g>
        <circle r="9" fill="#fff" />
      </g>
      <g transform="translate(515 120)">
        <rect x="-100" y="-46" width="200" height="80" rx="14" fill="#0d1233" stroke="rgba(255,255,255,.2)" />
        <text x="0" y="14" text-anchor="middle" class="digital">{{ digital }}</text>
        <text x="0" y="80" text-anchor="middle" class="words">{{ words }}</text>
        <text x="0" y="120" text-anchor="middle" class="day">{{ dayPart }}</text>
      </g>
    </svg>
    <template #controls>
      <div class="row q-gutter-sm justify-center">
        <q-btn outline rounded no-caps color="grey-4" label="−1 h" @click="set(t - 60)" />
        <q-btn outline rounded no-caps color="grey-4" label="−5 min" @click="set(t - 5)" />
        <q-btn unelevated rounded no-caps color="teal" text-color="dark" label="+5 min" @click="set(t + 5)" />
        <q-btn unelevated rounded no-caps color="primary" text-color="dark" label="+15 min" @click="set(t + 15)" />
        <q-btn unelevated rounded no-caps color="amber" text-color="dark" label="+1 h" @click="set(t + 60)" />
        <q-toggle v-model="h24" color="accent" :label="$t('sims.clock.h24')" />
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import { useSvgDrag } from 'src/composables/svg'
import { sfx } from 'src/composables/sound'
import { useReport } from 'src/composables/report'

const { t: tr } = useI18n()
const svg = ref(null); const { begin, svgEvents } = useSvgDrag(svg)
const t = ref(7 * 60 + 30) // минути от полунощ
const h24 = ref(false)
const DAY = 24 * 60
function set (v) { t.value = ((Math.round(v) % DAY) + DAY) % DAY; sfx('tick') }
const H = computed(() => Math.floor(t.value / 60)); const M = computed(() => t.value % 60)
const minDeg = computed(() => M.value * 6)
const hourDeg = computed(() => (H.value % 12) * 30 + M.value * 0.5)
const pad = v => String(v).padStart(2, '0')
const digital = computed(() => `${h24.value ? pad(H.value) : (H.value % 12 || 12)}:${pad(M.value)}`)
const sector = computed(() => {
  if (!M.value) return ''
  const a = (M.value / 60) * 2 * Math.PI; const r = 150
  return `M0 0 L0 ${-r} A${r} ${r} 0 ${M.value > 30 ? 1 : 0} 1 ${r * Math.sin(a)} ${-r * Math.cos(a)} Z`
})
const words = computed(() => {
  const h = H.value % 12 || 12; const nh = (H.value + 1) % 12 || 12
  if (M.value === 0) return tr('sims.clock.oclock', { h })
  if (M.value === 15) return tr('sims.clock.quarterPast', { h })
  if (M.value === 30) return tr('sims.clock.half', { h })
  if (M.value === 45) return tr('sims.clock.quarterTo', { h: nh })
  return M.value < 30 ? tr('sims.clock.past', { h, m: M.value }) : tr('sims.clock.to', { h: nh, m: 60 - M.value })
})
const dayPart = computed(() => tr('sims.clock.parts.' + (H.value < 5 ? 'night' : H.value < 12 ? 'morning' : H.value < 18 ? 'afternoon' : H.value < 22 ? 'evening' : 'night')))
// влачене на минутната стрелка: минаването през 12 сменя часа
function drag (e) {
  begin(e, p => {
    const ang = Math.atan2(p.x - 200, -(p.y - 190))
    let m = Math.round(((ang * 180) / Math.PI + 360) % 360 / 6) % 60
    const old = M.value
    let h = H.value
    if (old > 45 && m < 15) h++
    else if (old < 15 && m > 45) h--
    if (m !== old) set(h * 60 + m)
  })
}
useReport('ClockSim', () => ({ H: H.value, M: M.value }))
</script>

<style scoped>
.hnum { fill: #fff; font-size: 26px; font-weight: 800; font-family: 'Philosopher', serif; }
.mnum { fill: #3dd6c6; font-size: 12px; font-weight: 700; }
.grab { cursor: grab; }
.digital { fill: #ffe7a3; font-size: 44px; font-weight: 900; font-family: monospace; }
.words { fill: #fff; font-size: 19px; font-weight: 700; }
.day { fill: var(--ink-soft); font-size: 16px; }
</style>
