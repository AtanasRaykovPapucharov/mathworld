<template>
  <SimFrame :title="$t('s3d.pot.title')" :hint="$t('s3d.pot.hint')" @reset="reset">
    <template #controls>
      <div class="row justify-center q-mb-sm"><div class="readout formula">φ = k · q₁ / r₁ + k · q₂ / r₂ · q₁ = {{ sq(q1) }} μC · q₂ = {{ sq(q2) }} μC</div></div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">q₁ <b>{{ sq(q1) }} μC</b></div><q-slider v-model="q1" :min="-3" :max="3" :step="1" markers color="red-4" /></div>
        <div class="ctl"><div class="ctl-label">q₂ <b>{{ sq(q2) }} μC</b></div><q-slider v-model="q2" :min="-3" :max="3" :step="1" markers color="blue-4" /></div>
        <div class="ctl"><div class="ctl-label">{{ $t('s3d.pot.dist') }} <b>{{ fx(dd, 1) }}</b></div><q-slider v-model="dd" :min="2" :max="10" :step="0.5" color="accent" /></div>
        <div class="ctl row items-center"><q-btn unelevated rounded no-caps color="primary" text-color="dark" icon="sports_baseball" :label="$t('s3d.pot.drop')" @click="drop" /></div>
      </div>
      <p class="text-soft small text-center q-mb-none">{{ $t('s3d.pot.note') }}</p>
    </template>
    <div ref="host" class="s3d-host" />
    <Help3D :ok="ok" :touch="touch" />
  </SimFrame>
</template>

<script setup>
import { ref, watch } from 'vue'
import SimFrame from 'components/ui/SimFrame.vue'
import Help3D from './Help3D.vue'
import { useThree, THREE, mat } from 'src/composables/three3d'
import { useNum } from 'src/composables/num'

// „Пейзаж“ на електричния потенциал: височината е φ. Положителен заряд е хълм, отрицателен е яма.
// Пробният положителен заряд се търкаля „надолу“ по посока на E = −∇φ.
const { fx } = useNum(); const sq = v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v)
const host = ref(null); const q1 = ref(2); const q2 = ref(-2); const dd = ref(6)
const SIZE = 18; const SEG = 140
const three = useThree(host, { cam: [0, 12, 16], step, maxDist: 70 })
const { scene, ok, touch } = three
const geo = new THREE.PlaneGeometry(SIZE, SIZE, SEG, SEG); geo.rotateX(-Math.PI / 2)
const cols = new Float32Array(geo.attributes.position.count * 3); geo.setAttribute('color', new THREE.BufferAttribute(cols, 3))
const surf = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, side: THREE.DoubleSide })); scene.add(surf)
const wire = new THREE.LineSegments(new THREE.WireframeGeometry(geo), new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.05 })); scene.add(wire)
const ball = new THREE.Mesh(new THREE.SphereGeometry(0.25, 24, 16), mat(0xf5c451, { emissive: 0x4a3500 })); ball.visible = false; scene.add(ball)
const phi = (x, z) => { const a = Math.hypot(x + dd.value / 2, z) + 0.35; const b = Math.hypot(x - dd.value / 2, z) + 0.35; return Math.max(-5, Math.min(5, 1.6 * (q1.value / a + q2.value / b))) }
const neg = new THREE.Color(0x3b6cf6); const zero = new THREE.Color(0x2a2f5a); const pos = new THREE.Color(0xff5d6c); const tmp = new THREE.Color()
function build () {
  const P = geo.attributes.position
  for (let i = 0; i < P.count; i++) {
    const y = phi(P.getX(i), P.getZ(i)); P.setY(i, y)
    const u = y / 3; if (u >= 0) tmp.copy(zero).lerp(pos, Math.min(1, u)); else tmp.copy(zero).lerp(neg, Math.min(1, -u))
    cols[i * 3] = tmp.r; cols[i * 3 + 1] = tmp.g; cols[i * 3 + 2] = tmp.b
  }
  P.needsUpdate = true; geo.attributes.color.needsUpdate = true; geo.computeVertexNormals()
  wire.geometry.dispose(); wire.geometry = new THREE.WireframeGeometry(geo)
}
watch([q1, q2, dd], build, { immediate: true })
let b = null
function drop () { b = { x: (Math.random() - 0.5) * 6, z: (Math.random() < 0.5 ? -1 : 1) * (3 + Math.random() * 3), vx: 0, vz: 0 }; ball.visible = true }
function step (dt) {
  if (!b) return
  for (let s = 0; s < 4; s++) {
    const h = 0.02; const ex = -(phi(b.x + h, b.z) - phi(b.x - h, b.z)) / (2 * h); const ez = -(phi(b.x, b.z + h) - phi(b.x, b.z - h)) / (2 * h)
    b.vx = (b.vx + ex * dt) * 0.995; b.vz = (b.vz + ez * dt) * 0.995
    b.x += b.vx * dt / 4 * 4; b.z += b.vz * dt / 4 * 4
  }
  if (Math.abs(b.x) > SIZE / 2 || Math.abs(b.z) > SIZE / 2) { b = null; ball.visible = false; return }
  ball.position.set(b.x, phi(b.x, b.z) + 0.25, b.z)
}
function reset () { q1.value = 2; q2.value = -2; dd.value = 6; b = null; ball.visible = false; three.reset() }
</script>

<style scoped>
.s3d-host { width: 100%; min-height: 220px; }
.small { font-size: .88rem; }
</style>
