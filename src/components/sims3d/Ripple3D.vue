<template>
  <SimFrame :title="$t('s3d.ripple.title')" :hint="$t('s3d.ripple.hint')" @reset="reset">
    <template #controls>
      <div class="row justify-center q-mb-sm"><div class="readout formula">λ = {{ fx(lam, 1) }} cm · d = {{ fx(d, 1) }} cm · d / λ = {{ fx(d / lam, 2) }}</div></div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">{{ $t('s3d.ripple.lambda') }} <b>{{ fx(lam, 1) }} cm</b></div><q-slider v-model="lam" :min="0.6" :max="3" :step="0.1" color="primary" /></div>
        <div class="ctl"><div class="ctl-label">{{ $t('s3d.ripple.dist') }} <b>{{ fx(d, 1) }} cm</b></div><q-slider v-model="d" :min="0" :max="8" :step="0.2" color="accent" /></div>
        <div class="ctl row items-center"><q-toggle v-model="two" color="accent" :label="$t('s3d.ripple.two')" /></div>
      </div>
      <p class="text-soft small text-center q-mb-none">{{ $t('s3d.ripple.note') }}</p>
    </template>
    <div ref="host" class="s3d-host" />
    <Help3D :ok="ok" :touch="touch" />
  </SimFrame>
</template>

<script setup>
import { ref } from 'vue'
import SimFrame from 'components/ui/SimFrame.vue'
import Help3D from './Help3D.vue'
import { useThree, THREE } from 'src/composables/three3d'
import { useNum } from 'src/composables/num'

// Вълнова вана: два точкови източника в една фаза. Височината е сборът на двете вълни
// y = Σ A · sin(k r − ω t) / √r (енергията се разпределя по окръжност). 1 единица = 1 cm.
const { fx } = useNum()
const host = ref(null); const lam = ref(1.4); const d = ref(4); const two = ref(true)
const SIZE = 20; const SEG = 150
const three = useThree(host, { cam: [0, 13, 15], step, maxDist: 60 })
const { scene, ok, touch } = three
const geo = new THREE.PlaneGeometry(SIZE, SIZE, SEG, SEG); geo.rotateX(-Math.PI / 2)
const cols = new Float32Array(geo.attributes.position.count * 3); geo.setAttribute('color', new THREE.BufferAttribute(cols, 3))
const water = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.25, metalness: 0.1, side: THREE.DoubleSide })); scene.add(water)
const src = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.4, 12), new THREE.MeshStandardMaterial({ color: 0xf5c451 })); scene.add(m); return m })
const lo = new THREE.Color(0x0b2a66); const mid = new THREE.Color(0x2f7de0); const hi = new THREE.Color(0xdff2ff)
const tmp = new THREE.Color()
function step (dt, t) {
  const k = (2 * Math.PI) / lam.value; const w = 2 * Math.PI * 1.2; const pos = geo.attributes.position
  const S = two.value ? [[-d.value / 2, -SIZE / 2 + 2], [d.value / 2, -SIZE / 2 + 2]] : [[0, -SIZE / 2 + 2]]
  src[0].position.set(S[0][0], 0.2, S[0][1]); src[1].visible = two.value; if (two.value) src[1].position.set(S[1][0], 0.2, S[1][1])
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i); const z = pos.getZ(i); let y = 0
    for (const [sx, sz] of S) { const r = Math.hypot(x - sx, z - sz) + 0.25; y += (Math.sin(k * r - w * t) / Math.sqrt(r)) * 0.45 }
    pos.setY(i, y)
    const u = Math.max(-1, Math.min(1, y / 0.6))
    if (u < 0) tmp.copy(mid).lerp(lo, -u); else tmp.copy(mid).lerp(hi, u)
    cols[i * 3] = tmp.r; cols[i * 3 + 1] = tmp.g; cols[i * 3 + 2] = tmp.b
  }
  pos.needsUpdate = true; geo.attributes.color.needsUpdate = true; geo.computeVertexNormals()
}
function reset () { lam.value = 1.4; d.value = 4; two.value = true; three.reset() }
</script>

<style scoped>
.s3d-host { width: 100%; min-height: 220px; }
.small { font-size: .88rem; }
</style>
