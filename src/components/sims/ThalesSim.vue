<template>
  <SimFrame :title="$t('sims.thales.title')" :hint="$t('sims.thales.hint')" @reset="reset">
    <svg ref="svg" viewBox="0 0 640 480" class="sim-svg no-pan" v-bind="drag.svgEvents">
      <circle :cx="O.x" :cy="O.y" :r="R" fill="rgba(157,140,255,.06)" stroke="#9d8cff" stroke-width="3" />
      <line :x1="A.x" :y1="A.y" :x2="B.x" :y2="B.y" stroke="#a9a6d6" stroke-width="3" />

      <!-- радиус и равнобедрени триъгълници -->
      <g v-if="showRadius" class="fade-in">
        <polygon :points="`${A.x},${A.y} ${O.x},${O.y} ${C.x},${C.y}`" fill="#ff6b81" fill-opacity=".14" />
        <polygon :points="`${B.x},${B.y} ${O.x},${O.y} ${C.x},${C.y}`" fill="#f5c451" fill-opacity=".14" />
        <line :x1="O.x" :y1="O.y" :x2="C.x" :y2="C.y" stroke="#fff" stroke-width="2" stroke-dasharray="6 5" />
        <g stroke="#fff" stroke-width="2.5">
          <path v-for="(m, i) in ticks" :key="i" :d="m" />
        </g>
        <path :d="angleArc(C, A, O, 30).d" fill="#ff6b81" fill-opacity=".8" />
        <path :d="angleArc(C, O, B, 30).d" fill="#f5c451" fill-opacity=".8" />
      </g>

      <polygon :points="`${A.x},${A.y} ${B.x},${B.y} ${C.x},${C.y}`" fill="none" stroke="#3dd6c6" stroke-width="3.5" stroke-linejoin="round" />
      <!-- ъгли при A и B -->
      <path :d="angleArc(A, B, C, 38).d" fill="#ff6b81" fill-opacity=".75" />
      <path :d="angleArc(B, A, C, 38).d" fill="#f5c451" fill-opacity=".75" />
      <text :x="A.x + 62 * Math.cos(arcA.mid)" :y="A.y + 62 * Math.sin(arcA.mid) + 6" text-anchor="middle" class="deg" style="fill:#ff8fa0">{{ Math.round(arcA.deg) }}°</text>
      <text :x="B.x + 62 * Math.cos(arcB.mid)" :y="B.y + 62 * Math.sin(arcB.mid) + 6" text-anchor="middle" class="deg" style="fill:#ffd77a">{{ Math.round(arcB.deg) }}°</text>

      <!-- ъгъл при C -->
      <path v-if="isRight && !showRadius" :d="rightMark" fill="rgba(91,227,155,.25)" stroke="#5be39b" stroke-width="2.5" />
      <path v-else-if="!showRadius" :d="angleArc(C, A, B, 30).d" :fill="cColor" fill-opacity=".6" />
      <g>
        <rect :x="labelC.x - 36" :y="labelC.y - 20" width="72" height="32" rx="16" :fill="cColor" />
        <text :x="labelC.x" :y="labelC.y + 2" text-anchor="middle" class="cdeg">{{ cDeg }}°</text>
      </g>

      <circle :cx="O.x" :cy="O.y" r="5" fill="#fff" />
      <text :x="O.x" :y="O.y + 26" text-anchor="middle" class="vname">O</text>
      <text :x="A.x - 22" :y="A.y + 8" text-anchor="middle" class="vname">A</text>
      <text :x="B.x + 22" :y="B.y + 8" text-anchor="middle" class="vname">B</text>
      <circle :cx="A.x" :cy="A.y" r="6" fill="#fff" />
      <circle :cx="B.x" :cy="B.y" r="6" fill="#fff" />

      <g class="handle" @pointerdown="startDrag">
        <circle class="halo" :cx="C.x" :cy="C.y" r="18" fill="#fff" />
        <circle :cx="C.x" :cy="C.y" r="10" fill="#fff" stroke="#3dd6c6" stroke-width="4" />
      </g>
      <text :x="C.x + nC.x * 30" :y="C.y + nC.y * 30 + 7" text-anchor="middle" class="vname">C</text>
    </svg>

    <template #controls>
      <div class="row items-center q-gutter-md">
        <q-toggle v-model="showRadius" color="primary" :label="$t('sims.thales.radius')" />
        <q-toggle v-model="free" color="negative" :label="$t('sims.thales.free')" @update:model-value="onFree" />
        <q-btn unelevated rounded color="secondary" no-caps :icon="spinning ? 'pause' : 'play_arrow'" :label="$t('sims.thales.animate')" :disable="free" @click="toggleSpin" />
      </div>
      <transition name="fade" mode="out-in">
        <div :key="explainKey" class="q-mt-md explain">
          <template v-if="free && !onCircle">{{ cDeg > 90 ? $t('sims.thales.inside') : $t('sims.thales.outside') }}</template>
          <template v-else-if="showRadius">
            <span class="formula" style="font-size:1.1rem;white-space:normal">
              <span style="color:#ff8fa0">{{ a }}°</span> + <span style="color:#ffd77a">{{ b }}°</span> + (<span style="color:#ff8fa0">{{ a }}°</span> + <span style="color:#ffd77a">{{ b }}°</span>) = 180° &nbsp;⇒&nbsp; ∠C = {{ a + b }}°
            </span>
            <div class="text-soft q-mt-xs">{{ $t('sims.thales.why') }}</div>
          </template>
          <template v-else>{{ $t('sims.thales.always') }}</template>
        </div>
      </transition>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed, onBeforeUnmount } from 'vue'
import SimFrame from 'components/ui/SimFrame.vue'
import { useSvgDrag, angleArc, clamp } from 'src/composables/svg'

const svg = ref(null)
const drag = useSvgDrag(svg)
const O = { x: 320, y: 250 }; const R = 185
const A = { x: O.x - R, y: O.y }; const B = { x: O.x + R, y: O.y }
const phi = ref(-1.05)
const freePt = ref(null)
const free = ref(false)
const showRadius = ref(false)
const spinning = ref(false)
let raf = 0

const C = computed(() => (free.value && freePt.value) ? freePt.value : { x: O.x + R * Math.cos(phi.value), y: O.y + R * Math.sin(phi.value) })
const onCircle = computed(() => Math.abs(Math.hypot(C.value.x - O.x, C.value.y - O.y) - R) < 4)
const arcA = computed(() => angleArc(A, B, C.value, 38))
const arcB = computed(() => angleArc(B, A, C.value, 38))
const cRaw = computed(() => angleArc(C.value, A, B, 30).deg)
const cDeg = computed(() => (onCircle.value ? 90 : Math.round(cRaw.value)))
const isRight = computed(() => cDeg.value === 90)
const cColor = computed(() => (isRight.value ? '#5be39b' : cDeg.value > 90 ? '#ff6b81' : '#62b6ff'))
const a = computed(() => Math.round(arcA.value.deg))
const b = computed(() => 90 - a.value)
const explainKey = computed(() => (free.value && !onCircle.value ? 'f' + (cDeg.value > 90) : showRadius.value ? 'r' : 'n'))

// посока „навън“ от O към C — за етикети
const nC = computed(() => { const dx = C.value.x - O.x; const dy = C.value.y - O.y; const L = Math.hypot(dx, dy) || 1; return { x: dx / L, y: dy / L } })
const labelC = computed(() => ({ x: C.value.x - nC.value.x * 62, y: C.value.y - nC.value.y * 62 }))

const rightMark = computed(() => {
  const c = C.value; const s = 20
  const u = norm(A.x - c.x, A.y - c.y); const v = norm(B.x - c.x, B.y - c.y)
  return `M${c.x + u.x * s},${c.y + u.y * s} L${c.x + (u.x + v.x) * s},${c.y + (u.y + v.y) * s} L${c.x + v.x * s},${c.y + v.y * s} L${c.x},${c.y} Z`
})
function norm (x, y) { const L = Math.hypot(x, y) || 1; return { x: x / L, y: y / L } }

// чертички за равни отсечки OA = OB = OC
const ticks = computed(() => [A, B, C.value].map(P => {
  const mx = (O.x + P.x) / 2; const my = (O.y + P.y) / 2
  const n = norm(-(P.y - O.y), P.x - O.x)
  return `M${mx - n.x * 8},${my - n.y * 8} L${mx + n.x * 8},${my + n.y * 8}`
}))

function startDrag (e) {
  stopSpin()
  drag.begin(e, p => {
    if (free.value) { freePt.value = { x: clamp(p.x, 20, 620), y: clamp(p.y, 20, 460) }; return }
    let ang = Math.atan2(p.y - O.y, p.x - O.x)
    const eps = 0.06
    if (Math.abs(Math.sin(ang)) < Math.sin(eps)) ang = (ang >= 0 ? 1 : -1) * (Math.abs(ang) < Math.PI / 2 ? eps : Math.PI - eps)
    phi.value = ang
  })
}
function onFree (v) { freePt.value = v ? { ...C.value } : null; if (!v) stopSpin() }
function toggleSpin () {
  if (spinning.value) { stopSpin(); return }
  spinning.value = true
  let last = performance.now()
  const step = now => {
    phi.value -= (now - last) * 0.0006; last = now
    if (Math.abs(Math.sin(phi.value)) < 0.05) phi.value -= 0.11
    raf = requestAnimationFrame(step)
  }
  raf = requestAnimationFrame(step)
}
function stopSpin () { spinning.value = false; cancelAnimationFrame(raf) }
onBeforeUnmount(stopSpin)
function reset () { stopSpin(); free.value = false; freePt.value = null; showRadius.value = false; phi.value = -1.05 }
</script>

<style scoped>
.deg { font-size: 17px; font-weight: 800; }
.cdeg { font-size: 18px; font-weight: 800; fill: #141731; }
.vname { font-family: 'Philosopher', serif; font-size: 22px; font-weight: 700; fill: #fff; }
.explain { min-height: 2.6em; color: var(--ink); }
.fade-in { animation: fadeIn .4s; }
@keyframes fadeIn { from { opacity: 0 } to { opacity: 1 } }
</style>
