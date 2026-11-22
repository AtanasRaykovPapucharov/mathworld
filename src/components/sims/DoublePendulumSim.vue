<template>
  <SimFrame :title="$t('sims.dpend.title')" :hint="$t('sims.dpend.hint')" @reset="reset">
    <div class="wrap">
      <canvas ref="cv" width="700" height="420" class="cv" />
      <div class="badge">t = {{ fx(t, 1) }} s · {{ $t('sims.dpend.gap') }}: <b :style="{ color: gap > 0.5 ? '#ff8fa0' : '#5be39b' }">{{ fx(gap, 3) }} m</b></div>
    </div>
    <template #controls>
      <div class="row q-gutter-sm justify-center q-mb-md">
        <q-btn unelevated rounded no-caps color="primary" text-color="dark" :icon="running ? 'pause' : 'play_arrow'" :label="running ? $t('sims.dpend.pause') : $t('sims.dpend.start')" @click="running = !running" />
        <q-btn outline rounded no-caps color="grey-4" icon="replay" :label="$t('sims.dpend.again')" @click="reset" />
        <q-toggle v-model="trails" color="accent" :label="$t('sims.dpend.trails')" />
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">{{ $t('sims.dpend.diff') }} <b>{{ fx(diff, 3) }}°</b></div><q-slider v-model="diff" :min="0.001" :max="1" :step="0.001" color="pink-3" :disable="running" /></div>
        <div class="ctl"><div class="ctl-label">{{ $t('sims.dpend.start1') }} <b>{{ a0 }}°</b></div><q-slider v-model="a0" :min="10" :max="170" color="amber" :disable="running" /></div>
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { useNum } from 'src/composables/num'
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import SimFrame from 'components/ui/SimFrame.vue'
import { sfx } from 'src/composables/sound'
import { useReport } from 'src/composables/report'
const { fx } = useNum()

// Двойно махало: две махала с почти еднакво начало. Отначало се движат заедно, после, съвсем различно.
const G = 9.81; const L1 = 1; const L2 = 1; const M1 = 1; const M2 = 1; const SC = 95
const cv = ref(null); const running = ref(false); const trails = ref(true)
const diff = ref(0.01); const a0 = ref(120); const t = ref(0); const gap = ref(0); const split = ref(false)
let S = []; let ctx = null; let raf = 0; let last = 0; let tr = [[], []]
const COL = ['#ffe7a3', '#62b6ff']
function deriv ([a1, a2, w1, w2]) {
  const d = a1 - a2; const den = 2 * M1 + M2 - M2 * Math.cos(2 * d)
  const dw1 = (-G * (2 * M1 + M2) * Math.sin(a1) - M2 * G * Math.sin(a1 - 2 * a2) - 2 * Math.sin(d) * M2 * (w2 * w2 * L2 + w1 * w1 * L1 * Math.cos(d))) / (L1 * den)
  const dw2 = (2 * Math.sin(d) * (w1 * w1 * L1 * (M1 + M2) + G * (M1 + M2) * Math.cos(a1) + w2 * w2 * L2 * M2 * Math.cos(d))) / (L2 * den)
  return [w1, w2, dw1, dw2]
}
function rk4 (s, h) {
  const add = (a, b, k) => a.map((v, i) => v + b[i] * k)
  const k1 = deriv(s); const k2 = deriv(add(s, k1, h / 2)); const k3 = deriv(add(s, k2, h / 2)); const k4 = deriv(add(s, k3, h))
  return s.map((v, i) => v + (h / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]))
}
const tip = s => { const x1 = L1 * Math.sin(s[0]); const y1 = L1 * Math.cos(s[0]); return [x1, y1, x1 + L2 * Math.sin(s[1]), y1 + L2 * Math.cos(s[1])] }
function reset () {
  running.value = false; t.value = 0; split.value = false; tr = [[], []]
  const a = (a0.value * Math.PI) / 180
  S = [[a, a, 0, 0], [a + (diff.value * Math.PI) / 180, a, 0, 0]]
  gap.value = 0; draw()
}
function draw () {
  if (!ctx) return
  ctx.fillStyle = '#0d1233'; ctx.fillRect(0, 0, 700, 420)
  const ox = 350; const oy = 190
  if (trails.value) tr.forEach((pts, k) => { ctx.strokeStyle = COL[k]; ctx.globalAlpha = 0.45; ctx.lineWidth = 1.2; ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(ox + p[0] * SC, oy + p[1] * SC) : ctx.moveTo(ox + p[0] * SC, oy + p[1] * SC))); ctx.stroke(); ctx.globalAlpha = 1 })
  S.forEach((s, k) => {
    const [x1, y1, x2, y2] = tip(s)
    ctx.strokeStyle = COL[k]; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox + x1 * SC, oy + y1 * SC); ctx.lineTo(ox + x2 * SC, oy + y2 * SC); ctx.stroke()
    ctx.fillStyle = COL[k]; ctx.beginPath(); ctx.arc(ox + x1 * SC, oy + y1 * SC, 7, 0, 7); ctx.arc(ox + x2 * SC, oy + y2 * SC, 9, 0, 7); ctx.fill()
  })
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ox, oy, 4, 0, 7); ctx.fill()
}
function frame (now) {
  if (running.value) {
    const dt = Math.min(0.033, (now - (last || now)) / 1000)
    const sub = 12
    for (let i = 0; i < sub; i++) S = S.map(s => rk4(s, dt / sub))
    t.value += dt
    S.forEach((s, k) => { const p = tip(s); tr[k].push([p[2], p[3]]); if (tr[k].length > 400) tr[k].shift() })
    const p = tip(S[0]); const q = tip(S[1])
    gap.value = Math.hypot(p[2] - q[2], p[3] - q[3])
    if (!split.value && gap.value > 0.5) { split.value = true; sfx('ding') }
    draw()
  }
  last = now; raf = requestAnimationFrame(frame)
}
watch([diff, a0], reset)
watch(trails, draw)
onMounted(() => { ctx = cv.value.getContext('2d'); reset(); raf = requestAnimationFrame(frame) })
onBeforeUnmount(() => cancelAnimationFrame(raf))
useReport('DoublePendulumSim', () => ({ t: Math.floor(t.value), split: split.value, diff: diff.value }))
</script>

<style scoped>
.wrap { position: relative; }
.cv { width: 100%; height: auto; display: block; border-radius: 12px; }
.badge { position: absolute; top: 10px; left: 12px; padding: 3px 12px; border-radius: 999px; background: rgba(11,13,34,.8); color: #e9e6ff; font-size: .85rem; }
</style>
