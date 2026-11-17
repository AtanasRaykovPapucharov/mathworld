<template>
  <SimFrame :title="$t('sims.life.title')" :hint="$t('sims.life.hint')" @reset="reset">
    <div class="wrap">
      <canvas ref="cv" :width="W * C" :height="H * C" class="cv" @pointerdown="down" @pointermove="drawMove" @pointerup="painting = false" @pointercancel="painting = false" />
      <div class="badge">{{ $t('sims.life.gen', { g: gen, p: pop }) }}</div>
    </div>
    <template #controls>
      <div class="sim-controls">
        <q-btn unelevated rounded no-caps color="primary" text-color="dark" :icon="running ? 'pause' : 'play_arrow'" :label="running ? $t('sims.life.pause') : $t('sims.life.play')" @click="running = !running" />
        <q-btn outline rounded no-caps color="grey-4" icon="skip_next" :label="$t('sims.life.step')" :disable="running" @click="step" />
        <q-btn flat rounded no-caps color="grey-4" icon="delete_sweep" :label="$t('sims.life.clear')" @click="clear" />
        <div class="ctl"><div class="ctl-label">{{ $t('sims.life.speed') }} <b>{{ speed }}</b></div><q-slider v-model="speed" :min="1" :max="20" color="teal" /></div>
      </div>
      <div class="row q-gutter-sm q-mt-sm justify-center">
        <q-btn v-for="p in Object.keys(PRESETS)" :key="p" rounded outline no-caps size="sm" color="amber" :label="$t(`sims.life.p.${p}`)" @click="load(p)" />
        <q-btn rounded outline no-caps size="sm" color="grey-4" icon="shuffle" :label="$t('sims.life.random')" @click="randomize" />
      </div>
      <div class="text-faint text-center q-mt-sm rules">{{ $t('sims.life.rules') }}</div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import SimFrame from 'components/ui/SimFrame.vue'
import { sfx } from 'src/composables/sound'
import { useReport } from 'src/composables/report'

// Играта на живота (Конуей, 1970): клетка с 2 или 3 живи съседи оцелява; мъртва с точно 3 оживява;
// всички други умират. От толкова прости правила се раждат „същества“, които се движат и дори „раждат“ други.
const W = 64; const H = 40; const C = 11
const PRESETS = {
  glider: [[1, 0], [2, 1], [0, 2], [1, 2], [2, 2]],
  blinker: [[0, 0], [1, 0], [2, 0]],
  pulsar: (() => { const o = []; for (const r of [0, 5, 7, 12]) for (const c of [2, 3, 4, 8, 9, 10]) { o.push([c, r]); o.push([r, c]) } return o })(),
  gun: [[24, 0], [22, 1], [24, 1], [12, 2], [13, 2], [20, 2], [21, 2], [34, 2], [35, 2], [11, 3], [15, 3], [20, 3], [21, 3], [34, 3], [35, 3], [0, 4], [1, 4], [10, 4], [16, 4], [20, 4], [21, 4], [0, 5], [1, 5], [10, 5], [14, 5], [16, 5], [17, 5], [22, 5], [24, 5], [10, 6], [16, 6], [24, 6], [11, 7], [15, 7], [12, 8], [13, 8]]
}
const cv = ref(null); const running = ref(false); const speed = ref(8); const gen = ref(0); const pop = ref(0); const painting = ref(false)
let grid = new Uint8Array(W * H); let ctx = null; let raf = 0; let acc = 0; let last = 0; let paintVal = 1
const seen = ref({ drawn: 0, ownRun: false, glider: false, gun: false }); let loaded = ''
function draw () {
  if (!ctx) return
  ctx.fillStyle = '#0d1233'; ctx.fillRect(0, 0, W * C, H * C)
  ctx.strokeStyle = 'rgba(255,255,255,.05)'; ctx.lineWidth = 1
  for (let x = 0; x <= W; x++) { ctx.beginPath(); ctx.moveTo(x * C, 0); ctx.lineTo(x * C, H * C); ctx.stroke() }
  for (let y = 0; y <= H; y++) { ctx.beginPath(); ctx.moveTo(0, y * C); ctx.lineTo(W * C, y * C); ctx.stroke() }
  let n = 0
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (grid[y * W + x]) { n++; ctx.fillStyle = '#7fe0a8'; ctx.fillRect(x * C + 1, y * C + 1, C - 2, C - 2) }
  pop.value = n
}
function step () {
  const nx = new Uint8Array(W * H)
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      let s = 0
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (dx || dy) s += grid[((y + dy + H) % H) * W + ((x + dx + W) % W)] }
      const a = grid[y * W + x]
      nx[y * W + x] = (a && (s === 2 || s === 3)) || (!a && s === 3) ? 1 : 0
    }
  }
  grid = nx; gen.value++
  if (gen.value >= 30 && !loaded && seen.value.drawn >= 8) seen.value.ownRun = true
  if (gen.value >= 20 && loaded === 'glider') seen.value.glider = true
  if (gen.value >= 60 && loaded === 'gun') seen.value.gun = true
  draw()
}
function cellAt (e) { const r = cv.value.getBoundingClientRect(); return [Math.floor(((e.clientX - r.left) / r.width) * W), Math.floor(((e.clientY - r.top) / r.height) * H)] }
function setCell (x, y, v) { if (x >= 0 && x < W && y >= 0 && y < H && grid[y * W + x] !== v) { grid[y * W + x] = v; if (v) seen.value.drawn++; draw() } }
function down (e) { cv.value.setPointerCapture?.(e.pointerId); const [x, y] = cellAt(e); paintVal = grid[y * W + x] ? 0 : 1; painting.value = true; setCell(x, y, paintVal); loaded = ''; gen.value = 0; sfx('tick') }
function drawMove (e) { if (painting.value) { const [x, y] = cellAt(e); setCell(x, y, paintVal) } }
function clear () { grid = new Uint8Array(W * H); gen.value = 0; loaded = ''; running.value = false; draw() }
function load (p) {
  clear(); const pts = PRESETS[p]; const ox = p === 'gun' ? 4 : Math.floor(W / 2) - 6; const oy = p === 'gun' ? 4 : Math.floor(H / 2) - 6
  for (const [x, y] of pts) grid[(oy + y) * W + ox + x] = 1
  loaded = p; draw(); running.value = true; sfx('pop')
}
function randomize () { clear(); for (let i = 0; i < W * H; i++) grid[i] = Math.random() < 0.22 ? 1 : 0; loaded = 'random'; draw(); running.value = true }
function frame (now) {
  const dt = Math.min(0.1, (now - (last || now)) / 1000); last = now
  if (running.value) { acc += dt * speed.value; while (acc >= 1) { acc -= 1; step() } }
  raf = requestAnimationFrame(frame)
}
watch(running, v => { if (v) sfx('click') })
onMounted(() => { ctx = cv.value.getContext('2d'); load('glider'); running.value = false; raf = requestAnimationFrame(frame) })
onBeforeUnmount(() => cancelAnimationFrame(raf))
function reset () { load('glider'); running.value = false; seen.value = { drawn: 0, ownRun: false, glider: false, gun: false } }
useReport('LifeSim', () => ({ own: seen.value.ownRun, glider: seen.value.glider, gun: seen.value.gun }))
</script>

<style scoped>
.wrap { position: relative; }
.cv { width: 100%; height: auto; display: block; border-radius: 12px; touch-action: none; cursor: crosshair; }
.badge { position: absolute; top: 8px; left: 10px; padding: 3px 12px; border-radius: 999px; background: rgba(11,13,34,.8); color: #e9e6ff; font-size: .85rem; pointer-events: none; }
.rules { font-size: .88rem; }
</style>
