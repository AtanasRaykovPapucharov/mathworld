<template>
  <SimFrame :title="$t('sims.buoyancy.title')" :hint="$t('sims.buoyancy.hint')" @reset="reset">
    <svg viewBox="0 0 760 430" class="sim-svg">
      <rect :x="TX" :y="waterY" :width="TW" :height="BOT - waterY" :fill="liquid.color" fill-opacity=".45" />
      <line :x1="TX" :x2="TX + TW" :y1="waterY" :y2="waterY" :stroke="liquid.color" stroke-width="3" />
      <line :x1="TX" :x2="TX + TW" :y1="Y0" :y2="Y0" stroke="#fff" stroke-dasharray="4 5" stroke-opacity=".35" />
      <text :x="TX + TW + 8" :y="waterY + 5" class="ax">+{{ nf((Y0 - waterY) * 1.25) }} mm</text>
      <path :d="`M${TX} 120 V${BOT} H${TX + TW} V120`" fill="none" stroke="#a9a6d6" stroke-width="4" />
      <!-- тяло -->
      <g :transform="`translate(${BX}, ${y})`">
        <rect x="-40" y="0" width="80" height="80" rx="4" :fill="mat.color" stroke="#141731" stroke-width="2" />
        <text x="0" y="40" text-anchor="middle" class="mat">{{ nf(mat.rho) }}</text>
        <text x="0" y="60" text-anchor="middle" class="mat-u">g/cm³</text>
      </g>
      <!-- сили -->
      <g v-if="started && vec">
        <line :x1="BX - 14" :x2="BX - 14" :y1="y + 80" :y2="y + 80 + Math.min(Fw, 20) * 6" stroke="#ff6b81" stroke-width="5" marker-end="url(#ar-r)" />
        <line v-if="Fa > 0.05" :x1="BX + 14" :x2="BX + 14" :y1="y" :y2="y - Fa * 6" stroke="#62b6ff" stroke-width="5" marker-end="url(#ar-b)" />
        <text :x="BX - 24" :y="y + 92 + Math.min(Fw, 20) * 6" text-anchor="end" class="force" style="fill:#ff8fa0">mg = {{ nf(Fw) }} N</text>
        <text :x="BX + 24" :y="y - Fa * 6 - 4" class="force" style="fill:#8fc8ff">Fₐ = {{ nf(Fa) }} N</text>
      </g>
      <defs>
        <marker id="ar-r" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#ff6b81" /></marker>
        <marker id="ar-b" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#62b6ff" /></marker>
      </defs>
    </svg>
    <template #controls>
      <div class="row justify-center q-mb-md q-gutter-md">
        <div class="readout formula" style="font-size:1.2rem">Fₐ = ρ · g · V<sub>{{ $t('sims.buoyancy.sub') }}</sub></div>
        <div class="readout">{{ mat.rho < liquid.rho ? $t('sims.buoyancy.floats', { p: Math.round((mat.rho / liquid.rho) * 100) }) : $t('sims.buoyancy.sinks') }}</div>
      </div>
      <div class="sim-controls">
        <div><div class="ctl-label q-mb-xs">{{ $t('sims.buoyancy.body') }}</div>
          <q-btn-toggle v-model="mi" class="wrap-xs" dense rounded unelevated no-caps toggle-color="primary" toggle-text-color="dark" color="dark" text-color="grey-4" :options="MATS.map((m, i) => ({ label: $t('sims.buoyancy.m.' + m.id), value: i }))" @update:model-value="reset(true)" /></div>
        <div><div class="ctl-label q-mb-xs">{{ $t('sims.buoyancy.liquid') }}</div>
          <q-btn-toggle v-model="li" class="wrap-xs" dense rounded unelevated no-caps toggle-color="info" toggle-text-color="dark" color="dark" text-color="grey-4" :options="LIQ.map((m, i) => ({ label: $t('sims.buoyancy.l.' + m.id), value: i }))" @update:model-value="reset(true)" /></div>
        <q-btn unelevated rounded color="primary" text-color="dark" no-caps icon="south" :label="$t('sims.buoyancy.drop')" @click="drop" />
      </div>
      <div class="row justify-center q-mt-sm"><VectorToggle forces /></div>
    </template>
  </SimFrame>
</template>

<script setup>
import VectorToggle from 'components/ui/VectorToggle.vue'
import { useVectors } from 'src/composables/vectors'
import { useReport } from 'src/composables/report'
import { ref, computed, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
const vec = useVectors()

const { locale } = useI18n()
const nf = v => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 2 }).format(v)
// плътности в g/cm³ (= t/m³)
const MATS = [
  { id: 'foam', rho: 0.03, color: '#f2f2f2' }, { id: 'cork', rho: 0.24, color: '#c9a659' }, { id: 'wood', rho: 0.6, color: '#b5793f' },
  { id: 'wax', rho: 0.9, color: '#fff3c4' }, { id: 'ice', rho: 0.92, color: '#cfe8ff' }, { id: 'plastic', rho: 1.4, color: '#ff8fa0' },
  { id: 'brick', rho: 1.8, color: '#c65b46' }, { id: 'aluminium', rho: 2.7, color: '#c9ced8' }, { id: 'iron', rho: 7.8, color: '#8a90a8' },
  { id: 'copper', rho: 8.96, color: '#d98a5a' }, { id: 'lead', rho: 11.3, color: '#6f7480' }, { id: 'gold', rho: 19.3, color: '#ffd123' }
]
const LIQ = [
  { id: 'alcohol', rho: 0.79, color: '#d6f0ff' }, { id: 'oil', rho: 0.9, color: '#f5c451' }, { id: 'water', rho: 1.0, color: '#62b6ff' },
  { id: 'salt', rho: 1.2, color: '#3dd6c6' }, { id: 'glycerin', rho: 1.26, color: '#e9d8ff' }, { id: 'honey', rho: 1.42, color: '#e0a030' }, { id: 'mercury', rho: 13.6, color: '#c0c6d2' }
]
const TX = 200; const TW = 360; const BOT = 410; const Y0 = 250; const BX = 380
const mi = ref(2); const li = ref(2)
const mat = computed(() => MATS[mi.value]); const liquid = computed(() => LIQ[li.value])
const y = ref(40); const started = ref(false); let v = 0; let raf = 0
useReport('BuoyancySim', () => ({ mat: mat.value.id, liq: liquid.value.id, started: started.value }))
const subH = computed(() => { const top = y.value; const bot = y.value + 80; return Math.max(0, Math.min(80, bot - waterY0(top))) })
function waterY0 (top) { const s = Math.max(0, Math.min(80, top + 80 - Y0)); return Y0 - (80 * s) / TW }
const waterY = computed(() => Y0 - (80 * subH.value) / TW)
const Fw = computed(() => mat.value.rho * 10)
const Fa = computed(() => liquid.value.rho * 10 * (subH.value / 80))
function step () {
  const a = (Fw.value - Fa.value) / mat.value.rho * 0.06 - v * (subH.value > 0 ? 0.08 : 0.01)
  v += a; y.value += v
  if (y.value + 80 > BOT) { y.value = BOT - 80; v = -v * 0.2 }
  raf = requestAnimationFrame(step)
}
function drop () { cancelAnimationFrame(raf); y.value = 40; v = 0; started.value = true; raf = requestAnimationFrame(step) }
function reset (keep) { cancelAnimationFrame(raf); y.value = 40; v = 0; started.value = false; if (keep !== true) { mi.value = 2; li.value = 2 } }
onBeforeUnmount(() => cancelAnimationFrame(raf))
</script>

<style scoped>
.mat-u { font-size: 12px; font-weight: 700; fill: #141731; opacity: .75; }
.ax { font-size: 12px; fill: #a9a6d6; }
.mat { font-size: 15px; font-weight: 800; fill: #141731; }
.force { font-size: 13px; font-weight: 800; }
</style>
