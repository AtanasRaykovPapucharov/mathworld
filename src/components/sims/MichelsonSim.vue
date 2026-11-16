<template>
  <SimFrame :title="$t('sims.mm.title')" :hint="$t('sims.mm.hint')" @reset="reset">
    <svg viewBox="0 0 760 420" class="sim-svg">
      <!-- „етерен вятър“ (хипотеза) -->
      <g v-if="ether" stroke="#9d8cff" stroke-opacity=".35" stroke-width="2">
        <path v-for="i in 7" :key="i" :d="`M${((i * 113 + off) % 600) + 10} ${i * 56} h-40`" marker-end="url(#mm-w)" />
      </g>
      <defs>
        <marker id="mm-w" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#9d8cff" /></marker>
      </defs>
      <!-- апаратът (върти се около делителя) -->
      <g :transform="`rotate(${alpha}, ${BX}, ${BY})`">
        <rect :x="BX - 230" :y="BY - 215" width="460" height="440" rx="200" fill="#2a2f55" fill-opacity=".2" />
        <g stroke-width="3" fill="none" class="beam">
          <line :x1="BX - 190" :y1="BY" :x2="BX" :y2="BY" stroke="#ff6b81" />
          <line :x1="BX" :y1="BY" :x2="BX + L1" :y2="BY" stroke="#ff6b81" stroke-dasharray="10 6" :stroke-dashoffset="-dash" />
          <line :x1="BX" :y1="BY" :x2="BX" :y2="BY - L2" stroke="#ff6b81" stroke-dasharray="10 6" :stroke-dashoffset="-dash" />
          <line :x1="BX" :y1="BY" :x2="BX" :y2="BY + 120" stroke="#ffb86b" stroke-width="4" />
        </g>
        <!-- източник, делител, огледала, детектор -->
        <rect :x="BX - 214" :y="BY - 16" width="28" height="32" rx="5" fill="#ff6b81" />
        <line :x1="BX - 16" :y1="BY + 16" :x2="BX + 16" :y2="BY - 16" stroke="#cfe8ff" stroke-width="5" />
        <rect :x="BX + L1" :y="BY - 24" width="8" height="48" fill="#cfe8ff" />
        <rect :x="BX - 24" :y="BY - L2 - 8" width="48" height="8" fill="#cfe8ff" />
        <rect :x="BX - 14" :y="BY + 120" width="28" height="20" rx="4" fill="#ffb86b" />
        <text :x="BX + L1 + 14" :y="BY + 5" class="tk">M₁</text><text :x="BX + 30" :y="BY - L2 - 2" class="tk">M₂</text>
      </g>
      <!-- интерференчна картина -->
      <g transform="translate(590, 20)">
        <rect width="160" height="160" rx="12" fill="#05060f" stroke="#3a3f73" />
        <circle v-for="i in 52" :key="i" cx="80" cy="80" :r="i * 1.5" fill="none" stroke="#ff6b81" stroke-width="1.7" :stroke-opacity="ring(i * 1.5)" />
        <line x1="80" y1="6" x2="80" y2="16" stroke="#fff" stroke-width="2" />
      </g>
      <!-- графика отместване(α) -->
      <g transform="translate(590, 200)">
        <rect width="160" height="200" rx="10" fill="#1b1f3f" stroke="#3a3f73" />
        <text x="8" y="16" class="tk">{{ $t('sims.mm.shift') }}</text>
        <line x1="10" y1="110" x2="150" y2="110" stroke="#a9a6d6" stroke-opacity=".4" />
        <polyline :points="expected" fill="none" stroke="#9d8cff" stroke-width="2" stroke-dasharray="5 4" />
        <circle v-for="(p, i) in measured" :key="i" :cx="10 + (p[0] / 360) * 140" :cy="110 - p[1] * 160" r="2.5" fill="#f5c451" />
        <text x="150" y="196" text-anchor="end" class="tk">α, 0–360°</text>
      </g>
    </svg>
    <template #controls>
      <div class="row justify-center q-gutter-md q-mb-md">
        <div class="readout formula" style="font-size:1.05rem">N = 2Δd / λ = {{ nf((2 * dd) / LAM) }}</div>
        <div class="readout formula" style="font-size:1.05rem">{{ $t('sims.mm.expected') }} ≈ {{ nf(0.4) }} {{ $t('sims.mm.fringe') }} &nbsp;|&nbsp; {{ $t('sims.mm.observed') }} ≈ 0</div>
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label"><span>{{ $t('sims.mm.move') }} <i class="sym">Δd</i></span> <b>{{ dd }} nm</b></div><q-slider v-model="dd" :min="0" :max="1100" :step="5" color="negative" /></div>
        <q-toggle v-model="ether" color="info" :label="$t('sims.mm.ether')" />
        <q-btn unelevated rounded no-caps color="primary" text-color="dark" icon="rotate_right" :label="$t('sims.mm.rotate')" :disable="spinning" @click="spin" />
        <div class="text-soft">{{ $t('sims.mm.note') }}</div>
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import { sfx } from 'src/composables/sound'

const { locale } = useI18n()
const nf = v => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 2 }).format(v)
const BX = 290; const BY = 220; const L1 = 200; const L2 = 170; const LAM = 550
const dd = ref(0); const ether = ref(true); const alpha = ref(0); const spinning = ref(false); const measured = ref([])
const dash = ref(0); const off = ref(0)
// очаквано (според хипотезата за етера) отместване на ивиците: 0,4·cos 2α
const etherShift = a => 0.4 * Math.cos((2 * a * Math.PI) / 180)
const shift = computed(() => (ether.value ? etherShift(alpha.value) : 0) + (spinning.value && !ether.value ? (Math.random() - 0.5) * 0.02 : 0))
const ring = r => { const ph = (r * r) / 160 + (2 * Math.PI * 2 * dd.value) / LAM / 2 + Math.PI * shift.value; return (0.12 + 0.88 * Math.cos(ph) ** 2).toFixed(2) }
const expected = Array.from({ length: 73 }, (_, i) => `${(10 + (i / 72) * 140).toFixed(1)},${(110 - etherShift(i * 5) * 160).toFixed(1)}`).join(' ')
async function spin () {
  spinning.value = true; measured.value = []; sfx('whoosh')
  const t0 = performance.now(); const T = 6000
  await new Promise(resolve => {
    const step = now => {
      const k = Math.min(1, (now - t0) / T); alpha.value = k * 360
      const obs = ether.value ? etherShift(alpha.value) : (Math.random() - 0.5) * 0.02
      if (measured.value.length < k * 72) measured.value = [...measured.value, [alpha.value, obs]]
      if (k < 1) requestAnimationFrame(step); else resolve()
    }
    requestAnimationFrame(step)
  })
  alpha.value = 0; spinning.value = false; sfx(ether.value ? 'ding' : 'success')
}
let raf = 0; let last = 0
function loop (now) { const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now; dash.value = (dash.value + dt * 60) % 32; off.value = (off.value + dt * 90) % 600; raf = requestAnimationFrame(loop) }
function reset () { dd.value = 0; ether.value = true; measured.value = [] }
onMounted(() => { raf = requestAnimationFrame(loop) })
onBeforeUnmount(() => cancelAnimationFrame(raf))
</script>

<style scoped>.tk { font-size: 12px; fill: #c9c6ee; font-weight: 700; }</style>
