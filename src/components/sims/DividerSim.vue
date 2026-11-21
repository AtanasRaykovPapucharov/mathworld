<template>
  <SimFrame :title="$t('sims.div.title')" :hint="$t('sims.div.hint')" @reset="reset">
    <svg viewBox="0 0 700 360" class="sim-svg">
      <g stroke="#ffd76a" stroke-width="4" fill="none" :opacity="0.4 + Math.min(0.6, I * 0.25)">
        <path d="M110,140 V50 H300 V80 M300,170 V200 M300,290 V320 H110 V220" />
        <path d="M300,185 H420 M300,305 H420" stroke="#8f95d6" opacity="1" />
      </g>
      <g transform="translate(110 180)">
        <rect x="-34" y="-40" width="68" height="80" rx="10" fill="#1b1f48" stroke="#8f95d6" stroke-width="2" />
        <text y="-6" text-anchor="middle" class="lbl">{{ nf(U) }} V</text><text y="20" text-anchor="middle" class="lbl tiny">U</text>
      </g>
      <!-- R₁ отгоре, R₂ (или фоторезистор) отдолу -->
      <g v-for="(r, i) in resistors" :key="i" :transform="`translate(300 ${r.y})`">
        <rect x="-16" y="0" width="32" height="90" rx="6" :fill="r.ldr ? `rgba(255,215,106,${0.08 + light * 0.4})` : '#1b1f48'" :stroke="r.ldr ? '#ffd76a' : '#e9e6ff'" stroke-width="3" />
        <path v-if="r.ldr" d="M-48,10 l18,14 m-4,-8 l4,8 l-8,0 M-48,34 l18,14 m-4,-8 l4,8 l-8,0" fill="none" stroke="#ffd76a" stroke-width="2.5" />
        <text x="-26" y="50" text-anchor="end" class="lbl" :style="{ fill: r.ldr ? '#ffe7a3' : '#e9e6ff' }">{{ r.name }}</text>
        <text x="28" y="50" class="lbl tiny">{{ nf(r.v, r.v < 10 ? 1 : 0) }} kΩ</text>
      </g>
      <!-- волтметър върху R₂ -->
      <g transform="translate(470 245)">
        <circle r="50" fill="#1b1f48" stroke="#7fe0a8" stroke-width="3" />
        <path :d="`M0,8 L${Math.sin(ang) * 38},${8 - Math.cos(ang) * 38}`" stroke="#ff6b81" stroke-width="3" stroke-linecap="round" />
        <text y="34" text-anchor="middle" class="lbl" style="fill:#7fe0a8">{{ nf(Uout, 2) }} V</text>
        <text y="-60" text-anchor="middle" class="lbl tiny">U₂</text>
      </g>
      <path d="M420,185 V215 M420,305 V275" stroke="#8f95d6" stroke-width="3" fill="none" />
      <path d="M420,215 H440 M420,275 H440" stroke="#8f95d6" stroke-width="3" fill="none" />
      <!-- нощна лампа: свети, когато U₂ стане над прага -->
      <g v-if="mode === 'ldr'" transform="translate(610 110)">
        <circle r="30" :fill="lampOn ? '#ffe7a3' : '#262a55'" :stroke="lampOn ? '#f5c451' : '#4a4f8a'" stroke-width="3" :class="{ glow: lampOn }" />
        <text y="56" text-anchor="middle" class="lbl tiny">{{ $t('sims.div.lamp') }}: {{ lampOn ? $t('sims.div.on') : $t('sims.div.off') }}</text>
        <text y="76" text-anchor="middle" class="lbl tiny">U₂ &gt; {{ nf(TH, 1) }} V</text>
      </g>
      <text x="350" y="350" text-anchor="middle" class="lbl expr">U₂ = {{ nf(U) }} · {{ nf(R2, 1) }} / ({{ nf(R1, 1) }} + {{ nf(R2, 1) }}) = {{ nf(Uout, 2) }} V</text>
    </svg>
    <template #controls>
      <div class="sim-controls">
        <q-btn-toggle v-model="mode" rounded unelevated no-caps toggle-color="primary" toggle-text-color="dark" color="grey-9" text-color="grey-4" :options="[{ label: $t('sims.div.fixed'), value: 'fixed' }, { label: $t('sims.div.ldr'), value: 'ldr' }]" />
        <div class="ctl"><div class="ctl-label">U <b>{{ nf(U) }} V</b></div><q-slider v-model="U" :min="3" :max="12" :step="0.5" markers color="primary" /></div>
        <div class="ctl"><div class="ctl-label">R₁ <b>{{ R1 }} kΩ</b></div><q-slider v-model="R1" :min="1" :max="20" color="accent" /></div>
        <div v-if="mode === 'fixed'" class="ctl"><div class="ctl-label">R₂ <b>{{ R2f }} kΩ</b></div><q-slider v-model="R2f" :min="1" :max="20" color="accent" /></div>
        <div v-else class="ctl"><div class="ctl-label">{{ $t('sims.div.light') }} <b>{{ Math.round(light * 100) }}%</b></div><q-slider v-model="light" :min="0" :max="1" :step="0.02" color="amber" /></div>
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import { sfx } from 'src/composables/sound'
import { useReport } from 'src/composables/report'

// Делител на напрежение: един и същ ток минава през R₁ и R₂, затова напрежението се дели в отношението на съпротивленията.
// С фоторезистор отдолу: на тъмно съпротивлението му е голямо, U₂ расте и лампата светва (нощна лампа).
const { locale } = useI18n()
const nf = (n, d = 1) => { const s = Number(n).toFixed(d); return locale.value === 'en' ? s : s.replace('.', ',') }
const TH = 4.5
const mode = ref('fixed'); const U = ref(9); const R1 = ref(10); const R2f = ref(4); const light = ref(0.6)
const Rldr = computed(() => 100 * 10 ** (-2 * light.value)) // от 100 kΩ на тъмно до 1 kΩ на светло
const R2 = computed(() => (mode.value === 'ldr' ? Rldr.value : R2f.value))
const I = computed(() => U.value / (R1.value + R2.value)) // mA, защото R е в kΩ
const Uout = computed(() => U.value * R2.value / (R1.value + R2.value))
const ang = computed(() => (-60 + Math.min(1, Uout.value / 12) * 120) * Math.PI / 180)
const lampOn = computed(() => mode.value === 'ldr' && Uout.value > TH)
const resistors = computed(() => [{ y: 80, name: 'R₁', v: R1.value }, { y: 200, name: mode.value === 'ldr' ? 'LDR' : 'R₂', v: R2.value, ldr: mode.value === 'ldr' }])
const half = ref(false); const third = ref(false); const night = ref(false)
watch([Uout, mode], () => {
  if (mode.value === 'fixed' && Math.abs(Uout.value - U.value / 2) < 0.01) half.value = true
  if (mode.value === 'fixed' && Math.abs(Uout.value - U.value / 3) < 0.01) third.value = true
})
watch(lampOn, v => { if (v) { night.value = true; sfx('ding') } })
function reset () { mode.value = 'fixed'; U.value = 9; R1.value = 10; R2f.value = 4; light.value = 0.6; half.value = false; third.value = false; night.value = false }
useReport('DividerSim', () => ({ half: half.value, third: third.value, night: night.value }))
</script>

<style scoped>
.tiny { font-size: 13px; }
.expr { font-size: 18px; fill: #ffe7a3; }
.glow { filter: drop-shadow(0 0 14px #f5c451); }
</style>
