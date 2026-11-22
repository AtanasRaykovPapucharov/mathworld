<template>
  <SimFrame :title="$t('sims.proportion.title')" :hint="mode === 'direct' ? $t('sims.proportion.hintDirect') : $t('sims.proportion.hintInverse')" @reset="reset">
    <div class="row justify-center q-pt-sm">
      <q-btn-toggle v-model="mode" rounded unelevated no-caps toggle-color="primary" toggle-text-color="dark" color="dark" text-color="grey-4"
        :options="[{ label: $t('sims.proportion.direct'), value: 'direct' }, { label: $t('sims.proportion.inverse'), value: 'inverse' }]" />
    </div>
    <svg viewBox="0 0 760 400" class="sim-svg">
      <!-- графика -->
      <g transform="translate(60, 30)">
        <rect width="330" height="330" fill="rgba(255,255,255,.02)" />
        <line v-for="i in 11" :key="'gx' + i" :x1="(i - 1) * 33" :x2="(i - 1) * 33" y1="0" y2="330" stroke="rgba(255,255,255,.06)" />
        <line v-for="i in 11" :key="'gy' + i" :y1="(i - 1) * 33" :y2="(i - 1) * 33" x1="0" x2="330" stroke="rgba(255,255,255,.06)" />
        <line x1="0" y1="330" x2="340" y2="330" stroke="#a9a6d6" stroke-width="2" />
        <line x1="0" y1="330" x2="0" y2="-6" stroke="#a9a6d6" stroke-width="2" />
        <text v-for="i in [2, 4, 6, 8, 10]" :key="'tx' + i" :x="i * 33" y="348" text-anchor="middle" class="ax">{{ i }}</text>
        <text v-for="i in [2, 4, 6, 8, 10]" :key="'ty' + i" x="-8" :y="330 - i * 33 + 4" text-anchor="end" class="ax">{{ i * yStep }}</text>
        <text x="336" y="322" text-anchor="end" class="axn">x</text><text x="8" y="2" class="axn">y</text>
        <path :d="curve" fill="none" :stroke="mode === 'direct' ? '#f5c451' : '#ff8fa0'" stroke-width="4" stroke-linecap="round" />
        <path :d="`M${X(x)},330 V${Y(y)} H0`" fill="none" stroke="#fff" stroke-dasharray="5 5" stroke-opacity=".6" />
        <circle :cx="X(x)" :cy="Y(y)" r="9" fill="#fff" />
      </g>
      <!-- дясно: модел -->
      <g transform="translate(440, 30)" v-if="mode === 'direct'">
        <text x="20" y="0" class="ax" style="font-weight:800">{{ $t('sims.proportion.kg') }}</text>
        <text x="150" y="0" class="ax" style="font-weight:800">{{ $t('sims.proportion.price') }}</text>
        <rect x="20" :y="330 - x * 30" width="80" :height="x * 30" rx="8" fill="#5be39b" class="bar" />
        <rect x="150" :y="330 - (y / yStep) * 33" width="80" :height="(y / yStep) * 33" rx="8" fill="#f5c451" class="bar" />
        <text x="60" :y="320 - x * 30" text-anchor="middle" class="val">{{ nf(x) }}</text>
        <text x="190" :y="320 - (y / yStep) * 33" text-anchor="middle" class="val">{{ nf(y) }}</text>
      </g>
      <g v-else transform="translate(440, 30)">
        <rect x="0" :y="330 - h * 11" :width="x * 25" :height="h * 11" fill="#ff8fa0" fill-opacity=".75" stroke="#fff" class="bar" />
        <text :x="(x * 25) / 2" :y="330 - h * 5.5 + 6" text-anchor="middle" class="val" style="fill:#141731">{{ k }}</text>
        <text :x="(x * 25) / 2" y="352" text-anchor="middle" class="ax">x = {{ nf(x) }}</text>
        <text :x="x * 25 + 8" :y="330 - h * 5.5 + 4" class="ax">y = {{ nf(h) }}</text>
      </g>
    </svg>
    <template #controls>
      <div class="row justify-center q-mb-md">
        <div class="readout formula" style="font-size:1.3rem">
          <template v-if="mode === 'direct'">y = {{ p }} · x &nbsp;→&nbsp; y : x = {{ nf(y) }} : {{ nf(x) }} = {{ p }}</template>
          <template v-else>x · y = {{ nf(x) }} · {{ nf(h) }} = {{ k }}</template>
        </div>
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">x <b>{{ nf(x) }}</b></div><q-slider v-model="x" :min="mode === 'direct' ? 0 : 1" :max="10" :step="0.5" color="primary" /></div>
        <div v-if="mode === 'direct'" class="ctl"><div class="ctl-label">{{ $t('sims.proportion.perKg') }} <b>{{ p }} €</b></div><q-slider v-model="p" :min="1" :max="5" markers color="primary" /></div>
        <div v-else class="ctl"><div class="ctl-label">x · y <b style="color:#ff8fa0">{{ k }}</b></div><q-slider v-model="k" :min="6" :max="30" :step="6" markers color="pink-3" /></div>
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
const { locale } = useI18n()
const nf = v => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 2 }).format(v)
const mode = ref('direct')
const x = ref(3); const p = ref(2); const k = ref(12)
const yStep = computed(() => (mode.value === 'direct' ? 5 : 3))
const y = computed(() => (mode.value === 'direct' ? p.value * x.value : k.value / x.value))
const h = computed(() => k.value / x.value)
const X = v => v * 33
const Y = v => 330 - (v / yStep.value) * 33
const curve = computed(() => {
  if (mode.value === 'direct') return `M0,330 L${X(10)},${Y(p.value * 10)}`
  let d = ''
  for (let v = 0.4; v <= 10.01; v += 0.1) { const yy = Math.min(40, k.value / v); d += (d ? ' L' : 'M') + `${X(v).toFixed(1)},${Y(yy).toFixed(1)}` }
  return d
})
function reset () { mode.value = 'direct'; x.value = 3; p.value = 2; k.value = 12 }
</script>

<style scoped>
.ax { font-size: 13px; fill: #a9a6d6; }
.axn { font-size: 17px; font-style: italic; font-weight: 800; fill: #a9a6d6; }
.val { font-size: 16px; font-weight: 800; }
.bar { transition: all .35s var(--ease-out); }
</style>
