<template>
  <SimFrame :title="$t('sims.circleArea.title')" :hint="$t('sims.circleArea.hint')" @reset="reset">
    <svg viewBox="0 0 760 360" class="sim-svg">
      <circle :cx="CX" :cy="CY" :r="R" fill="none" stroke="rgba(255,255,255,.15)" stroke-dasharray="4 4" />
      <g v-for="w in wedges" :key="n + '-' + w.i" class="wedge" :style="{ transform: w.t, transitionDelay: open ? w.i * 25 + 'ms' : '0ms' }">
        <path :d="wedgePath" :fill="w.c" stroke="#141731" stroke-width="1.5" />
      </g>
      <g v-if="open" class="labels">
        <path :d="`M${X0 - W / 2} ${TOP - 18} H${X0 - W / 2 + (n / 2) * W}`" stroke="#f5c451" stroke-width="3" />
        <text :x="X0 - W / 2 + (n / 2) * W / 2" :y="TOP - 28" text-anchor="middle" class="dim" style="fill:#f5c451">π · r</text>
        <path :d="`M${X0 + (n / 2) * W + 12} ${TOP} V${TOP + R}`" stroke="#3dd6c6" stroke-width="3" />
        <text :x="X0 + (n / 2) * W + 20" :y="TOP + R / 2 + 6" class="dim txt-halo" style="fill:#3dd6c6">r</text>
      </g>
      <line v-else :x1="CX" :y1="CY" :x2="CX + R" :y2="CY" stroke="#fff" stroke-width="2" />
      <text v-if="!open" :x="CX + R / 2" :y="CY - 8" text-anchor="middle" class="dim txt-halo">r</text>
    </svg>
    <template #controls>
      <div class="row justify-center q-mb-md">
        <div class="readout formula" style="font-size:1.35rem">S ≈ (π · r) · r = <span class="text-positive">π · r²</span></div>
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">{{ $t('sims.circleArea.slices') }} <b>{{ n }}</b></div><q-slider v-model="n" :min="4" :max="36" :step="2" markers color="primary" @update:model-value="open = false" /></div>
        <q-btn unelevated rounded color="secondary" no-caps :icon="open ? 'undo' : 'unfold_more'" :label="open ? $t('sims.circleArea.close') : $t('sims.circleArea.open')" @click="open = !open" />
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed } from 'vue'
import SimFrame from 'components/ui/SimFrame.vue'

const R = 110; const CX = 180; const CY = 185; const TOP = 140
const n = ref(12); const open = ref(false)
const th = computed(() => (2 * Math.PI) / n.value)
const W = computed(() => 2 * R * Math.sin(th.value / 2))
const X0 = computed(() => 350 + W.value / 2)
const wedgePath = computed(() => {
  const h = th.value / 2
  return `M0,0 L${(R * Math.cos(-h)).toFixed(2)},${(R * Math.sin(-h)).toFixed(2)} A${R},${R} 0 0,1 ${(R * Math.cos(h)).toFixed(2)},${(R * Math.sin(h)).toFixed(2)} Z`
})
const near = (target, from) => { let t = target; while (t - from > 180) t -= 360; while (t - from < -180) t += 360; return t }
const wedges = computed(() => Array.from({ length: n.value }, (_, i) => {
  const phi = -90 + (i + 0.5) * (360 / n.value)
  const half = n.value / 2; const down = i < half; const j = down ? i : i - half
  let t
  if (!open.value) t = `translate(${CX}px, ${CY}px) rotate(${phi}deg)`
  else if (down) t = `translate(${X0.value + j * W.value}px, ${TOP}px) rotate(${near(90, phi)}deg)`
  else t = `translate(${X0.value + j * W.value + W.value / 2}px, ${TOP + R * Math.cos(th.value / 2)}px) rotate(${near(-90, phi)}deg)`
  return { i, t, c: down ? '#f5c451' : '#3dd6c6' }
}))
function reset () { n.value = 12; open.value = false }
</script>

<style scoped>
.wedge { transform-origin: 0 0; transform-box: view-box; transition: transform 1.1s var(--ease-spring); }
.labels { animation: fadeIn .6s .9s both; }
.dim { font-family: 'Philosopher', serif; font-size: 22px; font-weight: 700; fill: #fff; }
@keyframes fadeIn { from { opacity: 0 } to { opacity: 1 } }
</style>
