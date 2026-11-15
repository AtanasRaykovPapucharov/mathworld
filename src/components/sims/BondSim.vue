<template>
  <SimFrame :title="$t('sims.bond.title')" :hint="mode === 'ionic' ? $t('sims.bond.hintIonic') : $t('sims.bond.hintCov')" @reset="reset">
    <div class="row justify-center q-pt-sm">
      <q-btn-toggle v-model="mode" rounded unelevated no-caps toggle-color="primary" toggle-text-color="dark" color="dark" text-color="grey-4"
        :options="[{ label: $t('sims.bond.ionic'), value: 'ionic' }, { label: $t('sims.bond.covalent'), value: 'cov' }]" @update:model-value="reset" />
    </div>
    <svg viewBox="0 0 760 380" class="sim-svg">
      <template v-if="mode === 'ionic'">
        <line v-if="t > 0.75" :x1="na.x + 40" :y1="190" :x2="cl.x - 40" :y2="190" stroke="#ffb86b" stroke-dasharray="6 6" stroke-opacity=".7" />
        <g :transform="`translate(${na.x}, 190)`">
          <circle :r="naR" fill="rgba(176,108,255,.2)" stroke="#b06cff" stroke-width="2" :stroke-opacity="t > 0.55 ? 0.15 : 0.9" />
          <circle r="34" fill="none" stroke="#b06cff" stroke-opacity=".35" stroke-dasharray="3 4" />
          <text y="9" text-anchor="middle" class="sym">Na<tspan v-if="t > 0.55" class="chg" dy="-16">+</tspan></text>
        </g>
        <g :transform="`translate(${cl.x}, 190)`">
          <circle r="58" fill="rgba(61,220,90,.15)" stroke="#3ddc5a" stroke-width="2" />
          <circle r="34" fill="none" stroke="#3ddc5a" stroke-opacity=".35" stroke-dasharray="3 4" />
          <text y="9" text-anchor="middle" class="sym">Cl<tspan v-if="t > 0.55" class="chg" dy="-16">−</tspan></text>
          <circle v-for="k in 7" :key="k" :cx="58 * Math.cos(clAng(k))" :cy="58 * Math.sin(clAng(k))" r="6" fill="#62b6ff" />
        </g>
        <circle :cx="eNa.x" :cy="eNa.y" r="7" fill="#ffe7a3" style="filter: drop-shadow(0 0 6px #ffe7a3)" />
        <text x="380" y="350" text-anchor="middle" class="cap">{{ t < 0.05 ? $t('sims.bond.capIonic0') : t < 0.75 ? $t('sims.bond.capIonic1') : $t('sims.bond.capIonic2') }}</text>
      </template>
      <template v-else>
        <g v-for="(h, i) in hs" :key="'h' + i">
          <line v-if="t > 0.8" :x1="OX" :y1="OY" :x2="h.x" :y2="h.y" stroke="#fff" stroke-width="3" stroke-opacity=".6" />
        </g>
        <circle :cx="OX" :cy="OY" r="56" fill="rgba(255,77,77,.15)" stroke="#ff4d4d" stroke-width="2" />
        <text :x="OX" :y="OY + 10" text-anchor="middle" class="sym">O</text>
        <circle v-for="(e, i) in oLone" :key="'l' + i" :cx="e.x" :cy="e.y" r="6" fill="#62b6ff" />
        <g v-for="(h, i) in hs" :key="'hh' + i">
          <circle :cx="h.x" :cy="h.y" r="30" fill="rgba(242,242,242,.12)" stroke="#f2f2f2" stroke-width="2" />
          <text :x="h.x" :y="h.y + 8" text-anchor="middle" class="sym small">H</text>
          <circle :cx="h.e1.x" :cy="h.e1.y" r="6" fill="#ffe7a3" />
          <circle :cx="h.e2.x" :cy="h.e2.y" r="6" fill="#62b6ff" />
        </g>
        <text x="380" y="360" text-anchor="middle" class="cap">{{ t < 0.05 ? $t('sims.bond.capCov0') : t < 0.8 ? $t('sims.bond.capCov1') : $t('sims.bond.capCov2') }}</text>
      </template>
    </svg>
    <template #controls>
      <div class="sim-controls">
        <q-btn unelevated rounded color="primary" text-color="dark" no-caps icon="bolt" :label="$t('sims.bond.react')" :disable="busy || t >= 1" @click="react" />
        <div class="readout formula" style="font-size:1.2rem">{{ mode === 'ionic' ? 'Na + Cl → Na⁺ Cl⁻' : '2 H + O → H–O–H' }}</div>
        <div class="text-soft">{{ mode === 'ionic' ? $t('sims.bond.noteIonic') : $t('sims.bond.noteCov') }}</div>
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed } from 'vue'
import SimFrame from 'components/ui/SimFrame.vue'
import { animate } from 'src/composables/svg'
import { sfx } from 'src/composables/sound'

const mode = ref('ionic'); const t = ref(0); const busy = ref(false)
const lerp = (a, b, k) => a + (b - a) * k
const k01 = (a, b) => Math.max(0, Math.min(1, (t.value - a) / (b - a)))
// йонна връзка
const na = computed(() => ({ x: lerp(220, 300, k01(0.75, 1)) }))
const cl = computed(() => ({ x: lerp(520, 450, k01(0.75, 1)) }))
const naR = computed(() => lerp(70, 40, k01(0.5, 0.75)))
const clAng = k => Math.PI + (k * 2 * Math.PI) / 8
const eNa = computed(() => {
  const s = k01(0.1, 0.55)
  const x0 = na.value.x + 70; const x1 = cl.value.x - 58
  return { x: lerp(x0, x1, s), y: 190 - Math.sin(s * Math.PI) * 60 }
})
// ковалентна връзка (H2O): ъгъл 104,5°
const OX = 380; const OY = 170
const dirs = [((90 + 52.25) * Math.PI) / 180, ((90 - 52.25) * Math.PI) / 180]
const hs = computed(() => dirs.map(a => {
  const d = lerp(230, 78, k01(0.05, 0.6))
  const x = OX + d * Math.cos(a); const y = OY + d * Math.sin(a)
  const mid = { x: OX + 50 * Math.cos(a), y: OY + 50 * Math.sin(a) }
  const s = k01(0.6, 0.8)
  const perp = { x: -Math.sin(a) * 7, y: Math.cos(a) * 7 }
  const e1From = { x: x - 30 * Math.cos(a), y: y - 30 * Math.sin(a) }
  const e2From = { x: OX + 56 * Math.cos(a), y: OY + 56 * Math.sin(a) }
  return { x, y, e1: { x: lerp(e1From.x, mid.x + perp.x, s), y: lerp(e1From.y, mid.y + perp.y, s) }, e2: { x: lerp(e2From.x, mid.x - perp.x, s), y: lerp(e2From.y, mid.y - perp.y, s) } }
}))
const oLone = computed(() => [-120, -100, -80, -60].map(d => ({ x: OX + 56 * Math.cos((d * Math.PI) / 180) + (d < -90 ? -14 : 14) * 0, y: OY + 56 * Math.sin((d * Math.PI) / 180) })))
async function react () { busy.value = true; sfx('zap'); setTimeout(() => sfx('ding'), 2000); await animate(2600, e => { t.value = e }, e => e); t.value = 1; busy.value = false }
function reset () { t.value = 0; busy.value = false }
</script>

<style scoped>
.sym { font-family: 'Philosopher', serif; font-size: 30px; font-weight: 700; fill: #fff; }
.sym.small { font-size: 22px; }
.chg { font-size: 20px; fill: #ffb86b; }
.cap { font-size: 15px; fill: #a9a6d6; font-weight: 700; }
</style>
