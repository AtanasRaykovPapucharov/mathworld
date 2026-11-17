<template>
  <SimFrame :title="$t('sims.ftree.title')" :hint="$t('sims.ftree.hint')" @reset="reset">
    <svg viewBox="0 0 700 420" class="sim-svg">
      <rect x="0" y="392" width="700" height="28" fill="#1d3a2a" />
      <path v-for="(d, lv) in paths" :key="lv" :d="d" fill="none" :stroke="color(lv)" :stroke-width="Math.max(1, 9 - lv * 0.85)" stroke-linecap="round" />
      <text x="16" y="30" class="lbl" style="fill:#ffe7a3">{{ $t('sims.ftree.level', { n: depth }) }}</text>
    </svg>
    <template #controls>
      <div class="row justify-center q-gutter-md q-mb-md">
        <div class="readout">{{ $t('sims.ftree.branches') }}: <b>2<sup>{{ depth }}</sup> − 1 = {{ 2 ** depth - 1 }}</b></div>
        <div class="readout">{{ $t('sims.ftree.tips') }}: <b>2<sup>{{ depth - 1 }}</sup> = {{ 2 ** (depth - 1) }}</b></div>
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">{{ $t('sims.ftree.depth') }} <b>{{ depth }}</b></div><q-slider v-model="depth" :min="1" :max="11" markers color="primary" /></div>
        <div class="ctl"><div class="ctl-label">{{ $t('sims.ftree.angle') }} <b>{{ angle }}°</b></div><q-slider v-model="angle" :min="5" :max="90" color="teal" /></div>
        <div class="ctl"><div class="ctl-label">{{ $t('sims.ftree.ratio') }} <b>{{ ratio.toFixed(2) }}</b></div><q-slider v-model="ratio" :min="0.5" :max="0.8" :step="0.01" color="amber" /></div>
        <q-toggle v-model="wind" color="accent" :label="$t('sims.ftree.wind')" />
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import SimFrame from 'components/ui/SimFrame.vue'
import { useReport } from 'src/composables/report'

// Фрактално дърво: всеки клон се разделя на два по-къси — същото правило на всяко ниво.
const depth = ref(7); const angle = ref(25); const ratio = ref(0.7); const wind = ref(false)
const sway = ref(0)
const color = lv => `hsl(${28 + lv * 9}, ${45 + lv * 4}%, ${30 + lv * 5}%)`
const paths = computed(() => {
  const out = Array.from({ length: depth.value }, () => '')
  const a = (angle.value * Math.PI) / 180
  const grow = (x, y, dir, len, lv) => {
    const x2 = x + len * Math.cos(dir); const y2 = y - len * Math.sin(dir)
    out[lv] += `M${x.toFixed(1)} ${y.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`
    if (lv + 1 >= depth.value) return
    const s = sway.value * (lv + 1) * 0.02
    grow(x2, y2, dir + a + s, len * ratio.value, lv + 1)
    grow(x2, y2, dir - a + s, len * ratio.value, lv + 1)
  }
  grow(350, 395, Math.PI / 2, 110, 0)
  return out
})
let raf = 0; const t0 = performance.now()
const loop = now => { sway.value = wind.value ? Math.sin((now - t0) / 700) : 0; raf = requestAnimationFrame(loop) }
onMounted(() => { raf = requestAnimationFrame(loop) })
onBeforeUnmount(() => cancelAnimationFrame(raf))
function reset () { depth.value = 7; angle.value = 25; ratio.value = 0.7; wind.value = false }
useReport('FractalTreeSim', () => ({ depth: depth.value, angle: angle.value, wind: wind.value }))
</script>
