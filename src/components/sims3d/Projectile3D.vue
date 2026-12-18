<template>
  <SimFrame :title="$t('s3d.proj.title')" :hint="$t('s3d.proj.hint')" @reset="reset">
    <template #controls>
      <div class="row justify-center q-gutter-sm q-mb-sm">
        <div class="readout formula">R = v²·sin 2α / g = {{ fx(R, 1) }} m</div>
        <div class="readout formula">H = {{ fx(H, 1) }} m · t = {{ fx(T, 2) }} s</div>
        <div v-if="result" class="readout" :style="{ color: result === 'hit' ? '#5be39b' : '#ffb86b' }"><b>{{ $t('s3d.proj.' + result, { d: fx(miss, 1) }) }}</b></div>
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">{{ $t('s3d.proj.angle') }} <b>{{ angle }}°</b></div><q-slider v-model="angle" :min="5" :max="85" color="primary" :disable="flying" /></div>
        <div class="ctl"><div class="ctl-label">{{ $t('s3d.proj.speed') }} <b>{{ v0 }} m/s</b></div><q-slider v-model="v0" :min="5" :max="30" color="info" :disable="flying" /></div>
        <div class="ctl"><div class="ctl-label">{{ $t('s3d.proj.az') }} <b>{{ az }}°</b></div><q-slider v-model="az" :min="-45" :max="45" color="accent" :disable="flying" /></div>
        <div class="ctl row items-center q-gutter-sm">
          <q-btn unelevated rounded color="negative" no-caps icon="rocket_launch" :label="$t('s3d.proj.fire')" :disable="flying" @click="fire" />
          <q-btn flat rounded color="grey-5" no-caps icon="flag" :label="$t('s3d.proj.target')" :disable="flying" @click="newTarget" />
        </div>
      </div>
      <div class="row justify-center items-center q-gutter-sm"><VectorToggle /><q-toggle v-model="shadow" color="accent" :label="$t('s3d.proj.shadow')" /></div>
      <p class="text-soft small text-center q-mb-none">{{ $t('s3d.proj.note') }}</p>
    </template>
    <div ref="host" class="s3d-host" />
    <Help3D :ok="ok" :touch="touch" />
  </SimFrame>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import SimFrame from 'components/ui/SimFrame.vue'
import VectorToggle from 'components/ui/VectorToggle.vue'
import Help3D from './Help3D.vue'
import { useThree, THREE, mat, arrow, label } from 'src/composables/three3d'
import { useNum } from 'src/composables/num'
import { useVectors } from 'src/composables/vectors'

// Хвърляне под ъгъл в 3D: оръдието се завърта и встрани (азимут). Без съпротивление на въздуха, g = 9,8.
// В сцената 1 единица = 2 m. „Сянката“ по земята показва, че хоризонталното движение е равномерно.
const { fx } = useNum(); const vec = useVectors()
const G = 9.8; const S = 0.5
const angle = ref(45); const v0 = ref(18); const az = ref(0); const shadow = ref(true)
const flying = ref(false); const result = ref(''); const miss = ref(0)
const target = ref({ x: 30, z: 6 })
const rad = d => (d * Math.PI) / 180
const R = computed(() => (v0.value ** 2 * Math.sin(2 * rad(angle.value))) / G)
const H = computed(() => (v0.value * Math.sin(rad(angle.value))) ** 2 / (2 * G))
const T = computed(() => (2 * v0.value * Math.sin(rad(angle.value))) / G)

const host = ref(null)
const three = useThree(host, { cam: [-6, 9, 19], target: [11, 2, -1], step, maxDist: 120 })
const { scene, ok, touch } = three
const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), mat(0x1d2a4a, { roughness: 0.9 })); ground.rotation.x = -Math.PI / 2; ground.position.x = 24; scene.add(ground)
const grid = new THREE.GridHelper(60, 30, 0x3a4180, 0x2a3060); grid.position.x = 24; grid.position.y = 0.01; scene.add(grid)
// ос на разстоянията по права посока (азимут 0°) с надписи през 10 m
scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0.03, 0), new THREE.Vector3(26, 0.03, 0)]), new THREE.LineBasicMaterial({ color: 0x8f8cc4 })))
for (const m of [10, 20, 30, 40, 50]) { const l = label(m + ' m', { size: 0.7 }); l.position.set(m * S, 0.45, 0); scene.add(l) }
// оръдие
const cannon = new THREE.Group(); scene.add(cannon)
const base = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 1, 0.6, 24), mat(0x4a4f8a)); base.position.y = 0.3; cannon.add(base)
const pivot = new THREE.Group(); pivot.position.y = 0.7; cannon.add(pivot)
const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 2.2, 20), mat(0x62b6ff)); barrel.rotation.z = -Math.PI / 2; barrel.position.x = 1.1; pivot.add(barrel)
// мишена
const tgt = new THREE.Group(); scene.add(tgt)
const ring = new THREE.Mesh(new THREE.TorusGeometry(1.5 * S * 2, 0.08, 8, 48), new THREE.MeshBasicMaterial({ color: 0xff6b81 })); ring.rotation.x = Math.PI / 2; ring.position.y = 0.05; tgt.add(ring)
const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 3, 8), mat(0xa9a6d6)); pole.position.y = 1.5; tgt.add(pole)
const flag = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.6), new THREE.MeshBasicMaterial({ color: 0xff6b81, side: THREE.DoubleSide })); flag.position.set(0.55, 2.7, 0); tgt.add(flag)
// топче, сянка, следа
const ball = new THREE.Mesh(new THREE.SphereGeometry(0.32, 24, 16), mat(0xffe7a3, { emissive: 0x6b5520 })); scene.add(ball)
const shade = new THREE.Mesh(new THREE.CircleGeometry(0.3, 20), new THREE.MeshBasicMaterial({ color: 0x3dd6c6, transparent: true, opacity: 0.7 })); shade.rotation.x = -Math.PI / 2; shade.position.y = 0.03; scene.add(shade)
const drop = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), new THREE.LineDashedMaterial({ color: 0x3dd6c6, dashSize: 0.2, gapSize: 0.2 })); scene.add(drop)
const MAX = 400; const trGeo = new THREE.BufferGeometry(); trGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(MAX * 3), 3)); trGeo.setDrawRange(0, 0)
const trail = new THREE.Line(trGeo, new THREE.LineBasicMaterial({ color: 0xf5c451 })); scene.add(trail)
const vx = arrow(0x3dd6c6, 0.3); const vy = arrow(0xf5c451, 0.3); scene.add(vx, vy)

let t = 0; let n = 0
const dir = () => new THREE.Vector3(Math.cos(rad(az.value)), 0, -Math.sin(rad(az.value)))
function aim () {
  cannon.rotation.y = rad(az.value); pivot.rotation.z = rad(angle.value)
  tgt.position.set(target.value.x * S, 0, -target.value.z * S)
}
function place (tt) {
  const c = Math.cos(rad(angle.value)); const s = Math.sin(rad(angle.value))
  const h = v0.value * c * tt; const y = Math.max(0, v0.value * s * tt - (G * tt * tt) / 2)
  const d = dir(); const P = new THREE.Vector3(d.x * h * S, y * S + 0.7, d.z * h * S)
  ball.position.copy(P); shade.position.set(P.x, 0.03, P.z)
  drop.geometry.setFromPoints([P, new THREE.Vector3(P.x, 0.03, P.z)]); drop.computeLineDistances()
  const show = shadow.value && flying.value; shade.visible = show; drop.visible = show
  vx.visible = vy.visible = vec.value && flying.value
  if (vx.visible) {
    const vh = v0.value * c; const vv = v0.value * s - G * tt
    vx.position.copy(P); vx.setDirection(d); vx.setLength(0.3 + vh * 0.12, 0.3, 0.2)
    vy.position.copy(P); vy.setDirection(new THREE.Vector3(0, Math.sign(vv) || 1, 0)); vy.setLength(0.3 + Math.abs(vv) * 0.12, 0.3, 0.2)
  }
  return P
}
function fire () {
  if (flying.value) return
  t = 0; n = 0; trGeo.setDrawRange(0, 0); result.value = ''; flying.value = true
}
function newTarget () { target.value = { x: 12 + Math.round(Math.random() * 32), z: Math.round((Math.random() - 0.5) * 30) }; result.value = ''; aim() }
function step (dt) {
  if (!flying.value) { place(0); return }
  t += dt
  const done = t >= T.value
  const P = place(done ? T.value : t)
  if (n < MAX) { trGeo.attributes.position.array.set([P.x, P.y, P.z], n * 3); n++; trGeo.setDrawRange(0, n); trGeo.attributes.position.needsUpdate = true }
  if (done) {
    flying.value = false
    const lx = (P.x / S); const lz = (-P.z / S)
    miss.value = Math.hypot(lx - target.value.x, lz - target.value.z)
    result.value = miss.value <= 2 ? 'hit' : 'missed'
  }
}
watch([angle, az, target], aim, { immediate: true })
function reset () { angle.value = 45; v0.value = 18; az.value = 0; shadow.value = true; flying.value = false; result.value = ''; target.value = { x: 30, z: 6 }; trGeo.setDrawRange(0, 0); three.reset() }
</script>

<style scoped>
.s3d-host { width: 100%; min-height: 220px; }
.small { font-size: .88rem; }
</style>
