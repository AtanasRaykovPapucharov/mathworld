<template>
  <SimFrame :title="$t('sims.gas.title')" :hint="$t('sims.gas.hint')" @reset="reset">
    <div class="row items-stretch">
      <div class="col-12 col-md-8 relative-position">
        <canvas ref="cv" class="cv" />
      </div>
      <div class="col-12 col-md-4 q-pa-md column items-center">
        <svg viewBox="-70 -70 140 110" style="width:180px">
          <path d="M-56 0 A56 56 0 0 1 56 0" fill="none" stroke="#4a4f8a" stroke-width="10" />
          <path :d="`M-56 0 A56 56 0 0 1 ${56 * Math.cos(Math.PI - gaugeA)} ${-56 * Math.sin(Math.PI - gaugeA)}`" fill="none" stroke="#ffb86b" stroke-width="10" />
          <line x1="0" y1="0" :x2="48 * Math.cos(Math.PI - gaugeA)" :y2="-48 * Math.sin(Math.PI - gaugeA)" stroke="#fff" stroke-width="3" class="needle" />
          <circle r="5" fill="#fff" />
          <text y="28" text-anchor="middle" style="fill:#ffe7a3;font-size:16px;font-weight:800">{{ nf(pMeas) }} kPa</text>
        </svg>
        <svg viewBox="0 0 200 150" style="width:100%;max-width:240px" class="q-mt-sm">
          <rect width="200" height="130" fill="rgba(255,255,255,.03)" />
          <line x1="0" y1="130" x2="200" y2="130" stroke="#a9a6d6" /><line x1="0" y1="0" x2="0" y2="130" stroke="#a9a6d6" />
          <circle v-for="(q, i) in history" :key="i" :cx="(q.V / 100) * 190" :cy="130 - Math.min(125, q.p * 0.5)" r="3" fill="#ffb86b" />
          <text x="196" y="145" text-anchor="end" style="fill:#a9a6d6;font-size:11px">V, l</text><text x="4" y="10" style="fill:#a9a6d6;font-size:11px">p, kPa</text>
        </svg>
      </div>
    </div>
    <template #controls>
      <div class="row justify-center q-gutter-md q-mb-md">
        <div class="readout formula" style="font-size:1.15rem">p · V = n · R · T</div>
        <div class="readout text-soft">p · V / (N · T) ≈ {{ nf((pMeas * V / 50) / (N * T) * 1000) }} · 10⁻³ kPa·l/K</div>
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">{{ $t('sims.gas.volume') }} V <b>{{ nf(V / 50) }} l</b></div><q-slider v-model="V" :min="30" :max="100" color="info" @change="record" /></div>
        <div class="ctl"><div class="ctl-label">{{ $t('sims.gas.temp') }} T <b>{{ T }} K</b></div><q-slider v-model="T" :min="100" :max="600" :step="25" color="warning" @change="record" /></div>
        <div class="ctl"><div class="ctl-label">{{ $t('sims.gas.particles') }} N <b>{{ N }}</b></div><q-slider v-model="N" :min="10" :max="120" :step="10" color="positive" @change="record" /></div>
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'

const { locale } = useI18n()
const nf = val => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 1 }).format(val)
const W = 520; const H = 320
const cv = ref(null)
const V = ref(70); const T = ref(300); const N = ref(60)
const pMeas = ref(0); const history = ref([])
const wallX = computed(() => 20 + (V.value / 100) * (W - 40))
const gaugeA = computed(() => Math.min(1, pMeas.value / 300) * Math.PI)
let P = []; let raf = 0; let ctx = null; let impulse = 0; let acc = 0
const vel = () => 9 * Math.sqrt(T.value)
function spawn (n) { for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2; const s = vel() * (0.6 + Math.random() * 0.8); P.push({ x: 30 + Math.random() * (wallX.value - 60), y: 30 + Math.random() * (H - 60), vx: Math.cos(a) * s, vy: Math.sin(a) * s }) } }
watch(N, n => { if (P.length < n) spawn(n - P.length); else P.length = n })
watch(T, (nv, ov) => { const k = Math.sqrt(nv / ov); P.forEach(p => { p.vx *= k; p.vy *= k }) })
function record () { history.value = [...history.value.slice(-40), { V: V.value, p: pMeas.value }] }
function loop () {
  const wx = wallX.value; const dt = 1 / 60
  P.forEach(p => {
    p.x += p.vx * dt; p.y += p.vy * dt
    if (p.x < 24) { p.x = 24; p.vx = Math.abs(p.vx); impulse += 2 * Math.abs(p.vx) }
    if (p.x > wx - 4) { p.x = wx - 4; p.vx = -Math.abs(p.vx); impulse += 2 * Math.abs(p.vx) }
    if (p.y < 24) { p.y = 24; p.vy = Math.abs(p.vy); impulse += 2 * Math.abs(p.vy) }
    if (p.y > H - 24) { p.y = H - 24; p.vy = -Math.abs(p.vy); impulse += 2 * Math.abs(p.vy) }
  })
  acc++
  if (acc >= 30) { const per = 2 * (wx - 20) + 2 * (H - 40); const pNow = (impulse / (acc * dt) / per) * 12; pMeas.value = pMeas.value ? pMeas.value * 0.6 + pNow * 0.4 : pNow; impulse = 0; acc = 0 }
  draw(wx)
  raf = requestAnimationFrame(loop)
}
function draw (wx) {
  const c = ctx; c.clearRect(0, 0, W, H)
  c.strokeStyle = '#a9a6d6'; c.lineWidth = 3; c.strokeRect(20, 20, W - 40, H - 40)
  c.fillStyle = '#4a4f8a'; c.fillRect(wx, 22, 12, H - 44); c.fillRect(wx + 12, H / 2 - 6, W - wx, 12)
  const hot = Math.min(1, (T.value - 100) / 500)
  c.fillStyle = `rgb(${Math.round(98 + 157 * hot)},${Math.round(182 - 80 * hot)},${Math.round(255 - 150 * hot)})`
  P.forEach(p => { c.beginPath(); c.arc(p.x, p.y, 4, 0, Math.PI * 2); c.fill() })
}
function reset () { V.value = 70; T.value = 300; N.value = 60; history.value = []; P = []; spawn(60) }
onMounted(() => {
  const dpr = Math.min(2, window.devicePixelRatio || 1); cv.value.width = W * dpr; cv.value.height = H * dpr
  ctx = cv.value.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  spawn(N.value); raf = requestAnimationFrame(loop); setTimeout(record, 1500)
})
onBeforeUnmount(() => cancelAnimationFrame(raf))
</script>

<style scoped>
.cv { width: 100%; aspect-ratio: 520 / 320; display: block; }
.needle { transition: all .4s var(--ease-out); }
</style>
