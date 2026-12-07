<template>
  <SimFrame :title="$t('s3d.gas.title')" :hint="$t('s3d.gas.hint')" @reset="reset">
    <template #controls>
      <div class="row justify-center q-gutter-sm q-mb-sm">
        <div class="readout formula">p ≈ <b style="color:#f5c451">{{ fx(pMeas, 0) }} kPa</b> ({{ $t('s3d.gas.measured') }}) · V = {{ fx(Vl, 2) }} l · T = {{ T }} K</div>
        <div class="readout formula">p · V / (N · T) ≈ {{ fx(ratio, 2) }}</div>
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">{{ $t('s3d.gas.volume') }} <b>{{ fx(Vl, 2) }} l</b></div><q-slider v-model="h" :min="1.2" :max="4.4" :step="0.1" color="primary" /></div>
        <div class="ctl"><div class="ctl-label">{{ $t('s3d.gas.temp') }} <b>{{ T }} K</b></div><q-slider v-model="T" :min="100" :max="700" :step="10" color="deep-orange-4" /></div>
        <div class="ctl"><div class="ctl-label">{{ $t('s3d.gas.n') }} <b>{{ N }}</b></div><q-slider v-model="N" :min="20" :max="240" :step="10" color="accent" /></div>
      </div>
    </template>
    <div ref="host" class="s3d-host" />
    <Help3D :ok="ok" :touch="touch" />
  </SimFrame>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import SimFrame from 'components/ui/SimFrame.vue'
import Help3D from './Help3D.vue'
import { useThree, THREE, mat } from 'src/composables/three3d'
import { useNum } from 'src/composables/num'

// Идеален газ в цилиндър с бутало. Налягането се мери от ударите в буталото:
// p = Σ(2 m vᵧ) / (S · Δt). В сцената kT/m = 1 при 300 K; мащабът дава 100 kPa при N = 120, V = 1 l.
const { fx } = useNum()
const host = ref(null); const h = ref(3); const T = ref(300); const N = ref(120)
const RAD = 1.6; const S = Math.PI * RAD * RAD
const Vl = computed(() => h.value / 3) // 1 l при h = 3
const three = useThree(host, { cam: [5, 4, 6.5], target: [0, 2, 0], step })
const { scene, ok, touch } = three
const glass = new THREE.Mesh(new THREE.CylinderGeometry(RAD + 0.03, RAD + 0.03, 5, 48, 1, true), mat(0x9fd2ff, { transparent: true, opacity: 0.12, side: THREE.DoubleSide }))
glass.position.y = 2.5; scene.add(glass)
const base = new THREE.Mesh(new THREE.CylinderGeometry(RAD + 0.2, RAD + 0.2, 0.15, 48), mat(0x3a3f6e)); base.position.y = -0.075; scene.add(base)
const piston = new THREE.Group(); scene.add(piston)
const disc = new THREE.Mesh(new THREE.CylinderGeometry(RAD, RAD, 0.16, 48), mat(0xb8bfd9, { metalness: 0.5, roughness: 0.3 })); disc.position.y = 0.08; piston.add(disc)
const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 2.4, 16), mat(0xb8bfd9, { metalness: 0.6, roughness: 0.3 })); rod.position.y = 1.36; piston.add(rod)
const geo = new THREE.SphereGeometry(0.07, 10, 8); const parts = []
const hot = new THREE.Color(0xff7a5c); const cold = new THREE.Color(0x62b6ff)
let imp = 0; let acc = 0; const pMeas = ref(100)
function ensure () {
  while (parts.length < N.value) {
    const m = new THREE.Mesh(geo, mat(0x62b6ff, { emissive: 0x102040 })); scene.add(m)
    const a = Math.random() * 6.28; const r = Math.sqrt(Math.random()) * (RAD - 0.1)
    const v = new THREE.Vector3().randomDirection().multiplyScalar(gauss())
    parts.push({ m, p: new THREE.Vector3(r * Math.cos(a), 0.1 + Math.random() * (h.value - 0.2), r * Math.sin(a)), v })
  }
  while (parts.length > N.value) { const x = parts.pop(); scene.remove(x.m); x.m.material.dispose() }
}
// скорост по Максуел: всяка компонента е нормално разпределена
function gauss () { let s = 0; for (let i = 0; i < 3; i++) { const u = Math.random() || 1e-9; const w = Math.random(); s += (Math.sqrt(-2 * Math.log(u)) * Math.cos(6.283 * w)) ** 2 } return Math.sqrt(s) }
ensure(); watch(N, ensure)
// скоростите в x.v са в единици √(kT/m): всяка компонента е N(0, 1); истинската скорост е x.v · vs
function step (dt) {
  const vs = 2.2 * Math.sqrt(T.value / 300)
  piston.position.y += (h.value - piston.position.y) * Math.min(1, dt * 8)
  const top = piston.position.y; const c = cold.clone().lerp(hot, (T.value - 100) / 600)
  for (const x of parts) {
    x.p.addScaledVector(x.v, dt * vs)
    const rr = Math.hypot(x.p.x, x.p.z)
    if (rr > RAD - 0.07) { const nx = x.p.x / rr; const nz = x.p.z / rr; const vn = x.v.x * nx + x.v.z * nz; if (vn > 0) { x.v.x -= 2 * vn * nx; x.v.z -= 2 * vn * nz } x.p.x = nx * (RAD - 0.07); x.p.z = nz * (RAD - 0.07) }
    if (x.p.y < 0.07) { x.p.y = 0.07; x.v.y = Math.abs(x.v.y) }
    if (x.p.y > top - 0.07) { x.p.y = top - 0.07; if (x.v.y > 0) { imp += 2 * x.v.y * vs; x.v.y = -x.v.y } }
    x.m.position.copy(x.p); x.m.material.color.copy(c)
  }
  acc += dt
  if (acc > 0.6) {
    // сила върху буталото: измерена Σ(2 m uᵧ) / Δt и очаквана N · m ⟨uᵧ²⟩ / h; налягането в kPa
    // се калибрира така, че p = 100 kPa при N = 120, T = 300 K, V = 1 l (както в pV = NkT)
    const Fm = imp / acc; const Fe = (N.value * vs * vs) / Math.max(0.5, top)
    const theory = 100 * (N.value / 120) * (T.value / 300) / Vl.value
    pMeas.value = pMeas.value * 0.5 + 0.5 * theory * (Fm / Fe)
    imp = 0; acc = 0
  }
}
const ratio = computed(() => (pMeas.value * Vl.value) / (N.value * T.value) * 1000)
function reset () { h.value = 3; T.value = 300; N.value = 120; three.reset() }
</script>

<style scoped>
.s3d-host { width: 100%; min-height: 220px; }
</style>
