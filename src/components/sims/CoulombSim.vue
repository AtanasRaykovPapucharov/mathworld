<template>
  <SimFrame :title="$t('sims.coulomb.title')" :hint="$t('sims.coulomb.hint')" @reset="reset">
    <svg ref="svg" viewBox="0 0 760 360" class="sim-svg no-pan" v-bind="drag.svgEvents">
      <!-- поле -->
      <g v-if="field">
        <line v-for="(a, i) in arrows" :key="i" :x1="a.x" :y1="a.y" :x2="a.x + a.dx" :y2="a.y + a.dy" stroke="#a9a6d6" :stroke-opacity="a.o" stroke-width="1.6" />
      </g>
      <line x1="40" x2="720" y1="180" y2="180" stroke="#a9a6d6" stroke-opacity=".3" />
      <g v-for="(c, i) in charges" :key="i">
        <line :x1="c.x" y1="180" :x2="c.x + c.fx" y2="180" :stroke="attract ? '#5be39b' : '#ff8fa0'" stroke-width="6" marker-end="url(#cou-ar)" v-if="vec && Math.abs(c.fx) > 3" />
        <g class="handle" @pointerdown="drag.begin($event, p => move(i, p))">
          <circle class="halo" :cx="c.x" cy="180" r="34" :fill="c.q >= 0 ? '#ff6b81' : '#62b6ff'" />
          <circle :cx="c.x" cy="180" :r="14 + Math.abs(c.q) * 3" :fill="c.q > 0 ? '#ff6b81' : c.q < 0 ? '#62b6ff' : '#6f6ca3'" stroke="#fff" stroke-width="2" />
          <text :x="c.x" y="187" text-anchor="middle" class="q">{{ c.q > 0 ? '+' : c.q < 0 ? '−' : '0' }}</text>
        </g>
      </g>
      <defs><marker id="cou-ar" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#fff" /></marker></defs>
      <path :d="`M${charges[0].x} 250 V260 H${charges[1].x} V250`" fill="none" stroke="#f5c451" />
      <text :x="(charges[0].x + charges[1].x) / 2" y="280" text-anchor="middle" class="lbl">r = {{ nf(r * 100) }} cm</text>
    </svg>
    <template #controls>
      <div class="row justify-center q-gutter-md q-mb-md">
        <div class="readout formula" style="font-size:1.15rem">F = k · |q₁ · q₂| / r² = {{ nf(F) }} N</div>
        <div class="readout">{{ q1 * q2 === 0 ? '-' : attract ? $t('sims.coulomb.attract') : $t('sims.coulomb.repel') }}</div>
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">q₁ <b>{{ q1 }} μC</b></div><q-slider v-model="q1" :min="-5" :max="5" markers color="negative" /></div>
        <div class="ctl"><div class="ctl-label">q₂ <b>{{ q2 }} μC</b></div><q-slider v-model="q2" :min="-5" :max="5" markers color="info" /></div>
        <q-toggle v-model="field" color="primary" :label="$t('sims.coulomb.field')" />
      </div>
      <div class="row justify-center q-mt-sm"><VectorToggle forces /></div>
    </template>
  </SimFrame>
</template>

<script setup>
import VectorToggle from 'components/ui/VectorToggle.vue'
import { useVectors } from 'src/composables/vectors'
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import { useSvgDrag, clamp } from 'src/composables/svg'
const vec = useVectors()

const { locale } = useI18n()
const nf = val => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 2 }).format(val)
const svg = ref(null); const drag = useSvgDrag(svg)
const PXM = 1000 // 1 cm = 10 px
const q1 = ref(3); const q2 = ref(-2); const x1 = ref(260); const x2 = ref(500); const field = ref(true)
const r = computed(() => Math.abs(x2.value - x1.value) / PXM)
const F = computed(() => (9e9 * Math.abs(q1.value * q2.value) * 1e-12) / (r.value * r.value))
const attract = computed(() => q1.value * q2.value < 0)
const len = computed(() => Math.min(160, Math.log10(1 + F.value * 10) * 60))
const charges = computed(() => {
  const dir = Math.sign(x2.value - x1.value) || 1; const s = attract.value ? 1 : -1
  return [{ x: x1.value, q: q1.value, fx: q1.value * q2.value ? s * dir * len.value : 0 }, { x: x2.value, q: q2.value, fx: q1.value * q2.value ? -s * dir * len.value : 0 }]
})
const arrows = computed(() => {
  const out = []
  for (let gx = 40; gx <= 720; gx += 40) for (let gy = 40; gy <= 320; gy += 40) {
    let ex = 0; let ey = 0
    for (const [x, q] of [[x1.value, q1.value], [x2.value, q2.value]]) { const dx = gx - x; const dy = gy - 180; const d2 = dx * dx + dy * dy + 100; const d = Math.sqrt(d2); ex += (q * dx) / (d2 * d); ey += (q * dy) / (d2 * d) }
    const m = Math.hypot(ex, ey); if (!m) continue
    out.push({ x: gx, y: gy, dx: (ex / m) * 14, dy: (ey / m) * 14, o: Math.min(0.9, 0.15 + m * 4000) })
  }
  return out
})
function move (i, p) { const x = clamp(p.x, 50, 710); if (i === 0) x1.value = Math.abs(x - x2.value) < 40 ? x1.value : x; else x2.value = Math.abs(x - x1.value) < 40 ? x2.value : x }
function reset () { q1.value = 3; q2.value = -2; x1.value = 260; x2.value = 500; field.value = true }
</script>

<style scoped>
.q { font-size: 20px; font-weight: 800; fill: #141731; pointer-events: none; }
.lbl { font-size: 14px; font-weight: 800; fill: #f5c451; }
</style>
