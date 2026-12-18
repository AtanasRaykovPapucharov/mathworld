<template>
  <SimFrame :title="$t('sims.darts.title')" :hint="mode === 'square' ? $t('sims.darts.hintSq') : $t('sims.darts.hintSeg')" @reset="clear">
    <div class="row justify-center q-pt-sm">
      <q-btn-toggle v-model="mode" rounded unelevated no-caps toggle-color="primary" toggle-text-color="dark" color="dark" text-color="grey-4"
        :options="[{ label: $t('sims.darts.square'), value: 'square' }, { label: $t('sims.darts.segment'), value: 'segment' }]" @update:model-value="clear" />
    </div>
    <canvas ref="cv" class="cv" @pointerdown="down" @pointermove="move" @pointerup="up" @pointerleave="up" />
    <template #controls>
      <div class="row justify-center q-gutter-md q-mb-md">
        <template v-if="mode === 'square'">
          <div class="readout formula" style="font-size:1.1rem">P ≈ {{ hit }}/{{ total }} = {{ total ? nf(hit / total) : '-' }} &nbsp;·&nbsp; {{ $t('sims.darts.exact') }} π/4 ≈ {{ nf(Math.PI / 4) }}</div>
          <div class="readout formula" style="font-size:1.1rem">π ≈ 4 · {{ total ? nf(hit / total) : '…' }} = <span class="text-positive">{{ total ? nf((4 * hit) / total) : '…' }}</span></div>
        </template>
        <template v-else>
          <div class="readout formula" style="font-size:1.1rem">P = (β − α)/(b − a) = ({{ nf(beta) }} − {{ nf(alpha) }})/10 = {{ nf((beta - alpha) / 10) }}</div>
          <div class="readout">{{ $t('sims.darts.measured') }}: {{ total ? nf(hit / total) : '-' }}</div>
        </template>
      </div>
      <div class="sim-controls">
        <q-btn v-for="k in [1, 10, 100, 1000]" :key="k" unelevated rounded no-caps color="primary" text-color="dark" :label="'× ' + k" @click="throwN(k)" />
        <q-btn outline rounded no-caps color="grey-4" icon="delete_sweep" :label="$t('sims.darts.clear')" @click="clear" />
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import { sfx } from 'src/composables/sound'

const { locale } = useI18n()
const nf = v => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 3 }).format(v)
const W = 760; const H = 400
const cv = ref(null); let ctx = null
const mode = ref('square'); const hit = ref(0); const total = ref(0)
const alpha = ref(3); const beta = ref(6.5)
let pts = []; let dragH = null
const SQ = { x: 230, y: 30, s: 340 } // квадрат със страна a
const SEG = { x0: 60, x1: 700, y: 220 } // отсечка [0; 10]
const sx = v => SEG.x0 + (v / 10) * (SEG.x1 - SEG.x0)
function draw () {
  const c = ctx; c.clearRect(0, 0, W, H)
  if (mode.value === 'square') {
    c.fillStyle = 'rgba(255,255,255,.03)'; c.fillRect(SQ.x, SQ.y, SQ.s, SQ.s)
    c.strokeStyle = '#a9a6d6'; c.lineWidth = 2; c.strokeRect(SQ.x, SQ.y, SQ.s, SQ.s)
    c.beginPath(); c.arc(SQ.x + SQ.s / 2, SQ.y + SQ.s / 2, SQ.s / 2, 0, Math.PI * 2); c.fillStyle = 'rgba(91,227,155,.08)'; c.fill(); c.strokeStyle = '#5be39b'; c.stroke()
    c.fillStyle = '#e9e6ff'; c.font = 'bold 14px Nunito'; c.fillText('a', SQ.x + SQ.s / 2 - 4, SQ.y + SQ.s + 20); c.fillText('r = a/2', SQ.x + SQ.s / 2 + 8, SQ.y + SQ.s / 2 - 6)
    c.beginPath(); c.moveTo(SQ.x + SQ.s / 2, SQ.y + SQ.s / 2); c.lineTo(SQ.x + SQ.s, SQ.y + SQ.s / 2); c.stroke()
  } else {
    c.strokeStyle = '#a9a6d6'; c.lineWidth = 4; c.beginPath(); c.moveTo(SEG.x0, SEG.y); c.lineTo(SEG.x1, SEG.y); c.stroke()
    c.fillStyle = 'rgba(245,196,81,.25)'; c.fillRect(sx(alpha.value), SEG.y - 40, sx(beta.value) - sx(alpha.value), 80)
    c.fillStyle = '#a9a6d6'; c.font = '13px Nunito'
    for (let k = 0; k <= 10; k++) { c.fillRect(sx(k) - 1, SEG.y + 6, 2, 10); c.fillText(String(k), sx(k) - 4, SEG.y + 32) }
    for (const [v, l] of [[alpha.value, 'α'], [beta.value, 'β']]) { c.fillStyle = '#f5c451'; c.beginPath(); c.arc(sx(v), SEG.y - 52, 11, 0, Math.PI * 2); c.fill(); c.fillStyle = '#141731'; c.font = 'bold 14px Nunito'; c.fillText(l, sx(v) - 4, SEG.y - 47) }
  }
  for (const q of pts) { c.fillStyle = q.in ? '#5be39b' : '#ff6b81'; c.beginPath(); c.arc(q.x, q.y, 3, 0, Math.PI * 2); c.fill() }
}
function throwN (k) {
  for (let i = 0; i < k; i++) {
    let q
    if (mode.value === 'square') { const x = SQ.x + Math.random() * SQ.s; const y = SQ.y + Math.random() * SQ.s; q = { x, y, in: Math.hypot(x - SQ.x - SQ.s / 2, y - SQ.y - SQ.s / 2) <= SQ.s / 2 } } else { const v = Math.random() * 10; q = { x: sx(v), y: SEG.y - 30 + Math.random() * 60, in: v >= alpha.value && v <= beta.value } }
    total.value++; if (q.in) hit.value++
    pts.push(q)
  }
  if (pts.length > 6000) pts = pts.slice(-6000)
  sfx(k === 1 ? 'pop' : 'tick'); draw()
}
function clear () { pts = []; hit.value = 0; total.value = 0; if (ctx) draw() }
function pt (e) { const r = cv.value.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H } }
function down (e) {
  if (mode.value !== 'segment') return
  const p = pt(e); const da = Math.abs(p.x - sx(alpha.value)); const db = Math.abs(p.x - sx(beta.value))
  if (Math.min(da, db) < 30 && p.y < SEG.y) { dragH = da < db ? 'a' : 'b'; cv.value.setPointerCapture(e.pointerId) }
}
function move (e) {
  if (!dragH) return
  const v = Math.round(((pt(e).x - SEG.x0) / (SEG.x1 - SEG.x0)) * 20) / 2
  if (dragH === 'a') alpha.value = Math.max(0, Math.min(beta.value - 0.5, v)); else beta.value = Math.min(10, Math.max(alpha.value + 0.5, v))
  clear()
}
function up () { dragH = null }
watch(mode, () => draw())
onMounted(() => { const d = Math.min(2, window.devicePixelRatio || 1); cv.value.width = W * d; cv.value.height = H * d; ctx = cv.value.getContext('2d'); ctx.setTransform(d, 0, 0, d, 0, 0); draw() })
</script>

<style scoped>.cv { width: 100%; aspect-ratio: 760 / 400; display: block; touch-action: none; }</style>
