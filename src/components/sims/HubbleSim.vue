<template>
  <SimFrame :title="$t('sims.hubble.title')" :hint="$t('sims.hubble.hint')" @reset="reset">
    <svg viewBox="0 0 760 340" class="sim-svg">
      <!-- Вселената се разтяга: всяка галактика се отдалечава от всяка друга -->
      <g transform="translate(200 170)">
        <rect x="-190" y="-160" width="380" height="320" fill="rgba(255,255,255,.02)" rx="10" />
        <g v-for="(g, i) in GAL" :key="i" class="gal" @click="home = i">
          <line v-if="i !== home && scale > 1.01" :x1="pos(i).x" :y1="pos(i).y" :x2="pos(i).x + (pos(i).x - pos(home).x) * 0.18" :y2="pos(i).y + (pos(i).y - pos(home).y) * 0.18" stroke="#ff8fa0" stroke-width="1.5" />
          <ellipse :cx="pos(i).x" :cy="pos(i).y" :rx="i === home ? 9 : 6" :ry="i === home ? 5 : 3.5" :fill="i === home ? '#5be39b' : '#cfd8ff'" :transform="`rotate(${(i * 47) % 180} ${pos(i).x} ${pos(i).y})`" />
        </g>
        <text x="0" y="152" text-anchor="middle" class="lbl">{{ $t('sims.hubble.home') }}</text>
      </g>
      <!-- графика v (d) -->
      <g transform="translate(450 30)">
        <line x1="0" y1="260" x2="280" y2="260" stroke="rgba(255,255,255,.3)" /><line x1="0" y1="0" x2="0" y2="260" stroke="rgba(255,255,255,.3)" />
        <text x="280" y="280" text-anchor="end" class="ax">d, Mpc</text><text x="6" y="10" class="ax">v, km/s</text>
        <line x1="0" y1="260" x2="280" y2="20" stroke="#5be39b" stroke-dasharray="5 4" opacity=".6" />
        <circle v-for="(p, i) in pts" :key="i" :cx="p.d * 280 / MAXD" :cy="260 - (p.v / (70 * MAXD)) * 240" r="4" fill="#ffe7a3" />
        <text x="150" y="40" class="law">v = H₀ · d</text>
      </g>
    </svg>
    <template #controls>
      <div class="row justify-center q-mb-md q-gutter-md">
        <div class="readout">{{ $t('sims.hubble.scale') }}: <b>× {{ nf(scale, 2) }}</b></div>
        <div class="readout">H₀ ≈ <b>70</b> km/s {{ $t('sims.hubble.perMpc') }}</div>
      </div>
      <div class="row q-gutter-sm justify-center">
        <q-btn unelevated rounded no-caps color="primary" text-color="dark" :icon="playing ? 'pause' : 'play_arrow'" :label="playing ? $t('sims.hubble.pause') : $t('sims.hubble.expand')" @click="toggle" />
        <q-btn outline rounded no-caps color="grey-4" icon="replay" :label="$t('sims.hubble.again')" @click="reset" />
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed, watch, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import { useReport } from 'src/composables/report'

const { locale } = useI18n()
const nf = (v, d) => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: d }).format(v)
// галактиките са в мрежа с малко разместване; 1 единица = 1 Mpc
const GAL = Array.from({ length: 25 }, (_, i) => ({ x: ((i % 5) - 2) * 32 + (((i * 7) % 5) - 2) * 4, y: (Math.floor(i / 5) - 2) * 26 + (((i * 3) % 5) - 2) * 4 }))
const home = ref(12); const scale = ref(1); const playing = ref(false); const homes = ref(new Set([12]))
const pos = i => ({ x: GAL[i].x * scale.value, y: GAL[i].y * scale.value })
const MAXD = 300
// разстояния от „нашата“ галактика (Mpc, в мащаб ×1,5) и скорости v = 70 · d
const pts = computed(() => GAL.map((g, i) => i === home.value ? null : Math.hypot(pos(i).x - pos(home.value).x, pos(i).y - pos(home.value).y) * 1.5).filter(d => d !== null && d < MAXD).map(d => ({ d, v: 70 * d })))
let raf = 0; let last = 0
function frame (now) {
  if (!playing.value) return
  const dt = Math.min(50, now - (last || now)); last = now
  scale.value = Math.min(3.2, scale.value * (1 + dt * 0.00035))
  if (scale.value >= 3.2) playing.value = false
  raf = requestAnimationFrame(frame)
}
function toggle () { playing.value = !playing.value; last = 0; if (playing.value) raf = requestAnimationFrame(frame) }
function reset () { playing.value = false; cancelAnimationFrame(raf); scale.value = 1 }
onBeforeUnmount(() => cancelAnimationFrame(raf))
watch(home, h => { homes.value = new Set([...homes.value, h]) })
useReport('HubbleSim', () => ({ home: home.value, homes: homes.value.size, scale: scale.value }))
</script>

<style scoped>
.gal { cursor: pointer; }
.lbl { fill: var(--ink-soft); font-size: 12px; }
.ax { fill: var(--ink-faint); font-size: 12px; }
.law { fill: #5be39b; font-size: 20px; font-weight: 800; }
</style>
