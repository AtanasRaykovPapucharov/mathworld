<template>
  <SimFrame :title="$t('sims.lever.title')" :hint="$t('sims.lever.hint')" @reset="reset">
    <svg ref="svg" viewBox="0 0 760 380" class="sim-svg no-pan" v-bind="drag.svgEvents">
      <polygon :points="`${PX},${PY + 8} ${PX - 34},${PY + 80} ${PX + 34},${PY + 80}`" fill="#62b6ff" />
      <rect x="250" :y="PY + 80" width="260" height="12" rx="6" fill="#4a4f8a" />
      <g :transform="`rotate(${theta} ${PX} ${PY})`">
        <rect :x="PX - 310" :y="PY - 6" width="620" height="12" rx="6" fill="#ffe7a3" />
        <g v-for="k in 13" :key="k">
          <line :x1="PX + (k - 7) * U" :x2="PX + (k - 7) * U" :y1="PY + 6" :y2="PY + 14" stroke="#141731" stroke-width="2" />
          <text :x="PX + (k - 7) * U" :y="PY + 28" text-anchor="middle" class="ax">{{ Math.abs(k - 7) }}</text>
        </g>
        <g v-for="s in sides" :key="s.id" class="handle" @pointerdown="drag.begin($event, p => moveW(s.id, p))">
          <rect v-for="i in s.m" :key="i" :x="PX + s.sign * s.d * U - 18" :y="PY - 6 - i * 16" width="36" height="15" rx="3" :fill="s.color" stroke="#141731" />
          <text :x="PX + s.sign * s.d * U" :y="PY - 14 - s.m * 16" text-anchor="middle" class="lbl" :style="{ fill: s.color }">{{ s.m }} kg</text>
        </g>
      </g>
      <circle :cx="PX" :cy="PY" r="7" fill="#141731" stroke="#ffe7a3" stroke-width="3" />
      <text x="380" y="34" text-anchor="middle" class="status" :style="{ fill: balanced ? '#5be39b' : '#ff8fa0' }">{{ balanced ? $t('sims.lever.balanced') : $t('sims.lever.tilted') }}</text>
    </svg>
    <template #controls>
      <div class="row justify-center q-mb-md">
        <div class="readout formula" style="font-size:1.35rem">
          <span style="color:#f5c451">{{ L.m }} · {{ L.d }} = {{ L.m * L.d }}</span>
          <span class="q-mx-md" :class="balanced ? 'text-positive' : 'text-negative'">{{ L.m * L.d === R.m * R.d ? '=' : L.m * L.d > R.m * R.d ? '>' : '<' }}</span>
          <span style="color:#3dd6c6">{{ R.m }} · {{ R.d }} = {{ R.m * R.d }}</span>
        </div>
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">{{ $t('sims.lever.leftMass') }} <b>{{ L.m }} kg</b></div><q-slider v-model="L.m" :min="1" :max="8" markers color="primary" /></div>
        <div class="ctl"><div class="ctl-label">{{ $t('sims.lever.rightMass') }} <b style="color:#3dd6c6">{{ R.m }} kg</b></div><q-slider v-model="R.m" :min="1" :max="8" markers color="accent" /></div>
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, reactive, computed, watch, onBeforeUnmount } from 'vue'
import SimFrame from 'components/ui/SimFrame.vue'
import { useSvgDrag, clamp } from 'src/composables/svg'

const svg = ref(null); const drag = useSvgDrag(svg)
const PX = 380; const PY = 200; const U = 50
const L = reactive({ m: 4, d: 3 }); const R = reactive({ m: 2, d: 5 })
const sides = computed(() => [{ id: 'L', sign: -1, color: '#f5c451', ...L }, { id: 'R', sign: 1, color: '#3dd6c6', ...R }])
const balanced = computed(() => L.m * L.d === R.m * R.d)
const target = computed(() => clamp((R.m * R.d - L.m * L.d) * 1.2, -14, 14))
const theta = ref(0); let v = 0; let raf = 0
function spring () { v += (target.value - theta.value) * 0.05; v *= 0.88; theta.value += v; if (Math.abs(v) > 0.01 || Math.abs(target.value - theta.value) > 0.01) raf = requestAnimationFrame(spring) }
watch(target, () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(spring) }, { immediate: true })
onBeforeUnmount(() => cancelAnimationFrame(raf))
function moveW (id, p) {
  const r = (theta.value * Math.PI) / 180
  const along = (p.x - PX) * Math.cos(r) + (p.y - PY) * Math.sin(r)
  const d = clamp(Math.round(Math.abs(along) / U), 1, 6)
  if (id === 'L' && along < 0) L.d = d
  if (id === 'R' && along > 0) R.d = d
}
function reset () { Object.assign(L, { m: 4, d: 3 }); Object.assign(R, { m: 2, d: 5 }) }
</script>

<style scoped>
.ax { font-size: 12px; fill: #e8e6ff; font-weight: 800; }
.lbl { font-size: 14px; font-weight: 800; }
.status { font-size: 20px; font-weight: 800; }
</style>
