<template>
  <SimFrame :title="$t('sims.fourier.title')" :hint="$t('sims.fourier.hint')" @reset="reset">
    <svg viewBox="0 0 760 420" class="sim-svg">
      <!-- въртящи се кръгове (епицикли) -->
      <g>
        <circle v-for="(c, i) in circles" :key="'c' + i" :cx="c.x" :cy="c.y" :r="c.r" fill="none" stroke="#a9a6d6" stroke-opacity=".35" />
        <line v-for="(c, i) in circles" :key="'l' + i" :x1="c.x" :y1="c.y" :x2="c.x2" :y2="c.y2" stroke="#f5c451" stroke-width="2" />
        <line :x1="tip.x" :y1="tip.y" x2="300" :y2="tip.y" stroke="#ff6b81" stroke-dasharray="3 4" />
      </g>
      <line x1="300" y1="190" x2="745" y2="190" stroke="#a9a6d6" stroke-opacity=".4" />
      <polyline :points="target" fill="none" stroke="#62b6ff" stroke-opacity=".45" stroke-width="2" />
      <polyline :points="trace" fill="none" stroke="#ff6b81" stroke-width="3" />
      <!-- амплитуди -->
      <g transform="translate(300, 330)">
        <text x="0" y="-6" class="tk">{{ $t('sims.fourier.amps') }}</text>
        <rect v-for="(h, i) in harm" :key="'h' + i" :x="i * 30" :y="70 - Math.abs(h.a) * 60" width="20" :height="Math.abs(h.a) * 60" rx="3" :fill="h.a >= 0 ? '#5be39b' : '#ff6b81'" />
        <text v-for="(h, i) in harm" :key="'t' + i" :x="i * 30 + 10" y="84" text-anchor="middle" class="tk">{{ h.n }}</text>
      </g>
    </svg>
    <template #controls>
      <div class="row justify-center q-gutter-sm q-mb-md">
        <q-btn-toggle v-model="shape" rounded unelevated no-caps toggle-color="primary" toggle-text-color="dark" color="dark" :options="shapes.map(s => ({ label: $t('sims.fourier.' + s), value: s }))" />
      </div>
      <div class="row justify-center q-mb-md">
        <div class="readout formula" style="font-size:1.05rem">{{ formula }}</div>
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label"><span>{{ $t('sims.fourier.terms') }}</span> <b>{{ N }}</b></div><q-slider v-model="N" :min="1" :max="15" markers color="warning" /></div>
        <div class="text-soft">{{ $t('sims.fourier.note') }}</div>
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import SimFrame from 'components/ui/SimFrame.vue'

const shapes = ['square', 'saw', 'triangle']
const shape = ref('square'); const N = ref(3); const t = ref(0)
const A = 60 // мащаб (px за амплитуда 1)
// коефициенти bₙ (синусови редове), нормирани така, че вълната да е с амплитуда ≈ 1
const harm = computed(() => {
  const out = []
  for (let k = 1; out.length < N.value; k++) {
    if (shape.value === 'square') { if (k % 2) out.push({ n: k, a: 1 / k }) } // (4/π)·Σ sin(kx)/k
    else if (shape.value === 'saw') out.push({ n: k, a: (k % 2 ? 1 : -1) / k }) // (2/π)·Σ (−1)^{k+1} sin(kx)/k
    else if (k % 2) out.push({ n: k, a: (((k - 1) / 2) % 2 ? -1 : 1) / (k * k) }) // (8/π²)·Σ ±sin(kx)/k²
  }
  return out
})
const K = computed(() => ({ square: 4 / Math.PI, saw: 2 / Math.PI, triangle: 8 / (Math.PI * Math.PI) })[shape.value])
const sum = x => harm.value.reduce((s, h) => s + h.a * Math.sin(h.n * x), 0) * K.value
const ideal = x => {
  const u = ((x % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)
  if (shape.value === 'square') return u < Math.PI ? 1 : -1
  if (shape.value === 'saw') return u < Math.PI ? u / Math.PI : u / Math.PI - 2
  return u < Math.PI / 2 ? u / (Math.PI / 2) : u < 1.5 * Math.PI ? 2 - u / (Math.PI / 2) : u / (Math.PI / 2) - 4
}
const circles = computed(() => {
  let x = 160; let y = 190; const out = []
  for (const h of harm.value) {
    const r = Math.abs(h.a) * K.value * A; const ang = h.n * t.value + (h.a < 0 ? Math.PI : 0)
    const x2 = x + r * Math.cos(ang); const y2 = y - r * Math.sin(ang)
    out.push({ x, y, r, x2, y2 }); x = x2; y = y2
  }
  return out
})
const tip = computed(() => { const c = circles.value[circles.value.length - 1]; return { x: c.x2, y: c.y2 } })
const PXR = 440 / (4 * Math.PI) // по оста x: два периода на 440 px
const trace = computed(() => Array.from({ length: 221 }, (_, i) => { const x = i * 2; const ph = t.value - x / PXR; return `${300 + x},${(190 - sum(ph) * A).toFixed(1)}` }).join(' '))
const target = computed(() => Array.from({ length: 221 }, (_, i) => { const x = i * 2; const ph = t.value - x / PXR; return `${300 + x},${(190 - ideal(ph) * A).toFixed(1)}` }).join(' '))
const formula = computed(() => ({
  square: 'f(x) = 4/π · (sin x + sin 3x/3 + sin 5x/5 + …)',
  saw: 'f(x) = 2/π · (sin x − sin 2x/2 + sin 3x/3 − …)',
  triangle: 'f(x) = 8/π² · (sin x − sin 3x/9 + sin 5x/25 − …)'
})[shape.value])
let raf = 0; let last = 0
function loop (now) { t.value += Math.min(0.05, (now - (last || now)) / 1000) * 1.2; last = now; raf = requestAnimationFrame(loop) }
function reset () { shape.value = 'square'; N.value = 3 }
onMounted(() => { raf = requestAnimationFrame(loop) })
onBeforeUnmount(() => cancelAnimationFrame(raf))
</script>

<style scoped>.tk { font-size: 12px; fill: #a9a6d6; }</style>
