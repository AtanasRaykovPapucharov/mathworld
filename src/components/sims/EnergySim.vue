<template>
  <SimFrame :title="$t('sims.energy.title')" :hint="$t('sims.energy.hint')" @reset="reset">
    <svg ref="svg" viewBox="0 0 760 400" class="sim-svg no-pan" v-bind="drag.svgEvents">
      <path :d="trackFill" fill="#2a2f66" />
      <path :d="track" fill="none" stroke="#a9a6d6" stroke-width="5" />
      <line x1="40" x2="640" :y1="SY(h0)" :y2="SY(h0)" stroke="#f5c451" stroke-dasharray="6 6" stroke-opacity=".5" />
      <text x="44" :y="SY(h0) - 6" class="ax" style="fill:#f5c451">E = {{ nf(E0) }} J</text>
      <g class="handle" @pointerdown="startDrag">
        <circle class="halo" :cx="SX(x)" :cy="SY(f(x)) - 16" r="22" fill="#fff" />
        <circle :cx="SX(x)" :cy="SY(f(x)) - 16" r="14" fill="#ff6b81" stroke="#fff" stroke-width="3" />
      </g>
      <!-- стълбове енергия -->
      <g transform="translate(670, 40)">
        <rect x="0" y="0" width="70" height="300" rx="8" fill="rgba(255,255,255,.04)" />
        <rect x="6" :y="300 - bar(Ep) - bar(Ek) - bar(Et)" width="58" :height="bar(Et)" fill="#ffb86b" />
        <rect x="6" :y="300 - bar(Ep) - bar(Ek)" width="58" :height="bar(Ek)" fill="#ff6b81" />
        <rect x="6" :y="300 - bar(Ep)" width="58" :height="bar(Ep)" fill="#62b6ff" />
        <text x="35" y="320" text-anchor="middle" class="ax">E, J</text>
      </g>
    </svg>
    <template #controls>
      <div class="row justify-center q-gutter-md q-mb-md">
        <div class="readout"><span style="color:#62b6ff">Eₚ = mgh = {{ nf(Ep) }} J</span></div>
        <div class="readout"><span style="color:#ff6b81">Eₖ = mv²/2 = {{ nf(Ek) }} J</span></div>
        <div v-if="fric" class="readout"><span style="color:#ffb86b">{{ $t('sims.energy.heat') }} = {{ nf(Et) }} J</span></div>
      </div>
      <div class="sim-controls">
        <q-btn unelevated rounded color="primary" text-color="dark" no-caps :icon="running ? 'pause' : 'play_arrow'" :label="running ? $t('sims.energy.pause') : $t('sims.energy.go')" @click="running ? stop() : go()" />
        <q-toggle v-model="fric" color="warning" :label="$t('sims.energy.friction')" />
        <div class="ctl"><div class="ctl-label">{{ $t('sims.energy.mass') }} <b>{{ mass }} kg</b></div><q-slider v-model="mass" :min="1" :max="5" markers color="pink-3" /></div>
        <div class="text-soft">{{ $t('sims.energy.note') }}</div>
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import { useSvgDrag, clamp } from 'src/composables/svg'

const { locale } = useI18n()
const nf = val => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 1 }).format(val)
const svg = ref(null); const drag = useSvgDrag(svg)
const XA = 0.8; const XB = 9.2
const f = x => 0.04 * (x - 5) ** 4 - 0.6 * (x - 5) ** 2 + 3
const fp = x => 0.16 * (x - 5) ** 3 - 1.2 * (x - 5)
const fpp = x => 0.48 * (x - 5) ** 2 - 1.2
const SX = x => 40 + (x - XA) * 71
const SY = h => 360 - h * 62
const track = (() => { let d = ''; for (let x = XA; x <= XB + 1e-6; x += 0.05) d += (d ? ' L' : 'M') + `${SX(x).toFixed(1)},${SY(f(x)).toFixed(1)}`; return d })()
const trackFill = track + ` L${SX(XB)},380 L${SX(XA)},380 Z`
const x = ref(0.9); const vx = ref(0); const running = ref(false); const fric = ref(false); const mass = ref(1)
const h0 = ref(f(0.9)); const lost = ref(0)
const E0 = computed(() => mass.value * 10 * h0.value)
const Ep = computed(() => mass.value * 10 * f(x.value))
const Ek = computed(() => 0.5 * mass.value * vx.value ** 2 * (1 + fp(x.value) ** 2))
const Et = computed(() => (fric.value ? Math.max(0, E0.value - Ep.value - Ek.value) : 0))
const bar = e => (e / Math.max(1, mass.value * 10 * 5)) * 300
let raf = 0
function go () {
  running.value = true; let last = performance.now()
  const step = now => {
    const dt = Math.min(0.03, (now - last) / 1000); last = now
    for (let k = 0; k < 10; k++) {
      const h = dt / 10; const p = fp(x.value)
      let acc = -(10 * p + p * fpp(x.value) * vx.value ** 2) / (1 + p * p)
      if (fric.value) acc -= 0.25 * vx.value
      vx.value += acc * h; x.value += vx.value * h
      if (x.value < XA) { x.value = XA; vx.value = -vx.value * 0.6 }
      if (x.value > XB) { x.value = XB; vx.value = -vx.value * 0.6 }
    }
    if (!fric.value) { // корекция за числена грешка: пази пълната енергия
      const ek = E0.value - Ep.value; const want = Math.max(0, ek) / (0.5 * mass.value * (1 + fp(x.value) ** 2))
      vx.value = Math.sign(vx.value || 1) * Math.sqrt(want)
    }
    raf = requestAnimationFrame(step)
  }
  raf = requestAnimationFrame(step)
}
function stop () { running.value = false; cancelAnimationFrame(raf) }
function startDrag (e) { stop(); drag.begin(e, p => { x.value = clamp(XA + (p.x - 40) / 71, XA, XB); vx.value = 0; h0.value = f(x.value); lost.value = 0 }) }
function reset () { stop(); x.value = 0.9; vx.value = 0; h0.value = f(0.9); fric.value = false; mass.value = 1 }
onBeforeUnmount(stop)
</script>

<style scoped>.ax { font-size: 13px; fill: #a9a6d6; font-weight: 700; }</style>
