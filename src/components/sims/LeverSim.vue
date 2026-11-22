<template>
  <SimFrame :title="$t('sims.lever.title')" :hint="$t('sims.lever.hint')" @reset="reset">
    <svg ref="svg" viewBox="0 0 760 380" class="sim-svg no-pan" v-bind="drag.svgEvents">
      <polygon :points="`${PX},${PY + 8} ${PX - 34},${PY + 80} ${PX + 34},${PY + 80}`" fill="#62b6ff" />
      <rect x="250" :y="PY + 80" width="260" height="12" rx="6" fill="#4a4f8a" />
      <!-- силите: тегло на товарите (надолу) и реакция в опората (нагоре), тънко и полупрозрачно -->
      <g v-if="vec" class="forces" pointer-events="none">
        <g v-for="f in forces" :key="f.id" :style="{ color: f.color }">
          <line :x1="f.x" :y1="f.y1" :x2="f.x" :y2="f.y2 - f.dir * 7" stroke="currentColor" stroke-width="2" />
          <polygon :points="`${f.x},${f.y2} ${f.x - 5},${f.y2 - f.dir * 9} ${f.x + 5},${f.y2 - f.dir * 9}`" fill="currentColor" />
          <text :x="f.dir > 0 ? f.x : f.x + 8" :y="f.dir > 0 ? f.y2 + 14 : f.y2 + 4" :text-anchor="f.dir > 0 ? 'middle' : 'start'" class="fl" fill="currentColor">{{ f.label }} = {{ f.n }} N</text>
        </g>
      </g>
      <g :transform="`rotate(${theta} ${PX} ${PY})`">
        <rect :x="PX - 310" :y="PY - 6" width="620" height="12" rx="6" fill="#ffe7a3" />
        <g v-for="k in 13" :key="k">
          <line :x1="PX + (k - 7) * U" :x2="PX + (k - 7) * U" :y1="PY + 6" :y2="PY + 14" stroke="#141731" stroke-width="2" />
          <text :x="PX + (k - 7) * U" :y="PY + 28" text-anchor="middle" class="ax">{{ Math.abs(k - 7) }}</text>
        </g>
        <text :x="PX + 322" :y="PY + 28" class="ax">m</text>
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
          <span style="color:#f5c451">{{ L.m }} kg · {{ L.d }} m = {{ L.m * L.d }} kg·m</span>
          <span class="q-mx-md" :class="balanced ? 'text-positive' : 'text-negative'">{{ L.m * L.d === R.m * R.d ? '=' : L.m * L.d > R.m * R.d ? '>' : '<' }}</span>
          <span style="color:#3dd6c6">{{ R.m }} kg · {{ R.d }} m = {{ R.m * R.d }} kg·m</span>
        </div>
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">{{ $t('sims.lever.leftMass') }} <b>{{ L.m }} kg</b></div><q-slider v-model="L.m" :min="1" :max="8" markers color="primary" /></div>
        <div class="ctl"><div class="ctl-label">{{ $t('sims.lever.rightMass') }} <b style="color:#3dd6c6">{{ R.m }} kg</b></div><q-slider v-model="R.m" :min="1" :max="8" markers color="accent" /></div>
      </div>
      <div class="row justify-center q-mt-sm"><VectorToggle forces /></div>
    </template>
  </SimFrame>
</template>

<script setup>
import VectorToggle from 'components/ui/VectorToggle.vue'
import { useVectors } from 'src/composables/vectors'
import { ref, reactive, computed, watch, onBeforeUnmount } from 'vue'
import SimFrame from 'components/ui/SimFrame.vue'
import { useSvgDrag, clamp } from 'src/composables/svg'
const vec = useVectors()

const svg = ref(null); const drag = useSvgDrag(svg)
const PX = 380; const PY = 200; const U = 50
const L = reactive({ m: 4, d: 3 }); const R = reactive({ m: 2, d: 5 })
const sides = computed(() => [{ id: 'L', sign: -1, color: '#f5c451', ...L }, { id: 'R', sign: 1, color: '#3dd6c6', ...R }])
const G = 9.8; const FS = 6 // px за 1 kg
// точка от гредата (dx по гредата) след завъртането
function onBeam (dx, dy) { const r = (theta.value * Math.PI) / 180; return { x: PX + dx * Math.cos(r) - dy * Math.sin(r), y: PY + dx * Math.sin(r) + dy * Math.cos(r) } }
const forces = computed(() => {
  const out = sides.value.map((s, i) => {
    const p = onBeam(s.sign * s.d * U, 6)
    return { id: s.id, color: s.color, x: p.x, y1: p.y + 2, y2: p.y + 34 + s.m * FS, dir: 1, label: 'F' + '₁₂'[i], n: Math.round(s.m * G) }
  })
  const m = L.m + R.m
  out.push({ id: 'N', color: '#e8e6ff', x: PX, y1: PY - 9, y2: PY - 22 - m * FS, dir: -1, label: 'N', n: Math.round(m * G) })
  return out
})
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
.ax { font-size: 12px; fill: #e8e6ff; font-weight: 800; paint-order: stroke; stroke: #141731; stroke-width: 3px; }
.forces { opacity: 0.55; }
.fl { font-size: 11px; font-weight: 700; paint-order: stroke; stroke: #141731; stroke-width: 3px; }
.lbl { font-size: 14px; font-weight: 800; }
.status { font-size: 20px; font-weight: 800; }
</style>
