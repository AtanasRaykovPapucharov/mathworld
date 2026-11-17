<template>
  <SimFrame :title="$t('sims.inventor.title')" :hint="$t('sims.inventor.hint')" @reset="toEdit">
    <div class="row items-center q-px-md q-pt-sm q-gutter-sm">
      <q-btn-toggle v-model="lv" rounded unelevated no-caps toggle-color="primary" toggle-text-color="dark" color="dark" text-color="grey-4"
        :options="[...LEVELS.map((L, i) => ({ label: (won[L.id] ? '✓ ' : '') + $t(`sims.inventor.lv.${L.name}`), value: i })), { label: $t('sims.inventor.free'), value: FREE, icon: 'construction' }]"
        @update:model-value="loadLevel" />
      <q-space />
      <q-chip v-if="state === 'won'" color="positive" text-color="dark" icon="emoji_events" class="pop-in">{{ $t('sims.inventor.won') }}</q-chip>
      <q-btn v-if="state === 'won' && lv < LEVELS.length - 1" unelevated rounded dense no-caps color="positive" text-color="dark" icon-right="arrow_forward" :label="$t(`sims.inventor.lv.${LEVELS[lv + 1].name}`)" class="q-px-md" @click="lv++; loadLevel()" />
      <q-btn v-else-if="state === 'lost'" unelevated rounded dense no-caps color="negative" icon="replay" :label="$t('sims.inventor.lost')" class="q-px-md" @click="toEdit" />
      <q-chip v-else-if="bad.length" color="warning" text-color="dark" icon="warning">{{ $t('sims.inventor.overlap') }}</q-chip>
    </div>
    <div class="q-px-md q-pt-xs text-soft goal-line">
      <q-icon :name="lv === FREE ? 'construction' : 'flag'" class="q-mr-xs" />{{ lv === FREE ? $t('sims.inventor.freeGoal') : $t(`sims.inventor.goal.${level().name}`) }}
    </div>
    <div class="canvas-wrap">
      <canvas ref="cv" class="cv" :class="{ edit: state === 'edit' }" @pointerdown="down" @pointermove="move" @pointerup="up" @pointercancel="up" @wheel.prevent="wheel" />
    </div>
    <template #controls>
      <div v-if="lv === FREE && state === 'edit'" class="row items-center q-gutter-sm q-mb-md palette">
        <span class="text-soft">{{ $t('sims.inventor.add') }}</span>
        <q-btn v-for="k in PARTS" :key="k" rounded outline no-caps size="sm" :style="{ color: STYLE[k] }" :icon="ICON[k]" :label="$t(`sims.inventor.part.${k}`)" @click="addPart(k)" />
        <q-btn flat rounded no-caps size="sm" color="negative" icon="delete" :label="$t('sims.inventor.del')" :disable="sel === null" @click="delPart" />
        <q-btn flat rounded no-caps size="sm" color="grey-5" icon="layers_clear" :label="$t('sims.inventor.clear')" @click="clearAll" />
        <q-btn flat rounded no-caps size="sm" color="accent" icon="share" :label="$t('sims.inventor.share')" @click="share" />
        <q-btn flat rounded no-caps size="sm" color="accent" icon="download" :label="$t('sims.inventor.load')" @click="askCode" />
      </div>
      <div class="sim-controls">
        <q-btn v-if="state === 'edit'" unelevated rounded color="positive" text-color="dark" no-caps icon="play_arrow" :label="$t('sims.inventor.start')" class="btn-glow" @click="start" />
        <q-btn v-else unelevated rounded color="primary" text-color="dark" no-caps icon="build" :label="$t('sims.inventor.edit')" @click="toEdit" />
        <q-btn outline rounded color="grey-4" no-caps icon="rotate_left" :aria-label="$t('sims.inventor.rotL')" :disable="state !== 'edit' || !rotatable" @click="rotate(-1)" />
        <q-btn outline rounded color="grey-4" no-caps icon="rotate_right" :aria-label="$t('sims.inventor.rotR')" :disable="state !== 'edit' || !rotatable" @click="rotate(1)" />
        <q-toggle v-if="lv !== FREE" v-model="showHint" color="accent" :label="$t('sims.inventor.showHint')" />
        <div class="text-soft" style="font-size:.9rem">{{ $t('sims.inventor.how') }}</div>
      </div>
      <div class="row q-gutter-sm q-mt-sm legend text-faint">
        <span v-for="k in ['plank', 'bouncer', 'fan', 'conveyor']" :key="k"><i class="sw" :style="{ background: STYLE[k] }" />{{ $t(`sims.inventor.part.${k}`) }}: {{ $t(`sims.inventor.what.${k}`) }}</span>
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useRoute } from 'vue-router'
import { useQuasar } from 'quasar'
import { useI18n } from 'vue-i18n'
import Matter from 'matter-js'
import SimFrame from 'components/ui/SimFrame.vue'
import { LEVELS } from 'src/data/inventorLevels'
import { buildWorld, step, goalReached, overlapping, STYLE, W, H, TOOL_SIZE } from 'src/data/inventorWorld'
import { sfx } from 'src/composables/sound'
import { useReport } from 'src/composables/report'

// „Работилницата на изобретателя“: четири нива с нови части (домино, вентилатор, конвейер, люлка)
// и свободен режим, в който сам строиш машина от всички части.
const FREE = LEVELS.length
const PARTS = ['plank', 'bouncer', 'fan', 'conveyor', 'domino', 'ball2', 'weight', 'bucket']
const DYN = ['domino', 'ball2', 'weight']
const ICON = { plank: 'horizontal_rule', bouncer: 'waves', fan: 'air', conveyor: 'double_arrow', domino: 'view_week', ball2: 'circle', weight: 'fitness_center', bucket: 'shopping_basket' }
const cv = ref(null)
const lv = ref(0); const state = ref('edit'); const sel = ref(null); const bad = ref([]); const showHint = ref(false)
const won = ref({}); const freeRuns = ref(0); const freeKinds = ref(0); const freeWins = ref(0)
let items = []; let world = null; let raf = 0; let dragOff = null; let runSteps = 0; let still = 0; let ctx = null; let uid = 1; let beltPhase = 0
const freeItems = [] // свободният режим помни своята машина, докато сменяш нивата

const level = () => LEVELS[lv.value] || { name: 'free' }
const selItem = () => items.find(t => t.uid === sel.value)
const rotatable = computed(() => sel.value !== null && state.value === 'edit')
// свободен режим: ако има кофа, първото синьо топче трябва да влезе в нея (така децата си правят задачи)
function freeLevel () {
  const bk = items.find(t => t.kind === 'bucket')
  let goalSet = false
  const dyn = items.filter(t => DYN.includes(t.kind)).map(t => { const d = { ...t }; if (bk && !goalSet && t.kind === 'ball2') { d.goal = true; goalSet = true } return d })
  return { static: [{ x: 400, y: 494, w: 800, h: 12 }], dyn, bucket: bk ? { x: bk.x, y: bk.y, w: 110, h: 80, uid: bk.uid } : null }
}
function buildArgs () {
  if (lv.value === FREE) return [freeLevel(), items.filter(t => !DYN.includes(t.kind) && t.kind !== 'bucket')]
  return [level(), items]
}
function loadLevel () {
  if (lv.value === FREE) { items = freeItems } else items = level().tools.map(t => ({ ...t, deg: 0, a: 0, uid: uid++ }))
  sel.value = null; showHint.value = false; toEdit()
}
function rebuild () { world = buildWorld(...buildArgs()); bad.value = [] }
function toEdit () { state.value = 'edit'; rebuild() }
function start () {
  const [L, tools] = buildArgs()
  bad.value = overlapping(L, tools).map(i => tools[i].uid)
  if (bad.value.length) { sfx('error'); return }
  sfx('whoosh'); rebuild(); state.value = 'run'; runSteps = 0; still = 0; sel.value = null
  if (lv.value === FREE) { freeRuns.value++; freeKinds.value = Math.max(freeKinds.value, new Set(items.map(t => t.kind)).size) }
}

// ── споделяне: всяка част = 6 знака (вид, x/10, y/10, ъгъл/15) ──
const route = useRoute(); const $q = useQuasar(); const { t } = useI18n()
const enc = n => n.toString(36).padStart(2, '0')
function encode () { return 'M1' + items.map(t => PARTS.indexOf(t.kind).toString(36) + enc(Math.round(t.x / 10)) + enc(Math.round(t.y / 10)) + (((Math.round((t.deg || 0) / 15) % 24) + 24) % 24).toString(36)).join('') }
function decode (code) {
  const c = String(code || '').trim().replace(/^.*[?&]m=/, '').replace(/[^0-9a-zA-Z]/g, '')
  if (!c.startsWith('M1') || (c.length - 2) % 6) return null
  const out = []
  for (let i = 2; i < c.length; i += 6) {
    const kind = PARTS[parseInt(c[i], 36)]; const x = parseInt(c.slice(i + 1, i + 3), 36) * 10; const y = parseInt(c.slice(i + 3, i + 5), 36) * 10; const deg = parseInt(c[i + 5], 36) * 15
    if (!kind || !(x >= 0 && x <= W) || !(y >= 0 && y <= H)) return null
    const t = { kind, uid: uid++, x, y, deg, a: (deg * Math.PI) / 180 }
    if (kind === 'plank' || kind === 'conveyor') t.w = 200
    if (kind === 'domino') { t.w = 12; t.h = 60 }
    if (kind === 'weight') t.r = 20
    if (kind === 'ball2') t.r = 13
    out.push(t)
  }
  return out.slice(0, 40)
}
const code = ref('')
async function share () {
  code.value = encode()
  const url = `${location.origin}${location.pathname}#/lab?sim=inventor&m=${code.value}`
  try { await navigator.clipboard.writeText(url); $q.notify({ message: t('sims.inventor.copied'), icon: 'link', color: 'positive', textColor: 'dark' }) } catch { $q.notify({ message: url, timeout: 8000, color: 'dark' }) }
}
function loadCode (c) {
  const list = decode(c)
  if (!list) { $q.notify({ message: t('sims.inventor.badCode'), icon: 'error', color: 'negative' }); return false }
  freeItems.splice(0, freeItems.length, ...list); lv.value = FREE; loadLevel(); sfx('pop'); return true
}
function askCode () {
  $q.dialog({ title: t('sims.inventor.load'), prompt: { model: '', type: 'text', placeholder: 'M1…' }, cancel: true, dark: true }).onOk(v => loadCode(v))
}

// ── редактор ──
function pt (e) { const r = cv.value.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H } }
function hit (p) {
  const bodies = [...world.all, ...(world.sensor ? [world.sensor] : [])].filter(b => b.plugin.uid && items.some(t => t.uid === b.plugin.uid))
  const b = bodies.reverse().find(b => Matter.Vertices.contains(b.vertices, p) || (b.circleRadius && Math.hypot(b.position.x - p.x, b.position.y - p.y) < b.circleRadius + 6))
  return b ? b.plugin.uid : null
}
function down (e) {
  if (state.value !== 'edit') return
  const p = pt(e); sel.value = hit(p)
  const t = selItem()
  if (t) { dragOff = { x: p.x - t.x, y: p.y - t.y }; cv.value.setPointerCapture(e.pointerId) }
}
function move (e) {
  const t = selItem(); if (!dragOff || !t) return
  const p = pt(e)
  t.x = Math.max(20, Math.min(W - 20, Math.round((p.x - dragOff.x) / 10) * 10))
  t.y = Math.max(20, Math.min(H - 20, Math.round((p.y - dragOff.y) / 10) * 10))
  rebuild()
}
function up () { dragOff = null }
function rotate (dir) { const t = selItem(); if (!t || t.kind === 'ball2' || t.kind === 'weight' || t.kind === 'bucket') return; t.deg = ((t.deg || 0) + dir * 15) % 360; t.a = (t.deg * Math.PI) / 180; rebuild() }
function wheel (e) { if (state.value === 'edit' && sel.value !== null) rotate(e.deltaY > 0 ? 1 : -1) }
// приблизителен „радиус“ на частта — за да слагаме новите части на свободно място
const RAD = { plank: 100, conveyor: 100, bouncer: 55, fan: 33, domino: 30, ball2: 14, weight: 20, bucket: 60 }
function freeSpot (kind) {
  for (let y = 70; y <= 430; y += 60) {
    for (let x = 110; x <= 690; x += 60) {
      if (items.every(o => Math.hypot(o.x - x, o.y - y) > RAD[o.kind] + RAD[kind] + 12)) return { x, y }
    }
  }
  return { x: 400, y: 250 }
}
function addPart (kind) {
  if (kind === 'bucket' && items.some(t => t.kind === 'bucket')) { sel.value = items.find(t => t.kind === 'bucket').uid; return }
  const t = { kind, uid: uid++, ...freeSpot(kind), deg: 0, a: 0 }
  if (kind === 'plank' || kind === 'conveyor') t.w = 200
  if (kind === 'domino') { t.w = 12; t.h = 60 }
  if (kind === 'weight') t.r = 20
  if (kind === 'ball2') t.r = 13
  items.push(t); sel.value = t.uid; sfx('pop'); rebuild()
}
function delPart () { const i = items.findIndex(t => t.uid === sel.value); if (i >= 0) items.splice(i, 1); sel.value = null; rebuild() }
function clearAll () { items.splice(0); sel.value = null; rebuild() }

// ── рисуване ──
function poly (verts) { ctx.beginPath(); verts.forEach((v, i) => (i ? ctx.lineTo(v.x, v.y) : ctx.moveTo(v.x, v.y))); ctx.closePath() }
function ballAt (b, color) {
  const g = ctx.createRadialGradient(b.position.x - 4, b.position.y - 4, 2, b.position.x, b.position.y, b.circleRadius)
  g.addColorStop(0, '#fff'); g.addColorStop(1, color)
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(b.position.x, b.position.y, b.circleRadius, 0, Math.PI * 2); ctx.fill()
  ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.moveTo(b.position.x, b.position.y)
  ctx.lineTo(b.position.x + Math.cos(b.angle) * b.circleRadius, b.position.y + Math.sin(b.angle) * b.circleRadius); ctx.stroke()
}
function draw () {
  const c = ctx
  c.clearRect(0, 0, W, H)
  c.strokeStyle = 'rgba(255,255,255,.04)'; c.lineWidth = 1
  for (let x = 0; x <= W; x += 40) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke() }
  for (let y = 0; y <= H; y += 40) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke() }
  // цел
  if (world.sensor) {
    c.fillStyle = state.value === 'won' ? 'rgba(91,227,155,.35)' : world.bell ? 'rgba(245,196,81,.14)' : 'rgba(61,214,198,.12)'
    poly(world.sensor.vertices); c.fill()
    if (world.bell) { c.font = '34px serif'; c.textAlign = 'center'; c.fillText('🔔', world.sensor.position.x, world.sensor.position.y + 12) }
  }
  // подсказка
  const L = level()
  if (showHint.value && state.value === 'edit' && L.hint) {
    const t0 = L.tools[0]; const [w, h] = t0.w ? [t0.w, TOOL_SIZE[t0.kind][1]] : TOOL_SIZE[t0.kind]
    const ghost = Matter.Bodies.rectangle(L.hint.x, L.hint.y, w, h, { angle: (L.hint.deg * Math.PI) / 180 })
    c.setLineDash([6, 6]); c.strokeStyle = '#3dd6c6'; c.lineWidth = 2; poly(ghost.vertices); c.stroke(); c.setLineDash([])
  }
  // въздухът от вентилаторите
  for (const f of world.fans) {
    const dx = Math.cos(f.angle); const dy = Math.sin(f.angle); const nx = -dy; const ny = dx
    const g = c.createLinearGradient(f.position.x, f.position.y, f.position.x + dx * 300, f.position.y + dy * 300)
    g.addColorStop(0, 'rgba(98,182,255,.28)'); g.addColorStop(1, 'rgba(98,182,255,0)')
    c.fillStyle = g; c.beginPath()
    c.moveTo(f.position.x + dx * 20 + nx * 26, f.position.y + dy * 20 + ny * 26); c.lineTo(f.position.x + dx * 300 + nx * 34, f.position.y + dy * 300 + ny * 34)
    c.lineTo(f.position.x + dx * 300 - nx * 34, f.position.y + dy * 300 - ny * 34); c.lineTo(f.position.x + dx * 20 - nx * 26, f.position.y + dy * 20 - ny * 26); c.fill()
  }
  for (const b of world.all) {
    const k = b.plugin.kind; const isSel = b.plugin.uid && b.plugin.uid === sel.value; const isBad = bad.value.includes(b.plugin.uid)
    if (k === 'ball' || k === 'ball2' || k === 'weight') {
      ballAt(b, STYLE[k])
      if (k === 'weight') { c.fillStyle = '#141731'; c.font = 'bold 11px Nunito'; c.textAlign = 'center'; c.fillText('10 kg', b.position.x, b.position.y + 4) }
      if (isSel) { c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.arc(b.position.x, b.position.y, b.circleRadius + 4, 0, 7); c.stroke() }
      continue
    }
    if (k === 'pivot') { c.fillStyle = '#6b4a2a'; poly(b.vertices); c.fill(); continue }
    poly(b.vertices); c.fillStyle = STYLE[k] || '#888'; c.fill()
    if (k === 'conveyor') {
      // движещи се шеврони показват посоката на лентата
      const dx = Math.cos(b.angle); const dy = Math.sin(b.angle); const len = Math.hypot(b.vertices[1].x - b.vertices[0].x, b.vertices[1].y - b.vertices[0].y)
      c.strokeStyle = '#141731'; c.lineWidth = 2
      for (let s = -len / 2 + ((beltPhase) % 24); s < len / 2 - 6; s += 24) {
        const x = b.position.x + dx * s; const y = b.position.y + dy * s
        c.beginPath(); c.moveTo(x - dx * 4 - dy * 5, y - dy * 4 + dx * 5); c.lineTo(x + dx * 3, y + dy * 3); c.lineTo(x - dx * 4 + dy * 5, y - dy * 4 - dx * 5); c.stroke()
      }
    }
    if (k === 'fan') {
      c.save(); c.translate(b.position.x, b.position.y); c.rotate(b.angle)
      c.fillStyle = '#141731'; c.beginPath(); c.arc(0, 0, 14, 0, 7); c.fill()
      c.rotate(state.value === 'run' ? beltPhase / 3 : 0); c.fillStyle = '#cfe6ff'
      for (let i = 0; i < 3; i++) { c.rotate((2 * Math.PI) / 3); c.beginPath(); c.ellipse(0, -7, 3.5, 7, 0, 0, 7); c.fill() }
      c.restore()
      c.fillStyle = '#141731'; c.font = 'bold 14px Nunito'; c.textAlign = 'center'
      c.fillText('➜', b.position.x + Math.cos(b.angle) * 30, b.position.y + Math.sin(b.angle) * 30 + 5)
    }
    if (k === 'bouncer') { c.fillStyle = '#141731'; c.font = 'bold 12px Nunito'; c.textAlign = 'center'; c.fillText('~~~', b.position.x, b.position.y + 4) }
    if (b.plugin.uid) {
      c.lineWidth = isSel ? 3 : 1.5; c.strokeStyle = isBad ? '#ff6b81' : isSel ? '#fff' : 'rgba(0,0,0,.4)'
      poly(b.vertices); c.stroke()
    }
  }
}
function loop () {
  beltPhase += state.value === 'run' ? 1.2 : 0
  if (state.value === 'run') {
    step(world); runSteps++
    if (lv.value === FREE && world.sensor && world.goal && goalReached(world)) { state.value = 'won'; freeWins.value++; sfx('win') }
    if (lv.value !== FREE) {
      if (goalReached(world)) { state.value = 'won'; won.value = { ...won.value, [level().id]: true }; sfx('win') }
      still = world.movers.every(b => b.speed < 0.08 || b.position.y > H + 50) && runSteps > 60 ? still + 1 : 0
      if (state.value === 'run' && (world.goal.position.y > H + 50 || still > 90 || runSteps > 60 * 20)) { state.value = 'lost'; sfx('error') }
    }
  }
  draw()
  raf = requestAnimationFrame(loop)
}
function resize () {
  const dpr = window.devicePixelRatio || 1
  cv.value.width = W * dpr; cv.value.height = H * dpr
  ctx = cv.value.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
}
onMounted(() => {
  resize()
  if (route.query.m && loadCode(route.query.m)) { /* машина от линк */ } else loadLevel()
  raf = requestAnimationFrame(loop)
})
onBeforeUnmount(() => cancelAnimationFrame(raf))
useReport('InventorSim', () => ({ won: Object.keys(won.value).length, domino: !!won.value[1], freeRuns: freeRuns.value, freeKinds: freeKinds.value, freeWins: freeWins.value }))
</script>

<style scoped>
.canvas-wrap { position: relative; padding: 8px 12px 0; }
.cv { width: 100%; aspect-ratio: 8 / 5; display: block; border-radius: 12px; background: #0f1230; touch-action: none; }
.cv.edit { cursor: grab; }
.goal-line { font-size: .95rem; }
.legend { font-size: .82rem; }
.sw { display: inline-block; width: 12px; height: 12px; border-radius: 3px; margin-right: 6px; vertical-align: -1px; }
</style>
