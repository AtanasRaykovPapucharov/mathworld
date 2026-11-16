<template>
  <SimFrame :title="$t('sims.heat.title')" :hint="$t('sims.heat.hint')" @reset="reset">
    <svg viewBox="0 0 760 400" class="sim-svg">
      <!-- два съда, после общ -->
      <g v-for="(b, i) in beakers" :key="i" :transform="`translate(${b.x}, 60)`">
        <path d="M0 0 L0 220 Q0 240 20 240 L140 240 Q160 240 160 220 L160 0" fill="none" stroke="#cfe8ff" stroke-width="3" />
        <rect x="3" :y="240 - b.h" width="154" :height="b.h - 3" rx="12" :fill="color(b.T)" fill-opacity=".8" />
        <text x="80" y="-12" text-anchor="middle" class="lbl">{{ nf(b.T) }} °C · {{ b.m }} kg</text>
        <g v-if="b.T > 50"><circle v-for="k in 4" :key="k" :cx="25 + k * 25" :cy="240 - b.h * ((k * 0.23 + wob) % 1)" r="3" fill="#fff" fill-opacity=".5" /></g>
      </g>
      <!-- графика T(t) -->
      <g transform="translate(520, 40)">
        <rect width="225" height="250" rx="10" fill="#1b1f3f" stroke="#3a3f73" />
        <text x="10" y="20" class="tk">T(t), °C</text>
        <line x1="10" :y1="ty(Tf)" x2="215" :y2="ty(Tf)" stroke="#5be39b" stroke-dasharray="4 4" />
        <polyline :points="hist.map(([a, b], i) => `${10 + i * 2},${ty(a)}`).join(' ')" fill="none" stroke="#ff6b81" stroke-width="2.5" />
        <polyline :points="hist.map(([a, b], i) => `${10 + i * 2},${ty(b)}`).join(' ')" fill="none" stroke="#62b6ff" stroke-width="2.5" />
      </g>
    </svg>
    <template #controls>
      <div class="row justify-center q-gutter-md q-mb-md">
        <div class="readout formula" style="font-size:1.05rem">T = (m₁T₁ + m₂T₂) / (m₁ + m₂) = {{ nf(Tf) }} °C</div>
        <div class="readout formula" style="font-size:1rem">Q<sub>{{ $t('sims.heat.given') }}</sub> = Q<sub>{{ $t('sims.heat.taken') }}</sub></div>
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label"><span><i class="sym">m₁</i></span> <b>{{ m1 }} kg</b></div><q-slider v-model="m1" :min="1" :max="5" markers color="negative" :disable="mixing" /></div>
        <div class="ctl"><div class="ctl-label"><span><i class="sym">T₁</i></span> <b>{{ T1 }} °C</b></div><q-slider v-model="T1" :min="40" :max="100" :step="5" color="negative" :disable="mixing" /></div>
        <div class="ctl"><div class="ctl-label"><span><i class="sym">m₂</i></span> <b>{{ m2 }} kg</b></div><q-slider v-model="m2" :min="1" :max="5" markers color="info" :disable="mixing" /></div>
        <div class="ctl"><div class="ctl-label"><span><i class="sym">T₂</i></span> <b>{{ T2 }} °C</b></div><q-slider v-model="T2" :min="0" :max="35" :step="5" color="info" :disable="mixing" /></div>
        <q-btn unelevated rounded no-caps color="primary" text-color="dark" icon="merge" :label="$t('sims.heat.mix')" :disable="mixing" @click="mix" />
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import { sfx } from 'src/composables/sound'

const { locale } = useI18n()
const nf = v => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 1 }).format(v)
const m1 = ref(2); const T1 = ref(80); const m2 = ref(3); const T2 = ref(20)
const Tf = computed(() => (m1.value * T1.value + m2.value * T2.value) / (m1.value + m2.value))
const mixing = ref(false); const started = ref(false); const a = ref(80); const b = ref(20); const hist = ref([]); const wob = ref(0)
const ty = T => 240 - (T / 100) * 210
function color (T) { const k = Math.max(0, Math.min(1, T / 100)); return `rgb(${Math.round(60 + 195 * k)},${Math.round(130 - 40 * k)},${Math.round(255 - 180 * k)})` }
const beakers = computed(() => [
  { x: 40, T: started.value ? a.value : T1.value, m: m1.value, h: 30 + m1.value * 38 },
  { x: 290, T: started.value ? b.value : T2.value, m: m2.value, h: 30 + m2.value * 38 }
])
let raf = 0; let last = 0; let acc = 0
watch([m1, T1, m2, T2], () => { if (!mixing.value) { started.value = false; hist.value = [] } })
function mix () { mixing.value = true; started.value = true; acc = 0; a.value = T1.value; b.value = T2.value; hist.value = []; sfx('bubble') }
function loop (now) {
  const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now; wob.value = (wob.value + dt * 0.5) % 1
  if (mixing.value) {
    // обмен на топлина: Q = k(Ta − Tb)dt; ΔT = Q / (c·m)
    const q = 0.9 * (a.value - b.value) * dt
    a.value -= q / m1.value; b.value += q / m2.value
    acc += dt
    if (acc >= 0.05) { acc = 0; hist.value.push([a.value, b.value]) }
    if (hist.value.length >= 103) { mixing.value = false; sfx('ding') }
  } else if (!hist.value.length) hist.value = [[T1.value, T2.value]]
  raf = requestAnimationFrame(loop)
}
function reset () { mixing.value = false; started.value = false; m1.value = 2; T1.value = 80; m2.value = 3; T2.value = 20; hist.value = [] }
onMounted(() => { raf = requestAnimationFrame(loop) })
onBeforeUnmount(() => cancelAnimationFrame(raf))
</script>

<style scoped>.lbl { font-size: 15px; font-weight: 800; } .tk { font-size: 12px; fill: #a9a6d6; }</style>
