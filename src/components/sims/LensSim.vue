<template>
  <SimFrame :title="$t('sims.lens.title')" :hint="$t('sims.lens.hint')" @reset="reset">
    <svg ref="svg" viewBox="0 0 760 400" class="sim-svg no-pan" v-bind="drag.svgEvents">
      <defs><clipPath id="lens-clip"><rect width="760" height="400" /></clipPath></defs>
      <line x1="0" x2="760" :y1="AY" :y2="AY" stroke="#a9a6d6" stroke-opacity=".6" />
      <path :d="`M${LX} ${AY - 150} Q${LX + 26} ${AY} ${LX} ${AY + 150} Q${LX - 26} ${AY} ${LX} ${AY - 150} Z`" fill="#62b6ff" fill-opacity=".25" stroke="#62b6ff" stroke-width="2" />
      <g v-for="m in marks" :key="m.l">
        <circle :cx="m.x" :cy="AY" r="4" fill="#f5c451" /><text :x="m.x" :y="AY + 20" text-anchor="middle" class="ax">{{ m.l }}</text>
      </g>
      <g clip-path="url(#lens-clip)">
        <!-- лъчи -->
        <g v-for="(r, i) in rays" :key="'r' + i">
          <polyline :points="r.pts" fill="none" :stroke="RC[i]" stroke-width="2" />
          <line v-if="r.back" :x1="r.back[0]" :y1="r.back[1]" :x2="r.back[2]" :y2="r.back[3]" :stroke="RC[i]" stroke-width="1.5" stroke-dasharray="5 5" />
        </g>
        <!-- образ -->
        <g v-if="isFinite(di)">
          <line :x1="LX + di" :y1="AY" :x2="LX + di" :y2="AY - hi" stroke="#ff8fa0" stroke-width="5" :stroke-dasharray="real ? '' : '7 5'" />
          <polygon :points="arrowHead(LX + di, AY - hi, hi)" fill="#ff8fa0" />
        </g>
      </g>
      <!-- предмет -->
      <g class="handle" @pointerdown="drag.begin($event, onDrag)">
        <line :x1="LX - d" :y1="AY" :x2="LX - d" :y2="AY - h" stroke="#5be39b" stroke-width="5" />
        <polygon :points="arrowHead(LX - d, AY - h, h)" fill="#5be39b" />
        <circle class="halo" :cx="LX - d" :cy="AY - h" r="16" fill="#5be39b" />
      </g>
    </svg>
    <template #controls>
      <div class="row justify-center q-gutter-md q-mb-md">
        <div class="readout formula" style="font-size:1.15rem">1/f = 1/d + 1/d′ → d′ = {{ isFinite(di) ? nf(di / 10) + ' cm' : '∞' }}</div>
        <div class="readout">{{ !isFinite(di) ? $t('sims.lens.none') : real ? $t('sims.lens.real') : $t('sims.lens.virtual') }} · M = {{ isFinite(di) ? nf(-di / d) : '∞' }}</div>
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">{{ $t('sims.lens.focal') }} f <b>{{ nf(f / 10) }} cm</b></div><q-slider v-model="f" :min="60" :max="160" :step="10" color="info" /></div>
        <div class="ctl"><div class="ctl-label">{{ $t('sims.lens.dist') }} d <b>{{ nf(d / 10) }} cm</b></div><q-slider v-model="d" :min="40" :max="340" :step="5" color="positive" /></div>
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import { useSvgDrag, clamp } from 'src/composables/svg'

const { locale } = useI18n()
const nf = val => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 1 }).format(val)
const svg = ref(null); const drag = useSvgDrag(svg)
const LX = 380; const AY = 220; const RC = ['#f5c451', '#ff8fa0', '#9d8cff']
const f = ref(100); const d = ref(250); const h = ref(70)
const di = computed(() => (Math.abs(d.value - f.value) < 1 ? Infinity : (f.value * d.value) / (d.value - f.value)))
const real = computed(() => di.value > 0)
const hi = computed(() => -h.value * (di.value / d.value))
const marks = computed(() => [{ x: LX - f.value, l: 'F' }, { x: LX + f.value, l: 'F′' }, { x: LX - 2 * f.value, l: '2F' }, { x: LX + 2 * f.value, l: '2F′' }])
const arrowHead = (x, y, hh) => { const s = hh >= 0 ? 1 : -1; return `${x},${y} ${x - 8},${y + 14 * s} ${x + 8},${y + 14 * s}` }
function ext (x0, y0, x1, y1, toX) { const k = (y1 - y0) / (x1 - x0); return [toX, y0 + k * (toX - x0)] }
const rays = computed(() => {
  const ox = LX - d.value; const oy = AY - h.value; const out = []
  // 1) успоредно на оста → през F′
  const p1 = ext(LX, oy, LX + f.value, AY, 760)
  out.push({ pts: `${ox},${oy} ${LX},${oy} ${p1[0]},${p1[1]}`, back: !real.value ? [LX, oy, ...ext(LX, oy, LX + f.value, AY, 0)] : null })
  // 2) през центъра — без пречупване
  const p2 = ext(ox, oy, LX, AY, 760)
  out.push({ pts: `${ox},${oy} ${p2[0]},${p2[1]}`, back: !real.value ? [ox, oy, ...ext(ox, oy, LX, AY, 0)] : null })
  // 3) през F → успоредно на оста
  if (Math.abs(ox - (LX - f.value)) > 2) {
    const hit = ext(ox, oy, LX - f.value, AY, LX)
    if (Math.abs(hit[1] - AY) < 300) out.push({ pts: `${ox},${oy} ${hit[0]},${hit[1]} 760,${hit[1]}`, back: !real.value ? [LX, hit[1], 0, hit[1]] : null })
  }
  return out
})
function onDrag (p) { d.value = clamp(Math.round((LX - p.x) / 5) * 5, 40, 340); h.value = clamp(AY - p.y, 30, 130) }
function reset () { f.value = 100; d.value = 250; h.value = 70 }
</script>

<style scoped>.ax { font-size: 13px; font-weight: 800; fill: #f5c451; }</style>
