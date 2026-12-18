<template>
  <SimFrame :title="$t('sims.rate.title')" :hint="$t('sims.rate.hint')" @reset="restart">
    <canvas ref="cv" class="cv" />
    <svg viewBox="0 0 760 130" class="sim-svg">
      <line x1="40" y1="110" x2="740" y2="110" stroke="#a9a6d6" /><line x1="40" y1="10" x2="40" y2="110" stroke="#a9a6d6" />
      <text x="44" y="22" class="ax">{{ $t('sims.rate.products') }}</text><text x="740" y="126" text-anchor="end" class="ax">t →</text>
      <polyline v-for="(h, i) in history" :key="i" :points="h.pts" fill="none" :stroke="h.c" stroke-width="2.5" :stroke-opacity="i === history.length - 1 ? 1 : 0.35" />
    </svg>
    <template #controls>
      <div class="row justify-center q-gutter-md q-mb-md">
        <div class="readout"><span class="dot" style="background:#62b6ff" /> A + <span class="dot" style="background:#ffb86b" /> B → <span class="dot big" style="background:#c77dff" /> AB</div>
        <div class="readout">{{ $t('sims.rate.hits') }}: {{ hits }} · {{ $t('sims.rate.success') }}: <b class="q-ml-xs text-positive">{{ made }}</b></div>
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">{{ $t('sims.rate.temp') }} <b>{{ T }} °C</b></div><q-slider v-model="T" :min="0" :max="100" :step="10" markers color="warning" /></div>
        <div class="ctl"><div class="ctl-label">{{ $t('sims.rate.conc') }} <b>{{ N }}</b></div><q-slider v-model="N" :min="6" :max="30" :step="2" color="info" @change="restart" /></div>
        <q-toggle v-model="cat" color="positive" :label="$t('sims.rate.catalyst')" />
        <q-btn unelevated rounded color="primary" text-color="dark" no-caps icon="replay" :label="$t('sims.rate.restart')" @click="restart" />
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import SimFrame from 'components/ui/SimFrame.vue'

const W = 760; const H = 330; const R = 8
const cv = ref(null)
const T = ref(20); const N = ref(16); const cat = ref(false)
const hits = ref(0); const made = ref(0); const history = ref([])
const COLS = ['#ffb86b', '#62b6ff', '#5be39b', '#ff8fa0']
let P = []; let raf = 0; let ctx = null; let frame = 0; let cur = null
const gauss = () => { let u = 0; let v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v) }
const sigma = () => 1.1 * ((T.value + 273) / 293)
watch(T, (nv, ov) => { const k = (nv + 273) / (ov + 273); P.forEach(p => { p.vx *= k; p.vy *= k }) })
function restart () {
  P = []
  for (let i = 0; i < 2 * N.value; i++) P.push({ k: i % 2 ? 'B' : 'A', x: 20 + Math.random() * (W - 40), y: 20 + Math.random() * (H - 40), vx: gauss() * sigma(), vy: gauss() * sigma(), r: R })
  hits.value = 0; made.value = 0; frame = 0
  cur = { c: COLS[history.value.length % COLS.length], pts: '40,110' }
  history.value = [...history.value.slice(-3), cur]
}
function step () {
  const Ea = cat.value ? 1.5 : 4.5
  // мек термостат: средната кинетична енергия се стреми към температурата
  const target = 2 * sigma() ** 2
  const mean = P.reduce((q, p) => q + p.vx * p.vx + p.vy * p.vy, 0) / Math.max(1, P.length)
  const f = mean > 0 ? Math.pow(target / mean, 0.01) : 1
  P.forEach(p => {
    p.vx *= f; p.vy *= f
    p.x += p.vx; p.y += p.vy
    if (p.x < p.r) { p.x = p.r; p.vx = Math.abs(p.vx) } if (p.x > W - p.r) { p.x = W - p.r; p.vx = -Math.abs(p.vx) }
    if (p.y < p.r) { p.y = p.r; p.vy = Math.abs(p.vy) } if (p.y > H - p.r) { p.y = H - p.r; p.vy = -Math.abs(p.vy) }
  })
  const dead = new Set(); const born = []
  for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
    const a = P[i]; const b = P[j]; if (dead.has(i) || dead.has(j)) continue
    const dx = b.x - a.x; const dy = b.y - a.y; const d = Math.hypot(dx, dy); const md = a.r + b.r
    if (d >= md || d === 0) continue
    const nx = dx / d; const ny = dy / d; const rel = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny
    if (rel <= 0) continue
    if ((a.k === 'A' && b.k === 'B') || (a.k === 'B' && b.k === 'A')) {
      hits.value++
      if (0.5 * rel * rel > Ea) { dead.add(i); dead.add(j); born.push({ k: 'AB', x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, vx: (a.vx + b.vx) / 2, vy: (a.vy + b.vy) / 2, r: 11, flash: 20 }); made.value++; continue }
    }
    a.vx -= rel * nx; a.vy -= rel * ny; b.vx += rel * nx; b.vy += rel * ny
    const push = (md - d) / 2; a.x -= nx * push; a.y -= ny * push; b.x += nx * push; b.y += ny * push
  }
  if (dead.size) P = P.filter((_, i) => !dead.has(i)).concat(born)
  frame++
  if (frame % 15 === 0 && frame < 15 * 140 && cur) { cur.pts += ` ${40 + frame / 3},${110 - (made.value / N.value) * 100}`; history.value = [...history.value] }
}
function draw () {
  ctx.clearRect(0, 0, W, H)
  P.forEach(p => {
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
    ctx.fillStyle = p.k === 'A' ? '#62b6ff' : p.k === 'B' ? '#ffb86b' : '#c77dff'; ctx.fill()
    if (p.flash) { ctx.strokeStyle = `rgba(255,255,255,${p.flash / 20})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(p.x, p.y, p.r + 22 - p.flash, 0, Math.PI * 2); ctx.stroke(); p.flash-- }
  })
  if (cat.value) { ctx.fillStyle = 'rgba(91,227,155,.12)'; ctx.fillRect(0, H - 14, W, 14) }
}
function loop () { step(); draw(); raf = requestAnimationFrame(loop) }
onMounted(() => {
  const dpr = Math.min(2, window.devicePixelRatio || 1)
  cv.value.width = W * dpr; cv.value.height = H * dpr
  ctx = cv.value.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  restart(); raf = requestAnimationFrame(loop)
})
onBeforeUnmount(() => cancelAnimationFrame(raf))
</script>

<style scoped>
.cv { width: 100%; aspect-ratio: 760 / 330; display: block; }
.ax { font-size: 12px; fill: #a9a6d6; }
.dot { display: inline-block; width: 12px; height: 12px; border-radius: 50%; margin: 0 2px; vertical-align: middle; }
.dot.big { width: 16px; height: 16px; }
</style>
