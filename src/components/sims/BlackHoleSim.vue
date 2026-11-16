<template>
  <SimFrame :title="$t('sims.blackhole.title')" :hint="$t('sims.blackhole.hint')" @reset="reset">
    <svg viewBox="0 0 760 330" class="sim-svg">
      <defs>
        <radialGradient id="disk"><stop offset=".55" stop-color="#ff9e3d" stop-opacity="0" /><stop offset=".7" stop-color="#ffcf7a" stop-opacity=".9" /><stop offset="1" stop-color="#ff6b3d" stop-opacity="0" /></radialGradient>
      </defs>
      <g transform="translate(230 165)">
        <!-- изкривена „решетка“ на пространството -->
        <circle v-for="k in 6" :key="k" :r="40 + k * 20 + 30 / k" fill="none" stroke="rgba(160,170,255,.12)" />
        <ellipse rx="150" ry="34" fill="url(#disk)" class="spin" />
        <circle r="60" fill="#000" />
        <circle r="90" fill="none" stroke="#ffe7a3" stroke-opacity=".35" stroke-dasharray="3 5" />
        <text y="-96" text-anchor="middle" class="lbl">{{ $t('sims.blackhole.photon') }}</text>
        <!-- пробно тяло на разстояние r -->
        <circle :cx="60 * ratio" cy="0" r="5" fill="#62b6ff" v-if="60 * ratio < 220" />
      </g>
      <g transform="translate(500 60)">
        <text x="0" y="0" class="k">{{ $t('sims.blackhole.mass') }}</text><text x="220" y="0" text-anchor="end" class="v">{{ massText }}</text>
        <text x="0" y="40" class="k">rₛ</text><text x="220" y="40" text-anchor="end" class="v">{{ rsText }}</text>
        <text x="0" y="80" class="k">{{ $t('sims.blackhole.escape') }}</text>
        <rect x="0" y="94" width="150" height="12" rx="6" fill="rgba(255,255,255,.08)" />
        <rect x="0" y="94" :width="150 * vesc" height="12" rx="6" :fill="vesc >= 0.999 ? '#ff6b81' : '#62b6ff'" />
        <text x="220" y="106" text-anchor="end" class="v">{{ nf(vesc * 100, 1) }}% c</text>
        <text x="0" y="140" class="note">{{ vesc >= 0.999 ? $t('sims.blackhole.horizon') : $t('sims.blackhole.outside') }}</text>
      </g>
    </svg>
    <template #controls>
      <div class="row justify-center q-mb-md">
        <div class="readout formula" style="font-size:1.15rem">rₛ = 2GM / c² ≈ 3 km · M / M☉</div>
      </div>
      <div class="row q-gutter-sm justify-center q-mb-md">
        <q-btn v-for="p in PRESETS" :key="p.k" :unelevated="preset === p.k" :outline="preset !== p.k" rounded no-caps :color="preset === p.k ? 'primary' : 'grey-5'" :text-color="preset === p.k ? 'dark' : undefined"
          :label="$t('sims.blackhole.presets.' + p.k)" @click="setPreset(p)" />
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">M / M☉ <b>{{ nf(M, 1) }}</b></div><q-slider :model-value="M" :min="1" :max="50" :step="0.5" color="amber" @update:model-value="v => { M = v; preset = '' }" /></div>
        <div class="ctl"><div class="ctl-label">r / rₛ <b>{{ nf(ratio, 2) }}</b></div><q-slider v-model="ratio" :min="1" :max="4" :step="0.01" color="info" /></div>
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import { useReport } from 'src/composables/report'

// M в слънчеви маси; радиус на Шварцшилд r_s ≈ 2,95 km · M
const PRESETS = [{ k: 'earth', M: 3.0e-6 }, { k: 'sun', M: 1 }, { k: 'stellar', M: 10 }, { k: 'sgr', M: 4.3e6 }]
const { locale, t } = useI18n()
const nf = (v, d) => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: d }).format(v)
const M = ref(10); const ratio = ref(2); const preset = ref('stellar')
const rsKm = computed(() => 2.95 * M.value)
const rsText = computed(() => rsKm.value < 0.001 ? `${nf(rsKm.value * 1e6, 0)} mm` : rsKm.value > 1e5 ? `${nf(rsKm.value / 1e6, 1)} ${t('sims.blackhole.mkm')}` : `${nf(rsKm.value, 1)} km`)
const massText = computed(() => M.value < 0.001 ? t('sims.blackhole.earthMass') : M.value >= 1e5 ? `${nf(M.value / 1e6, 1)} ${t('sims.blackhole.million')} M☉` : `${nf(M.value, 1)} M☉`)
// втора космическа скорост на разстояние r: v = c · √(r_s / r)
const vesc = computed(() => Math.min(1, Math.sqrt(1 / ratio.value)))
function setPreset (p) { M.value = p.M; preset.value = p.k }
function reset () { M.value = 10; ratio.value = 2; preset.value = 'stellar' }
useReport('BlackHoleSim', () => ({ preset: preset.value, M: M.value, ratio: ratio.value }))
</script>

<style scoped>
.lbl { fill: #ffe7a3; font-size: 12px; opacity: .7; }
.k { fill: var(--ink-soft); font-size: 16px; }
.v { fill: #fff; font-size: 18px; font-weight: 800; }
.note { fill: #ffb27a; font-size: 12px; font-weight: 700; }
.spin { transform-origin: 0 0; }
</style>
