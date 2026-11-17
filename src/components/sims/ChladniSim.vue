<template>
  <SimFrame :title="$t('sims.chladni.title')" :hint="$t('sims.chladni.hint')" @reset="reset">
    <div class="wrap">
      <canvas ref="cv" width="700" height="440" class="cv" />
      <div class="badge">{{ $t('sims.chladni.mode') }} ({{ n }}, {{ m }}) · f ∝ n² + m² = {{ n * n + m * m }}</div>
    </div>
    <template #controls>
      <div class="row justify-center q-gutter-md q-mb-md">
        <div class="readout">{{ $t('sims.chladni.freq') }}: <b>≈ {{ freq }} Hz</b></div>
        <div class="readout">{{ $t('sims.chladni.onLines') }}: <b>{{ Math.round(settled * 100) }}%</b></div>
        <div v-if="n === m && !plus" class="readout text-orange-3">{{ $t('sims.chladni.same') }}</div>
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">n <b>{{ n }}</b></div><q-slider v-model="n" :min="1" :max="9" markers color="primary" /></div>
        <div class="ctl"><div class="ctl-label">m <b>{{ m }}</b></div><q-slider v-model="m" :min="1" :max="9" markers color="teal" /></div>
        <q-toggle v-model="plus" color="amber" :label="$t('sims.chladni.plus')" />
        <q-toggle v-model="heat" color="accent" :label="$t('sims.chladni.heat')" />
        <q-btn rounded unelevated no-caps color="primary" text-color="dark" icon="grain" :label="$t('sims.chladni.sand')" @click="scatter" />
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import SimFrame from 'components/ui/SimFrame.vue'
import { useReport } from 'src/composables/report'

// Фигури на Хладни: квадратна пластина трепти; пясъкът подскача там, където пластината се движи,
// и се събира по възловите линии, където тя стои неподвижна.
// Модел: u(x, y) = cos(nπx)·cos(mπy) ∓ cos(mπx)·cos(nπy), x, y ∈ [0, 1].
const cv = ref(null); const n = ref(2); const m = ref(5); const plus = ref(false); const heat = ref(false)
const settled = ref(0); const time = ref(0); const best = ref({})
const N = 5000; const S = 400; const X0 = 150; const Y0 = 20
const px = new Float32Array(N); const py = new Float32Array(N)
let ctx = null; let raf = 0; let bg = null
const freq = computed(() => Math.round(55 * (n.value * n.value + m.value * m.value)))
function amp (x, y) {
  const a = Math.cos(n.value * Math.PI * x) * Math.cos(m.value * Math.PI * y)
  const b = Math.cos(m.value * Math.PI * x) * Math.cos(n.value * Math.PI * y)
  return plus.value || n.value === m.value ? a + b : a - b
}
function scatter () { for (let i = 0; i < N; i++) { px[i] = Math.random(); py[i] = Math.random() } time.value = 0 }
// топлинна карта на трептенето (рисува се веднъж при смяна на мода)
function paintBg () {
  const img = ctx.createImageData(S, S)
  for (let j = 0; j < S; j++) {
    for (let i = 0; i < S; i++) {
      const a = Math.abs(amp(i / S, j / S)) / 2; const k = (j * S + i) * 4
      img.data[k] = 30 + a * 160; img.data[k + 1] = 22 + a * 60; img.data[k + 2] = 70 + a * 120; img.data[k + 3] = 255
    }
  }
  bg = img
}
function draw () {
  ctx.fillStyle = '#0d1233'; ctx.fillRect(0, 0, 700, 440)
  if (heat.value && bg) ctx.putImageData(bg, X0, Y0)
  else { ctx.fillStyle = '#23264d'; ctx.fillRect(X0, Y0, S, S) }
  ctx.strokeStyle = '#6f73b8'; ctx.lineWidth = 2; ctx.strokeRect(X0, Y0, S, S)
  ctx.fillStyle = '#f3dfa6'
  for (let i = 0; i < N; i++) ctx.fillRect(X0 + px[i] * S - 0.8, Y0 + py[i] * S - 0.8, 1.6, 1.6)
  // цокълът на пластината
  ctx.fillStyle = '#3b3f78'; ctx.beginPath(); ctx.arc(X0 + S / 2, Y0 + S / 2, 7, 0, 7); ctx.fill()
}
function frame () {
  // всяко зърно подскача с размах, пропорционален на трептенето в неговата точка
  let still = 0
  for (let sub = 0; sub < 2; sub++) {
    for (let i = 0; i < N; i++) {
      const a = Math.abs(amp(px[i], py[i]))
      const step = 0.045 * a
      px[i] += (Math.random() - 0.5) * step; py[i] += (Math.random() - 0.5) * step
      if (px[i] < 0) px[i] = -px[i]; if (px[i] > 1) px[i] = 2 - px[i]
      if (py[i] < 0) py[i] = -py[i]; if (py[i] > 1) py[i] = 2 - py[i]
      if (sub && a < 0.15) still++
    }
  }
  settled.value = still / N; time.value += 1 / 60
  if (settled.value > 0.8) best.value = { ...best.value, [`${n.value},${m.value},${plus.value || n.value === m.value}`]: true }
  draw()
  raf = requestAnimationFrame(frame)
}
watch([n, m, plus], () => { paintBg(); time.value = 0 })
onMounted(() => { ctx = cv.value.getContext('2d'); scatter(); paintBg(); raf = requestAnimationFrame(frame) })
onBeforeUnmount(() => cancelAnimationFrame(raf))
function reset () { n.value = 2; m.value = 5; plus.value = false; heat.value = false; best.value = {}; scatter() }
useReport('ChladniSim', () => {
  const keys = Object.keys(best.value)
  return { n: n.value, m: m.value, settled: settled.value, figures: keys.length, high: keys.some(k => { const [a, b] = k.split(','); return +a + +b >= 12 }), plus: keys.some(k => k.endsWith('true')) }
})
</script>

<style scoped>
.wrap { position: relative; }
.cv { width: 100%; height: auto; display: block; border-radius: 12px; }
.badge { position: absolute; top: 10px; left: 12px; padding: 3px 12px; border-radius: 999px; background: rgba(11,13,34,.8); color: #e9e6ff; font-size: .85rem; }
</style>
