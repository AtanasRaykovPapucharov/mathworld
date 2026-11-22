<template>
  <SimFrame :title="$t('sims.ohm.title')" :hint="$t('sims.ohm.hint')" @reset="reset">
    <svg viewBox="0 0 760 420" class="sim-svg">
      <path :d="loop" fill="none" stroke="#a9a6d6" stroke-width="5" stroke-linejoin="round" />
      <!-- електрони -->
      <circle v-for="(e, i) in electrons" :key="i" :cx="e.x" :cy="e.y" r="5" fill="#62b6ff" />
      <!-- батерия -->
      <g transform="translate(100, 210)">
        <rect x="-26" y="-50" width="52" height="100" rx="8" fill="#141731" stroke="#f5c451" stroke-width="3" />
        <text x="0" y="-26" text-anchor="middle" class="sym" style="fill:#ff6b81">+</text>
        <text x="0" y="40" text-anchor="middle" class="sym" style="fill:#62b6ff">−</text>
        <text x="-40" y="6" text-anchor="end" class="val" style="fill:#f5c451">{{ nf(U) }} V</text>
      </g>
      <!-- резистор -->
      <g transform="translate(380, 80)">
        <rect x="-60" y="-14" width="120" height="28" fill="#141731" />
        <path d="M-60 0 l10 -12 l20 24 l20 -24 l20 24 l20 -24 l20 24 l10 -12" fill="none" stroke="#ff8fa0" stroke-width="4" stroke-linejoin="round" />
        <text x="0" y="-24" text-anchor="middle" class="val" style="fill:#ff8fa0">R = {{ R }} Ω</text>
      </g>
      <!-- крушка -->
      <g transform="translate(660, 210)">
        <circle r="70" :fill="`rgba(255,231,163,${glow * 0.35})`" />
        <circle r="28" :fill="`rgba(255,231,163,${0.15 + glow * 0.85})`" stroke="#a9a6d6" stroke-width="3" />
        <path d="M-10 6 q5 -14 10 0 q5 -14 10 0" fill="none" stroke="#141731" stroke-width="2" />
        <text x="40" y="70" class="val" style="fill:#ffe7a3">P = {{ nf(P) }} W</text>
      </g>
      <!-- амперметър -->
      <g transform="translate(380, 340)">
        <circle r="30" fill="#141731" stroke="#3dd6c6" stroke-width="3" />
        <text y="8" text-anchor="middle" class="sym" style="fill:#3dd6c6">A</text>
        <text y="58" text-anchor="middle" class="val" style="fill:#3dd6c6">I = {{ nf(I) }} A</text>
      </g>
      <!-- графика I(U) -->
      <g transform="translate(200, 130)">
        <line x1="0" y1="140" x2="200" y2="140" stroke="#6f6ca3" /><line x1="0" y1="0" x2="0" y2="140" stroke="#6f6ca3" />
        <line x1="0" y1="140" :x2="200" :y2="140 - (12 / R) * 140 / 3" stroke="#3dd6c6" stroke-width="2" stroke-dasharray="5 4" />
        <circle :cx="(U / 12) * 200" :cy="140 - (I / 3) * 140" r="6" fill="#3dd6c6" />
        <text x="196" y="156" text-anchor="end" class="ax">U, V</text><text x="6" y="10" class="ax">I, A</text>
      </g>
    </svg>
    <template #controls>
      <div class="row justify-center q-mb-md">
        <div class="readout formula" style="font-size:1.35rem">I = U / R = {{ nf(U) }} / {{ R }} = <span class="text-accent">{{ nf(I) }} A</span></div>
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">{{ $t('sims.ohm.voltage') }} <b>{{ nf(U) }} V</b></div><q-slider v-model="U" :min="0" :max="12" :step="0.5" color="primary" /></div>
        <div class="ctl"><div class="ctl-label">{{ $t('sims.ohm.resistance') }} <b style="color:#ff8fa0">{{ R }} Ω</b></div><q-slider v-model="R" :min="4" :max="60" color="pink-3" /></div>
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'

const { locale } = useI18n()
const nf = val => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 2 }).format(val)
const U = ref(6); const R = ref(12)
const I = computed(() => U.value / R.value)
const P = computed(() => U.value * I.value)
const glow = computed(() => Math.min(1, P.value / 12))
const C = [[100, 80], [660, 80], [660, 340], [100, 340]]
const loop = `M${C.map(p => p.join(',')).join(' L')} Z`
const per = 2 * (560 + 260)
function at (s) {
  s = ((s % per) + per) % per
  if (s < 560) return { x: 100 + s, y: 80 }
  s -= 560; if (s < 260) return { x: 660, y: 80 + s }
  s -= 260; if (s < 560) return { x: 660 - s, y: 340 }
  s -= 560; return { x: 100, y: 340 - s }
}
const offset = ref(0)
// електроните текат от „−“ към „+“ извън батерията (обратно на условната посока на тока)
const electrons = computed(() => Array.from({ length: 30 }, (_, i) => at(-offset.value + (i * per) / 30)))
let raf = 0; let last = 0
function tick (now) { const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now; offset.value += I.value * 120 * dt; raf = requestAnimationFrame(tick) }
onMounted(() => { raf = requestAnimationFrame(tick) })
onBeforeUnmount(() => cancelAnimationFrame(raf))
function reset () { U.value = 6; R.value = 12 }
</script>

<style scoped>
.sym { font-size: 26px; font-weight: 800; }
.val { font-size: 16px; font-weight: 800; }
.ax { font-size: 12px; fill: #6f6ca3; }
</style>
