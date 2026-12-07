<template>
  <SimFrame :title="$t('s3d.mol.title')" :hint="$t('s3d.mol.hint')" @reset="reset">
    <template #controls>
      <div class="mols q-mb-sm">
        <q-btn v-for="m in MOLS" :key="m.id" dense rounded no-caps :unelevated="cur === m.id" :outline="cur !== m.id" :color="cur === m.id ? 'primary' : 'grey-6'"
          :text-color="cur === m.id ? 'dark' : undefined" class="mb" @click="cur = m.id"><span v-html="m.f" /></q-btn>
      </div>
      <div class="row justify-center q-mb-sm">
        <div class="readout"><b v-html="M.f" /> · {{ $t('s3d.mol.m.' + M.id) }} · {{ $t('s3d.mol.shape.' + M.shape) }}<template v-if="M.ang"> · {{ M.ang }}</template> · {{ M.len }}</div>
      </div>
      <div class="sim-controls">
        <div class="ctl"><q-btn-toggle v-model="style" dense unelevated rounded no-caps toggle-color="accent" toggle-text-color="dark" color="grey-9"
          :options="[{ label: $t('s3d.mol.sticks'), value: 'bs' }, { label: $t('s3d.mol.space'), value: 'sf' }]" /></div>
        <div class="ctl row items-center"><q-toggle v-model="labels" color="accent" :label="$t('s3d.mol.labels')" /><q-toggle v-model="spin" color="accent" :label="$t('s3d.mol.spin')" /></div>
      </div>
      <p class="text-soft small q-mb-none text-center">{{ $t('s3d.mol.note.' + M.id) }}</p>
    </template>
    <div ref="host" class="s3d-host" />
    <Help3D :ok="ok" :touch="touch" />
  </SimFrame>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import SimFrame from 'components/ui/SimFrame.vue'
import Help3D from './Help3D.vue'
import { useThree, THREE, mat, label } from 'src/composables/three3d'

// Молекули с истински дължини на връзките (Å) и ъгли по VSEPR. 1 Å = 1,6 единици в сцената.
const S = 1.6
const COL = { H: 0xf4f4f4, C: 0x3a3d46, N: 0x3b6cf6, O: 0xe5383b, Cl: 0x36c95a, Na: 0x9b5de5 }
const RB = { H: 0.27, C: 0.42, N: 0.42, O: 0.42, Cl: 0.52, Na: 0.5 } // „топче и пръчка“
const RV = { H: 1.2, C: 1.7, N: 1.55, O: 1.52, Cl: 1.75, Na: 1.16 } // ван дер Ваалс (Å); Na⁺ като йон
const d2r = d => (d * Math.PI) / 180
// n атома около централния, под ъгъл ang помежду си (пирамида, ос надолу)
function pyramid (n, len, ang) {
  const c2 = (Math.cos(d2r(ang)) - Math.cos((2 * Math.PI) / n)) / (1 - Math.cos((2 * Math.PI) / n)); const th = Math.acos(Math.sqrt(Math.max(0, c2)))
  return Array.from({ length: n }, (_, k) => { const p = (2 * Math.PI * k) / n; return [len * Math.sin(th) * Math.cos(p), -len * Math.cos(th), len * Math.sin(th) * Math.sin(p)] })
}
const tetra = len => [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]].map(v => v.map(x => (x * len) / Math.sqrt(3)))
function build (id) {
  const A = []; const Bd = [] // атоми [ел, x, y, z]; връзки [i, j, кратност]
  const at = (e, x, y, z) => A.push([e, x, y, z]) - 1
  if (id === 'h2') { at('H', -0.37, 0, 0); at('H', 0.37, 0, 0); Bd.push([0, 1, 1]) }
  if (id === 'o2') { at('O', -0.605, 0, 0); at('O', 0.605, 0, 0); Bd.push([0, 1, 2]) }
  if (id === 'n2') { at('N', -0.55, 0, 0); at('N', 0.55, 0, 0); Bd.push([0, 1, 3]) }
  if (id === 'hcl') { at('H', -0.64, 0, 0); at('Cl', 0.64, 0, 0); Bd.push([0, 1, 1]) }
  if (id === 'h2o') { const o = at('O', 0, 0.2, 0); const a = d2r(104.5 / 2); for (const s of [-1, 1]) Bd.push([o, at('H', s * 0.96 * Math.sin(a), 0.2 - 0.96 * Math.cos(a), 0), 1]) }
  if (id === 'co2') { const c = at('C', 0, 0, 0); for (const s of [-1, 1]) Bd.push([c, at('O', s * 1.16, 0, 0), 2]) }
  if (id === 'nh3') { const n = at('N', 0, 0.25, 0); for (const p of pyramid(3, 1.01, 107.8)) Bd.push([n, at('H', p[0], 0.25 + p[1], p[2]), 1]) }
  if (id === 'ch4') { const c = at('C', 0, 0, 0); for (const p of tetra(1.09)) Bd.push([c, at('H', ...p), 1]) }
  if (id === 'c2h4') {
    const c1 = at('C', -0.67, 0, 0); const c2 = at('C', 0.67, 0, 0); Bd.push([c1, c2, 2])
    const a = d2r(180 - 121.3)
    for (const [c, s] of [[c1, -1], [c2, 1]]) for (const u of [-1, 1]) Bd.push([c, at('H', s * (0.67 + 1.09 * Math.cos(a)), u * 1.09 * Math.sin(a), 0), 1])
  }
  if (id === 'c2h2') { const c1 = at('C', -0.6, 0, 0); const c2 = at('C', 0.6, 0, 0); Bd.push([c1, c2, 3]); Bd.push([c1, at('H', -1.66, 0, 0), 1]); Bd.push([c2, at('H', 1.66, 0, 0), 1]) }
  if (id === 'c6h6') {
    const C = []; for (let k = 0; k < 6; k++) { const p = (Math.PI / 3) * k; C.push(at('C', 1.39 * Math.cos(p), 0, 1.39 * Math.sin(p))) }
    for (let k = 0; k < 6; k++) { const p = (Math.PI / 3) * k; Bd.push([C[k], C[(k + 1) % 6], 1]); Bd.push([C[k], at('H', 2.48 * Math.cos(p), 0, 2.48 * Math.sin(p)), 1]) }
  }
  if (id === 'nacl') { // кристална решетка: Na⁺ и Cl⁻ се редуват през 2,82 Å
    const a = 2.82
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) at((i + j + k + 3) % 2 ? 'Na' : 'Cl', i * a, j * a, k * a)
    A.forEach((p, i) => A.forEach((q, j) => { if (j > i && Math.abs(Math.hypot(p[1] - q[1], p[2] - q[2], p[3] - q[3]) - a) < 0.01) Bd.push([i, j, 0]) }))
  }
  return { A, Bd }
}
const MOLS = [
  { id: 'h2', f: 'H₂', shape: 'linear', len: 'H–H 74 pm' },
  { id: 'o2', f: 'O₂', shape: 'linear', len: 'O=O 121 pm' },
  { id: 'n2', f: 'N₂', shape: 'linear', len: 'N≡N 110 pm' },
  { id: 'hcl', f: 'HCl', shape: 'linear', len: 'H–Cl 127 pm' },
  { id: 'h2o', f: 'H₂O', shape: 'bent', ang: '∠HOH 104,5°', len: 'O–H 96 pm' },
  { id: 'co2', f: 'CO₂', shape: 'linear', ang: '∠OCO 180°', len: 'C=O 116 pm' },
  { id: 'nh3', f: 'NH₃', shape: 'pyramid', ang: '∠HNH 107,8°', len: 'N–H 101 pm' },
  { id: 'ch4', f: 'CH₄', shape: 'tetra', ang: '∠HCH 109,5°', len: 'C–H 109 pm' },
  { id: 'c2h4', f: 'C₂H₄', shape: 'planar', ang: '∠HCH 117,4°', len: 'C=C 134 pm' },
  { id: 'c2h2', f: 'C₂H₂', shape: 'linear', ang: '∠HCC 180°', len: 'C≡C 120 pm' },
  { id: 'c6h6', f: 'C₆H₆', shape: 'ring', ang: '∠CCC 120°', len: 'C–C 139 pm' },
  { id: 'nacl', f: 'NaCl', shape: 'cubic', ang: '90°', len: 'Na⁺–Cl⁻ 282 pm' }
]
const cur = ref('h2o'); const style = ref('bs'); const labels = ref(true); const spin = ref(true)
const M = computed(() => MOLS.find(m => m.id === cur.value))
const host = ref(null)
const three = useThree(host, { cam: [0, 1.5, 7.5], autoRotate: true, minDist: 2, maxDist: 30 })
const { scene, ok, touch } = three
const g = new THREE.Group(); scene.add(g)

function draw () {
  g.traverse(x => { x.geometry?.dispose?.(); if (x.material) { x.material.map?.dispose?.(); x.material.dispose?.() } }); g.clear()
  const { A, Bd } = build(cur.value); const sf = style.value === 'sf'
  const P = A.map(a => new THREE.Vector3(a[1] * S, a[2] * S, a[3] * S))
  A.forEach((a, i) => {
    // в кристала: йонни радиуси Cl⁻ 181 pm и Na⁺ 102 pm (сборът е точно 282 pm, йоните се допират)
    const r = sf ? (cur.value === 'nacl' ? (a[0] === 'Cl' ? 1.81 : 1.02) * S : RV[a[0]] * S * 0.62) : RB[a[0]] * S * 0.62
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 36, 24), mat(COL[a[0]], { roughness: 0.3, metalness: 0.05 }))
    m.position.copy(P[i]); g.add(m)
    if (labels.value && cur.value !== 'nacl') { const l = label(a[0], { size: 0.32, bg: null, color: a[0] === 'H' ? '#141731' : '#ffffff' }); l.position.copy(P[i]); g.add(l) }
  })
  if (!sf) {
    const up = new THREE.Vector3(0, 1, 0)
    for (const [i, j, k] of Bd) {
      const a = P[i]; const b = P[j]; const d = b.clone().sub(a); const L = d.length()
      // перпендикуляр за двойните и тройните връзки (в равнината на молекулата, ако има такава)
      let perp = new THREE.Vector3().crossVectors(d, new THREE.Vector3(0, 0, 1)); if (perp.length() < 1e-3) perp = new THREE.Vector3().crossVectors(d, up)
      perp.normalize().multiplyScalar(0.13)
      const offs = k === 2 ? [-0.5, 0.5] : k === 3 ? [-1, 0, 1] : [0]
      for (const o of offs) {
        const rad = k === 0 ? 0.04 : k === 1 ? 0.1 : 0.065
        const c = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, L, 14), mat(k === 0 ? 0x9aa0c8 : 0xcfd3ea, { roughness: 0.5, transparent: k === 0, opacity: 0.5 }))
        c.position.copy(a.clone().add(b).multiplyScalar(0.5)).add(perp.clone().multiplyScalar(o))
        c.quaternion.setFromUnitVectors(up, d.clone().normalize()); g.add(c)
      }
    }
    // бензен: шестте π-електрона са общи за пръстена (делокализирани)
    if (cur.value === 'c6h6') { const ring = new THREE.Mesh(new THREE.TorusGeometry(0.85 * S, 0.05, 10, 48), mat(0xf5c451, { emissive: 0x6b4f10 })); ring.rotation.x = Math.PI / 2; g.add(ring) }
  }
}
watch([cur, style, labels], draw, { immediate: true })
watch(spin, v => { if (three.controls) three.controls.autoRotate = v })
watch(cur, () => { three.camera.position.set(0, 1.5, cur.value === 'nacl' ? 19 : cur.value === 'c6h6' ? 11 : 7.5); three.controls?.target.set(0, 0, 0); if (three.controls) three.controls.autoRotate = spin.value })
function reset () { cur.value = 'h2o'; style.value = 'bs'; labels.value = true; spin.value = true; three.reset() }
</script>

<style scoped>
.s3d-host { width: 100%; min-height: 220px; }
.mols { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; }
.mb { min-width: 56px; font-weight: 800; }
.small { font-size: .88rem; }
</style>
