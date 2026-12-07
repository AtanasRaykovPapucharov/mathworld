<template>
  <SimFrame :title="$t('s3d.coll.title')" :hint="$t('s3d.coll.hint')" @reset="setup">
    <template #controls>
      <div class="row justify-center q-mb-sm">
        <q-btn-toggle v-model="kind" unelevated rounded no-caps toggle-color="primary" toggle-text-color="dark" color="grey-9"
          :options="[{ label: $t('s3d.coll.billiards'), value: 'bill', icon: 'sports_baseball' }, { label: $t('s3d.coll.bowling'), value: 'bowl', icon: 'sports' }]" />
      </div>
      <div class="row justify-center q-mb-sm">
        <div class="readout formula">{{ readout }}</div>
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">{{ kind === 'bill' ? $t('s3d.coll.aim') : $t('s3d.coll.offset') }} <b>{{ kind === 'bill' ? aim + '°' : fx(offset * 100, 0) + ' cm' }}</b></div>
          <q-slider v-if="kind === 'bill'" v-model="aim" :min="-30" :max="30" :step="1" color="primary" />
          <q-slider v-else v-model="offset" :min="-0.4" :max="0.4" :step="0.02" color="primary" />
        </div>
        <div class="ctl"><div class="ctl-label">{{ $t('s3d.coll.speed') }} <b>{{ fx(speed, 1) }} m/s</b></div><q-slider v-model="speed" :min="kind === 'bill' ? 1 : 4" :max="kind === 'bill' ? 8 : 12" :step="0.5" color="accent" /></div>
        <div v-if="kind === 'bowl'" class="ctl"><div class="ctl-label">{{ $t('s3d.coll.mass') }} <b>{{ ballM }} kg</b></div><q-slider v-model="ballM" :min="3" :max="7.5" :step="0.5" color="positive" /></div>
        <div class="ctl row items-center q-gutter-sm">
          <q-btn unelevated rounded no-caps color="primary" text-color="dark" icon="sports_golf" :label="$t('s3d.coll.shoot')" :disable="moving" @click="shoot" />
          <q-btn flat rounded no-caps color="grey-4" icon="replay" :label="$t('s3d.coll.rack')" @click="setup" />
        </div>
      </div>
      <div class="row justify-center"><VectorToggle /></div>
    </template>
    <div ref="host" class="s3d-host" />
    <Help3D :ok="ok" :touch="touch" />
  </SimFrame>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import VectorToggle from 'components/ui/VectorToggle.vue'
import Help3D from './Help3D.vue'
import { useThree, THREE, mat, arrow } from 'src/composables/three3d'
import { useNum } from 'src/composables/num'
import { useVectors } from 'src/composables/vectors'
import { sfx } from 'src/composables/sound'

// Билярд и боулинг: еластични удари на дискове в равнината (x, z). При всеки удар
// пресмятаме p₁ + p₂ преди и след: импулсът на двете тела се запазва точно.
const { t } = useI18n(); const { fx } = useNum(); const vec = useVectors()
const host = ref(null)
const kind = ref('bill'); const aim = ref(0); const offset = ref(0); const speed = ref(5); const ballM = ref(6)
const moving = ref(false); const last = ref(null); const fallen = ref(0); const pocketed = ref(0)

const three = useThree(host, { cam: [0, 7.5, 8.5], target: [0, 0, 0], step, maxDist: 40 })
const { scene, ok, touch } = three
const ok_ = ok; void ok_
const world = new THREE.Group(); scene.add(world)
let bodies = []; let arrows = []; let cue = null; let aimLine = null
// размери: билярдната маса е 2,54 × 1,27 m, но в сцената е ×4 за по-лесно гледане
const B = { L: 10, W: 5, R: 0.2, m: 0.17, e: 0.95, mu: 0.35 }
const LANE = { L: 18, W: 1.05, R: 0.109, pinR: 0.06, pinH: 0.38, pinM: 1.5, e: 0.7, mu: 0.08 }

function clear () {
  world.traverse(x => { x.geometry?.dispose?.(); x.material?.dispose?.() })
  world.clear(); bodies = []; arrows = []; cue = null; aimLine = null
}
function addArrow (b) { const a = arrow(0xf5c451, kind.value === 'bill' ? 0.18 : 0.12); a.visible = false; world.add(a); b.arrow = a; arrows.push(a) }
const BALL_COLORS = [0xf5c451, 0x3b82f6, 0xff5d6c, 0x8b5cf6, 0xff9f43, 0x2ecc71, 0x8b2b2b, 0x111111, 0xffd166, 0x48cae4]

function setup () {
  clear(); last.value = null; fallen.value = 0; pocketed.value = 0; moving.value = false
  if (kind.value === 'bill') buildBilliards(); else buildBowling()
  sfx('click')
}
function buildBilliards () {
  three.camera.position.set(-8.5, 7, 0.01); three.controls?.target.set(0, 0, 0)
  const felt = new THREE.Mesh(new THREE.BoxGeometry(B.L, 0.2, B.W), mat(0x167a4a, { roughness: 0.9 })); felt.position.y = -0.1; world.add(felt)
  const wood = mat(0x6b3b1f, { roughness: 0.6 })
  for (const [w, d, x, z] of [[B.L + 0.8, 0.4, 0, B.W / 2 + 0.2], [B.L + 0.8, 0.4, 0, -B.W / 2 - 0.2], [0.4, B.W, B.L / 2 + 0.2, 0], [0.4, B.W, -B.L / 2 - 0.2, 0]]) {
    const r = new THREE.Mesh(new THREE.BoxGeometry(w, 0.35, d), wood); r.position.set(x, 0.08, z); world.add(r)
  }
  // джобове
  for (const [x, z] of POCKETS()) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.02, 24), mat(0x050505)); p.position.set(x, 0.01, z); world.add(p) }
  const ball = (x, z, color, white) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(B.R, 32, 20), mat(color, { roughness: 0.2, metalness: 0.1 }))
    m.position.set(x, B.R, z); world.add(m)
    if (!white) { const s = new THREE.Mesh(new THREE.SphereGeometry(B.R * 0.45, 16, 10), mat(0xffffff)); s.position.set(0, 0, B.R * 0.62); m.add(s) }
    const b = { mesh: m, x, z, vx: 0, vz: 0, r: B.R, m: B.m, on: true, white }; bodies.push(b); addArrow(b); return b
  }
  ball(-B.L / 4, 0, 0xf4f1e8, true)
  let k = 0
  for (let row = 0; row < 4; row++) for (let i = 0; i <= row; i++) ball(B.L / 4 + row * B.R * 1.75, (i - row / 2) * B.R * 2.02, BALL_COLORS[k++ % BALL_COLORS.length], false)
  // щека и линия на прицела
  cue = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.06, 4, 12), mat(0xd9b37c)); cue.rotation.z = Math.PI / 2; world.add(cue)
  const g = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(1, 0, 0)])
  aimLine = new THREE.Line(g, new THREE.LineDashedMaterial({ color: 0xffffff, dashSize: 0.2, gapSize: 0.15, transparent: true, opacity: 0.7 })); world.add(aimLine)
  placeCue()
}
const POCKETS = () => [[-B.L / 2, -B.W / 2], [0, -B.W / 2 - 0.05], [B.L / 2, -B.W / 2], [-B.L / 2, B.W / 2], [0, B.W / 2 + 0.05], [B.L / 2, B.W / 2]]

function pinGeometry () {
  // профил на кегла (m): височина 0,38 m, най-широка 0,12 m
  const P = [[0, 0], [0.026, 0], [0.04, 0.03], [0.058, 0.1], [0.06, 0.13], [0.052, 0.19], [0.03, 0.25], [0.022, 0.28], [0.028, 0.32], [0.032, 0.35], [0.022, 0.375], [0, 0.38]]
  return new THREE.LatheGeometry(P.map(([r, y]) => new THREE.Vector2(r, y)), 24)
}
function buildBowling () {
  three.camera.position.set(-LANE.L / 2 - 1.2, 0.75, 0.01); three.controls?.target.set(-LANE.L / 2 + 3, 0.05, 0)
  const lane = new THREE.Mesh(new THREE.BoxGeometry(LANE.L + 1, 0.1, LANE.W), mat(0xd9a066, { roughness: 0.35, metalness: 0.1 })); lane.position.y = -0.05; world.add(lane)
  for (const z of [LANE.W / 2 + 0.12, -LANE.W / 2 - 0.12]) { const g = new THREE.Mesh(new THREE.BoxGeometry(LANE.L + 1, 0.04, 0.24), mat(0x2a2d4a)); g.position.set(0, -0.08, z); world.add(g) }
  // стрелките по пистата
  for (let i = -3; i <= 3; i++) { const a = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.12, 3), mat(0x6b3b1f)); a.rotation.z = -Math.PI / 2; a.position.set(-LANE.L / 2 + 4.6, 0.005, i * 0.13); a.scale.y = 0.4; world.add(a) }
  const ball = new THREE.Mesh(new THREE.SphereGeometry(LANE.R, 32, 20), mat(0x3b2a8f, { roughness: 0.15, metalness: 0.3 }))
  ball.position.set(-LANE.L / 2 + 0.3, LANE.R, offset.value); world.add(ball)
  const b = { mesh: ball, x: -LANE.L / 2 + 0.3, z: offset.value, vx: 0, vz: 0, r: LANE.R, m: ballM.value, on: true, white: true }; bodies.push(b); addArrow(b)
  // кеглите: равностранен триъгълник, разстояние 0,305 m между центровете
  const geo = pinGeometry(); const white = mat(0xf7f5ef, { roughness: 0.3 }); const red = mat(0xd62839)
  const x0 = LANE.L / 2 - 1.2; const d = 0.305
  for (let row = 0; row < 4; row++) for (let i = 0; i <= row; i++) {
    const g = new THREE.Group(); const m = new THREE.Mesh(geo, white); g.add(m)
    for (const y of [0.265, 0.29]) { const ring = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.005, 6, 20), red); ring.rotation.x = Math.PI / 2; ring.position.y = y; g.add(ring) }
    const x = x0 + row * d * Math.sqrt(3) / 2; const z = (i - row / 2) * d
    g.position.set(x, 0, z); world.add(g)
    const p = { mesh: g, x, z, vx: 0, vz: 0, r: LANE.pinR, m: LANE.pinM, on: true, pin: true, tilt: 0, tdir: 0 }; bodies.push(p); addArrow(p)
  }
}
function placeCue () {
  if (!cue || kind.value !== 'bill') return
  const w = bodies[0]; const a = (aim.value * Math.PI) / 180; const dx = Math.cos(a); const dz = Math.sin(a)
  cue.visible = !moving.value && w.on; aimLine.visible = cue.visible
  cue.position.set(w.x - dx * (2.25 + speed.value * 0.05), B.R + 0.06, w.z - dz * (2.25 + speed.value * 0.05))
  cue.rotation.set(0, -a, Math.PI / 2 - 0.05)
  const pts = [new THREE.Vector3(w.x, B.R, w.z), new THREE.Vector3(w.x + dx * 6, B.R, w.z + dz * 6)]
  aimLine.geometry.setFromPoints(pts); aimLine.computeLineDistances()
}
watch([aim, speed], placeCue)
watch(kind, setup)
watch(offset, v => { if (kind.value === 'bowl' && !moving.value) { const b = bodies[0]; b.z = v; b.mesh.position.z = v } })
watch(ballM, v => { if (kind.value === 'bowl') bodies[0].m = v })

function shoot () {
  const b = bodies[0]; if (!b.on) return
  if (kind.value === 'bill') { const a = (aim.value * Math.PI) / 180; b.vx = speed.value * Math.cos(a); b.vz = speed.value * Math.sin(a) } else { b.vx = speed.value; b.vz = 0 }
  moving.value = true; placeCue(); sfx('pop')
}

function collide (a, b) {
  const dx = b.x - a.x; const dz = b.z - a.z; const d = Math.hypot(dx, dz); const R = a.r + b.r
  if (d >= R || d === 0) return
  const nx = dx / d; const nz = dz / d
  const vn = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz
  // разделяме припокриването пропорционално на масите
  const over = R - d; const ia = 1 / a.m; const ib = 1 / b.m; const s = over / (ia + ib)
  a.x -= nx * s * ia; a.z -= nz * s * ia; b.x += nx * s * ib; b.z += nz * s * ib
  if (vn <= 0) return
  const e = kind.value === 'bill' ? B.e : LANE.e
  const before = { x: a.m * a.vx + b.m * b.vx, z: a.m * a.vz + b.m * b.vz }
  const J = (-(1 + e) * vn) / (ia + ib)
  a.vx += J * ia * nx; a.vz += J * ia * nz; b.vx -= J * ib * nx; b.vz -= J * ib * nz
  const after = { x: a.m * a.vx + b.m * b.vx, z: a.m * a.vz + b.m * b.vz }
  if (Math.abs(vn) > 0.3) {
    last.value = { m1: a.m, m2: b.m, p0: Math.hypot(before.x, before.z), p1: Math.hypot(after.x, after.z) }
    if (Math.abs(vn) > 1) sfx('click')
  }
  for (const p of [a, b]) if (p.pin && !p.tilt && Math.hypot(p.vx, p.vz) > 0.25) { p.tilt = 0.001; p.tdir = Math.atan2(p.vz, p.vx); p.r = 0.09; fallen.value++ }
}
function step (dt) {
  if (!bodies.length) return
  const N = 6; const h = dt / N
  for (let s = 0; s < N; s++) {
    for (const b of bodies) {
      if (!b.on) continue
      b.x += b.vx * h; b.z += b.vz * h
      // търкаляне: постоянно забавяне
      const v = Math.hypot(b.vx, b.vz); const mu = kind.value === 'bill' ? B.mu : (b.pin ? 0.9 : LANE.mu)
      if (v > 0) { const nv = Math.max(0, v - mu * h); b.vx *= nv / v; b.vz *= nv / v }
      if (kind.value === 'bill') {
        const hx = B.L / 2 - b.r; const hz = B.W / 2 - b.r
        if (b.x > hx) { b.x = hx; b.vx = -Math.abs(b.vx) * 0.8 } else if (b.x < -hx) { b.x = -hx; b.vx = Math.abs(b.vx) * 0.8 }
        if (b.z > hz) { b.z = hz; b.vz = -Math.abs(b.vz) * 0.8 } else if (b.z < -hz) { b.z = -hz; b.vz = Math.abs(b.vz) * 0.8 }
        for (const [px, pz] of POCKETS()) if (Math.hypot(b.x - px, b.z - pz) < 0.36) { b.on = false; b.mesh.visible = false; b.arrow.visible = false; if (!b.white) pocketed.value++; sfx('success') }
      } else {
        const hz = LANE.W / 2 + (b.pin ? 0.3 : 0.1)
        if (Math.abs(b.z) > hz || b.x > LANE.L / 2 + 0.6) { if (!b.pin) { b.vx = Math.max(b.vx, 0.5); b.vz = 0 } else { b.vx *= 0.5; b.vz *= 0.5 } }
        if (b.x > LANE.L / 2 + 1.5) { b.on = false; b.mesh.visible = false; b.arrow.visible = false }
      }
    }
    for (let i = 0; i < bodies.length; i++) for (let j = i + 1; j < bodies.length; j++) if (bodies[i].on && bodies[j].on) collide(bodies[i], bodies[j])
  }
  let any = false
  for (const b of bodies) {
    if (!b.on) continue
    const v = Math.hypot(b.vx, b.vz); if (v > 0.02) any = true
    b.mesh.position.x = b.x; b.mesh.position.z = b.z
    if (!b.pin) { // търкаляне: ос, перпендикулярна на скоростта
      if (v > 0) { const axis = new THREE.Vector3(b.vz, 0, -b.vx).normalize(); b.mesh.rotateOnWorldAxis(axis, (v * dt) / b.r) }
    } else if (b.tilt) { b.tilt = Math.min(Math.PI / 2, b.tilt + dt * 7); b.mesh.rotation.set(0, 0, 0); b.mesh.rotateOnWorldAxis(new THREE.Vector3(-Math.sin(b.tdir), 0, Math.cos(b.tdir)), -b.tilt); b.mesh.position.y = Math.sin(b.tilt) * 0.06 }
    const a = b.arrow; a.visible = vec.value && v > 0.05
    if (a.visible) { a.position.set(b.x, b.r * 2 + 0.05, b.z); a.setDirection(new THREE.Vector3(b.vx / v, 0, b.vz / v)); const L = kind.value === 'bill' ? 0.25 + v * 0.25 : 0.1 + v * 0.06 * Math.sqrt(b.m); a.setLength(L, Math.min(0.2, L * 0.4), Math.min(0.12, L * 0.25)) }
  }
  // боулинг: камерата следва топката по пистата, а после гледа кеглите
  if (kind.value === 'bowl' && three.controls && moving.value) {
    const ball = bodies[0]; const tx = ball.on ? Math.min(LANE.L / 2 - 1.2, ball.x + 3) : LANE.L / 2 - 1.2
    three.controls.target.x += (tx - three.controls.target.x) * Math.min(1, dt * 2.5)
    const cx = tx - 4.2; three.camera.position.x += (cx - three.camera.position.x) * Math.min(1, dt * 2.5)
  }
  if (moving.value && !any) { moving.value = false; for (const b of bodies) { b.vx = 0; b.vz = 0 } placeCue(); if (kind.value === 'bowl' && fallen.value === 10) sfx('win') }
}
const readout = computed(() => {
  const L = last.value
  const head = kind.value === 'bill' ? t('s3d.coll.pocketed', { n: pocketed.value }) : t('s3d.coll.fallen', { n: fallen.value })
  if (!L) return `${head} · p = m · v`
  return `${head} · p₁ + p₂: ${fx(L.p0, 2)} → ${fx(L.p1, 2)} kg·m/s`
})
setup()
</script>

<style scoped>
.s3d-host { width: 100%; min-height: 220px; }
</style>
