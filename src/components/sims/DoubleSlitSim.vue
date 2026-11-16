<template>
  <SimFrame :title="$t('sims.dslit.title')" :hint="$t('sims.dslit.hint')" @reset="reset">
    <canvas ref="cv" class="cv" />
    <template #controls>
      <div class="row justify-center q-gutter-sm q-mb-md">
        <q-btn-toggle v-model="slits" rounded unelevated no-caps toggle-color="primary" toggle-text-color="dark" color="dark" :options="[{ label: $t('sims.dslit.one'), value: 1 }, { label: $t('sims.dslit.two'), value: 2 }]" @update:model-value="clear" />
        <q-btn-toggle v-model="particle" rounded unelevated no-caps toggle-color="info" toggle-text-color="dark" color="dark" :options="[{ label: $t('sims.dslit.electrons'), value: 'e' }, { label: $t('sims.dslit.photons'), value: 'p' }, { label: $t('sims.dslit.balls'), value: 'b' }]" @update:model-value="clear" />
      </div>
      <div class="row justify-center q-gutter-md q-mb-md">
        <div class="readout">{{ $t('sims.dslit.count') }}: <b class="q-ml-xs text-gold">{{ count }}</b></div>
        <div class="readout text-soft" style="max-width: 460px">{{ particle === 'b' ? $t('sims.dslit.noteBalls') : detector && slits === 2 ? $t('sims.dslit.noteDet') : $t('sims.dslit.note') }}</div>
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">{{ $t('sims.dslit.rate') }} <b>{{ rate }}/s</b></div><q-slider v-model="rate" :min="1" :max="400" color="warning" /></div>
        <q-toggle v-model="detector" color="negative" icon="visibility" :disable="slits === 1 || particle === 'b'" :label="$t('sims.dslit.detector')" @update:model-value="clear" />
        <q-toggle v-model="curve" color="positive" :label="$t('sims.dslit.curve')" />
        <q-btn outline rounded no-caps color="grey-4" icon="delete_sweep" :label="$t('sims.dslit.clear')" @click="clear" />
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { useReport } from 'src/composables/report'
import { ref, onMounted, onBeforeUnmount } from 'vue'
import SimFrame from 'components/ui/SimFrame.vue'
import { sfx } from 'src/composables/sound'

const W = 760; const H = 400; const BX = 300; const SX = 600; const HY = H / 2
const cv = ref(null); const slits = ref(2); const particle = ref('e'); const detector = ref(false); const rate = ref(40); const curve = ref(false); const count = ref(0)
let ctx = null; let raf = 0; let last = 0; let acc = 0
useReport('DoubleSlitSim', () => ({ count: count.value, slits: slits.value, detector: detector.value }))
let hits = []; let flying = []; let bins = new Array(100).fill(0)
const sinc2 = u => (Math.abs(u) < 1e-6 ? 1 : (Math.sin(u) / u) ** 2)
// u ∈ [−1, 1] — позиция по екрана; връща относителна вероятност 0..1
function prob (u) {
  if (particle.value === 'b') { // класически топчета: две ивици срещу процепите
    const g = s => Math.exp(-(((u - s) / 0.07) ** 2))
    return slits.value === 1 ? g(0) : Math.max(g(-0.22), g(0.22))
  }
  const A = 4.2; const B = 16
  if (slits.value === 1) return sinc2(A * u)
  if (detector.value) return 0.5 * (sinc2(A * (u - 0.04)) + sinc2(A * (u + 0.04)))
  return Math.cos(B * u) ** 2 * sinc2(A * u)
}
function sample () { for (let k = 0; k < 400; k++) { const u = Math.random() * 2 - 1; if (Math.random() < prob(u)) return u } return 0 }
const slitY = () => (slits.value === 1 ? [0] : [-0.22, 0.22]).map(s => HY + s * 170)
function spawn () {
  const u = sample(); const ys = slitY(); const sy = ys[Math.floor(Math.random() * ys.length)]
  flying.push({ x: 50, y: HY, sy, ty: HY + u * 180, u, t: 0 })
}
function color () { return particle.value === 'e' ? '#62b6ff' : particle.value === 'p' ? '#f5c451' : '#ffb86b' }
function draw () {
  ctx.fillStyle = '#0b0d22'; ctx.fillRect(0, 0, W, H)
  // пушка
  ctx.fillStyle = '#3a3f73'; ctx.fillRect(20, HY - 22, 44, 44); ctx.fillStyle = color(); ctx.beginPath(); ctx.arc(64, HY, 5, 0, 7); ctx.fill()
  // преграда
  ctx.fillStyle = '#555a8a'
  const ys = slitY(); let y0 = 0
  for (const y of ys) { ctx.fillRect(BX - 5, y0, 10, y - 9 - y0); y0 = y + 9 }
  ctx.fillRect(BX - 5, y0, 10, H - y0)
  if (detector.value && slits.value === 2 && particle.value !== 'b') { ctx.fillStyle = '#ff6b81'; for (const y of ys) { ctx.beginPath(); ctx.arc(BX + 22, y - 18, 7, 0, 7); ctx.fill(); ctx.fillRect(BX + 18, y - 12, 8, 4) } }
  // летящи частици
  ctx.fillStyle = color()
  for (const f of flying) { ctx.beginPath(); ctx.arc(f.x, f.y, particle.value === 'b' ? 4 : 2.6, 0, 7); ctx.fill() }
  // екран
  ctx.fillStyle = '#05060f'; ctx.fillRect(SX, 10, 50, H - 20)
  ctx.fillStyle = color(); ctx.globalAlpha = particle.value === 'b' ? 0.8 : 0.7
  for (const h of hits) ctx.fillRect(SX + h.x, h.y, 1.6, 1.6)
  ctx.globalAlpha = 1
  // хистограма
  const mx = Math.max(1, ...bins)
  ctx.fillStyle = 'rgba(155,140,255,.55)'
  bins.forEach((b, i) => { const y = HY - 180 + i * 3.6; ctx.fillRect(SX + 56, y, (b / mx) * 90, 3) })
  if (curve.value) {
    ctx.strokeStyle = '#5be39b'; ctx.lineWidth = 2; ctx.beginPath()
    for (let i = 0; i <= 200; i++) { const u = -1 + i / 100; const x = SX + 56 + prob(u) * 90; const y = HY + u * 180; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y) }
    ctx.stroke()
  }
}
function loop (now) {
  const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now
  acc += dt * rate.value
  while (acc >= 1) { acc -= 1; spawn() }
  const keep = []
  for (const f of flying) {
    f.t += dt * 1.6
    if (f.t < 0.5) { const k = f.t / 0.5; f.x = 64 + (BX - 64) * k; f.y = HY + (f.sy - HY) * k } else { const k = Math.min(1, (f.t - 0.5) / 0.5); f.x = BX + (SX - BX) * k; f.y = f.sy + (f.ty - f.sy) * k }
    if (f.t >= 1) {
      hits.push({ x: 4 + Math.random() * 42, y: f.ty }); count.value++
      const bi = Math.floor((f.u + 1) * 50); if (bi >= 0 && bi < 100) bins[bi]++
      if (rate.value < 6) sfx('tick')
    } else keep.push(f)
  }
  flying = keep.slice(-300)
  if (hits.length > 9000) hits = hits.slice(-9000)
  draw()
  raf = requestAnimationFrame(loop)
}
function clear () { hits = []; flying = []; bins = new Array(100).fill(0); count.value = 0 }
function reset () { slits.value = 2; particle.value = 'e'; detector.value = false; rate.value = 40; curve.value = false; clear() }
onMounted(() => { cv.value.width = W; cv.value.height = H; ctx = cv.value.getContext('2d'); raf = requestAnimationFrame(loop) })
onBeforeUnmount(() => cancelAnimationFrame(raf))
</script>

<style scoped>.cv { width: 100%; aspect-ratio: 760 / 400; display: block; border-radius: 12px; }</style>
