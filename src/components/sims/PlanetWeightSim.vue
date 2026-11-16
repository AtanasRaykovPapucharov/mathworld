<template>
  <SimFrame :title="$t('sims.weight.title')" :hint="$t('sims.weight.hint')" @reset="reset">
    <svg viewBox="0 0 760 320" class="sim-svg">
      <rect x="0" y="260" width="760" height="60" :fill="cur.c" fill-opacity=".35" />
      <text x="20" y="295" class="body">{{ $t('sims.weight.bodies.' + cur.k) }} · g = {{ nf(cur.g, 2) }} m/s²</text>
      <!-- човечето скача -->
      <g :transform="`translate(200 ${255 - jumpY})`">
        <circle cx="0" cy="-70" r="14" fill="#e9e6ff" />
        <line x1="0" y1="-56" x2="0" y2="-20" stroke="#e9e6ff" stroke-width="6" stroke-linecap="round" />
        <line x1="0" y1="-48" x2="-18" y2="-30" stroke="#e9e6ff" stroke-width="5" stroke-linecap="round" /><line x1="0" y1="-48" x2="18" y2="-30" stroke="#e9e6ff" stroke-width="5" stroke-linecap="round" />
        <line x1="0" y1="-20" x2="-12" y2="5" stroke="#e9e6ff" stroke-width="5" stroke-linecap="round" /><line x1="0" y1="-20" x2="12" y2="5" stroke="#e9e6ff" stroke-width="5" stroke-linecap="round" />
      </g>
      <text x="200" y="40" text-anchor="middle" class="jump">{{ $t('sims.weight.jump', { h: nf(jumpH, 2) }) }}</text>
      <!-- кантар -->
      <g transform="translate(520 150)">
        <rect x="-110" y="-70" width="220" height="150" rx="18" fill="#1b1f42" stroke="rgba(255,255,255,.2)" />
        <text y="-30" text-anchor="middle" class="lbl">{{ $t('sims.weight.scale') }}</text>
        <text y="12" text-anchor="middle" class="big">{{ nf(F, 0) }} N</text>
        <text y="50" text-anchor="middle" class="lbl">{{ $t('sims.weight.earthScale', { kg: nf(F / 9.81, 1) }) }}</text>
      </g>
    </svg>
    <template #controls>
      <div class="row justify-center q-mb-md">
        <div class="readout formula" style="font-size:1.25rem">P = m · g = {{ m }} kg · {{ nf(cur.g, 2) }} m/s² = <b class="text-positive">{{ nf(F, 0) }} N</b></div>
      </div>
      <div class="row q-gutter-xs justify-center q-mb-md">
        <q-btn v-for="(b, i) in BODIES" :key="b.k" :unelevated="sel === i" :outline="sel !== i" rounded dense no-caps class="q-px-sm" :color="sel === i ? 'primary' : 'grey-5'" :text-color="sel === i ? 'dark' : undefined"
          :label="$t('sims.weight.bodies.' + b.k)" @click="sel = i" />
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">{{ $t('sims.weight.mass') }} <b>{{ m }} kg</b></div><q-slider v-model="m" :min="20" :max="120" color="primary" /></div>
        <q-btn unelevated rounded no-caps color="secondary" icon="directions_run" :label="$t('sims.weight.doJump')" :disable="busy" @click="jump" />
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import { sfx } from 'src/composables/sound'
import { useReport } from 'src/composables/report'

const BODIES = [
  { k: 'moon', g: 1.62, c: '#c0c0c8' }, { k: 'mercury', g: 3.7, c: '#b7b0a8' }, { k: 'venus', g: 8.87, c: '#f1d9a0' }, { k: 'earth', g: 9.81, c: '#5be39b' },
  { k: 'mars', g: 3.71, c: '#ff8a65' }, { k: 'jupiter', g: 24.79, c: '#e8b98a' }, { k: 'saturn', g: 10.44, c: '#f2d38b' }, { k: 'pluto', g: 0.62, c: '#d8c6b0' }
]
const { locale } = useI18n()
const nf = (v, d) => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: d }).format(v)
const sel = ref(3); const m = ref(40); const busy = ref(false); const jumped = ref({}); const jumpY = ref(0)
const cur = computed(() => BODIES[sel.value])
const F = computed(() => m.value * cur.value.g)
const V0 = 2.5 // скорост на отскока, m/s — еднаква навсякъде
const jumpH = computed(() => (V0 * V0) / (2 * cur.value.g))
let raf = 0
function jump () {
  busy.value = true; sfx('boing')
  const T = (2 * V0) / cur.value.g // време във въздуха, s
  const dur = Math.min(6000, T * 1000); const t0 = performance.now()
  const H = Math.min(200, jumpH.value * 120)
  const step = now => {
    const k = Math.min(1, (now - t0) / dur)
    jumpY.value = 4 * H * k * (1 - k)
    if (k < 1) raf = requestAnimationFrame(step)
    else { busy.value = false; jumped.value = { ...jumped.value, [cur.value.k]: true }; sfx('land') }
  }
  raf = requestAnimationFrame(step)
}
onBeforeUnmount(() => cancelAnimationFrame(raf))
function reset () { sel.value = 3; m.value = 40 }
useReport('PlanetWeightSim', () => ({ body: cur.value.k, m: m.value, F: F.value, jumped: { ...jumped.value } }))
</script>

<style scoped>
.body { fill: #fff; font-size: 16px; font-weight: 800; }
.jump { fill: #ffe7a3; font-size: 17px; font-weight: 800; }
.lbl { fill: var(--ink-soft); font-size: 13px; }
.big { fill: #fff; font-size: 38px; font-weight: 900; }
</style>
