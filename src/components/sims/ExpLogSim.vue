<template>
  <SimFrame :title="$t('sims.explog.title')" :hint="$t('sims.explog.hint')" @reset="reset">
    <svg ref="svg" viewBox="0 0 760 420" class="sim-svg no-pan" v-bind="svgEvents">
      <defs><clipPath id="el-clip"><rect width="760" height="420" /></clipPath></defs>
      <g stroke="#a9a6d6" stroke-opacity=".1"><line v-for="k in 25" :key="'v' + k" :x1="X(k - 13)" y1="0" :x2="X(k - 13)" y2="420" /><line v-for="k in 15" :key="'h' + k" x1="0" :y1="Y(k - 8)" x2="760" :y2="Y(k - 8)" /></g>
      <line x1="0" :y1="Y(0)" x2="760" :y2="Y(0)" stroke="#a9a6d6" stroke-opacity=".55" /><line :x1="X(0)" y1="0" :x2="X(0)" y2="420" stroke="#a9a6d6" stroke-opacity=".55" />
      <g clip-path="url(#el-clip)">
        <line :x1="X(-8)" :y1="Y(-8)" :x2="X(8)" :y2="Y(8)" stroke="#a9a6d6" stroke-opacity=".45" stroke-dasharray="6 6" />
        <path :d="path(x => base ** x)" fill="none" stroke="#62b6ff" stroke-width="3.5" />
        <path v-if="showLog" :d="path(x => (x > 0 ? Math.log(x) / Math.log(base) : NaN))" fill="none" stroke="#ff6b81" stroke-width="3.5" />
        <line v-if="showLog" :x1="X(x0)" :y1="Y(y0)" :x2="X(y0)" :y2="Y(x0)" stroke="#f5c451" stroke-dasharray="3 4" stroke-width="2" />
        <circle :cx="X(x0)" :cy="Y(y0)" r="10" fill="#62b6ff" stroke="#fff" stroke-width="2" style="cursor: grab" @pointerdown="grab" />
        <circle v-if="showLog" :cx="X(y0)" :cy="Y(x0)" r="8" fill="#ff6b81" stroke="#fff" stroke-width="2" />
        <circle :cx="X(0)" :cy="Y(1)" r="4" fill="#62b6ff" /><circle v-if="showLog" :cx="X(1)" :cy="Y(0)" r="4" fill="#ff6b81" />
      </g>
      <text x="20" y="30" class="lbl" style="fill:#62b6ff">y = {{ nf(base) }}ˣ</text>
      <text v-if="showLog" x="20" y="54" class="lbl" style="fill:#ff6b81">y = log<tspan font-size="11" dy="4">{{ nf(base) }}</tspan><tspan dy="-4"> x</tspan></text>
      <text x="740" y="30" text-anchor="end" class="lbl" style="fill:#a9a6d6">y = x</text>
    </svg>
    <template #controls>
      <div class="row justify-center q-gutter-md q-mb-md">
        <div class="readout formula" style="font-size:1.1rem">{{ nf(base) }}<sup>{{ nf(x0) }}</sup> = {{ nf(y0) }} &nbsp;⇔&nbsp; log<sub>{{ nf(base) }}</sub> {{ nf(y0) }} = {{ nf(x0) }}</div>
        <div class="readout">{{ base > 1 ? $t('sims.explog.grow') : $t('sims.explog.decay') }}</div>
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label"><span>{{ $t('sims.explog.base') }} <i class="sym">a</i></span> <b>{{ nf(base) }}</b></div><q-slider v-model="base" :min="0.2" :max="4" :step="0.1" color="info" @update:model-value="fixBase" /></div>
        <div class="row q-gutter-xs">
          <q-btn v-for="v in [0.5, 2, Math.E, 10]" :key="v" dense outline rounded no-caps color="grey-4" class="q-px-sm" :label="v === Math.E ? 'e' : nf(v)" @click="base = v" />
        </div>
        <q-toggle v-model="showLog" color="negative" :label="$t('sims.explog.showLog')" />
        <div class="text-soft">{{ $t('sims.explog.note') }}</div>
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import { useSvgDrag } from 'src/composables/svg'

const { locale } = useI18n()
const nf = v => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 2 }).format(v)
const svg = ref(null); const { begin, svgEvents } = useSvgDrag(svg)
const S = 30; const X = u => 380 + u * S; const Y = v => 210 - v * S
const base = ref(2); const x0 = ref(2); const showLog = ref(true)
const y0 = computed(() => base.value ** x0.value)
function path (fn) {
  let d = ''; let pen = false
  for (let i = 0; i <= 760; i += 2) {
    const x = (i - 380) / S; const y = fn(x)
    if (!Number.isFinite(y) || Math.abs(y) > 30) { pen = false; continue }
    d += `${pen ? 'L' : 'M'}${i} ${Y(y).toFixed(1)} `; pen = true
  }
  return d
}
function fixBase (v) { if (Math.abs(v - 1) < 0.05) base.value = 1.1 } // основа 1 не е допустима
function grab (e) { begin(e, p => { x0.value = Math.round(Math.max(-6, Math.min(6, (p.x - 380) / S)) * 4) / 4 }) }
function reset () { base.value = 2; x0.value = 2; showLog.value = true }
</script>

<style scoped>.lbl { font-size: 16px; font-weight: 800; }</style>
