<template>
  <SimFrame :title="$t('s3d.solar.title')" :hint="$t('s3d.solar.hint')" @reset="reset">
    <template #controls>
      <div class="row justify-center q-mb-sm">
        <div class="readout">{{ $t('s3d.solar.elapsed', { y: fx(years, 2) }) }} · <b :style="{ color: P[sel].c }">{{ $t('sims.orbit.planets.' + P[sel].k) }}</b> · a = {{ fx(P[sel].a, 2) }} AU · T = {{ fx(P[sel].T, 2) }} {{ $t('s3d.solar.yr') }}</div>
      </div>
      <div class="pl q-mb-sm">
        <q-btn v-for="(p, i) in P" :key="p.k" dense rounded no-caps size="sm" :unelevated="sel === i" :outline="sel !== i" :color="sel === i ? 'primary' : 'grey-6'" :text-color="sel === i ? 'dark' : undefined" @click="focus(i)">{{ $t('sims.orbit.planets.' + p.k) }}</q-btn>
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">{{ $t('s3d.solar.speed') }} <b>{{ fx(speed, 2) }} {{ $t('s3d.solar.yrs') }}</b></div><q-slider v-model="speed" :min="0" :max="3" :step="0.05" color="primary" /></div>
        <div class="ctl row items-center"><q-toggle v-model="real" color="accent" :label="$t('s3d.solar.real')" /><q-toggle v-model="follow" color="accent" :label="$t('s3d.solar.follow')" /></div>
      </div>
      <p class="text-soft small text-center q-mb-none">{{ real ? $t('s3d.solar.noteReal') : $t('s3d.solar.noteSqrt') }}</p>
    </template>
    <div ref="host" class="s3d-host" />
    <Help3D :ok="ok" :touch="touch" />
  </SimFrame>
</template>

<script setup>
import { ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import Help3D from './Help3D.vue'
import { useThree, THREE, mat, label } from 'src/composables/three3d'
import { useNum } from 'src/composables/num'

// a (AU), T (години), радиус (km), наклон на орбитата (°) — данни на NASA
const P = [
  { k: 'mercury', a: 0.387, T: 0.241, r: 2440, i: 7.0, c: '#b7b0a8' },
  { k: 'venus', a: 0.723, T: 0.615, r: 6052, i: 3.39, c: '#e8c27a' },
  { k: 'earth', a: 1, T: 1, r: 6371, i: 0, c: '#4ea5ff' },
  { k: 'mars', a: 1.524, T: 1.881, r: 3390, i: 1.85, c: '#e0603c' },
  { k: 'jupiter', a: 5.203, T: 11.86, r: 69911, i: 1.3, c: '#d9b38c' },
  { k: 'saturn', a: 9.537, T: 29.46, r: 58232, i: 2.49, c: '#e8d39a' },
  { k: 'uranus', a: 19.19, T: 84.01, r: 25362, i: 0.77, c: '#9fe3ea' },
  { k: 'neptune', a: 30.07, T: 164.8, r: 24622, i: 1.77, c: '#4b6cf7' }
]
const { t } = useI18n(); const { fx } = useNum()
const host = ref(null); const speed = ref(0.4); const real = ref(false); const follow = ref(false); const sel = ref(2); const years = ref(0)
const three = useThree(host, { cam: [0, 26, 34], step, maxDist: 400, far: 5000 })
const { scene, ok, touch } = three
const dist = a => (real.value ? a * 8 : Math.sqrt(a) * 6.5)
const size = r => 0.18 + Math.log10(r / 1000) * 0.32
// Слънцето свети само
const sun = new THREE.Mesh(new THREE.SphereGeometry(1.4, 48, 32), new THREE.MeshBasicMaterial({ color: 0xffd36b })); scene.add(sun)
const glow = new THREE.Mesh(new THREE.SphereGeometry(2.1, 32, 20), new THREE.MeshBasicMaterial({ color: 0xffb347, transparent: true, opacity: 0.18, depthWrite: false })); scene.add(glow)
const light = new THREE.PointLight(0xffffff, 3, 0, 0); scene.add(light)
scene.children.filter(x => x.isDirectionalLight).forEach(x => { x.intensity = 0.15 })
// звезди
const sg = new THREE.BufferGeometry(); const pts = []
for (let i = 0; i < 1500; i++) { const v = new THREE.Vector3().randomDirection().multiplyScalar(900 + Math.random() * 500); pts.push(v.x, v.y, v.z) }
sg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 1.4, sizeAttenuation: false })))
const bodies = P.map(p => {
  const pivot = new THREE.Group(); pivot.rotation.x = (p.i * Math.PI) / 180; scene.add(pivot)
  const m = new THREE.Mesh(new THREE.SphereGeometry(size(p.r), 32, 20), mat(p.c, { roughness: 0.8 })); pivot.add(m)
  if (p.k === 'saturn') { const ring = new THREE.Mesh(new THREE.RingGeometry(size(p.r) * 1.3, size(p.r) * 2.2, 64), new THREE.MeshBasicMaterial({ color: 0xd8c49a, side: THREE.DoubleSide, transparent: true, opacity: 0.7 })); ring.rotation.x = Math.PI / 2 - 0.47; m.add(ring) }
  const l = label(t('sims.orbit.planets.' + p.k), { size: 0.55, color: p.c }); l.position.y = size(p.r) + 0.6; m.add(l)
  const orbit = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: p.c, transparent: true, opacity: 0.35 })); pivot.add(orbit)
  return { p, pivot, m, l, orbit, phase: Math.random() * Math.PI * 2 }
})
function orbits () {
  for (const b of bodies) {
    const R = dist(b.p.a); const pts = []; for (let k = 0; k <= 128; k++) { const a = (k / 128) * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(a) * R, 0, Math.sin(a) * R)) }
    b.orbit.geometry.setFromPoints(pts)
  }
}
orbits(); watch(real, () => { orbits(); three.camera.position.set(0, real.value ? 160 : 26, real.value ? 200 : 34) })
watch(() => t('sims.orbit.planets.earth'), () => bodies.forEach(b => { const l = label(t('sims.orbit.planets.' + b.p.k), { size: 0.55, color: b.p.c }); b.l.material.map.dispose(); b.l.material.map = l.material.map; b.l.scale.copy(l.scale) }))
function step (dt) {
  years.value += dt * speed.value
  for (const b of bodies) {
    const a = b.phase + (years.value / b.p.T) * Math.PI * 2; const R = dist(b.p.a)
    b.m.position.set(Math.cos(a) * R, 0, -Math.sin(a) * R); b.m.rotation.y += dt * 2
  }
  if (follow.value && three.controls) {
    const w = new THREE.Vector3(); bodies[sel.value].m.getWorldPosition(w)
    three.controls.target.lerp(w, Math.min(1, dt * 4))
  }
}
function focus (i) {
  sel.value = i; follow.value = true
  const w = new THREE.Vector3(); bodies[i].m.getWorldPosition(w)
  const d = Math.max(4, size(P[i].r) * 10)
  three.camera.position.set(w.x + d, w.y + d * 0.6, w.z + d)
}
function reset () { speed.value = 0.4; real.value = false; follow.value = false; sel.value = 2; years.value = 0; three.controls?.target.set(0, 0, 0); three.reset() }
</script>

<style scoped>
.s3d-host { width: 100%; min-height: 220px; }
.pl { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; }
.small { font-size: .88rem; }
</style>
