<template>
  <SimFrame :title="$t('sims.powers.title')" :hint="$t('sims.powers.hint')" @reset="reset">
    <svg viewBox="0 0 760 380" class="sim-svg">
      <!-- листът -->
      <g transform="translate(40, 40)">
        <rect x="0" y="0" width="150" height="300" rx="8" fill="rgba(255,255,255,.03)" stroke="rgba(255,255,255,.1)" />
        <rect v-for="i in shownLayers" :key="i" x="15" :y="290 - i * layerH" width="120" :height="Math.max(1, layerH - 0.6)" :fill="i % 2 ? '#f5f0e0' : '#e0d6b8'" class="layer" />
        <text x="75" y="330" text-anchor="middle" class="lbl">{{ $t('sims.powers.layers') }}: {{ fmt(2 ** n) }}</text>
      </g>
      <!-- стълбове 2^k -->
      <g transform="translate(240, 30)">
        <line x1="0" y1="300" x2="490" y2="300" stroke="#a9a6d6" />
        <g v-for="k in n + 1" :key="k">
          <rect :x="(k - 1) * bw + 2" :y="300 - barH(k - 1)" :width="Math.max(2, bw - 4)" :height="barH(k - 1)" rx="3" :fill="k - 1 === n ? '#f5c451' : '#9d8cff'" class="bar" />
          <text v-if="bw > 22 || k - 1 === n" :x="(k - 0.5) * bw" y="318" text-anchor="middle" class="ax">{{ k - 1 }}</text>
        </g>
        <path v-if="lin" :d="linPath" fill="none" stroke="#3dd6c6" stroke-width="3" stroke-dasharray="6 4" />
      </g>
    </svg>
    <template #controls>
      <div class="row justify-center q-gutter-md q-mb-md">
        <div class="readout formula" style="font-size:1.3rem">2<sup>{{ n }}</sup> = {{ n <= 6 ? (n ? Array(n).fill(2).join('·') + ' = ' : '') : '' }}{{ fmt(2 ** n) }}</div>
        <div class="readout"><q-icon name="straighten" color="primary" /> {{ thickness }}<span v-if="fact" class="text-gold q-ml-sm">— {{ fact }}</span></div>
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">{{ $t('sims.powers.folds') }} <b>{{ n }}</b></div><q-slider v-model="n" :min="0" :max="42" color="primary" /></div>
        <q-toggle v-model="log" color="secondary" :label="$t('sims.powers.log')" />
        <q-toggle v-model="lin" color="accent" :label="$t('sims.powers.linear')" />
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import { useTween } from 'src/composables/svg'

const { t, locale } = useI18n()
const fmt = v => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 2 }).format(v)
const n = ref(5); const log = ref(false); const lin = ref(false)
const bw = computed(() => 490 / (n.value + 1))
const maxT = useTween(() => (log.value ? n.value || 1 : 2 ** n.value), 500)
const barH = k => (log.value ? (k / Math.max(1, maxT.value)) * 280 : (2 ** k / Math.max(1, maxT.value)) * 280)
const linPath = computed(() => {
  let d = ''
  for (let k = 0; k <= n.value; k++) { const v = 2 * k; const hh = log.value ? (Math.log2(Math.max(1, v)) / Math.max(1, maxT.value)) * 280 : (v / Math.max(1, maxT.value)) * 280; d += (d ? ' L' : 'M') + `${(k + 0.5) * bw.value},${300 - hh}` }
  return d
})
const shownLayers = computed(() => Math.min(2 ** n.value, 64))
const layerH = computed(() => Math.min(18, 270 / shownLayers.value))
const thickness = computed(() => {
  const mm = 0.1 * 2 ** n.value
  if (mm < 10) return fmt(mm) + ' mm'
  if (mm < 1000) return fmt(mm / 10) + ' cm'
  if (mm < 1e6) return fmt(mm / 1000) + ' m'
  return fmt(Math.round(mm / 1e6)) + ' km'
})
const fact = computed(() => {
  const m = 0.1 * 2 ** n.value / 1000
  if (m >= 384400e3) return t('sims.powers.moon')
  if (m >= 8848) return t('sims.powers.everest')
  if (m >= 330) return t('sims.powers.tower')
  if (m >= 1.7) return t('sims.powers.human')
  return ''
})
function reset () { n.value = 5; log.value = false; lin.value = false }
</script>

<style scoped>
.bar { transition: height .45s var(--ease-out), y .45s var(--ease-out); }
.layer { animation: fadeIn .3s; }
.lbl { font-size: 14px; font-weight: 800; }
.ax { font-size: 11px; fill: #6f6ca3; }
@keyframes fadeIn { from { opacity: 0 } to { opacity: 1 } }
</style>
