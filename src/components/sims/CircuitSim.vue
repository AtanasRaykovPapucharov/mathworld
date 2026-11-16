<template>
  <SimFrame :title="$t('sims.circuit.title')" :hint="$t('sims.circuit.hint')" @reset="reset">
    <svg viewBox="0 0 760 400" class="sim-svg">
      <!-- батерия отляво -->
      <g transform="translate(110, 200)">
        <line x1="-18" y1="-10" x2="18" y2="-10" stroke="#fff" stroke-width="4" /><line x1="-10" y1="6" x2="10" y2="6" stroke="#fff" stroke-width="4" />
        <text x="-34" y="0" text-anchor="end" class="lbl">{{ U }} V</text>
      </g>
      <path v-for="(w, i) in wires" :key="i" :d="w" fill="none" stroke="#a9a6d6" stroke-width="4" stroke-linejoin="round" />
      <!-- резистори -->
      <g v-for="(r, i) in resistors" :key="'r' + i" :transform="`translate(${r.x}, ${r.y})`">
        <rect x="-45" y="-16" width="90" height="32" rx="6" fill="#1b1f3f" :stroke="r.col" stroke-width="3" />
        <path d="M-35 0 l8 -9 l10 18 l10 -18 l10 18 l10 -18 l10 18 l7 -9" fill="none" :stroke="r.col" stroke-width="2.5" />
        <text :x="r.side ? -58 : 0" :y="r.side ? -4 : -24" :text-anchor="r.side ? 'end' : 'middle'" class="lbl" :style="{ fill: r.col }">R{{ i + 1 }} = {{ r.R }} Ω</text>
        <text :x="r.side ? -58 : 0" :y="r.side ? 16 : 36" :text-anchor="r.side ? 'end' : 'middle'" class="sm">I = {{ nf(r.I) }} A · U = {{ nf(r.I * r.R) }} V</text>
      </g>
      <!-- електрони -->
      <circle v-for="(p, i) in dots" :key="'d' + i" :cx="p.x" :cy="p.y" r="4.5" fill="#f5c451" />
    </svg>
    <template #controls>
      <div class="row justify-center q-gutter-sm q-mb-md">
        <q-btn-toggle v-model="mode" rounded unelevated no-caps toggle-color="primary" toggle-text-color="dark" color="dark" :options="[{ label: $t('sims.circuit.series'), value: 's' }, { label: $t('sims.circuit.parallel'), value: 'p' }]" />
      </div>
      <div class="row justify-center q-gutter-md q-mb-md">
        <div class="readout formula" style="font-size:1.05rem">{{ mode === 's' ? 'R = R₁ + R₂' : '1/R = 1/R₁ + 1/R₂' }} → R = {{ nf(Req) }} Ω</div>
        <div class="readout formula" style="font-size:1.05rem">I = U / R = {{ nf(U / Req) }} A</div>
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label"><span><i class="sym">U</i></span> <b>{{ U }} V</b></div><q-slider v-model="U" :min="2" :max="24" :step="2" color="warning" /></div>
        <div class="ctl"><div class="ctl-label"><span><i class="sym">R₁</i></span> <b>{{ R1 }} Ω</b></div><q-slider v-model="R1" :min="1" :max="20" color="negative" /></div>
        <div class="ctl"><div class="ctl-label"><span><i class="sym">R₂</i></span> <b>{{ R2 }} Ω</b></div><q-slider v-model="R2" :min="1" :max="20" color="info" /></div>
        <div class="text-soft">{{ mode === 's' ? $t('sims.circuit.noteS') : $t('sims.circuit.noteP') }}</div>
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { useReport } from 'src/composables/report'
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import { sfx } from 'src/composables/sound'

const { locale } = useI18n()
const nf = v => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 2 }).format(v)
const mode = ref('s'); const U = ref(12); const R1 = ref(6); const R2 = ref(3)
watch(mode, () => sfx('click'))
const Req = computed(() => mode.value === 's' ? R1.value + R2.value : (R1.value * R2.value) / (R1.value + R2.value))
const I = computed(() => U.value / Req.value)
useReport('CircuitSim', () => ({ mode: mode.value, Req: Req.value, I: I.value }))
// контури (полилинии), по които текат електроните
const loops = computed(() => mode.value === 's'
  ? [{ pts: [[110, 190], [110, 80], [650, 80], [650, 320], [110, 320], [110, 210]], I: I.value }]
  : [
      { pts: [[110, 190], [110, 80], [650, 80], [650, 320], [110, 320], [110, 210]], I: U.value / R1.value },
      { pts: [[110, 190], [110, 80], [250, 80], [250, 200], [550, 200], [550, 80], [650, 80], [650, 320], [110, 320], [110, 210]], I: U.value / R2.value }
    ])
const wires = computed(() => mode.value === 's'
  ? ['M110 190 L110 80 L650 80 L650 320 L110 320 L110 210']
  : ['M110 190 L110 80 L650 80 L650 320 L110 320 L110 210', 'M250 80 L250 200 L550 200 L550 80'])
const resistors = computed(() => mode.value === 's'
  ? [{ x: 380, y: 80, R: R1.value, I: I.value, col: '#ff6b81' }, { x: 650, y: 200, R: R2.value, I: I.value, col: '#62b6ff', side: true }]
  : [{ x: 400, y: 80, R: R1.value, I: U.value / R1.value, col: '#ff6b81' }, { x: 400, y: 200, R: R2.value, I: U.value / R2.value, col: '#62b6ff' }])
function along (pts, s) {
  const segs = []; let L = 0
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); segs.push(d); L += d }
  s = ((s % L) + L) % L
  for (let i = 0; i < segs.length; i++) {
    if (s <= segs[i]) { const k = s / segs[i]; return { x: pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, y: pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k } }
    s -= segs[i]
  }
  return { x: pts[0][0], y: pts[0][1] }
}
const dots = ref([]); const phase = [0, 0]; let raf = 0; let last = 0
function loop (now) {
  const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now
  const out = []
  loops.value.forEach((lp, k) => {
    phase[k] = (phase[k] || 0) + lp.I * 22 * dt
    const n = mode.value === 's' ? 26 : 16
    for (let i = 0; i < n; i++) {
      const p = along(lp.pts, phase[k] + i * 1500 / n)
      // в успоредна схема общите участъци се покриват от двата контура — изместваме вторите точки
      out.push(k === 1 ? { x: p.x + 0.01, y: p.y } : p)
    }
  })
  dots.value = out
  raf = requestAnimationFrame(loop)
}
function reset () { mode.value = 's'; U.value = 12; R1.value = 6; R2.value = 3 }
onMounted(() => { raf = requestAnimationFrame(loop) })
onBeforeUnmount(() => cancelAnimationFrame(raf))
</script>

<style scoped>.lbl { font-size: 15px; font-weight: 800; } .sm { font-size: 12px; fill: #a9a6d6; }</style>
