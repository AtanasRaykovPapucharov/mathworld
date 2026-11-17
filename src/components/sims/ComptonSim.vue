<template>
  <SimFrame :title="$t('sims.compton.title')" :hint="$t('sims.compton.hint')" @reset="reset">
    <svg viewBox="0 0 760 400" class="sim-svg">
      <line x1="20" y1="200" x2="520" y2="200" stroke="#a9a6d6" stroke-opacity=".2" stroke-dasharray="4 6" />
      <!-- ъгли -->
      <path :d="arcPath(0, -th, 70)" fill="none" stroke="#f5c451" stroke-width="2" />
      <path :d="arcPath(0, ph, 54)" fill="none" stroke="#62b6ff" stroke-width="2" />
      <text :x="CX + 84 * Math.cos(-th / 2)" :y="200 + 84 * Math.sin(-th / 2) + 5" class="lbl" style="fill:#f5c451">θ</text>
      <text :x="CX + 66 * Math.cos(ph / 2)" :y="200 + 66 * Math.sin(ph / 2) + 5" class="lbl" style="fill:#62b6ff">φ</text>
      <line :x1="CX" y1="200" :x2="CX + 230 * Math.cos(-th)" :y2="200 + 230 * Math.sin(-th)" stroke="#f5c451" stroke-opacity=".25" stroke-dasharray="4 5" />
      <line :x1="CX" y1="200" :x2="CX + 200 * Math.cos(ph)" :y2="200 + 200 * Math.sin(ph)" stroke="#62b6ff" stroke-opacity=".25" stroke-dasharray="4 5" />
      <!-- падащ фотон -->
      <path v-if="phase === 0" :d="wave(lam)" :transform="`translate(${CX - 260 + k * 260}, 200)`" fill="none" stroke="#f5c451" stroke-width="3" />
      <!-- разсеян фотон и електрон -->
      <path v-if="phase === 1" :d="wave(lam2)" :transform="`translate(${CX + k * 220 * Math.cos(-th)}, ${200 + k * 220 * Math.sin(-th)}) rotate(${(-th * 180) / Math.PI})`" fill="none" stroke="#ffb86b" stroke-width="3" />
      <circle :cx="phase === 1 ? CX + k * 180 * Math.cos(ph) : CX" :cy="phase === 1 ? 200 + k * 180 * Math.sin(ph) : 200" r="10" fill="#62b6ff" stroke="#fff" stroke-width="2" />
      <text :x="phase === 1 ? CX + k * 180 * Math.cos(ph) : CX" :y="(phase === 1 ? 200 + k * 180 * Math.sin(ph) : 200) + 4" text-anchor="middle" class="em">−</text>
      <circle v-if="phase === 1 && k < 0.25" :cx="CX" cy="200" :r="10 + k * 120" fill="#fff" :opacity="0.5 - k * 2" />
      <!-- графика Δλ(θ) -->
      <g transform="translate(540, 40)">
        <rect width="205" height="200" rx="10" fill="#1b1f3f" stroke="#3a3f73" />
        <text x="10" y="18" class="tk">Δλ, pm</text><text x="196" y="192" text-anchor="end" class="tk">θ, °</text>
        <polyline :points="graph" fill="none" stroke="#5be39b" stroke-width="2.5" />
        <circle :cx="20 + (thDeg / 180) * 175" :cy="170 - (dl / 4.86) * 140" r="6" fill="#f5c451" stroke="#fff" stroke-width="2" />
        <text x="20" y="186" class="tk">0</text><text x="195" y="186" text-anchor="end" class="tk">180</text>
      </g>
      <g transform="translate(540, 262)">
        <text class="tk" y="0">λ = {{ nf(lam) }} pm → λ′ = {{ nf(lam2) }} pm</text>
        <text class="tk" y="22">E = {{ nf(E) }} keV → E′ = {{ nf(E2) }} keV</text>
        <text class="tk" y="44" style="fill:#62b6ff">Eₖ(e⁻) = {{ nf(E - E2) }} keV</text>
      </g>
    </svg>
    <template #controls>
      <div class="row justify-center q-gutter-md q-mb-md">
        <div class="readout formula" style="font-size:1.05rem">Δλ = λ′ − λ = h/(mₑc) · (1 − cos θ) = {{ nf(LC) }} · (1 − cos {{ thDeg }}°) = {{ nf(dl) }} pm</div>
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label"><i class="sym">θ</i> <b>{{ thDeg }}°</b></div><q-slider v-model="thDeg" :min="0" :max="180" :step="5" color="warning" /></div>
        <div class="ctl"><div class="ctl-label"><i class="sym">λ</i> <b>{{ lam }} pm</b></div><q-slider v-model="lam" :min="2" :max="60" color="info" /></div>
        <div class="text-soft">{{ $t('sims.compton.note') }}</div>
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'

const { locale } = useI18n()
const nf = v => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 2 }).format(v)
const CX = 300; const LC = 2.426 // комптонова дължина на вълната, pm
const thDeg = ref(60); const lam = ref(10)
const th = computed(() => (thDeg.value * Math.PI) / 180)
const dl = computed(() => LC * (1 - Math.cos(th.value)))
const lam2 = computed(() => lam.value + dl.value)
const E = computed(() => 1239.84 / lam.value); const E2 = computed(() => 1239.84 / lam2.value) // keV при λ в pm
// ъгъл на отката на електрона: cot φ = (1 + E/mc²) · tan(θ/2)
const ph = computed(() => (thDeg.value === 0 ? Math.PI / 2 : Math.atan(1 / ((1 + E.value / 511) * Math.tan(th.value / 2)))))
const graph = Array.from({ length: 61 }, (_, i) => { const a = (i / 60) * Math.PI; return `${(20 + (i / 60) * 175).toFixed(1)},${(170 - ((LC * (1 - Math.cos(a))) / 4.86) * 140).toFixed(1)}` }).join(' ')
function wave (l) { const kk = Math.max(3, Math.min(16, l / 2.5)); let d = 'M-40 0'; for (let x = -40; x <= 40; x += 2) d += ` L${x} ${(Math.sin(x / kk * 2) * 8).toFixed(1)}`; return d }
function arcPath (a1, a2, r) {
  const x1 = CX + r * Math.cos(a1); const y1 = 200 + r * Math.sin(a1); const x2 = CX + r * Math.cos(a2); const y2 = 200 + r * Math.sin(a2)
  return `M${x1.toFixed(1)} ${y1.toFixed(1)} A${r} ${r} 0 ${Math.abs(a2 - a1) > Math.PI ? 1 : 0} ${a2 > a1 ? 1 : 0} ${x2.toFixed(1)} ${y2.toFixed(1)}`
}
const phase = ref(0); const k = ref(0)
let raf = 0; let last = 0
function loop (now) {
  const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now
  k.value += dt * 0.9
  if (k.value >= 1) { k.value = 0; phase.value = 1 - phase.value }
  raf = requestAnimationFrame(loop)
}
function reset () { thDeg.value = 60; lam.value = 10 }
onMounted(() => { raf = requestAnimationFrame(loop) })
onBeforeUnmount(() => cancelAnimationFrame(raf))
</script>

<style scoped>.lbl { font-size: 17px; font-weight: 800; font-style: italic; } .tk { font-size: 13px; fill: #c9c6ee; font-weight: 700; } .em { font-size: 13px; font-weight: 900; fill: #141731; pointer-events: none; }</style>
