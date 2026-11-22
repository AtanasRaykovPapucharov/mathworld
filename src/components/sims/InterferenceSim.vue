<template>
  <SimFrame :title="$t('sims.interference.title')" :hint="$t('sims.interference.hint')" @reset="reset">
    <canvas ref="cv" class="cv" />
    <template #controls>
      <div class="row justify-center q-gutter-md q-mb-md">
        <div class="readout formula" style="font-size:1.1rem">Δy ≈ λ · L / d</div>
        <div class="readout text-soft">{{ $t('sims.interference.note') }}</div>
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label"><span>{{ $t('sims.interference.sep') }} <i class="sym">d</i></span> <b>{{ d / 2 }} mm</b></div><q-slider v-model="d" :min="20" :max="140" :step="10" color="primary" /></div>
        <div class="ctl"><div class="ctl-label"><span>{{ $t('sims.interference.lambda') }} <i class="sym">λ</i></span> <b>{{ lam / 2 }} mm</b></div><q-slider v-model="lam" :min="12" :max="40" :step="2" color="info" /></div>
        <q-toggle v-model="intensity" color="warning" :label="$t('sims.interference.intensity')" />
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import SimFrame from 'components/ui/SimFrame.vue'

const W = 760; const H = 380; const G = 4 // клетка в px
const cv = ref(null); const d = ref(70); const lam = ref(22); const intensity = ref(false)
let ctx = null; let raf = 0; let img = null; let t = 0
const SX = 40 // източници вляво
function frame () {
  t += 0.12
  const cols = Math.floor((W - 120) / G); const rows = Math.floor(H / G)
  const k = (2 * Math.PI) / lam.value; const y1 = H / 2 - d.value / 2; const y2 = H / 2 + d.value / 2
  const data = img.data
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const x = SX + i * G; const y = j * G
    const r1 = Math.hypot(x - SX, y - y1); const r2 = Math.hypot(x - SX, y - y2)
    let v
    if (intensity.value) { const a = 2 * Math.cos((k * (r1 - r2)) / 2); v = (a * a) / 4 } else v = (Math.cos(k * r1 - t) + Math.cos(k * r2 - t)) / 4 + 0.5
    const R = Math.round(20 + v * 90); const Gc = Math.round(30 + v * 170); const B = Math.round(70 + v * 185)
    for (let dy = 0; dy < G; dy++) for (let dx = 0; dx < G; dx++) { const p = ((j * G + dy) * W + (SX + i * G + dx)) * 4; data[p] = R; data[p + 1] = Gc; data[p + 2] = B; data[p + 3] = 255 }
  }
  ctx.putImageData(img, 0, 0)
  // екран: средна интензивност
  const sx = W - 70
  ctx.fillStyle = '#0b0d22'; ctx.fillRect(sx - 10, 0, 80, H)
  ctx.strokeStyle = '#ffe7a3'; ctx.lineWidth = 2; ctx.beginPath()
  for (let y = 0; y <= H; y += 2) { const r1 = Math.hypot(sx - SX, y - y1); const r2 = Math.hypot(sx - SX, y - y2); const a = Math.cos((k * (r1 - r2)) / 2) ** 2; const xx = sx + a * 55; y ? ctx.lineTo(xx, y) : ctx.moveTo(xx, y) }
  ctx.stroke()
  ctx.fillStyle = '#f5c451'; for (const yy of [y1, y2]) { ctx.beginPath(); ctx.arc(SX, yy, 6, 0, Math.PI * 2); ctx.fill() }
  raf = requestAnimationFrame(frame)
}
function reset () { d.value = 70; lam.value = 22; intensity.value = false }
onMounted(() => { cv.value.width = W; cv.value.height = H; ctx = cv.value.getContext('2d'); img = ctx.createImageData(W, H); raf = requestAnimationFrame(frame) })
onBeforeUnmount(() => cancelAnimationFrame(raf))
</script>

<style scoped>.cv { width: 100%; aspect-ratio: 760 / 380; display: block; image-rendering: pixelated; }</style>
