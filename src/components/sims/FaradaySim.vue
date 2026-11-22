<template>
  <SimFrame :title="$t('sims.faraday.title')" :hint="$t('sims.faraday.hint')" @reset="reset">
    <svg ref="svg" viewBox="0 0 760 420" class="sim-svg no-pan" v-bind="svgEvents">
      <!-- намотка -->
      <g>
        <rect x="330" y="110" width="140" height="120" rx="10" fill="#2a2f55" fill-opacity=".5" />
        <ellipse v-for="i in N / 5" :key="i" :cx="330 + i * (140 / (N / 5 + 1))" cy="170" rx="9" ry="62" fill="none" stroke="#d98a3a" stroke-width="4" />
        <path d="M335 230 L335 300 L300 300" fill="none" stroke="#d98a3a" stroke-width="3" />
        <path d="M465 230 L465 300 L500 300" fill="none" stroke="#d98a3a" stroke-width="3" />
      </g>
      <!-- галванометър -->
      <g transform="translate(400, 330)">
        <path d="M-100 0 A100 100 0 0 1 100 0" fill="#1b1f3f" stroke="#a9a6d6" stroke-width="2" />
        <line v-for="k in 9" :key="k" :x1="Math.cos(Math.PI * (k / 10)) * 90" :y1="-Math.sin(Math.PI * (k / 10)) * 90" :x2="Math.cos(Math.PI * (k / 10)) * 100" :y2="-Math.sin(Math.PI * (k / 10)) * 100" stroke="#a9a6d6" />
        <line x1="0" y1="0" :x2="Math.sin(needle) * 88" :y2="-Math.cos(needle) * 88" stroke="#ff6b81" stroke-width="4" stroke-linecap="round" />
        <circle r="7" fill="#fff" />
        <text y="-30" text-anchor="middle" class="lbl">ε</text>
      </g>
      <!-- магнит -->
      <g :transform="`translate(${mx}, 170)`" style="cursor: grab" @pointerdown="grab">
        <rect x="-60" y="-22" width="60" height="44" :fill="flip ? '#62b6ff' : '#ff6b81'" rx="4" />
        <rect x="0" y="-22" width="60" height="44" :fill="flip ? '#ff6b81' : '#62b6ff'" rx="4" />
        <text x="-30" y="7" text-anchor="middle" class="pole">{{ flip ? 'S' : 'N' }}</text>
        <text x="30" y="7" text-anchor="middle" class="pole">{{ flip ? 'N' : 'S' }}</text>
      </g>
      <!-- графика ε(t) -->
      <g transform="translate(20, 20)">
        <rect width="250" height="110" rx="8" fill="#1b1f3f" stroke="#3a3f73" />
        <line x1="0" y1="55" x2="250" y2="55" stroke="#a9a6d6" stroke-opacity=".4" />
        <polyline :points="hist.map((e, i) => `${i * 2.5},${55 - e * 45}`).join(' ')" fill="none" stroke="#ff6b81" stroke-width="2" />
        <text x="8" y="16" class="tk">ε(t)</text>
      </g>
      <g transform="translate(490, 20)">
        <rect width="250" height="110" rx="8" fill="#1b1f3f" stroke="#3a3f73" />
        <polyline :points="fluxCurve" fill="none" stroke="#62b6ff" stroke-width="2" />
        <circle :cx="(mx / 760) * 250" :cy="100 - flux(mx) * 85 * (flip ? -1 : 1) * 0.5 - 45" r="5" fill="#f5c451" />
        <text x="8" y="16" class="tk">Φ(x)</text>
      </g>
    </svg>
    <template #controls>
      <div class="row justify-center q-gutter-md q-mb-md">
        <div class="readout formula" style="font-size:1.1rem">ε = −N · ΔΦ / Δt</div>
        <div class="readout">ε ≈ <b class="q-ml-xs text-negative">{{ nf(emf) }} mV</b></div>
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label"><span><i class="sym">N</i></span> <b>{{ N }}</b></div><q-slider v-model="N" :min="10" :max="40" :step="5" markers color="warning" /></div>
        <q-toggle v-model="flip" color="info" :label="$t('sims.faraday.flip')" />
        <q-btn outline rounded no-caps color="grey-4" icon="swap_horiz" :label="$t('sims.faraday.auto')" @click="auto = !auto" />
        <div class="text-soft">{{ $t('sims.faraday.note') }}</div>
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import { useSvgDrag } from 'src/composables/svg'

const { locale } = useI18n()
const nf = v => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 2, signDisplay: 'always' }).format(v)
const svg = ref(null); const { begin, svgEvents } = useSvgDrag(svg)
const N = ref(20); const flip = ref(false); const auto = ref(false); const mx = ref(140)
const hist = ref(Array(100).fill(0)); const emf = ref(0); const needle = ref(0)
// поток през намотката, гаусова функция на разстоянието до центъра (400)
const flux = x => Math.exp(-(((x - 400) / 90) ** 2)) * 2 - 1
const fluxCurve = computed(() => Array.from({ length: 51 }, (_, i) => { const x = i * 760 / 50; return `${(i * 5).toFixed(1)},${(100 - flux(x) * 85 * (flip.value ? -1 : 1) * 0.5 - 45).toFixed(1)}` }).join(' '))
function grab (e) { auto.value = false; begin(e, p => { mx.value = Math.max(70, Math.min(690, p.x)) }) }
let raf = 0; let last = 0; let prev = 140; let ph = 0
function loop (now) {
  const dt = Math.max(0.001, Math.min(0.05, (now - (last || now)) / 1000)); last = now
  if (auto.value) { ph += dt * 1.6; mx.value = 400 + Math.sin(ph) * 300 }
  const dPhi = (flux(mx.value) - flux(prev)) * (flip.value ? -1 : 1); prev = mx.value
  const e = -N.value * dPhi / dt / 60
  emf.value = emf.value * 0.6 + e * 0.4
  needle.value = Math.max(-1.3, Math.min(1.3, emf.value * 0.6))
  hist.value = [...hist.value.slice(1), Math.max(-1, Math.min(1, emf.value / 2.5))]
  raf = requestAnimationFrame(loop)
}
function reset () { N.value = 20; flip.value = false; auto.value = false; mx.value = 140; hist.value = Array(100).fill(0) }
onMounted(() => { raf = requestAnimationFrame(loop) })
onBeforeUnmount(() => cancelAnimationFrame(raf))
</script>

<style scoped>.pole { font-size: 20px; font-weight: 900; fill: #141731; pointer-events: none; } .tk { font-size: 12px; fill: #a9a6d6; } .lbl { font-size: 18px; font-weight: 800; }</style>
