<template>
  <SimFrame :title="$t('s3d.solids.title')" :hint="$t('s3d.solids.hint')" @reset="reset">
    <template #controls>
      <div class="shapes q-mb-sm">
        <q-btn v-for="s in SHAPES" :key="s" dense rounded no-caps :unelevated="shape === s" :outline="shape !== s" :color="shape === s ? 'primary' : 'grey-6'" :text-color="shape === s ? 'dark' : undefined" :label="$t('s3d.solids.s.' + s)" @click="shape = s" />
      </div>
      <div class="row justify-center q-gutter-sm q-mb-sm">
        <div class="readout formula">V = {{ F.v }} = <b style="color:#f5c451">{{ fx(F.V, 1) }} cm³</b></div>
        <div class="readout formula">S = {{ F.s }} = <b style="color:#3dd6c6">{{ fx(F.S, 1) }} cm²</b></div>
      </div>
      <div class="sim-controls">
        <div v-for="d in DIMS[shape]" :key="d" class="ctl"><div class="ctl-label">{{ d }} <b>{{ dims[d] }} cm</b></div><q-slider v-model="dims[d]" :min="1" :max="d === 'h' ? 8 : 6" :step="1" markers color="primary" /></div>
        <div class="ctl row items-center"><q-toggle v-model="see" color="accent" :label="$t('s3d.solids.see')" /><q-toggle v-if="shape === 'box' || shape === 'cube'" v-model="cubes" color="accent" :label="$t('s3d.solids.cubes')" /></div>
      </div>
    </template>
    <div ref="host" class="s3d-host" />
    <Help3D :ok="ok" :touch="touch" />
  </SimFrame>
</template>

<script setup>
import { ref, reactive, computed, watch } from 'vue'
import SimFrame from 'components/ui/SimFrame.vue'
import Help3D from './Help3D.vue'
import { useThree, THREE, mat } from 'src/composables/three3d'
import { useNum } from 'src/composables/num'

// Тела: обем и лице на повърхнината. 1 единица = 1 cm. „Кубчета“ пълни паралелепипеда с кубчета от 1 cm³.
const { fx } = useNum()
const SHAPES = ['cube', 'box', 'prism', 'cyl', 'pyr', 'cone', 'sphere']
const DIMS = { cube: ['a'], box: ['a', 'b', 'h'], prism: ['a', 'h'], cyl: ['r', 'h'], pyr: ['a', 'h'], cone: ['r', 'h'], sphere: ['r'] }
const shape = ref('box'); const dims = reactive({ a: 4, b: 3, h: 2, r: 2 }); const see = ref(true); const cubes = ref(true)
const host = ref(null)
const F = computed(() => {
  const { a, b, h, r } = dims; const PI = Math.PI
  switch (shape.value) {
    case 'cube': return { v: 'a³', V: a ** 3, s: '6a²', S: 6 * a * a }
    case 'box': return { v: 'a · b · h', V: a * b * h, s: '2(ab + bh + ah)', S: 2 * (a * b + b * h + a * h) }
    case 'prism': { const B = (Math.sqrt(3) / 4) * a * a; return { v: 'B · h', V: B * h, s: '2B + 3a · h', S: 2 * B + 3 * a * h } } // правилна тристенна призма
    case 'cyl': return { v: 'π r² h', V: PI * r * r * h, s: '2π r (r + h)', S: 2 * PI * r * (r + h) }
    case 'pyr': { const l = Math.sqrt(h * h + (a / 2) ** 2); return { v: 'a² · h / 3', V: (a * a * h) / 3, s: 'a² + 2a · k', S: a * a + 2 * a * l } } // правилна четириъгълна, k е апотемата
    case 'cone': { const l = Math.sqrt(h * h + r * r); return { v: 'π r² h / 3', V: (PI * r * r * h) / 3, s: 'π r (r + l)', S: PI * r * (r + l) } }
    default: return { v: '4π r³ / 3', V: (4 / 3) * PI * r ** 3, s: '4π r²', S: 4 * PI * r * r }
  }
})
const three = useThree(host, { cam: [7, 6, 9], target: [0, 1.5, 0], autoRotate: true, maxDist: 60 })
const { scene, ok, touch } = three
const grid = new THREE.GridHelper(16, 16, 0x3a4180, 0x262b56); scene.add(grid)
const g = new THREE.Group(); scene.add(g)
function build () {
  g.traverse(x => { x.geometry?.dispose?.(); x.material?.dispose?.() }); g.clear()
  const { a, b, h, r } = dims; let geo; let y = 0
  switch (shape.value) {
    case 'cube': geo = new THREE.BoxGeometry(a, a, a); y = a / 2; break
    case 'box': geo = new THREE.BoxGeometry(a, h, b); y = h / 2; break
    case 'prism': geo = new THREE.CylinderGeometry(a / Math.sqrt(3), a / Math.sqrt(3), h, 3); y = h / 2; break
    case 'cyl': geo = new THREE.CylinderGeometry(r, r, h, 64); y = h / 2; break
    case 'pyr': geo = new THREE.ConeGeometry(a / Math.SQRT2, h, 4); geo.rotateY(Math.PI / 4); y = h / 2; break
    case 'cone': geo = new THREE.ConeGeometry(r, h, 64); y = h / 2; break
    default: geo = new THREE.SphereGeometry(r, 64, 40); y = r
  }
  const showCubes = cubes.value && (shape.value === 'box' || shape.value === 'cube')
  const m = new THREE.Mesh(geo, mat(0x3dd6c6, { transparent: see.value || showCubes, opacity: showCubes ? 0.12 : see.value ? 0.45 : 1, side: THREE.DoubleSide, depthWrite: !see.value && !showCubes }))
  m.position.y = y; g.add(m)
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 20), new THREE.LineBasicMaterial({ color: 0xf5c451 })); edges.position.y = y; g.add(edges)
  if (showCubes) {
    const A = shape.value === 'cube' ? a : a; const Bz = shape.value === 'cube' ? a : b; const H = shape.value === 'cube' ? a : h
    const cg = new THREE.BoxGeometry(0.92, 0.92, 0.92); const cm = mat(0x62b6ff, { roughness: 0.4 })
    const inst = new THREE.InstancedMesh(cg, cm, A * Bz * H); const M = new THREE.Matrix4(); let k = 0
    for (let i = 0; i < A; i++) for (let j = 0; j < H; j++) for (let l = 0; l < Bz; l++) { M.makeTranslation(i - A / 2 + 0.5, j + 0.5, l - Bz / 2 + 0.5); inst.setMatrixAt(k++, M) }
    g.add(inst)
  }
}
watch([shape, () => ({ ...dims }), see, cubes], build, { immediate: true, deep: true })
function reset () { shape.value = 'box'; Object.assign(dims, { a: 4, b: 3, h: 2, r: 2 }); see.value = true; cubes.value = true; three.reset() }
</script>

<style scoped>
.s3d-host { width: 100%; min-height: 220px; }
.shapes { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; }
</style>
