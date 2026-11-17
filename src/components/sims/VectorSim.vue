<template>
  <SimFrame :title="$t('sims.vector.title')" :hint="$t('sims.vector.hint')" @reset="reset">
    <div class="row">
      <div class="col-12 col-sm-8">
        <svg ref="svg" viewBox="0 0 520 520" class="sim-svg no-pan" v-bind="drag.svgEvents">
          <defs>
            <marker v-for="c in ['a', 'b', 'r']" :id="'vh-' + c" :key="c" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0,0 L10,5 L0,10 z" :fill="COL[c]" /></marker>
          </defs>
          <CoordGrid />
          <!-- успоредник -->
          <path :d="`M${px(0)},${py(0)} L${px(A.x)},${py(A.y)} L${px(R.x)},${py(R.y)} L${px(Bv.x)},${py(Bv.y)} Z`" fill="#5be39b" fill-opacity=".08" stroke="#5be39b" stroke-opacity=".3" stroke-dasharray="4 4" />
          <line :x1="px(A.x)" :y1="py(A.y)" :x2="px(R.x)" :y2="py(R.y)" :stroke="COL.b" stroke-opacity=".45" stroke-width="3" stroke-dasharray="6 5" />
          <line :x1="px(0)" :y1="py(0)" :x2="px(R.x)" :y2="py(R.y)" :stroke="COL.r" stroke-width="5" marker-end="url(#vh-r)" />
          <line :x1="px(0)" :y1="py(0)" :x2="px(A.x)" :y2="py(A.y)" :stroke="COL.a" stroke-width="5" marker-end="url(#vh-a)" />
          <line :x1="px(0)" :y1="py(0)" :x2="px(Bv.x)" :y2="py(Bv.y)" :stroke="COL.b" stroke-width="5" marker-end="url(#vh-b)" />
          <g v-if="comp">
            <path :d="`M${px(0)},${py(0)} H${px(R.x)} V${py(R.y)}`" fill="none" :stroke="COL.r" stroke-dasharray="3 4" />
          </g>
          <text :x="px(A.x) + 10" :y="py(A.y) - 8" class="vl" :style="{ fill: COL.a }">a</text>
          <text :x="px(Bv.x) + 10" :y="py(Bv.y) - 8" class="vl" :style="{ fill: COL.b }">b</text>
          <text :x="px(R.x) + 10" :y="py(R.y) - 8" class="vl" :style="{ fill: COL.r }">{{ minus ? 'a − b' : 'a + b' }}</text>
          <g v-for="k in ['a', 'b']" :key="'h' + k" class="handle" @pointerdown="drag.begin($event, p => move(k, p))">
            <circle class="halo" :cx="px(V[k].x)" :cy="py(V[k].y)" r="18" :fill="COL[k]" />
          </g>
        </svg>
      </div>
      <div class="col-12 col-sm-4 q-pa-md column q-gutter-sm">
        <div class="formula" :style="{ color: COL.a }">a = ({{ V.a.x }}; {{ V.a.y }})</div>
        <div class="formula" :style="{ color: COL.b }">b = ({{ V.b.x }}; {{ V.b.y }})</div>
        <div class="formula" :style="{ color: COL.r }">{{ minus ? 'a − b' : 'a + b' }} = ({{ R.x }}; {{ R.y }})</div>
        <div class="text-soft">|{{ minus ? 'a − b' : 'a + b' }}| = √({{ R.x }}² + {{ R.y }}²) = {{ nf(Math.hypot(R.x, R.y)) }}</div>
      </div>
    </div>
    <template #controls>
      <div class="sim-controls">
        <q-btn-toggle v-model="minus" rounded unelevated no-caps toggle-color="primary" toggle-text-color="dark" color="dark" text-color="grey-4" :options="[{ label: 'a + b', value: false }, { label: 'a − b', value: true }]" />
        <q-toggle v-model="comp" color="positive" :label="$t('sims.vector.components')" />
        <div class="text-soft">{{ $t('sims.vector.note') }}</div>
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import CoordGrid from 'components/ui/CoordGrid.vue'
import { useSvgDrag, clamp } from 'src/composables/svg'

const { locale } = useI18n()
const nf = val => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 2 }).format(val)
const svg = ref(null); const drag = useSvgDrag(svg)
const U = 520 / 13; const px = x => 260 + x * U; const py = y => 260 - y * U
const COL = { a: '#f5c451', b: '#3dd6c6', r: '#ff8fa0' }
const V = reactive({ a: { x: 3, y: 1 }, b: { x: 1, y: 3 } })
const minus = ref(false); const comp = ref(true)
const A = computed(() => V.a)
const Bv = computed(() => (minus.value ? { x: -V.b.x, y: -V.b.y } : V.b))
const R = computed(() => ({ x: V.a.x + Bv.value.x, y: V.a.y + Bv.value.y }))
function move (k, p) { V[k].x = clamp(Math.round((p.x - 260) / U), -5, 5); V[k].y = clamp(Math.round((260 - p.y) / U), -5, 5) }
function reset () { Object.assign(V.a, { x: 3, y: 1 }); Object.assign(V.b, { x: 1, y: 3 }); minus.value = false; comp.value = true }
</script>

<style scoped>.vl { font-family: 'Philosopher', serif; font-size: 20px; font-weight: 700; font-style: italic; }</style>
