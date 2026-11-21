<template>
  <!-- Небето над теб: звезди, съзвездия, Слънце, Луна и планети в посоката, в която сочи телефонът -->
  <div>
    <div class="row items-center q-gutter-sm q-mb-sm">
      <q-btn v-if="!live" unelevated rounded no-caps color="primary" text-color="dark" icon="explore" :label="$t('sky.aim')" @click="startLive" />
      <q-btn v-else outline rounded no-caps color="grey-4" icon="pan_tool" :label="$t('sky.drag')" @click="stopLive" />
      <q-btn flat rounded no-caps color="grey-5" icon="my_location" :label="$t('sky.locate')" :loading="locating" @click="locate" />
      <q-btn flat round dense color="grey-5" :icon="cam ? 'videocam_off' : 'videocam'" @click="toggleCam"><q-tooltip>{{ $t('sky.cam') }}</q-tooltip></q-btn>
      <q-btn flat round dense color="grey-5" :icon="full ? 'fullscreen_exit' : 'fullscreen'" @click="full = !full"><q-tooltip>{{ $t('sky.full') }}</q-tooltip></q-btn>
    </div>
    <div v-if="err" class="s-warn">{{ err }}</div>
    <div ref="box" class="sky" :class="{ full }">
      <video v-show="cam" ref="vid" autoplay playsinline muted class="cam" />
      <canvas ref="cv" :aria-label="$t('sky.aria')" role="img" @pointerdown="down" @pointermove="move" @pointerup="up" @pointercancel="up" @wheel.prevent="wheel" />
      <div class="hud">{{ hud }}</div>
      <div v-if="sunUp" class="day">{{ $t('sky.day') }}</div>
      <div v-if="picked" class="pick glass">
        <div class="row items-center no-wrap">
          <b class="col">{{ picked.name }}</b>
          <q-btn flat round dense size="sm" icon="close" @click="picked = null" />
        </div>
        <div v-for="(l, i) in picked.lines" :key="i" class="text-soft">{{ l }}</div>
      </div>
      <q-btn v-if="full" class="close" round unelevated color="dark" icon="close" @click="full = false" />
    </div>

    <div class="row items-center q-col-gutter-md q-mt-xs">
      <div class="col-12 col-sm-7 row items-center no-wrap">
        <q-icon name="schedule" class="q-mr-sm text-soft" />
        <q-slider v-model="offset" :min="-12" :max="12" :step="0.25" class="col" color="accent" />
        <q-btn flat dense rounded no-caps color="grey-4" :label="$t('sky.now')" class="q-ml-sm" @click="offset = 0" />
      </div>
      <div class="col-12 col-sm-5 text-soft" style="font-size:.9rem">{{ timeLabel }} · {{ placeLabel }}</div>
    </div>
    <div class="row items-center q-gutter-x-md">
      <q-toggle v-model="showLines" dense :label="$t('sky.lines')" />
      <q-toggle v-model="showNames" dense :label="$t('sky.names')" />
      <q-toggle v-model="showGrid" dense :label="$t('sky.grid')" />
    </div>
    <div class="row q-gutter-xs q-mt-sm">
      <q-chip v-for="b in bodyList" :key="b.id" clickable dense :outline="target !== b.id" :style="{ '--c': b.color }" class="body-chip" @click="aimAt(b)">
        <span class="dot" />{{ b.name }} <span class="text-faint q-ml-xs">{{ b.alt >= 0 ? nf(b.alt, 0) + '°' : $t('sky.below') }}</span>
      </q-chip>
    </div>
    <p class="s-note">{{ $t('sky.hint') }}</p>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import * as Astro from 'astronomy-engine'
import { STARS, STAR_NAMES, LINES, CONS } from 'src/data/sky'

// Математиката: часов ъгъл H = LST − α; посока в локални координати (изток, север, горе);
// ориентацията на телефона (α, β, γ) дава матрица на завъртане R = Rz(α)·Rx(β)·Ry(γ); после гномонична проекция.
const { t, locale } = useI18n()
const D = Math.PI / 180
const nf = (n, d = 1) => { const s = n.toFixed(d); return locale.value === 'en' ? s : s.replace('.', ',') }

const box = ref(null); const cv = ref(null); const vid = ref(null)
const live = ref(false); const cam = ref(false); const full = ref(false); const err = ref(''); const locating = ref(false)
const lat = ref(42.70); const lon = ref(23.32); const here = ref(false)
const offset = ref(0); const nowMs = ref(Date.now())
const showLines = ref(true); const showNames = ref(true); const showGrid = ref(false)
const picked = ref(null); const target = ref(null)
const viewAz = ref(180 * D); const viewAlt = ref(25 * D); const fov = ref(75)
const sunUp = ref(false)
const date = computed(() => new Date(nowMs.value + offset.value * 3600e3))

// ── небесни координати → локални вектори (изток, север, горе) ──
const N = STARS.length
const starV = new Float32Array(N * 3)
let lineV = []; let consV = []; const bodies = ref([])
function enu (raDeg, decDeg, lst, out, i) {
  const H = (lst - raDeg) * D; const d = decDeg * D; const p = lat.value * D
  const cd = Math.cos(d); const sd = Math.sin(d); const cH = Math.cos(H)
  out[i] = -cd * Math.sin(H); out[i + 1] = sd * Math.cos(p) - cd * cH * Math.sin(p); out[i + 2] = sd * Math.sin(p) + cd * cH * Math.cos(p)
}
const BODY = [
  { id: 'Sun', color: '#ffd76a', r: 9 }, { id: 'Moon', color: '#e9ecff', r: 8 },
  { id: 'Mercury', color: '#c9b7a6', r: 3 }, { id: 'Venus', color: '#fff2c4', r: 4.5 }, { id: 'Mars', color: '#ff8a5c', r: 3.6 },
  { id: 'Jupiter', color: '#ffd9a8', r: 4.4 }, { id: 'Saturn', color: '#f3dc9a', r: 4 }, { id: 'Uranus', color: '#a6ecf0', r: 2.6 }, { id: 'Neptune', color: '#8fa8ff', r: 2.4 }
]
function recompute () {
  const dt = date.value
  const lst = Astro.SiderealTime(dt) * 15 + lon.value
  for (let i = 0; i < N; i++) enu(STARS[i][0], STARS[i][1], lst, starV, i * 3)
  lineV = Object.values(LINES).flatMap(segs => segs.map(seg => { const a = new Float32Array(seg.length * 3); seg.forEach((p, j) => enu(p[0], p[1], lst, a, j * 3)); return a }))
  consV = Object.entries(CONS).map(([id, c]) => { const a = new Float32Array(3); enu(c.p[0], c.p[1], lst, a, 0); return { id, v: a, r: c.r, name: c[locale.value === 'en' ? 'en' : 'bg'] } })
  const obs = new Astro.Observer(lat.value, lon.value, 0)
  bodies.value = BODY.map(b => {
    const eq = Astro.Equator(b.id, dt, obs, true, true); const v = new Float32Array(3); enu(eq.ra * 15, eq.dec, lst, v, 0)
    let mag = 0; let phase = 1
    try { const il = Astro.Illumination(b.id, dt); mag = il.mag; phase = il.phase_fraction } catch {}
    return { ...b, v, dist: eq.dist, mag, phase, alt: Math.asin(Math.max(-1, Math.min(1, v[2]))) / D, az: ((Math.atan2(v[0], v[1]) / D) + 360) % 360, name: t('sky.b.' + b.id) }
  })
  sunUp.value = bodies.value[0].alt > -6
  dirty = true
}
const bodyList = computed(() => bodies.value.slice().sort((a, b) => b.alt - a.alt))

// ── камера на гледане: right, up, fwd в локални координати ──
let basis = { r: [1, 0, 0], u: [0, 0, 1], f: [0, 1, 0] }
function dragBasis () {
  const a = viewAz.value; const h = viewAlt.value
  const f = [Math.sin(a) * Math.cos(h), Math.cos(a) * Math.cos(h), Math.sin(h)]
  const r = [Math.cos(a), -Math.sin(a), 0]
  const u = [-Math.sin(a) * Math.sin(h), -Math.cos(a) * Math.sin(h), Math.cos(h)]
  basis = { r, u, f }
}
function rot (al, be, ga, v) {
  let [x, y, z] = v; let c = Math.cos(ga); let s = Math.sin(ga);
  [x, z] = [c * x + s * z, -s * x + c * z]
  c = Math.cos(be); s = Math.sin(be);
  [y, z] = [c * y - s * z, s * y + c * z]
  c = Math.cos(al); s = Math.sin(al);
  [x, y] = [c * x - s * y, s * x + c * y]
  return [x, y, z]
}
const norm = v => { const m = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / m, v[1] / m, v[2] / m] }
const mix = (a, b, k) => norm([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k])
let absolute = false
function onOrient (e) {
  let al = e.alpha
  if (typeof e.webkitCompassHeading === 'number') { al = 360 - e.webkitCompassHeading; absolute = true } else if (e.absolute || e.type === 'deviceorientationabsolute') absolute = true
  if (al === null || e.beta === null) return
  const ang = ((screen.orientation && screen.orientation.angle) ?? window.orientation ?? 0) * D
  const A = al * D; const B = e.beta * D; const G = (e.gamma || 0) * D
  const nb = { r: rot(A, B, G, [Math.cos(ang), -Math.sin(ang), 0]), u: rot(A, B, G, [Math.sin(ang), Math.cos(ang), 0]), f: rot(A, B, G, [0, 0, -1]) }
  // леко изглаждане, за да не трепери картината
  basis = { r: mix(basis.r, nb.r, 0.35), u: mix(basis.u, nb.u, 0.35), f: mix(basis.f, nb.f, 0.35) }
  gotOrient = true; dirty = true
}
let gotOrient = false
const EVT = typeof window !== 'undefined' && 'ondeviceorientationabsolute' in window ? 'deviceorientationabsolute' : 'deviceorientation'
async function startLive () {
  err.value = ''
  if (typeof DeviceOrientationEvent === 'undefined') { err.value = t('sky.noSensor'); return }
  try { if (typeof DeviceOrientationEvent.requestPermission === 'function') { const r = await DeviceOrientationEvent.requestPermission(); if (r !== 'granted') { err.value = t('sens.denied'); return } } } catch { err.value = t('sens.denied'); return }
  gotOrient = false; absolute = false
  window.addEventListener(EVT, onOrient); live.value = true
  setTimeout(() => { if (!live.value) return; if (!gotOrient) { err.value = t('sky.noSensor'); stopLive() } else if (!absolute) err.value = t('sky.noCompass') }, 1500)
}
function stopLive () {
  window.removeEventListener(EVT, onOrient); live.value = false
  // продължаваме от посоката, в която е сочел телефонът
  const f = basis.f; viewAz.value = Math.atan2(f[0], f[1]); viewAlt.value = Math.asin(Math.max(-1, Math.min(1, f[2]))); dragBasis(); dirty = true
}

// ── местоположение и камера ──
function locate () {
  if (!navigator.geolocation) { err.value = t('sky.noGeo'); return }
  locating.value = true
  navigator.geolocation.getCurrentPosition(p => { lat.value = p.coords.latitude; lon.value = p.coords.longitude; here.value = true; locating.value = false; recompute() },
    () => { locating.value = false; err.value = t('sky.noGeo') }, { enableHighAccuracy: false, timeout: 10000, maximumAge: 600000 })
}
let stream = null
async function toggleCam () {
  if (cam.value) { stream?.getTracks().forEach(x => x.stop()); stream = null; cam.value = false; dirty = true; return }
  try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false }); vid.value.srcObject = stream; cam.value = true; fov.value = 60; dirty = true; if (!live.value) startLive() } catch { err.value = t('sens.denied') }
}

// ── рисуване ──
let ctx = null; let W = 0; let H = 0; let dpr = 1; let raf = 0; let dirty = true; let proj = []
let ground = null; let gctx = null
function resize () {
  const el = cv.value; if (!el) return
  dpr = Math.min(2, window.devicePixelRatio || 1); W = el.clientWidth; H = el.clientHeight
  el.width = Math.round(W * dpr); el.height = Math.round(H * dpr); ctx = el.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ground = document.createElement('canvas'); ground.width = Math.max(8, Math.round(W / 6)); ground.height = Math.max(8, Math.round(H / 6)); gctx = ground.getContext('2d')
  dirty = true
}
const F = () => (Math.min(W, H) / 2) / Math.tan(fov.value * D / 2)
function project (v, f) {
  const z = v[0] * basis.f[0] + v[1] * basis.f[1] + v[2] * basis.f[2]
  if (z <= 0.02) return null
  const x = v[0] * basis.r[0] + v[1] * basis.r[1] + v[2] * basis.r[2]
  const y = v[0] * basis.u[0] + v[1] * basis.u[1] + v[2] * basis.u[2]
  return [W / 2 + f * x / z, H / 2 - f * y / z, z]
}
const onScreen = (p, m = 30) => p && p[0] > -m && p[0] < W + m && p[1] > -m && p[1] < H + m
function bvColor (bv) {
  if (bv < 0) return '#aac4ff'; if (bv < 0.3) return '#d4e0ff'; if (bv < 0.6) return '#fbf8ff'; if (bv < 0.9) return '#fff1c9'; if (bv < 1.3) return '#ffd59a'; return '#ffb27a'
}
const at = (az, alt) => [Math.sin(az) * Math.cos(alt), Math.cos(az) * Math.cos(alt), Math.sin(alt)]
function polyline (pts, f) {
  let open = false
  for (const v of pts) { const p = project(v, f); if (p) { if (open) ctx.lineTo(p[0], p[1]); else { ctx.moveTo(p[0], p[1]); open = true } } else open = false }
}
function draw () {
  if (!ctx) return
  if (!live.value) dragBasis()
  const f = F(); proj = []
  { const aa = altAz(basis.f); hud.value = `${dirName(aa.az)} ${nf(aa.az, 0)}° · ${nf(aa.alt, 0)}°` }
  ctx.clearRect(0, 0, W, H)
  const sunAlt = bodies.value[0]?.alt ?? -30
  if (!cam.value) {
    const g = ctx.createLinearGradient(0, 0, 0, H)
    if (sunAlt > 0) { g.addColorStop(0, '#2a4d8f'); g.addColorStop(1, '#5a86c9') } else if (sunAlt > -12) { g.addColorStop(0, '#0d1640'); g.addColorStop(1, '#3a3570') } else { g.addColorStop(0, '#04061a'); g.addColorStop(1, '#0d1238') }
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H)
  } else { ctx.fillStyle = 'rgba(4,6,26,.25)'; ctx.fillRect(0, 0, W, H) }

  // мрежа: височина 30°, 60° и азимут през 45°
  if (showGrid.value) {
    ctx.strokeStyle = 'rgba(160,170,255,.18)'; ctx.lineWidth = 1; ctx.beginPath()
    for (const h of [30, 60]) polyline(Array.from({ length: 73 }, (_, i) => at(i * 5 * D, h * D)), f)
    for (let a = 0; a < 360; a += 45) polyline(Array.from({ length: 19 }, (_, i) => at(a * D, i * 5 * D)), f)
    ctx.stroke()
  }
  // линии на съзвездията
  if (showLines.value) {
    ctx.strokeStyle = 'rgba(126,160,255,.42)'; ctx.lineWidth = 1.1; ctx.beginPath()
    for (const a of lineV) {
      let prev = null
      for (let j = 0; j < a.length; j += 3) { const p = project([a[j], a[j + 1], a[j + 2]], f); if (p && prev) { ctx.moveTo(prev[0], prev[1]); ctx.lineTo(p[0], p[1]) } prev = p }
    }
    ctx.stroke()
  }
  // звезди
  const k = Math.max(0.7, Math.min(1.6, 75 / fov.value))
  for (let i = 0; i < N; i++) {
    const p = project([starV[i * 3], starV[i * 3 + 1], starV[i * 3 + 2]], f); if (!onScreen(p, 4)) continue
    const m = STARS[i][2]; const r = Math.max(0.6, (4.9 - m) * 0.62) * k
    ctx.fillStyle = bvColor(STARS[i][3]); ctx.globalAlpha = m > 4 ? 0.65 : 1
    ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, 6.283); ctx.fill()
    if (m < 1.2) { ctx.globalAlpha = 0.18; ctx.beginPath(); ctx.arc(p[0], p[1], r * 2.6, 0, 6.283); ctx.fill() }
    ctx.globalAlpha = 1
    proj.push({ kind: 'star', i, x: p[0], y: p[1], m })
  }
  // имена: ярки звезди и съзвездия
  if (showNames.value) {
    ctx.font = '600 11px system-ui, sans-serif'; ctx.textAlign = 'left'
    for (const o of proj) {
      const nm = STAR_NAMES[o.i]; if (!nm || (o.m > 1.6 && fov.value > 50)) continue
      ctx.fillStyle = 'rgba(255,240,200,.85)'; ctx.fillText(nm[locale.value === 'en' ? 0 : 1], o.x + 6, o.y - 5)
    }
    ctx.font = '700 12px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(150,175,255,.75)'
    for (const c of consV) { if (c.r > (fov.value > 60 ? 1 : fov.value > 40 ? 2 : 3)) continue; const p = project(c.v, f); if (onScreen(p, 0)) ctx.fillText(c.name.toUpperCase(), p[0], p[1]) }
  }
  // Слънце, Луна, планети
  for (const b of bodies.value) {
    const p = project(b.v, f); if (!onScreen(p, 20)) continue
    const r = b.r * (b.id === 'Sun' || b.id === 'Moon' ? Math.max(1, 60 / fov.value) : 1)
    if (b.id === 'Sun') { const g = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], r * 3); g.addColorStop(0, 'rgba(255,230,140,.9)'); g.addColorStop(1, 'rgba(255,200,80,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p[0], p[1], r * 3, 0, 6.283); ctx.fill() }
    ctx.fillStyle = b.id === 'Moon' ? '#2a2e55' : b.color; ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, 6.283); ctx.fill()
    if (b.id === 'Moon') drawMoon(p[0], p[1], r, b)
    if (b.id === 'Saturn') { ctx.strokeStyle = b.color; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(p[0], p[1], r * 2.1, r * 0.7, -0.4, 0, 6.283); ctx.stroke() }
    ctx.font = '700 12px system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.fillStyle = b.color; ctx.fillText(b.name, p[0] + r + 5, p[1] + 4)
    proj.push({ kind: 'body', b, x: p[0], y: p[1], m: -30 })
  }
  // земя под хоризонта (малко платно с ниска резолюция, мащабирано плавно)
  drawGround(f)
  // хоризонт и посоки
  ctx.strokeStyle = 'rgba(91,227,155,.75)'; ctx.lineWidth = 1.6; ctx.beginPath(); polyline(Array.from({ length: 145 }, (_, i) => at(i * 2.5 * D, 0)), f); ctx.stroke()
  const dirs = t('sky.dirs').split(',')
  ctx.font = '800 13px system-ui, sans-serif'; ctx.textAlign = 'center'
  dirs.forEach((d, i) => { const p = project(at(i * 45 * D, 0), f); if (onScreen(p, 0)) { ctx.fillStyle = i === 0 ? '#ff8a8a' : '#5be39b'; ctx.fillText(d, p[0], p[1] + 16) } })
  // цел
  if (target.value) drawTarget(f)
  // мерник
  ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(W / 2, H / 2, 10, 0, 6.283); ctx.moveTo(W / 2 - 16, H / 2); ctx.lineTo(W / 2 - 6, H / 2); ctx.moveTo(W / 2 + 6, H / 2); ctx.lineTo(W / 2 + 16, H / 2); ctx.stroke()
}
function drawMoon (x, y, r, b) {
  // осветената част: фазата от 0 (новолуние) до 1 (пълнолуние); посоката към Слънцето определя коя страна свети
  const s = bodies.value[0]; const f = F(); const ps = project(s.v, f); const ang = ps ? Math.atan2(ps[1] - y, ps[0] - x) : 0
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang)
  ctx.fillStyle = '#eef0ff'; ctx.beginPath(); ctx.arc(0, 0, r, -Math.PI / 2, Math.PI / 2); ctx.ellipse(0, 0, Math.abs(1 - 2 * b.phase) * r, r, 0, Math.PI / 2, -Math.PI / 2, b.phase > 0.5); ctx.fill()
  ctx.restore()
}
function drawGround (f) {
  if (!gctx) return
  const gw = ground.width; const gh = ground.height; const img = gctx.createImageData(gw, gh); const d = img.data
  const sx = W / gw; const sy = H / gh
  for (let j = 0; j < gh; j++) {
    for (let i = 0; i < gw; i++) {
      const x = ((i + 0.5) * sx - W / 2) / f; const y = (H / 2 - (j + 0.5) * sy) / f
      const up = basis.f[2] + x * basis.r[2] + y * basis.u[2]
      const o = (j * gw + i) * 4
      if (up < 0) { d[o] = 14; d[o + 1] = 34; d[o + 2] = 30; d[o + 3] = cam.value ? 70 : 215 }
    }
  }
  gctx.putImageData(img, 0, 0); ctx.imageSmoothingEnabled = true; ctx.drawImage(ground, 0, 0, W, H)
}
function drawTarget (f) {
  const b = bodies.value.find(x => x.id === target.value); if (!b) return
  const p = project(b.v, f)
  if (p && p[0] > 0 && p[0] < W && p[1] > 0 && p[1] < H) { ctx.strokeStyle = '#ffd76a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(p[0], p[1], 18, 0, 6.283); ctx.stroke(); return }
  // извън екрана: стрелка към целта
  const x = b.v[0] * basis.r[0] + b.v[1] * basis.r[1] + b.v[2] * basis.r[2]; const y = b.v[0] * basis.u[0] + b.v[1] * basis.u[1] + b.v[2] * basis.u[2]
  const a = Math.atan2(-y, x); const R = Math.min(W, H) / 2 - 28
  const cx = W / 2 + Math.cos(a) * R; const cy = H / 2 + Math.sin(a) * R
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(a); ctx.fillStyle = '#ffd76a'; ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(-8, -9); ctx.lineTo(-8, 9); ctx.closePath(); ctx.fill(); ctx.restore()
  ctx.font = '700 12px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffd76a'; ctx.fillText(b.name, W / 2 + Math.cos(a) * (R - 26), H / 2 + Math.sin(a) * (R - 26) + 4)
}
function loop () { raf = requestAnimationFrame(loop); if (dirty) { dirty = false; draw() } if (live.value) dirty = true }

// ── влачене, мащаб, избор ──
const ptrs = new Map(); let pinch0 = 0; let fov0 = 75; let moved = 0
function down (e) { cv.value.setPointerCapture?.(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch0 = Math.hypot(a[0] - b[0], a[1] - b[1]); fov0 = fov.value } }
function move (e) {
  if (!ptrs.has(e.pointerId)) return
  const [px, py] = ptrs.get(e.pointerId); const dx = e.clientX - px; const dy = e.clientY - py
  ptrs.set(e.pointerId, [e.clientX, e.clientY]); moved += Math.abs(dx) + Math.abs(dy)
  if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; const d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch0) fov.value = Math.max(20, Math.min(110, fov0 * pinch0 / d)); dirty = true; return }
  if (live.value) return
  const f = F(); viewAz.value -= dx / f; viewAlt.value = Math.max(-80 * D, Math.min(89 * D, viewAlt.value + dy / f)); dirty = true
}
function up (e) {
  const was = ptrs.has(e.pointerId); ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch0 = 0
  if (!was || moved > 8 || e.type === 'pointercancel') return
  const r = cv.value.getBoundingClientRect(); const x = e.clientX - r.left; const y = e.clientY - r.top
  let best = null; let bd = 26
  for (const o of proj) { const d = Math.hypot(o.x - x, o.y - y) + (o.kind === 'body' ? -8 : o.m * 1.5); if (d < bd) { bd = d; best = o } }
  picked.value = best ? describe(best) : null
}
function wheel (e) { fov.value = Math.max(20, Math.min(110, fov.value * (1 + e.deltaY * 0.001))); dirty = true }
function altAz (v) { return { alt: Math.asin(Math.max(-1, Math.min(1, v[2]))) / D, az: ((Math.atan2(v[0], v[1]) / D) + 360) % 360 } }
function consOf (ra, dec) { let best = null; let bd = 1e9; for (const [id, c] of Object.entries(CONS)) { const d = (Math.cos(dec * D) * ((((c.p[0] - ra) % 360) + 540) % 360 - 180)) ** 2 + (c.p[1] - dec) ** 2; if (d < bd) { bd = d; best = c } } return best }
function describe (o) {
  if (o.kind === 'body') {
    const b = o.b; const lines = [t('sky.altaz', { alt: nf(b.alt, 0), az: nf(b.az, 0), d: dirName(b.az) })]
    if (b.id === 'Moon') lines.push(t('sky.phase', { p: Math.round(b.phase * 100) }), t('sky.km', { d: Math.round(b.dist * 149597.87) + ' 000' }))
    else lines.push(t('sky.au', { d: nf(b.dist, 2) }))
    if (b.id !== 'Sun') lines.push(t('sky.mag', { m: nf(b.mag, 1) }))
    if (b.id === 'Sun') lines.push(t('sky.sunWarn'))
    return { name: b.name, lines }
  }
  const s = STARS[o.i]; const v = [starV[o.i * 3], starV[o.i * 3 + 1], starV[o.i * 3 + 2]]; const aa = altAz(v)
  const nm = STAR_NAMES[o.i]; const c = consOf(s[0], s[1])
  return { name: nm ? nm[locale.value === 'en' ? 0 : 1] : t('sky.star', { c: c ? c[locale.value === 'en' ? 'en' : 'bg'] : '' }), lines: [t('sky.altaz', { alt: nf(aa.alt, 0), az: nf(aa.az, 0), d: dirName(aa.az) }), t('sky.mag', { m: nf(s[2], 1) }), nm && c ? t('sky.inCons', { c: c[locale.value === 'en' ? 'en' : 'bg'] }) : ''].filter(Boolean) }
}
const dirName = az => t('sky.dirs').split(',')[Math.round(az / 45) % 8]
function aimAt (b) {
  target.value = target.value === b.id ? null : b.id
  if (!live.value && target.value) { viewAz.value = b.az * D; viewAlt.value = Math.max(-10 * D, b.alt * D) }
  dirty = true
}
const hud = ref('')
const timeLabel = computed(() => date.value.toLocaleString(locale.value === 'en' ? 'en-GB' : 'bg-BG', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }))
const placeLabel = computed(() => here.value ? `${nf(lat.value, 2)}°, ${nf(lon.value, 2)}°` : t('sky.sofia'))

let tick = 0; let ro = null
watch([offset, locale], recompute)
watch([showLines, showNames, showGrid, fov, full], () => { dirty = true; if (full.value !== undefined) setTimeout(resize, 30) })
watch([viewAz, viewAlt], () => { dirty = true })
onMounted(() => {
  recompute(); dragBasis(); resize()
  ro = new ResizeObserver(resize); ro.observe(box.value)
  tick = setInterval(() => { nowMs.value = Date.now(); recompute() }, 30000)
  loop()
})
onBeforeUnmount(() => { cancelAnimationFrame(raf); clearInterval(tick); ro?.disconnect(); window.removeEventListener(EVT, onOrient); stream?.getTracks().forEach(x => x.stop()) })
defineExpose({ reading: () => { const aa = altAz(basis.f); const vis = bodies.value.filter(b => b.alt > 0 && b.id !== 'Sun').map(b => b.name).join(', '); return { az: Math.round(aa.az), alt: Math.round(aa.alt), lat: +lat.value.toFixed(2), lon: +lon.value.toFixed(2), visible: vis } } })
</script>

<style scoped src="./sensor.css"></style>
<style scoped>
.sky { position: relative; height: min(62vh, 520px); min-height: 320px; border-radius: 14px; overflow: hidden; background: #04061a; touch-action: none; }
.sky.full { position: fixed; inset: 0; z-index: 6000; height: 100dvh; border-radius: 0; }
.sky canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; cursor: grab; }
.sky canvas:active { cursor: grabbing; }
.cam { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.hud { position: absolute; top: 8px; left: 50%; transform: translateX(-50%); padding: 3px 12px; border-radius: 999px; background: rgba(4,6,26,.6); color: #d8dcff; font-weight: 800; font-size: .85rem; pointer-events: none; font-variant-numeric: tabular-nums; }
.day { position: absolute; top: 40px; left: 50%; transform: translateX(-50%); padding: 3px 12px; border-radius: 999px; background: rgba(255,215,106,.18); color: #ffe7a3; font-size: .8rem; pointer-events: none; white-space: nowrap; max-width: 92%; overflow: hidden; text-overflow: ellipsis; }
.pick { position: absolute; left: 10px; bottom: 10px; max-width: min(300px, calc(100% - 20px)); padding: 8px 12px; font-size: .85rem; }
.close { position: absolute; top: 10px; right: 10px; }
.body-chip .dot { width: 9px; height: 9px; border-radius: 50%; background: var(--c); display: inline-block; margin-right: 6px; box-shadow: 0 0 6px var(--c); }
</style>
