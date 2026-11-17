<template>
  <SimFrame :title="$t('sims.bz.title')" :hint="$t('sims.bz.hint')" @reset="reset">
    <div class="row justify-center q-mb-sm">
      <q-btn-toggle v-model="mode" rounded unelevated no-caps toggle-color="primary" toggle-text-color="dark" color="grey-10" text-color="grey-4"
        :options="[{ label: $t('sims.bz.beaker'), value: 'beaker', icon: 'science' }, { label: $t('sims.bz.dish'), value: 'dish', icon: 'radio_button_unchecked' }]" />
    </div>

    <!-- разбъркана чаша: цветът трепти сам -->
    <svg v-if="mode === 'beaker'" viewBox="0 0 700 420" class="sim-svg">
      <path d="M120 70 V330 Q120 370 160 370 H300 Q340 370 340 330 V70" fill="none" stroke="#c9cbe6" stroke-width="4" />
      <path d="M124 120 V330 Q124 366 160 366 H300 Q336 366 336 330 V120 Z" :fill="liquidColor" />
      <ellipse cx="230" cy="120" rx="106" ry="8" :fill="liquidColor" stroke="rgba(255,255,255,.25)" />
      <!-- магнитна бъркалка -->
      <g :transform="`translate(230 350) scale(${Math.cos(stir)} 1)`"><rect x="-28" y="-5" width="56" height="10" rx="5" fill="#f4f2ff" /></g>
      <rect x="120" y="380" width="220" height="22" rx="6" fill="#3b3f78" />
      <!-- графика -->
      <g transform="translate(380 70)">
        <rect x="0" y="0" width="300" height="260" rx="10" fill="#0b0d22" fill-opacity=".6" />
        <text x="12" y="22" class="lbl small">{{ $t('sims.bz.plot') }}</text>
        <polyline :points="plot" fill="none" stroke="#62b6ff" stroke-width="2" />
        <line x1="12" y1="240" x2="290" y2="240" stroke="#6f73b8" />
        <text x="288" y="254" text-anchor="end" class="lbl tiny">t</text>
      </g>
      <text x="230" y="50" text-anchor="middle" class="lbl" :style="{ fill: oscillating ? '#7fe0a8' : '#ffb86b' }">{{ oscillating ? $t('sims.bz.osc', { n: cycles }) : $t('sims.bz.still') }}</text>
    </svg>

    <!-- петриева паничка: вълни и спирали -->
    <div v-else class="wrap">
      <canvas ref="cv" width="700" height="440" class="cv" @pointerdown="poke" @pointermove="drag" @pointerup="dragging = false" @pointercancel="dragging = false" />
      <div class="badge">{{ $t('sims.bz.dishTip') }}</div>
    </div>

    <template #controls>
      <div v-if="mode === 'beaker'" class="sim-controls">
        <div class="ctl"><div class="ctl-label">{{ $t('sims.bz.bromide') }} f = <b>{{ f.toFixed(1).replace('.', sep) }}</b></div><q-slider v-model="f" :min="0.5" :max="3" :step="0.1" color="amber" /></div>
        <div class="ctl"><div class="ctl-label">{{ $t('sims.bz.speed') }} <b>×{{ speed }}</b></div><q-slider v-model="speed" :min="1" :max="4" markers color="teal" /></div>
        <div class="readout">{{ $t('sims.bz.colors') }}</div>
      </div>
      <div v-else class="sim-controls">
        <q-btn unelevated rounded no-caps color="primary" text-color="dark" icon="content_cut" :label="$t('sims.bz.break')" @click="breakWave" />
        <q-btn outline rounded no-caps color="grey-4" icon="center_focus_strong" :label="$t('sims.bz.center')" @click="pokeAt(80, 50, 3)" />
        <q-btn outline rounded no-caps color="grey-4" icon="cleaning_services" :label="$t('sims.bz.clear')" @click="clearDish" />
        <div class="readout">{{ $t('sims.bz.waves') }}: <b>{{ pokes }}</b></div>
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed, watch, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import { sfx } from 'src/composables/sound'
import { useReport } from 'src/composables/report'

// Реакцията на Белоусов–Жаботински (модел „Орегонатор“ с две променливи):
//   ε·du/dt = u(1 − u) − f·v·(u − q)/(u + q) + D·∇²u   — u: HBrO₂ (активатор)
//   dv/dt   = u − v                                    — v: окисленият катализатор (ферин, син)
// В разбъркана чаша (без ∇²) при 0,5 < f < ~2,4 цветът трепти сам. В тънък слой (f = 2,5) средата е
// „възбудима“: докосване пуска кръгова вълна; скъсана вълна се завива в спирала.
const { locale } = useI18n(); const sep = computed(() => (locale.value === 'en' ? '.' : ','))
const mode = ref('beaker'); const f = ref(1); const speed = ref(2)
const Q = 0.002
// ── чаша ──
let bu = 0.01; let bv = 0.01; let lastU = 0
const vNow = ref(0.01); const hist = ref([]); const cycles = ref(0); const stir = ref(0); let quietSince = 0; let tSim = 0
const oscillating = computed(() => tSim - quietSince < 8)
const stoppedSeen = ref(false)
// червено (фероин, редуциран) → синьо (ферин, окислен)
const mix = k => { const c1 = [214, 64, 52]; const c2 = [52, 96, 214]; return `rgb(${c1.map((c, i) => Math.round(c + (c2[i] - c) * k)).join(',')})` }
const liquidColor = computed(() => mix(Math.min(1, vNow.value / 0.12)))
const plot = computed(() => hist.value.map((v, i) => `${12 + i * (278 / 299)},${(240 - Math.min(1, v / 0.14) * 200).toFixed(1)}`).join(' '))
function beakerStep (dt) {
  const n = 40; const h = dt / n
  for (let k = 0; k < n; k++) {
    const du = (bu * (1 - bu) - f.value * bv * (bu - Q) / (bu + Q)) / 0.04
    bu = Math.max(0, bu + du * h); bv += (bu - bv) * h
  }
  tSim += dt
  if (bu > 0.3 && lastU <= 0.3) { cycles.value++; quietSince = tSim; sfx('tick') }
  lastU = bu
  if (!oscillating.value && f.value > 2.4 && cycles.value >= 1) stoppedSeen.value = true
  vNow.value = bv
  hist.value = [...hist.value.slice(-299), bv]
}

// ── паничка ──
const NX = 160; const NY = 100; const N = NX * NY
let u = new Float32Array(N); let v = new Float32Array(N); let un = new Float32Array(N)
const cv = ref(null); const pokes = ref(0); const broke = ref(false); const dragging = ref(false)
let ctx = null; let off = null; let octx = null; let img = null
const FD = 2.5; const EPS = 0.04; const DT = 0.004; const K = 1 / (0.5 * 0.5)
function dishStep () {
  for (let y = 0; y < NY; y++) {
    const yu = (y > 0 ? y - 1 : 1) * NX; const yd = (y < NY - 1 ? y + 1 : NY - 2) * NX; const yr = y * NX
    for (let x = 0; x < NX; x++) {
      const i = yr + x; const ui = u[i]
      const lap = (u[yr + (x > 0 ? x - 1 : 1)] + u[yr + (x < NX - 1 ? x + 1 : NX - 2)] + u[yu + x] + u[yd + x] - 4 * ui) * K
      let nu = ui + DT * ((ui * (1 - ui) - FD * v[i] * (ui - Q) / (ui + Q)) / EPS + lap)
      if (nu < 0) nu = 0
      un[i] = nu; v[i] += DT * (ui - v[i])
    }
  }
  const t = u; u = un; un = t
}
function paintDish () {
  if (!ctx) return
  const d = img.data
  for (let i = 0; i < N; i++) {
    const k = Math.min(1, v[i] / 0.25 + u[i] * 0.8)
    d[i * 4] = 205 + (60 - 205) * k; d[i * 4 + 1] = 70 + (120 - 70) * k; d[i * 4 + 2] = 50 + (230 - 50) * k; d[i * 4 + 3] = 255
  }
  octx.putImageData(img, 0, 0)
  ctx.fillStyle = '#0d1233'; ctx.fillRect(0, 0, 700, 440)
  ctx.save(); ctx.beginPath(); ctx.ellipse(350, 220, 340, 214, 0, 0, Math.PI * 2); ctx.clip()
  ctx.imageSmoothingEnabled = true; ctx.drawImage(off, 0, 0, NX, NY, 0, 0, 700, 440); ctx.restore()
  ctx.strokeStyle = 'rgba(220,225,255,.6)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(350, 220, 340, 214, 0, 0, Math.PI * 2); ctx.stroke()
}
function pokeAt (cx, cy, r = 2) {
  for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const X = cx + x; const Y = cy + y; if (X >= 0 && X < NX && Y >= 0 && Y < NY && x * x + y * y <= r * r) u[Y * NX + X] = 0.9 }
  pokes.value++; sfx('pop')
}
function cell (e) { const r = cv.value.getBoundingClientRect(); return [Math.floor(((e.clientX - r.left) / r.width) * NX), Math.floor(((e.clientY - r.top) / r.height) * NY)] }
function poke (e) { dragging.value = true; cv.value.setPointerCapture?.(e.pointerId); const [x, y] = cell(e); pokeAt(x, y) }
function drag (e) { if (!dragging.value) return; const [x, y] = cell(e); for (let yy = -1; yy <= 1; yy++) for (let xx = -1; xx <= 1; xx++) { const X = x + xx; const Y = y + yy; if (X >= 0 && X < NX && Y >= 0 && Y < NY) u[Y * NX + X] = 0.9 } }
// „скъсване“: горната половина се връща в покой — краищата на вълната започват да се въртят
function breakWave () { for (let i = 0; i < N / 2; i++) { u[i] = 0; v[i] = 0 } if (pokes.value) broke.value = true; sfx('whoosh') }
function clearDish () { u.fill(0); v.fill(0); sfx('click') }

let raf = 0; let last = 0
function frame (now) {
  const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now
  if (mode.value === 'beaker') { beakerStep(dt * speed.value); stir.value += dt * 12 } else { for (let s = 0; s < 10; s++) dishStep(); paintDish() }
  raf = requestAnimationFrame(frame)
}
async function setupDish () {
  await nextTick()
  if (!cv.value) return
  ctx = cv.value.getContext('2d')
  off = document.createElement('canvas'); off.width = NX; off.height = NY; octx = off.getContext('2d'); img = octx.createImageData(NX, NY)
}
watch(mode, m => { if (m === 'dish') setupDish(); else ctx = null })
onMounted(() => { raf = requestAnimationFrame(frame) })
onBeforeUnmount(() => cancelAnimationFrame(raf))
function reset () { mode.value = 'beaker'; f.value = 1; speed.value = 2; bu = 0.01; bv = 0.01; hist.value = []; cycles.value = 0; clearDish(); pokes.value = 0 }
useReport('BZSim', () => ({ cycles: cycles.value, stopped: stoppedSeen.value, pokes: pokes.value, spiral: broke.value }))
</script>

<style scoped>
.small { font-size: 12px; }
.tiny { font-size: 10px; }
.wrap { position: relative; }
.cv { width: 100%; height: auto; display: block; border-radius: 12px; touch-action: none; cursor: crosshair; }
.badge { position: absolute; top: 10px; left: 12px; padding: 3px 12px; border-radius: 999px; background: rgba(11,13,34,.8); color: #e9e6ff; font-size: .85rem; pointer-events: none; }
</style>
