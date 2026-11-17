<template>
  <SimFrame :title="$t('sims.transform.title')" :hint="$t('sims.transform.hint')" @reset="reset">
    <div class="row justify-center q-pt-sm">
      <q-btn-toggle v-model="mode" rounded unelevated no-caps toggle-color="primary" toggle-text-color="dark" color="dark" text-color="grey-4"
        :options="[{ label: $t('sims.transform.reflect'), value: 'reflect' }, { label: $t('sims.transform.rotate'), value: 'rotate' }, { label: $t('sims.transform.translate'), value: 'translate' }]" />
    </div>
    <svg ref="svg" viewBox="0 0 640 480" class="sim-svg no-pan" v-bind="drag.svgEvents">
      <!-- огледало -->
      <g v-if="mode === 'reflect'">
        <line :x1="ext[0].x" :y1="ext[0].y" :x2="ext[1].x" :y2="ext[1].y" stroke="#62b6ff" stroke-width="4" style="filter: drop-shadow(0 0 6px #62b6ff)" />
        <line v-for="(p, i) in shape" :key="'c' + i" :x1="p.x" :y1="p.y" :x2="image[i].x" :y2="image[i].y" stroke="#fff" stroke-opacity=".25" stroke-dasharray="4 4" />
      </g>
      <g v-if="mode === 'rotate'">
        <path :d="arc" fill="rgba(245,196,81,.2)" stroke="#f5c451" />
        <line :x1="C.x" :y1="C.y" :x2="shape[0].x" :y2="shape[0].y" stroke="#fff" stroke-opacity=".3" stroke-dasharray="4 4" />
        <line :x1="C.x" :y1="C.y" :x2="image[0].x" :y2="image[0].y" stroke="#fff" stroke-opacity=".3" stroke-dasharray="4 4" />
      </g>
      <g v-if="mode === 'translate'">
        <line v-for="(p, i) in shape" :key="'v' + i" :x1="p.x" :y1="p.y" :x2="image[i].x" :y2="image[i].y" stroke="#5be39b" stroke-opacity=".35" />
      </g>

      <polygon :points="pts(image)" fill="#9d8cff" fill-opacity=".6" stroke="#d4ccff" stroke-width="2" />
      <g class="handle" @pointerdown="dragShape">
        <polygon :points="pts(shape)" fill="#f5c451" fill-opacity=".85" stroke="#fff" stroke-width="2" />
      </g>
      <text :x="shape[1].x" :y="shape[1].y - 10" class="lbl" style="fill:#f5c451">F</text>
      <text :x="image[1].x" :y="image[1].y - 10" class="lbl" style="fill:#d4ccff">F′</text>

      <template v-if="mode === 'reflect'">
        <g v-for="k in ['A', 'B']" :key="k" class="handle" @pointerdown="drag.begin($event, p => Object.assign(M[k], clampP(p)))">
          <circle class="halo" :cx="M[k].x" :cy="M[k].y" r="18" fill="#62b6ff" /><circle :cx="M[k].x" :cy="M[k].y" r="9" fill="#fff" stroke="#62b6ff" stroke-width="4" />
        </g>
      </template>
      <g v-if="mode === 'rotate'" class="handle" @pointerdown="drag.begin($event, p => Object.assign(C, clampP(p)))">
        <circle class="halo" :cx="C.x" :cy="C.y" r="18" fill="#f5c451" /><circle :cx="C.x" :cy="C.y" r="8" fill="#fff" stroke="#f5c451" stroke-width="4" />
      </g>
      <template v-if="mode === 'translate'">
        <line :x1="V0.x" :y1="V0.y" :x2="V0.x + V.x" :y2="V0.y + V.y" stroke="#5be39b" stroke-width="4" marker-end="url(#arr)" />
        <defs><marker id="arr" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#5be39b" /></marker></defs>
        <g class="handle" @pointerdown="drag.begin($event, p => { V.x = p.x - V0.x; V.y = p.y - V0.y })">
          <circle class="halo" :cx="V0.x + V.x" :cy="V0.y + V.y" r="18" fill="#5be39b" /><circle :cx="V0.x + V.x" :cy="V0.y + V.y" r="8" fill="#fff" stroke="#5be39b" stroke-width="4" />
        </g>
      </template>
    </svg>
    <template #controls>
      <div class="sim-controls">
        <template v-if="mode === 'rotate'">
          <div class="ctl"><div class="ctl-label">{{ $t('sims.transform.angle') }} <b>{{ angle }}°</b></div><q-slider v-model="angle" :min="-180" :max="180" :step="15" markers color="primary" /></div>
          <q-btn-group outline rounded><q-btn v-for="v in [90, 180, -90]" :key="v" outline color="grey-4" :label="v + '°'" @click="angle = v" /></q-btn-group>
        </template>
        <div class="text-soft">{{ $t('sims.transform.' + mode + 'Note') }}</div>
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import SimFrame from 'components/ui/SimFrame.vue'
import { useSvgDrag, useTween, clamp } from 'src/composables/svg'

const svg = ref(null)
const drag = useSvgDrag(svg)
const F = [[0, 0], [0, -90], [60, -90], [60, -68], [22, -68], [22, -52], [48, -52], [48, -32], [22, -32], [22, 0]]
const mode = ref('reflect')
const anchor = reactive({ x: 150, y: 300 })
const M = reactive({ A: { x: 320, y: 60 }, B: { x: 340, y: 430 } })
const C = reactive({ x: 330, y: 240 })
const V = reactive({ x: 260, y: -60 }); const V0 = { x: 60, y: 440 }
const angle = ref(90)
const angT = useTween(() => angle.value, 700)
const clampP = p => ({ x: clamp(p.x, 10, 630), y: clamp(p.y, 10, 470) })
const shape = computed(() => F.map(([x, y]) => ({ x: anchor.x + x, y: anchor.y + y })))
const pts = arr => arr.map(p => `${p.x},${p.y}`).join(' ')

function reflect (q) {
  const dx = M.B.x - M.A.x; const dy = M.B.y - M.A.y; const L = Math.hypot(dx, dy) || 1
  const ux = dx / L; const uy = dy / L; const t = (q.x - M.A.x) * ux + (q.y - M.A.y) * uy
  const px = M.A.x + ux * t; const py = M.A.y + uy * t
  return { x: 2 * px - q.x, y: 2 * py - q.y }
}
function rotate (q) {
  const r = (angT.value * Math.PI) / 180; const dx = q.x - C.x; const dy = q.y - C.y
  return { x: C.x + dx * Math.cos(r) - dy * Math.sin(r), y: C.y + dx * Math.sin(r) + dy * Math.cos(r) }
}
const image = computed(() => shape.value.map(q => (mode.value === 'reflect' ? reflect(q) : mode.value === 'rotate' ? rotate(q) : { x: q.x + V.x, y: q.y + V.y })))
const ext = computed(() => { const dx = M.B.x - M.A.x; const dy = M.B.y - M.A.y; return [{ x: M.A.x - dx * 2, y: M.A.y - dy * 2 }, { x: M.B.x + dx * 2, y: M.B.y + dy * 2 }] })
const arc = computed(() => {
  const q = shape.value[0]; const R = Math.min(60, Math.hypot(q.x - C.x, q.y - C.y))
  const a0 = Math.atan2(q.y - C.y, q.x - C.x); const a1 = a0 + (angT.value * Math.PI) / 180
  return `M${C.x},${C.y} L${C.x + R * Math.cos(a0)},${C.y + R * Math.sin(a0)} A${R},${R} 0 ${Math.abs(angT.value) > 180 ? 1 : 0},${angT.value >= 0 ? 1 : 0} ${C.x + R * Math.cos(a1)},${C.y + R * Math.sin(a1)} Z`
})
function dragShape (e) {
  let off = null
  drag.begin(e, p => { if (!off) off = { x: p.x - anchor.x, y: p.y - anchor.y }; anchor.x = clamp(p.x - off.x, 10, 570); anchor.y = clamp(p.y - off.y, 100, 470) })
}
function reset () { anchor.x = 150; anchor.y = 300; Object.assign(M.A, { x: 320, y: 60 }); Object.assign(M.B, { x: 340, y: 430 }); Object.assign(C, { x: 330, y: 240 }); Object.assign(V, { x: 260, y: -60 }); angle.value = 90 }
</script>
