<template>
  <SimFrame :title="$t('sims.uncert.title')" :hint="$t('sims.uncert.hint')" @reset="reset">
    <svg viewBox="0 0 760 420" class="sim-svg">
      <g transform="translate(20, 15)">
        <rect width="720" height="200" rx="10" fill="#1b1f3f" stroke="#3a3f73" />
        <text x="12" y="22" class="gt" style="fill:#62b6ff">{{ $t('sims.uncert.position') }} — ψ(x)</text>
        <line x1="10" y1="110" x2="710" y2="110" stroke="#a9a6d6" stroke-opacity=".3" />
        <path :d="envX" fill="#62b6ff" fill-opacity=".15" />
        <polyline :points="waveX" fill="none" stroke="#62b6ff" stroke-width="2.5" />
        <line :x1="360 - sx * PX" y1="185" :x2="360 + sx * PX" y2="185" stroke="#f5c451" stroke-width="3" />
        <text x="360" y="180" text-anchor="middle" class="gt" style="fill:#f5c451">2Δx</text>
      </g>
      <g transform="translate(20, 225)">
        <rect width="720" height="180" rx="10" fill="#1b1f3f" stroke="#3a3f73" />
        <text x="12" y="22" class="gt" style="fill:#5be39b">{{ $t('sims.uncert.momentum') }} — |φ(p)|²</text>
        <line x1="10" y1="160" x2="710" y2="160" stroke="#a9a6d6" stroke-opacity=".3" />
        <path :d="envP" fill="#5be39b" fill-opacity=".3" stroke="#5be39b" stroke-width="2.5" />
        <line :x1="pc - sp * PP" y1="170" :x2="pc + sp * PP" y2="170" stroke="#f5c451" stroke-width="3" />
        <text :x="pc" y="150" text-anchor="middle" class="gt" style="fill:#f5c451">2Δp</text>
      </g>
    </svg>
    <template #controls>
      <div class="row justify-center q-gutter-md q-mb-md">
        <div class="readout formula" style="font-size:1.05rem">Δx · Δp ≥ ħ / 2</div>
        <div class="readout">Δx = <b class="q-ml-xs">{{ nf(sx) }}</b></div>
        <div class="readout">Δp = <b class="q-ml-xs">{{ nf(sp) }}</b></div>
        <div class="readout">Δx·Δp = <b class="q-ml-xs text-gold">{{ nf(sx * sp) }}</b></div>
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label"><i class="sym">Δx</i> <b>{{ nf(sx) }}</b></div><q-slider v-model="sx" :min="0.25" :max="4" :step="0.05" color="info" /></div>
        <div class="ctl"><div class="ctl-label"><i class="sym">p₀</i> <b>{{ nf(k0) }}</b></div><q-slider v-model="k0" :min="1" :max="8" :step="0.5" color="positive" /></div>
        <div class="text-soft">{{ $t('sims.uncert.note') }}</div>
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
// единици: ħ = 1. Гаусов пакет: |ψ|² има σ = Δx, |φ|² има σ = Δp = 1/(2Δx)
const sx = ref(1); const k0 = ref(4); const t = ref(0)
const sp = computed(() => 1 / (2 * sx.value))
const PX = 40 // px на единица x
const PP = 40; const pc = computed(() => 30 + k0.value * 80)
const env = x => Math.exp(-(x * x) / (4 * sx.value * sx.value))
const waveX = computed(() => Array.from({ length: 351 }, (_, i) => { const x = (i - 175) * 2 / PX; return `${10 + i * 2},${(110 - env(x) * Math.cos(k0.value * x - t.value * 4) * 80).toFixed(1)}` }).join(' '))
const envX = computed(() => { let d = 'M10 110'; for (let i = 0; i <= 350; i++) { const x = (i - 175) * 2 / PX; d += ` L${10 + i * 2} ${(110 - env(x) * 80).toFixed(1)}` } for (let i = 350; i >= 0; i--) { const x = (i - 175) * 2 / PX; d += ` L${10 + i * 2} ${(110 + env(x) * 80).toFixed(1)}` } return d + ' Z' })
const envP = computed(() => {
  let d = 'M10 160'; const peak = 130
  for (let i = 0; i <= 350; i++) { const X = 10 + i * 2; const p = (X - pc.value) / PP; d += ` L${X} ${(160 - Math.exp(-(p * p) / (2 * sp.value * sp.value)) * peak).toFixed(1)}` }
  return d + ' L710 160 Z'
})
let raf = 0; let last = 0
function loop (now) { t.value += Math.min(0.05, (now - (last || now)) / 1000); last = now; raf = requestAnimationFrame(loop) }
function reset () { sx.value = 1; k0.value = 4 }
onMounted(() => { raf = requestAnimationFrame(loop) })
onBeforeUnmount(() => cancelAnimationFrame(raf))
</script>

<style scoped>.gt { font-size: 14px; font-weight: 800; }</style>
