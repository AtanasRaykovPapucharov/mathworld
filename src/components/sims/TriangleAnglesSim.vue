<template>
  <SimFrame :title="$t('sims.triangle.title')" :hint="$t('sims.triangle.hint')" @reset="reset">
    <svg ref="svg" viewBox="0 0 640 490" class="sim-svg no-pan" :class="{ dragging: drag.active.value }" v-bind="drag.svgEvents">
      <!-- права линия за 180° -->
      <g class="base" :class="{ on: torn }">
        <line :x1="TP.x - 130" :x2="TP.x + 130" :y1="TP.y" :y2="TP.y" stroke="#a9a6d6" stroke-width="3" stroke-linecap="round" />
        <circle :cx="TP.x" :cy="TP.y" r="4" fill="#fff" />
        <text :x="TP.x + 120" :y="TP.y + 26" text-anchor="end" class="lbl180">180°</text>
      </g>

      <polygon :points="`${P.A.x},${P.A.y} ${P.B.x},${P.B.y} ${P.C.x},${P.C.y}`" fill="rgba(61,214,198,.08)" stroke="#3dd6c6" stroke-width="3" stroke-linejoin="round" />

      <!-- ъглите (клинове) -->
      <g v-for="w in wedges" :key="w.id" class="wedge" :style="{ transform: w.transform, transitionDelay: torn ? w.delay : '0ms' }">
        <path :d="w.d" :fill="w.color" fill-opacity=".78" stroke="#141731" stroke-width="1.5" />
        <text :x="w.lx" :y="w.ly + 6" text-anchor="middle" class="deg" :transform="`rotate(${-w.rot} ${w.lx} ${w.ly})`">{{ w.val }}°</text>
      </g>

      <!-- върхове -->
      <g v-for="k in ['A', 'B', 'C']" :key="k" class="handle" @pointerdown="startDrag($event, k)">
        <circle class="halo" :cx="P[k].x" :cy="P[k].y" r="18" fill="#fff" />
        <circle :cx="P[k].x" :cy="P[k].y" r="9" fill="#fff" stroke="#3dd6c6" stroke-width="4" />
        <text :x="P[k].x + off(k).x" :y="P[k].y + off(k).y" text-anchor="middle" class="vname">{{ k }}</text>
      </g>
    </svg>
    <template #controls>
      <div class="row items-center q-gutter-md">
        <q-btn unelevated rounded color="primary" text-color="dark" no-caps :icon="torn ? 'undo' : 'content_cut'" :label="torn ? $t('sims.triangle.back') : $t('sims.triangle.tear')" @click="torn = !torn" />
        <q-space />
        <div class="readout formula" style="font-size:1.25rem">
          <span style="color:#ff8fa0">{{ vals[0] }}°</span> + <span style="color:#f5c451">{{ vals[1] }}°</span> + <span style="color:#3dd6c6">{{ vals[2] }}°</span> = 180°
        </div>
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import SimFrame from 'components/ui/SimFrame.vue'
import { useSvgDrag, clamp, deg } from 'src/composables/svg'

const svg = ref(null)
const drag = useSvgDrag(svg)
const START = { A: { x: 130, y: 330 }, B: { x: 520, y: 350 }, C: { x: 330, y: 70 } }
const P = reactive(JSON.parse(JSON.stringify(START)))
const torn = ref(false)
const TP = { x: 320, y: 455 }
const R = 46
const COLORS = { A: '#ff6b81', B: '#f5c451', C: '#3dd6c6' }

function startDrag (e, k) {
  torn.value = false
  drag.begin(e, p => { P[k].x = clamp(p.x, 30, 610); P[k].y = clamp(p.y, 30, 380) })
}

function interior (k) {
  const others = ['A', 'B', 'C'].filter(x => x !== k)
  const V = P[k]; const U = P[others[0]]; const W = P[others[1]]
  const a1 = Math.atan2(U.y - V.y, U.x - V.x); const a2 = Math.atan2(W.y - V.y, W.x - V.x)
  let d = a2 - a1
  while (d > Math.PI) d -= 2 * Math.PI
  while (d <= -Math.PI) d += 2 * Math.PI
  return d > 0 ? { s: deg(a1), sweep: deg(d) } : { s: deg(a2), sweep: deg(-d) }
}

const vals = computed(() => {
  const a = Math.round(interior('A').sweep); const b = Math.round(interior('B').sweep)
  return [a, b, 180 - a - b]
})

const wedges = computed(() => {
  let acc = 180
  return ['A', 'B', 'C'].map((k, i) => {
    const { s, sweep } = interior(k)
    const e = (sweep * Math.PI) / 180
    const d = `M0,0 L${R},0 A${R},${R} 0 0,1 ${(R * Math.cos(e)).toFixed(2)},${(R * Math.sin(e)).toFixed(2)} Z`
    let target = acc; acc += sweep
    while (target - s > 180) target -= 360
    while (target - s < -180) target += 360
    const rot = torn.value ? target : s
    const pos = torn.value ? TP : P[k]
    const mid = e / 2; const lr = R + 20
    return {
      id: k, d, color: COLORS[k], val: vals.value[i], rot,
      lx: lr * Math.cos(mid), ly: lr * Math.sin(mid),
      transform: `translate(${pos.x}px, ${pos.y}px) rotate(${rot}deg)`,
      delay: i * 180 + 'ms'
    }
  })
})

// Етикет на върха — извън триъгълника
function off (k) {
  const cx = (P.A.x + P.B.x + P.C.x) / 3; const cy = (P.A.y + P.B.y + P.C.y) / 3
  const dx = P[k].x - cx; const dy = P[k].y - cy; const L = Math.hypot(dx, dy) || 1
  return { x: (dx / L) * 28, y: (dy / L) * 28 + 7 }
}
function reset () { Object.assign(P.A, START.A); Object.assign(P.B, START.B); Object.assign(P.C, START.C); torn.value = false }
</script>

<style scoped>
.wedge { transform-origin: 0 0; transform-box: view-box; transition: transform 1s var(--ease-spring); }
.dragging .wedge { transition: none; }
.deg { font-size: 15px; font-weight: 800; fill: #fff; paint-order: stroke; stroke: #141731; stroke-width: 4px; }
.vname { font-family: 'Philosopher', serif; font-size: 22px; font-weight: 700; fill: #fff; }
.base { opacity: .25; transition: opacity .6s; }
.base.on { opacity: 1; }
.lbl180 { font-family: 'Philosopher', serif; font-size: 22px; font-weight: 700; fill: #ffe7a3; }
</style>
