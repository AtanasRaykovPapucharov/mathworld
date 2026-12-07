<template>
  <SimFrame :title="$t('s3d.orbit.title')" :hint="$t('s3d.orbit.hint')" @reset="reset">
    <template #controls>
      <div class="row justify-center q-mb-sm">
        <div class="readout formula">v₀ = {{ fx(k, 2) }} · v<sub>{{ $t('s3d.orbit.vc') }}</sub> · r = {{ fx(rNow, 2) }} · v = {{ fx(vNow, 2) }} · <b :style="{ color: kind === 'escape' ? '#ff8fa0' : '#5be39b' }">{{ $t('s3d.orbit.k.' + kind) }}</b></div>
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">{{ $t('s3d.orbit.v0') }} <b>{{ fx(k, 2) }} · v<sub>{{ $t('s3d.orbit.vc') }}</sub></b></div><q-slider v-model="k" :min="0.4" :max="1.6" :step="0.01" color="primary" /></div>
        <div class="ctl"><div class="ctl-label">{{ $t('s3d.orbit.incl') }} <b>{{ inc }}°</b></div><q-slider v-model="inc" :min="0" :max="80" :step="1" color="accent" /></div>
        <div class="ctl row items-center q-gutter-sm">
          <q-btn unelevated rounded no-caps color="primary" text-color="dark" icon="rocket_launch" :label="$t('s3d.orbit.launch')" @click="launch" />
          <q-btn-toggle v-model="k" dense unelevated rounded no-caps toggle-color="accent" toggle-text-color="dark" color="grey-9" :options="[{ label: '1', value: 1 }, { label: '√2', value: 1.41 }]" />
        </div>
      </div>
      <div class="row justify-center"><VectorToggle /></div>
      <p class="text-soft small text-center q-mb-none">{{ $t('s3d.orbit.note') }}</p>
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
import { useThree, THREE, mat, arrow } from 'src/composables/three3d'
import { useNum } from 'src/composables/num'
import { useVectors } from 'src/composables/vectors'

// Гравитация F = GMm / r² (GM = 1, r₀ = 1 в единиците на задачата; в сцената r₀ = 6).
// Кръгова скорост v = √(GM / r); при v ≥ √2 · v_кр (втора космическа) тялото се отдалечава завинаги.
const { fx } = useNum(); const vec = useVectors()
const host = ref(null); const k = ref(1.15); const inc = ref(20)
const kind = computed(() => (k.value >= Math.SQRT2 - 0.005 ? 'escape' : Math.abs(k.value - 1) < 0.01 ? 'circle' : k.value < 1 ? 'ellipseIn' : 'ellipse'))
const SC = 6; const rNow = ref(1); const vNow = ref(1)
const three = useThree(host, { cam: [0, 14, 18], step, maxDist: 120 })
const { scene, ok, touch } = three
scene.children.filter(x => x.isDirectionalLight).forEach(x => { x.intensity = 0.2 })
const star = new THREE.Mesh(new THREE.SphereGeometry(0.9, 48, 32), new THREE.MeshBasicMaterial({ color: 0xffd36b })); scene.add(star)
scene.add(new THREE.PointLight(0xffffff, 3, 0, 0))
const grid = new THREE.PolarGridHelper(16, 16, 8, 64, 0x2f3566, 0x232850); scene.add(grid)
const planet = new THREE.Mesh(new THREE.SphereGeometry(0.32, 32, 20), mat(0x4ea5ff, { roughness: 0.6 })); scene.add(planet)
const MAX = 3000; const trailGeo = new THREE.BufferGeometry(); trailGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(MAX * 3), 3))
const trail = new THREE.Line(trailGeo, new THREE.LineBasicMaterial({ color: 0x3dd6c6 })); scene.add(trail)
const vA = arrow(0x5be39b, 0.35); const fA = arrow(0xff8fa0, 0.35); scene.add(vA, fA)
let p = new THREE.Vector3(); let v = new THREE.Vector3(); let n = 0
function launch () {
  const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), (inc.value * Math.PI) / 180)
  p = new THREE.Vector3(1, 0, 0); v = new THREE.Vector3(0, 0, -k.value).applyQuaternion(q) // GM = 1, r = 1 → v_кр = 1
  n = 0; trailGeo.setDrawRange(0, 0)
}
watch([k, inc], launch); launch()
function step (dt) {
  const h = dt * 0.9 / 8
  for (let s = 0; s < 8; s++) { // скоростен Верле
    const r = p.length(); const a = p.clone().multiplyScalar(-1 / (r * r * r))
    v.addScaledVector(a, h / 2); p.addScaledVector(v, h)
    const r2 = p.length(); const a2 = p.clone().multiplyScalar(-1 / (r2 * r2 * r2)); v.addScaledVector(a2, h / 2)
    if (r2 < 0.16) { launch(); return }
  }
  const P = p.clone().multiplyScalar(SC); planet.position.copy(P)
  rNow.value = p.length(); vNow.value = v.length()
  if (p.length() < 12) {
    const arr = trailGeo.attributes.position.array; const i = n % MAX
    if (n < MAX) { arr.set([P.x, P.y, P.z], n * 3); n++; trailGeo.setDrawRange(0, n) } else { arr.copyWithin(0, 3); arr.set([P.x, P.y, P.z], (MAX - 1) * 3) }
    void i; trailGeo.attributes.position.needsUpdate = true
  } else launch()
  vA.visible = fA.visible = vec.value
  if (vec.value) {
    vA.position.copy(P); vA.setDirection(v.clone().normalize()); vA.setLength(1 + v.length() * 1.5, 0.35, 0.22)
    fA.position.copy(P); fA.setDirection(p.clone().normalize().negate()); fA.setLength(0.6 + 1.2 / p.lengthSq(), 0.35, 0.22)
  }
}
function reset () { k.value = 1.15; inc.value = 20; three.reset(); launch() }
</script>

<style scoped>
.s3d-host { width: 100%; min-height: 220px; }
.small { font-size: .88rem; }
</style>
