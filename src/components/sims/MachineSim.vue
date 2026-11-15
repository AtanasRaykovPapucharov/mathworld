<template>
  <SimFrame :title="$t('sims.machine.title')" :hint="$t('sims.machine.hint')" @reset="toEdit">
    <div class="row items-center q-px-md q-pt-sm q-gutter-sm">
      <q-btn-toggle v-model="lv" rounded unelevated no-caps toggle-color="primary" toggle-text-color="dark" color="dark" text-color="grey-4"
        :options="LEVELS.map((L, i) => ({ label: $t('sims.machine.level', { n: L.id }), value: i }))" @update:model-value="loadLevel" />
      <q-space />
      <q-chip v-if="state === 'won'" color="positive" text-color="dark" icon="emoji_events" class="pop-in">{{ $t('sims.machine.won') }}</q-chip>
      <q-btn v-if="state === 'won' && lv < LEVELS.length - 1" unelevated rounded dense no-caps color="positive" text-color="dark" icon-right="arrow_forward" :label="$t('sims.machine.level', { n: lv + 2 })" class="q-px-md" @click="lv++; loadLevel()" />
      <q-btn v-else-if="state === 'lost'" unelevated rounded dense no-caps color="negative" icon="replay" :label="$t('sims.machine.lost')" class="q-px-md" @click="toEdit" />
      <q-chip v-else-if="bad.length" color="warning" text-color="dark" icon="warning">{{ $t('sims.machine.overlap') }}</q-chip>
    </div>
    <div class="canvas-wrap">
      <canvas ref="cv" class="cv" :class="{ edit: state === 'edit' }" @pointerdown="down" @pointermove="move" @pointerup="up" @pointercancel="up" @wheel.prevent="wheel" />
      <div v-if="state === 'run' || state === 'won'" class="energy glass">
        <div class="row items-center no-wrap"><span class="lab">Eₚ</span><div class="bar"><i :style="{ width: eP + '%', background: '#62b6ff' }" /></div></div>
        <div class="row items-center no-wrap"><span class="lab">Eₖ</span><div class="bar"><i :style="{ width: eK + '%', background: '#ff6b81' }" /></div></div>
      </div>
    </div>
    <template #controls>
      <div class="sim-controls">
        <q-btn v-if="state === 'edit'" unelevated rounded color="positive" text-color="dark" no-caps icon="play_arrow" :label="$t('sims.machine.start')" class="btn-glow" @click="start" />
        <q-btn v-else unelevated rounded color="primary" text-color="dark" no-caps icon="build" :label="$t('sims.machine.edit')" @click="toEdit" />
        <q-btn outline rounded color="grey-4" no-caps icon="rotate_left" :disable="state !== 'edit' || sel < 0" @click="rotate(-1)" />
        <q-btn outline rounded color="grey-4" no-caps icon="rotate_right" :disable="state !== 'edit' || sel < 0" @click="rotate(1)" />
        <q-toggle v-model="showHint" color="accent" :label="$t('sims.machine.showHint')" />
        <div class="text-soft" style="font-size:.9rem">{{ $t('sims.machine.how') }}</div>
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import Matter from 'matter-js'
import SimFrame from 'components/ui/SimFrame.vue'
import { LEVELS, W, H } from 'src/data/machineLevels'
import { buildWorld, goalReached, overlapping, STYLE } from 'src/data/machineWorld'
import { sfx } from 'src/composables/sound'

const cv = ref(null)
const lv = ref(0); const state = ref('edit'); const sel = ref(-1); const bad = ref([]); const showHint = ref(false)
const eP = ref(0); const eK = ref(0)
let tools = []; let world = null; let raf = 0; let dragOff = null; let runSteps = 0; let still = 0; let ctx = null; let E0 = 1

const level = () => LEVELS[lv.value]
function loadLevel () { tools = level().tools.map(t => ({ ...t, deg: 0 })); sel.value = -1; showHint.value = false; toEdit() }
function rebuild () { world = buildWorld(level(), tools); bad.value = [] }
function toEdit () { state.value = 'edit'; rebuild() }
function start () {
  bad.value = overlapping(level(), tools)
  if (bad.value.length) { sfx('error'); return }
  sfx('whoosh')
  rebuild(); state.value = 'run'; runSteps = 0; still = 0; sel.value = -1
  E0 = Math.max(1, (H - world.ball.position.y) * 0.1)
}
const toolBodies = () => world.all.filter(b => b.plugin.kind === 'plank' || b.plugin.kind === 'bouncer')

function pt (e) { const r = cv.value.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H } }
function down (e) {
  if (state.value !== 'edit') return
  const p = pt(e)
  const i = toolBodies().findIndex(b => Matter.Vertices.contains(b.vertices, p))
  sel.value = i
  if (i >= 0) { dragOff = { x: p.x - tools[i].x, y: p.y - tools[i].y }; cv.value.setPointerCapture(e.pointerId) }
}
function move (e) {
  if (!dragOff || sel.value < 0) return
  const p = pt(e); const t = tools[sel.value]
  t.x = Math.round((p.x - dragOff.x) / 10) * 10; t.y = Math.round((p.y - dragOff.y) / 10) * 10
  t.x = Math.max(20, Math.min(W - 20, t.x)); t.y = Math.max(20, Math.min(H - 20, t.y))
  rebuild()
}
function up () { dragOff = null }
// ъгълът се пази в цели градуси — иначе натрупаната грешка от π/12 променя (хаотичната) физика
function rotate (dir) { if (sel.value < 0) return; const t = tools[sel.value]; t.deg = (t.deg || 0) + dir * 15; t.a = (t.deg * Math.PI) / 180; rebuild() }
function wheel (e) { if (state.value === 'edit' && sel.value >= 0) rotate(e.deltaY > 0 ? 1 : -1) }

function poly (verts) { ctx.beginPath(); verts.forEach((v, i) => (i ? ctx.lineTo(v.x, v.y) : ctx.moveTo(v.x, v.y))); ctx.closePath() }
function draw () {
  const c = ctx
  c.clearRect(0, 0, W, H)
  // мрежа
  c.strokeStyle = 'rgba(255,255,255,.04)'; c.lineWidth = 1
  for (let x = 0; x <= W; x += 40) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke() }
  for (let y = 0; y <= H; y += 40) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke() }
  // цел
  const s = world.sensor
  c.fillStyle = state.value === 'won' ? 'rgba(91,227,155,.35)' : 'rgba(61,214,198,.12)'
  poly(s.vertices); c.fill()
  // подсказка
  if (showHint.value && state.value === 'edit') {
    const h = level().hint; const t0 = level().tools[0]
    const ghost = Matter.Bodies.rectangle(h.x, h.y, t0.w, 14, { angle: (h.deg * Math.PI) / 180 })
    c.setLineDash([6, 6]); c.strokeStyle = '#3dd6c6'; c.lineWidth = 2; poly(ghost.vertices); c.stroke(); c.setLineDash([])
  }
  const tb = toolBodies()
  world.all.forEach(b => {
    const k = b.plugin.kind
    if (k === 'ball' || k === 'ball2') {
      const g = c.createRadialGradient(b.position.x - 4, b.position.y - 4, 2, b.position.x, b.position.y, b.circleRadius)
      g.addColorStop(0, '#fff'); g.addColorStop(1, STYLE[k])
      c.fillStyle = g; c.beginPath(); c.arc(b.position.x, b.position.y, b.circleRadius, 0, Math.PI * 2); c.fill()
      c.strokeStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.moveTo(b.position.x, b.position.y)
      c.lineTo(b.position.x + Math.cos(b.angle) * b.circleRadius, b.position.y + Math.sin(b.angle) * b.circleRadius); c.stroke()
      return
    }
    poly(b.vertices); c.fillStyle = STYLE[k] || '#888'; c.fill()
    const ti = tb.indexOf(b)
    if (ti >= 0) {
      c.lineWidth = sel.value === ti ? 3 : 1.5
      c.strokeStyle = bad.value.includes(ti) ? '#ff6b81' : sel.value === ti ? '#fff' : 'rgba(0,0,0,.4)'
      poly(b.vertices); c.stroke()
      if (b.plugin.kind === 'bouncer') { c.fillStyle = '#141731'; c.font = 'bold 12px Nunito'; c.textAlign = 'center'; c.fillText('~~~', b.position.x, b.position.y + 4) }
    }
  })
}
function loop () {
  if (state.value === 'run') {
    Matter.Engine.update(world.engine, 1000 / 60); runSteps++
    const g = world.goal; const bl = world.ball
    eP.value = Math.max(0, Math.min(100, (((H - bl.position.y) * 0.1) / E0) * 100))
    eK.value = Math.max(0, Math.min(100, ((0.5 * (bl.speed * 0.6) ** 2) / E0) * 100))
    if (goalReached(world)) { state.value = 'won'; sfx('win') }
    still = world.goals.every(b => b.speed < 0.15 || b.position.y > H + 50) && runSteps > 60 ? still + 1 : 0
    if (state.value === 'run' && (world.goals.every(b => b.position.y > H + 50) || still > 90 || runSteps > 60 * 15)) { state.value = 'lost'; sfx('error') }
  }
  draw()
  raf = requestAnimationFrame(loop)
}
function resize () {
  const dpr = window.devicePixelRatio || 1
  cv.value.width = W * dpr; cv.value.height = H * dpr
  ctx = cv.value.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
}
onMounted(() => { resize(); loadLevel(); raf = requestAnimationFrame(loop) })
onBeforeUnmount(() => cancelAnimationFrame(raf))
</script>

<style scoped>
.canvas-wrap { position: relative; }
.cv { width: 100%; aspect-ratio: 800 / 500; display: block; touch-action: none; }
.cv.edit { cursor: grab; }
.energy { position: absolute; bottom: 30px; left: 10px; padding: 8px 12px; width: 180px; font-size: .8rem; font-weight: 800; }
.lab { width: 26px; }
.bar { flex: 1; height: 8px; background: rgba(255,255,255,.08); border-radius: 4px; overflow: hidden; }
.bar i { display: block; height: 100%; transition: width .1s; }
</style>
