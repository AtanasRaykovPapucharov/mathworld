<template>
  <SimFrame :title="$t('sims.relativity.title')" :hint="$t('sims.relativity.hint')" @reset="reset">
    <svg viewBox="0 0 760 420" class="sim-svg">
      <!-- часовник в покой -->
      <g transform="translate(90, 0)">
        <rect x="-40" y="60" width="80" height="8" rx="3" fill="#cfe8ff" /><rect x="-40" y="320" width="80" height="8" rx="3" fill="#cfe8ff" />
        <line x1="0" y1="68" x2="0" y2="320" stroke="#f5c451" stroke-opacity=".25" stroke-dasharray="4 6" />
        <circle cx="0" :cy="py(rest)" r="8" fill="#f5c451" class="glow" />
        <text x="0" y="40" text-anchor="middle" class="lbl">{{ $t('sims.relativity.rest') }}</text>
        <text x="0" y="360" text-anchor="middle" class="big" style="fill:#f5c451">{{ restTicks }}</text>
        <text x="0" y="382" text-anchor="middle" class="tk">{{ $t('sims.relativity.ticks') }}</text>
      </g>
      <line x1="180" y1="30" x2="180" y2="400" stroke="#3a3f73" />
      <!-- движещ се часовник -->
      <polyline :points="trail.join(' ')" fill="none" stroke="#ff6b81" stroke-opacity=".6" stroke-width="2" />
      <g :transform="`translate(${mx}, 0)`">
        <rect x="-40" y="60" width="80" height="8" rx="3" fill="#cfe8ff" /><rect x="-40" y="320" width="80" height="8" rx="3" fill="#cfe8ff" />
        <path d="M-34 344 h68" stroke="#62b6ff" stroke-width="3" marker-end="url(#rl-a)" />
        <text x="0" y="40" text-anchor="middle" class="lbl">v = {{ nf(v) }}c</text>
      </g>
      <circle :cx="mx + 0" :cy="py(mov)" r="8" fill="#ff6b81" class="glow" />
      <text x="720" y="370" text-anchor="end" class="big" style="fill:#ff6b81">{{ movTicks }}</text>
      <text x="720" y="392" text-anchor="end" class="tk">{{ $t('sims.relativity.ticks') }}</text>
      <defs><marker id="rl-a" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#62b6ff" /></marker></defs>
    </svg>
    <template #controls>
      <div class="row justify-center q-gutter-md q-mb-md">
        <div class="readout formula" style="font-size:1.05rem">γ = 1 / √(1 − v²/c²) = <b class="q-ml-xs text-gold">{{ nf(gamma) }}</b></div>
        <div class="readout formula" style="font-size:1.05rem">Δt = γ · Δt₀</div>
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label"><i class="sym">v / c</i> <b>{{ nf(v) }}</b></div><q-slider v-model="v" :min="0" :max="0.95" :step="0.05" color="info" @update:model-value="restart" /></div>
        <q-btn outline rounded no-caps color="grey-4" icon="replay" :label="$t('sims.relativity.again')" @click="restart" />
        <div class="text-soft">{{ $t('sims.relativity.note') }}</div>
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'

const { locale } = useI18n()
const nf = x => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 2 }).format(x)
const v = ref(0.6); const gamma = computed(() => 1 / Math.sqrt(1 - v.value * v.value))
const C = 260 // px/s — скорост на светлината в симулацията; огледалата са на 252 px
const H = 252
// фаза на един „тик“ (0..2: нагоре и надолу)
const rest = ref(0); const mov = ref(0); const restTicks = ref(0); const movTicks = ref(0)
const mx = ref(230); const trail = ref([])
const py = ph => { const u = ph % 2; return 320 - (u < 1 ? u : 2 - u) * H }
let raf = 0; let last = 0; let T = 0
function loop (now) {
  const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now; T += dt
  // в покой: един полутик = H / C; в движение светлината изминава по-дълъг диагонален път → γ пъти по-бавно
  const r0 = rest.value; rest.value += dt * C / H; if (Math.floor(rest.value / 2) > Math.floor(r0 / 2)) restTicks.value++
  const m0 = mov.value; mov.value += dt * C / H / gamma.value; if (Math.floor(mov.value / 2) > Math.floor(m0 / 2)) movTicks.value++
  mx.value += v.value * C * dt
  trail.value = [...trail.value.slice(-400), `${mx.value.toFixed(1)},${py(mov.value).toFixed(1)}`]
  if (mx.value > 720) { mx.value = 230; trail.value = [] }
  raf = requestAnimationFrame(loop)
}
function restart () { rest.value = 0; mov.value = 0; restTicks.value = 0; movTicks.value = 0; mx.value = 230; trail.value = [] }
function reset () { v.value = 0.6; restart() }
onMounted(() => { raf = requestAnimationFrame(loop) })
onBeforeUnmount(() => cancelAnimationFrame(raf))
</script>

<style scoped>.lbl { font-size: 15px; font-weight: 800; } .tk { font-size: 12px; fill: #a9a6d6; } .big { font-size: 30px; font-weight: 900; font-family: 'Philosopher', serif; } .glow { filter: drop-shadow(0 0 8px currentColor); }</style>
