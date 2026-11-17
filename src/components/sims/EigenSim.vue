<template>
  <SimFrame :title="$t('sims.eigen.title')" :hint="$t('sims.eigen.hint')" @reset="reset">
    <svg ref="svg" viewBox="0 0 760 420" class="sim-svg no-pan" v-bind="svgEvents">
      <defs>
        <marker v-for="(c, k) in { v: '#62b6ff', w: '#f5c451' }" :id="'eg-' + k" :key="k" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4.5" markerHeight="4.5" orient="auto"><path d="M0,0 L10,5 L0,10 z" :fill="c" /></marker>
        <clipPath id="eg-clip"><rect width="760" height="420" /></clipPath>
      </defs>
      <g stroke="#a9a6d6" stroke-opacity=".1"><line v-for="k in 21" :key="'v' + k" :x1="X(k - 11)" y1="0" :x2="X(k - 11)" y2="420" /><line v-for="k in 13" :key="'h' + k" x1="0" :y1="Y(k - 7)" x2="760" :y2="Y(k - 7)" /></g>
      <line x1="0" :y1="Y(0)" x2="760" :y2="Y(0)" stroke="#a9a6d6" stroke-opacity=".5" /><line :x1="X(0)" y1="0" :x2="X(0)" y2="420" stroke="#a9a6d6" stroke-opacity=".5" />
      <g clip-path="url(#eg-clip)">
        <!-- собствени направления -->
        <line v-for="(e, i) in eig.vecs" :key="'e' + i" :x1="X(-e.x * 20)" :y1="Y(-e.y * 20)" :x2="X(e.x * 20)" :y2="Y(e.y * 20)" stroke="#5be39b" stroke-width="2" stroke-opacity=".55" stroke-dasharray="8 6" />
        <!-- образът на единичната окръжност е елипса -->
        <circle :cx="X(0)" :cy="Y(0)" :r="U" fill="none" stroke="#a9a6d6" stroke-opacity=".35" stroke-dasharray="3 5" />
        <polygon :points="ellipse" fill="#9d8cff" fill-opacity=".08" stroke="#9d8cff" stroke-opacity=".6" stroke-width="1.5" />
        <line v-if="aligned" :x1="X(-v.x * 20)" :y1="Y(-v.y * 20)" :x2="X(v.x * 20)" :y2="Y(v.y * 20)" stroke="#5be39b" stroke-width="3" stroke-opacity=".5" />
        <line :x1="X(0)" :y1="Y(0)" :x2="X(Av.x * K)" :y2="Y(Av.y * K)" stroke="#f5c451" stroke-width="5" marker-end="url(#eg-w)" />
        <line :x1="X(0)" :y1="Y(0)" :x2="X(v.x * K)" :y2="Y(v.y * K)" stroke="#62b6ff" stroke-width="4" marker-end="url(#eg-v)" />
      </g>
      <circle :cx="X(v.x * K)" :cy="Y(v.y * K)" r="11" fill="#62b6ff" fill-opacity=".35" stroke="#62b6ff" stroke-width="2" style="cursor: grab" @pointerdown="grab" />
      <text :x="X(v.x * K) + 14" :y="Y(v.y * K) - 10" class="lbl" style="fill:#62b6ff">v</text>
      <text :x="X(Av.x * K) + 14" :y="Y(Av.y * K) - 10" class="lbl" style="fill:#f5c451">A·v</text>
      <text v-if="aligned" x="380" y="400" text-anchor="middle" class="lbl" style="fill:#5be39b">{{ $t('sims.eigen.found', { l: nf(lambdaNow) }) }}</text>
    </svg>
    <template #controls>
      <div class="row justify-center items-center q-gutter-md q-mb-md">
        <div class="matrix formula">A = <span class="br">(</span><div class="cells"><span>{{ nf(m.a) }}</span><span>{{ nf(m.b) }}</span><span>{{ nf(m.c) }}</span><span>{{ nf(m.d) }}</span></div><span class="br">)</span></div>
        <div class="readout formula" style="font-size:1rem">A·v = λ·v &nbsp;⇒&nbsp; λ² − {{ nf(m.a + m.d) }}λ + {{ nf(m.a * m.d - m.b * m.c) }} = 0</div>
        <div class="readout">λ₁, λ₂ = <b class="q-ml-xs text-positive">{{ eig.real ? eig.l.map(nf).join('; ') : $t('sims.eigen.complex') }}</b></div>
      </div>
      <div class="row justify-center q-gutter-xs q-mb-md">
        <q-btn v-for="p in PRESETS" :key="p.k" dense outline rounded no-caps color="info" class="q-px-sm" :label="$t('sims.eigen.' + p.k)" @click="Object.assign(m, p.m)" />
        <q-btn dense unelevated rounded no-caps color="primary" text-color="dark" class="q-px-sm" :icon="spinning ? 'pause' : 'autorenew'" :label="$t('sims.eigen.spin')" @click="spinning = !spinning" />
      </div>
      <div class="sim-controls">
        <div v-for="k in ['a', 'b', 'c', 'd']" :key="k" class="ctl"><div class="ctl-label"><i class="sym">{{ k }}</i> <b>{{ nf(m[k]) }}</b></div><q-slider v-model="m[k]" :min="-2" :max="3" :step="0.25" color="warning" /></div>
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, reactive, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import { useSvgDrag } from 'src/composables/svg'
import { sfx } from 'src/composables/sound'

const { locale } = useI18n()
const nf = v => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 2 }).format(Math.abs(v) < 1e-9 ? 0 : v)
const svg = ref(null); const { begin, svgEvents } = useSvgDrag(svg)
const S = 36; const K = 2.5; const U = K * S
const X = u => 380 + u * S; const Y = w => 210 - w * S
const m = reactive({ a: 2, b: 1, c: 1, d: 2 })
const PRESETS = [
  { k: 'sym', m: { a: 2, b: 1, c: 1, d: 2 } }, { k: 'stretch', m: { a: 2, b: 0, c: 0, d: 0.5 } },
  { k: 'shear', m: { a: 1, b: 1, c: 0, d: 1 } }, { k: 'rotate', m: { a: 0, b: -1, c: 1, d: 0 } }
]
const ang = ref(0.6); const spinning = ref(false)
const v = computed(() => ({ x: Math.cos(ang.value), y: Math.sin(ang.value) }))
const Av = computed(() => ({ x: m.a * v.value.x + m.b * v.value.y, y: m.c * v.value.x + m.d * v.value.y }))
const lambdaNow = computed(() => Av.value.x * v.value.x + Av.value.y * v.value.y)
const aligned = computed(() => Math.abs(Av.value.x * v.value.y - Av.value.y * v.value.x) < 0.04 && Math.hypot(Av.value.x, Av.value.y) > 0.05)
watch(aligned, a => { if (a) sfx('ding') })
const eig = computed(() => {
  const T = m.a + m.d; const D = m.a * m.d - m.b * m.c; const disc = T * T / 4 - D
  if (disc < -1e-9) return { real: false, l: [], vecs: [] }
  const r = Math.sqrt(Math.max(0, disc)); const l = [T / 2 + r, T / 2 - r]
  const vecs = l.map(lam => { let x = m.b; let y = lam - m.a; if (Math.hypot(x, y) < 1e-9) { x = lam - m.d; y = m.c } if (Math.hypot(x, y) < 1e-9) { x = 1; y = 0 } const n = Math.hypot(x, y); return { x: x / n, y: y / n } })
  return { real: true, l: disc < 1e-9 ? [l[0]] : l, vecs }
})
const ellipse = computed(() => Array.from({ length: 73 }, (_, i) => { const t = (i / 72) * 2 * Math.PI; const x = Math.cos(t); const y = Math.sin(t); return `${X((m.a * x + m.b * y) * K).toFixed(1)},${Y((m.c * x + m.d * y) * K).toFixed(1)}` }).join(' '))
function grab (e) { spinning.value = false; begin(e, p => { ang.value = Math.atan2(210 - p.y, p.x - 380) }) }
let raf = 0; let last = 0
function loop (now) { const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now; if (spinning.value) ang.value += dt * (aligned.value ? 0.12 : 0.7); raf = requestAnimationFrame(loop) }
function reset () { Object.assign(m, { a: 2, b: 1, c: 1, d: 2 }); ang.value = 0.6; spinning.value = false }
onMounted(() => { raf = requestAnimationFrame(loop) })
onBeforeUnmount(() => cancelAnimationFrame(raf))
</script>

<style scoped>
.lbl { font-size: 16px; font-weight: 800; }
.matrix { display: flex; align-items: center; font-size: 1.15rem; gap: 6px; }
.matrix .br { font-size: 3.2rem; font-weight: 200; color: var(--ink-soft); line-height: 1; }
.matrix .cells { display: grid; grid-template-columns: repeat(2, 48px); gap: 2px 6px; text-align: center; font-weight: 800; color: var(--gold-hi); }
</style>
