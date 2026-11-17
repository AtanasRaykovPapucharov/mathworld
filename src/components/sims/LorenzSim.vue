<template>
  <SimFrame :title="$t('sims.lorenz.title')" :hint="$t('sims.lorenz.hint')" @reset="reset">
    <div class="wrap">
      <canvas ref="cv" width="700" height="440" class="cv" />
      <div class="badge">t = {{ t.toFixed(1) }} · {{ $t('sims.lorenz.gap') }}: <b :style="{ color: gap > 10 ? '#ff8fa0' : '#5be39b' }">{{ gap < 0.001 ? gap.toExponential(1) : gap.toFixed(3) }}</b></div>
    </div>
    <template #controls>
      <div class="row justify-center q-gutter-md q-mb-md">
        <div class="readout formula" style="font-size:.95rem">x′ = σ(y − x) · y′ = x(ρ − z) − y · z′ = xy − βz</div>
      </div>
      <div class="row q-gutter-sm justify-center q-mb-md">
        <q-btn unelevated rounded no-caps color="primary" text-color="dark" :icon="running ? 'pause' : 'play_arrow'" :label="running ? $t('sims.lorenz.pause') : $t('sims.lorenz.start')" @click="running = !running" />
        <q-btn outline rounded no-caps color="grey-4" icon="replay" :label="$t('sims.lorenz.again')" @click="reset" />
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">ρ <b>{{ rho }}</b> · {{ rho < 1 ? $t('sims.lorenz.rest') : rho < 24.74 ? $t('sims.lorenz.calm') : $t('sims.lorenz.chaos') }}</div><q-slider v-model="rho" :min="0.5" :max="40" :step="0.5" color="amber" /></div>
        <div class="ctl"><div class="ctl-label">{{ $t('sims.lorenz.view') }} <b>{{ view }}°</b></div><q-slider v-model="view" :min="0" :max="360" color="teal" /></div>
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import SimFrame from 'components/ui/SimFrame.vue'
import { sfx } from 'src/composables/sound'
import { useReport } from 'src/composables/report'

// Атракторът на Лоренц: три уравнения за конвекция във въздуха. Две почти еднакви начала —
// разлика една стохилядна — след малко се разделят напълно („ефектът на пеперудата“).
const SIG = 10; const BETA = 8 / 3
const cv = ref(null); const running = ref(false); const rho = ref(28); const view = ref(20)
const t = ref(0); const gap = ref(1e-5); const split = ref(false)
let A = []; let B = []; let pa = []; let pb = []; let ctx = null; let raf = 0
const f = ([x, y, z]) => [SIG * (y - x), x * (rho.value - z) - y, x * y - BETA * z]
function rk4 (s, h) {
  const add = (a, b, k) => a.map((v, i) => v + b[i] * k)
  const k1 = f(s); const k2 = f(add(s, k1, h / 2)); const k3 = f(add(s, k2, h / 2)); const k4 = f(add(s, k3, h))
  return s.map((v, i) => v + (h / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]))
}
const proj = ([x, y, z]) => { const a = (view.value * Math.PI) / 180; const u = x * Math.cos(a) + y * Math.sin(a); return [350 + u * 9, 420 - z * 7.4] }
function reset () { running.value = false; t.value = 0; split.value = false; A = [1, 1, 1]; B = [1 + 1e-5, 1, 1]; pa = [A]; pb = [B]; gap.value = 1e-5; draw() }
function path (pts, col) {
  ctx.strokeStyle = col; ctx.lineWidth = 1.3; ctx.beginPath()
  pts.forEach((p, i) => { const [u, v] = proj(p); i ? ctx.lineTo(u, v) : ctx.moveTo(u, v) }); ctx.stroke()
}
function draw () {
  if (!ctx) return
  ctx.fillStyle = '#0d1233'; ctx.fillRect(0, 0, 700, 440)
  ctx.globalAlpha = 0.85; path(pa, '#ffe7a3'); path(pb, '#ff6b81'); ctx.globalAlpha = 1
  ;[[A, '#ffe7a3'], [B, '#ff6b81']].forEach(([p, c]) => { const [u, v] = proj(p); ctx.fillStyle = c; ctx.beginPath(); ctx.arc(u, v, 5, 0, 7); ctx.fill() })
}
function frame () {
  if (running.value) {
    for (let i = 0; i < 6; i++) {
      A = rk4(A, 0.005); B = rk4(B, 0.005); t.value += 0.005
      if (i % 2) { pa.push(A); pb.push(B) }
    }
    if (pa.length > 4000) { pa.splice(0, pa.length - 4000); pb.splice(0, pb.length - 4000) }
    gap.value = Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2])
    if (!split.value && gap.value > 10) { split.value = true; sfx('ding') }
    draw()
  }
  raf = requestAnimationFrame(frame)
}
watch(rho, reset)
watch(view, draw)
onMounted(() => { ctx = cv.value.getContext('2d'); reset(); raf = requestAnimationFrame(frame) })
onBeforeUnmount(() => cancelAnimationFrame(raf))
useReport('LorenzSim', () => ({ rho: rho.value, t: Math.floor(t.value), split: split.value }))
</script>

<style scoped>
.wrap { position: relative; }
.cv { width: 100%; height: auto; display: block; border-radius: 12px; }
.badge { position: absolute; top: 10px; left: 12px; padding: 3px 12px; border-radius: 999px; background: rgba(11,13,34,.8); color: #e9e6ff; font-size: .85rem; }
</style>
