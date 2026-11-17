<template>
  <SimFrame :title="$t('sims.fence.title')" :hint="$t('sims.fence.hint')" @reset="reset">
    <svg ref="svg" viewBox="0 0 680 400" class="sim-svg no-pan" v-bind="svgEvents">
      <g :transform="`translate(${X0} ${Y0})`">
        <!-- решетка -->
        <line v-for="i in 15" :key="'v' + i" :x1="(i - 1) * C" y1="0" :x2="(i - 1) * C" :y2="10 * C" stroke="rgba(255,255,255,.07)" />
        <line v-for="i in 11" :key="'h' + i" x1="0" :y1="(i - 1) * C" :x2="14 * C" :y2="(i - 1) * C" stroke="rgba(255,255,255,.07)" />
        <!-- плочки (лице) -->
        <template v-if="showArea">
          <rect v-for="i in w * h" :key="'t' + i" :x="((i - 1) % w) * C + 2" :y="Math.floor((i - 1) / w) * C + 2" :width="C - 4" :height="C - 4" rx="3" fill="#5be39b" fill-opacity=".35" />
        </template>
        <!-- оградата (обиколка) -->
        <rect x="0" y="0" :width="w * C" :height="h * C" fill="none" stroke="#c8865d" stroke-width="5" />
        <circle v-for="(p, i) in posts" :key="'p' + i" :cx="p[0]" :cy="p[1]" r="4" fill="#ffe7a3" />
        <text :x="(w * C) / 2" y="-10" text-anchor="middle" class="dim">{{ w }} m</text>
        <text :x="w * C + 12" :y="(h * C) / 2 + 6" class="dim">{{ h }} m</text>
        <!-- дръжка -->
        <circle :cx="w * C" :cy="h * C" r="13" fill="#f5c451" stroke="#141731" stroke-width="2" class="grab" @pointerdown="drag" />
      </g>
    </svg>
    <template #controls>
      <div class="row justify-center q-mb-md q-gutter-md">
        <div class="readout formula" style="font-size:1.3rem"><span style="color:#ffb27a">P</span> = 2 · ({{ w }} + {{ h }}) = <b style="color:#ffb27a">{{ 2 * (w + h) }} m</b></div>
        <div v-if="showArea" class="readout formula" style="font-size:1.3rem"><span style="color:#5be39b">S</span> = {{ w }} · {{ h }} = <b style="color:#5be39b">{{ w * h }} m²</b></div>
      </div>
      <div class="row justify-center q-gutter-md">
        <q-toggle v-model="showArea" color="positive" :label="$t('sims.fence.area')" />
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed } from 'vue'
import SimFrame from 'components/ui/SimFrame.vue'
import { useSvgDrag } from 'src/composables/svg'
import { sfx } from 'src/composables/sound'
import { useReport } from 'src/composables/report'

const C = 32; const X0 = 60; const Y0 = 40
const svg = ref(null); const { begin, svgEvents } = useSvgDrag(svg)
const w = ref(5); const h = ref(3); const showArea = ref(false)
// по един кол на всеки метър от оградата
const posts = computed(() => {
  const out = []
  for (let i = 0; i <= w.value; i++) { out.push([i * C, 0]); out.push([i * C, h.value * C]) }
  for (let j = 1; j < h.value; j++) { out.push([0, j * C]); out.push([w.value * C, j * C]) }
  return out
})
function drag (e) {
  begin(e, p => {
    const nw = Math.max(1, Math.min(14, Math.round((p.x - X0) / C)))
    const nh = Math.max(1, Math.min(10, Math.round((p.y - Y0) / C)))
    if (nw !== w.value || nh !== h.value) { w.value = nw; h.value = nh; sfx('tick') }
  })
}
function reset () { w.value = 5; h.value = 3; showArea.value = false }
useReport('FenceSim', () => ({ w: w.value, h: h.value, P: 2 * (w.value + h.value), S: w.value * h.value, area: showArea.value }))
</script>

<style scoped>
.dim { fill: #fff; font-size: 16px; font-weight: 800; }
.grab { cursor: nwse-resize; }
</style>
