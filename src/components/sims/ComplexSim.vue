<template>
  <SimFrame :title="$t('sims.complex.title')" :hint="$t('sims.complex.hint')" @reset="reset">
    <svg ref="svg" viewBox="0 0 760 420" class="sim-svg no-pan" v-bind="svgEvents">
      <g stroke="#a9a6d6" stroke-opacity=".1"><line v-for="k in 13" :key="'v' + k" :x1="X(k - 7)" y1="0" :x2="X(k - 7)" y2="420" /><line v-for="k in 7" :key="'h' + k" x1="0" :y1="Y(k - 4)" x2="760" :y2="Y(k - 4)" /></g>
      <line x1="0" :y1="Y(0)" x2="760" :y2="Y(0)" stroke="#a9a6d6" stroke-opacity=".55" /><line :x1="X(0)" y1="0" :x2="X(0)" y2="420" stroke="#a9a6d6" stroke-opacity=".55" />
      <text x="748" :y="Y(0) - 8" text-anchor="end" class="tk txt-halo">Re</text><text :x="X(0) + 8" y="18" class="tk">Im</text>
      <circle :cx="X(0)" :cy="Y(0)" :r="S" fill="none" stroke="#a9a6d6" stroke-opacity=".35" stroke-dasharray="3 5" />
      <!-- ъгли -->
      <path v-for="(v, i) in vecs" :key="'a' + i" :d="arc(v.arg, 26 + i * 16)" fill="none" :stroke="v.col" stroke-width="2.5" />
      <line v-for="(v, i) in vecs" :key="'l' + i" :x1="X(0)" :y1="Y(0)" :x2="X(v.re)" :y2="Y(v.im)" :stroke="v.col" :stroke-width="i === 2 ? 4 : 3" />
      <circle v-for="(v, i) in vecs" :key="'p' + i" :cx="X(v.re)" :cy="Y(v.im)" :r="i === 2 ? 9 : 11" :fill="v.col" stroke="#fff" stroke-width="2"
        :style="{ cursor: i < 2 ? 'grab' : 'default' }" @pointerdown="e => i < 2 && grab(e, i)" />
      <text v-for="(v, i) in vecs" :key="'t' + i" :x="X(v.re) + 14" :y="Y(v.im) - 12" class="lbl" :style="{ fill: v.col }">{{ v.name }}</text>
    </svg>
    <template #controls>
      <div class="row justify-center q-gutter-md q-mb-md">
        <div v-for="(v, i) in vecs" :key="i" class="readout formula" style="font-size:1rem"><span :style="{ color: v.col }">{{ v.name }} = {{ cx(v) }} &nbsp;·&nbsp; |{{ v.name }}| = {{ nf(v.r) }}, φ = {{ nf0(deg(v.arg)) }}°</span></div>
      </div>
      <div class="row justify-center q-gutter-md q-mb-sm">
        <div class="readout formula" style="font-size:1.05rem">|z·w| = |z|·|w|,&nbsp; arg(z·w) = arg z + arg w</div>
      </div>
      <div class="sim-controls">
        <q-btn outline rounded no-caps color="info" icon="rotate_90_degrees_ccw" :label="$t('sims.complex.timesI')" @click="setW(0, 1)" />
        <q-btn outline rounded no-caps color="info" icon="flip" :label="$t('sims.complex.minusOne')" @click="setW(-1, 0)" />
        <q-btn outline rounded no-caps color="info" icon="radio_button_unchecked" :label="$t('sims.complex.unit')" @click="setW(Math.cos(Math.PI / 4), Math.sin(Math.PI / 4))" />
        <div class="text-soft">{{ $t('sims.complex.note') }}</div>
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import { useSvgDrag, animate } from 'src/composables/svg'
import { sfx } from 'src/composables/sound'

const { locale } = useI18n()
const fmt = (v, d) => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: d }).format(v)
const nf = v => fmt(v, 2); const nf0 = v => fmt(v, 0)
const svg = ref(null); const { begin, svgEvents } = useSvgDrag(svg)
const S = 60; const X = x => 380 + x * S; const Y = y => 210 - y * S
const z = reactive({ re: 2, im: 1 }); const w = reactive({ re: 1, im: 1 })
const pol = (re, im) => ({ re, im, r: Math.hypot(re, im), arg: Math.atan2(im, re) })
const vecs = computed(() => [
  { name: 'z', col: '#62b6ff', ...pol(z.re, z.im) },
  { name: 'w', col: '#5be39b', ...pol(w.re, w.im) },
  { name: 'z·w', col: '#f5c451', ...pol(z.re * w.re - z.im * w.im, z.re * w.im + z.im * w.re) }
])
const deg = a => (a * 180) / Math.PI
const cx = v => `${nf(v.re)} ${v.im < 0 ? '−' : '+'} ${nf(Math.abs(v.im))}i`
function arc (a, r) {
  const x1 = X(0) + r; const y1 = Y(0); const x2 = X(0) + r * Math.cos(a); const y2 = Y(0) - r * Math.sin(a)
  return `M${x1} ${y1} A${r} ${r} 0 ${Math.abs(a) > Math.PI ? 1 : 0} ${a >= 0 ? 0 : 1} ${x2.toFixed(1)} ${y2.toFixed(1)}`
}
const snap = v => Math.round(v * 4) / 4
function grab (e, i) { const t = i ? w : z; begin(e, p => { t.re = Math.max(-6, Math.min(6, snap((p.x - 380) / S))); t.im = Math.max(-3.4, Math.min(3.4, snap((210 - p.y) / S))) }) }
async function setW (re, im) { const r0 = w.re; const i0 = w.im; sfx('pop'); await animate(500, k => { w.re = r0 + (re - r0) * k; w.im = i0 + (im - i0) * k }) }
function reset () { z.re = 2; z.im = 1; w.re = 1; w.im = 1 }
</script>

<style scoped>.lbl { font-size: 17px; font-weight: 800; font-style: italic; } .tk { font-size: 13px; fill: #a9a6d6; }</style>
