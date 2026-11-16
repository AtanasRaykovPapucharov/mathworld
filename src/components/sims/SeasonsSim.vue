<template>
  <SimFrame :title="$t('sims.seasons.title')" :hint="$t('sims.seasons.hint')" @reset="reset">
    <svg viewBox="0 0 760 330" class="sim-svg">
      <!-- Земята с наклонена ос и слънчевите лъчи -->
      <g transform="translate(170 165)">
        <line v-for="k in 9" :key="k" x1="-160" :y1="-120 + k * 24" x2="-95" :y2="-120 + k * 24" stroke="#ffe7a3" stroke-opacity=".45" stroke-width="2" />
        <circle r="80" fill="#1f4f8f" />
        <path d="M0 -80 A80 80 0 0 1 0 80 Z" fill="#0b0d22" fill-opacity=".55" :transform="`rotate(0)`" />
        <g :transform="`rotate(${-decl})`">
          <line x1="0" y1="-105" x2="0" y2="105" stroke="#fff" stroke-width="2" stroke-dasharray="5 4" />
          <ellipse rx="80" ry="10" fill="none" stroke="#5be39b" stroke-opacity=".5" />
        </g>
        <!-- наблюдателят на ширина φ -->
        <g :transform="`rotate(${lat - decl})`"><circle cx="-80" cy="0" r="7" fill="#ff6b81" stroke="#fff" stroke-width="2" /></g>
        <text y="120" text-anchor="middle" class="lbl">{{ $t('sims.seasons.tilt') }}</text>
      </g>
      <!-- небето по обед -->
      <g transform="translate(560 270)">
        <line x1="-170" y1="0" x2="170" y2="0" stroke="#5be39b" stroke-width="3" />
        <path d="M-150 0 A150 150 0 0 1 150 0" fill="none" stroke="rgba(255,255,255,.12)" stroke-dasharray="4 6" />
        <line x1="0" y1="0" :x2="-150 * Math.cos(rad(alt))" :y2="-150 * Math.sin(rad(alt))" stroke="#ffe7a3" stroke-width="2" />
        <circle v-if="alt > 0" :cx="-150 * Math.cos(rad(alt))" :cy="-150 * Math.sin(rad(alt))" r="16" fill="#ffd27a" />
        <path :d="`M-40 0 A40 40 0 0 1 ${-40 * Math.cos(rad(Math.max(0, alt)))} ${-40 * Math.sin(rad(Math.max(0, alt)))}`" fill="none" stroke="#ffe7a3" stroke-width="2" />
        <text x="-95" y="-14" class="ang">{{ nf(alt) }}°</text>
        <text x="0" y="28" text-anchor="middle" class="lbl">{{ $t('sims.seasons.noon') }}</text>
      </g>
      <text x="560" y="40" text-anchor="middle" class="day">{{ $t('sims.seasons.dayLen') }}: {{ dayLen }}</text>
    </svg>
    <template #controls>
      <div class="row justify-center q-mb-md">
        <div v-if="lat >= decl" class="readout formula" style="font-size:1.2rem">h = 90° − φ + δ = 90° − {{ nf(lat) }}° {{ decl >= 0 ? '+' : '−' }} {{ nf(Math.abs(decl)) }}° = {{ nf(alt) }}°</div>
        <div v-else class="readout formula" style="font-size:1.2rem">h = 90° − |φ − δ| = {{ nf(alt) }}°</div>
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">{{ $t('sims.seasons.month') }} <b>{{ $t('sims.seasons.months.' + month) }}</b></div><q-slider v-model="month" :min="0" :max="11" markers color="amber" /></div>
        <div class="ctl"><div class="ctl-label">{{ $t('sims.seasons.lat') }} φ <b>{{ lat }}°</b></div><q-slider v-model="lat" :min="0" :max="80" color="pink-3" /></div>
        <q-btn outline rounded no-caps color="grey-4" icon="place" :label="$t('sims.seasons.sofia')" @click="lat = 43" />
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import { useReport } from 'src/composables/report'

const { locale, t } = useI18n()
const nf = v => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 1 }).format(v)
const rad = d => (d * Math.PI) / 180
const month = ref(2); const lat = ref(43)
// склонение на Слънцето δ (около 21-во число на месеца): +23,4° през юни, −23,4° през декември
const decl = computed(() => Math.round(23.44 * Math.sin((2 * Math.PI * (month.value * 30.4 + 21 - 80)) / 365) * 10) / 10)
const alt = computed(() => Math.round((90 - Math.abs(lat.value - decl.value)) * 10) / 10)
const dayLen = computed(() => {
  const x = -Math.tan(rad(lat.value)) * Math.tan(rad(decl.value))
  if (x <= -1) return t('sims.seasons.polarDay')
  if (x >= 1) return t('sims.seasons.polarNight')
  const h = (2 * Math.acos(x) * 180 / Math.PI) / 15
  return `${Math.floor(h)} h ${Math.round((h % 1) * 60)} min`
})
function reset () { month.value = 2; lat.value = 43 }
const polar = computed(() => { const x = -Math.tan(rad(lat.value)) * Math.tan(rad(decl.value)); return x >= 1 ? 'night' : x <= -1 ? 'day' : '' })
useReport('SeasonsSim', () => ({ month: month.value, lat: lat.value, alt: alt.value, polar: polar.value }))
</script>

<style scoped>
.lbl { fill: var(--ink-soft); font-size: 13px; }
.ang { fill: #ffe7a3; font-size: 20px; font-weight: 800; }
.day { fill: #fff; font-size: 17px; font-weight: 800; }
</style>
