<template>
  <SimFrame :title="$t('s3d.helix.title')" :hint="$t('s3d.helix.hint')" @reset="reset">
    <template #controls>
      <div class="row justify-center q-gutter-sm q-mb-sm">
        <div class="readout formula"><span style="color:#f5c451">sin {{ Math.round(deg) }}° = {{ fx(Math.sin(th), 2) }}</span></div>
        <div class="readout formula"><span style="color:#3dd6c6">cos {{ Math.round(deg) }}° = {{ fx(Math.cos(th), 2) }}</span></div>
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">{{ $t('s3d.helix.angle') }} <b>{{ Math.round(deg) }}°</b></div><q-slider v-model="deg" :min="0" :max="720" :step="1" color="primary" @update:model-value="playing = false" /></div>
        <div class="ctl row items-center q-gutter-sm">
          <q-btn unelevated rounded color="primary" text-color="dark" no-caps :icon="playing ? 'pause' : 'play_arrow'" :label="playing ? $t('s3d.pause') : $t('s3d.play')" @click="playing = !playing" />
          <q-btn-toggle v-model="view" dense unelevated rounded no-caps toggle-color="accent" toggle-text-color="dark" color="grey-9"
            :options="[{ label: '3D', value: '3d' }, { label: 'sin', value: 'sin' }, { label: 'cos', value: 'cos' }, { label: '○', value: 'circle' }]" />
        </div>
      </div>
      <p class="text-soft small text-center q-mb-none">{{ $t('s3d.helix.note') }}</p>
    </template>
    <div ref="host" class="s3d-host" />
    <Help3D :ok="ok" :touch="touch" />
  </SimFrame>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import SimFrame from 'components/ui/SimFrame.vue'
import Help3D from './Help3D.vue'
import { useThree, THREE, label } from 'src/composables/three3d'
import { useNum } from 'src/composables/num'

// Точка обикаля единичната окръжност, а ъгълът е третата ос: получава се спирала (винтова линия).
// Погледната отстрани, спиралата е синусоида; отгоре – косинусоида; по оста – просто окръжност.
const { fx } = useNum()
const R = 2; const K = 6 / (2 * Math.PI) // по оста: 360° = 6 единици
const deg = ref(45); const playing = ref(false); const view = ref('3d')
const th = computed(() => (deg.value * Math.PI) / 180)
const host = ref(null)
const three = useThree(host, { cam: [4, 5, 13.5], target: [6, 0, 0], step, maxDist: 60 })
const { scene, camera, ok, touch } = three
const X = a => a * K // ъгъл → x в сцената
const pt = a => new THREE.Vector3(X(a), R * Math.sin(a), R * Math.cos(a))

// оси и стени (сянката на sin е на задната стена, на cos – на пода)
const axisM = new THREE.LineBasicMaterial({ color: 0x6b70b0 })
const ln = (a, b, m = axisM) => new THREE.Line(new THREE.BufferGeometry().setFromPoints([a, b]), m)
const END = 4 * Math.PI
scene.add(ln(new THREE.Vector3(-0.5, 0, 0), new THREE.Vector3(X(END) + 0.8, 0, 0)))
const wall = new THREE.Mesh(new THREE.PlaneGeometry(X(END) + 1.5, 2 * R + 1), new THREE.MeshBasicMaterial({ color: 0x232857, transparent: true, opacity: 0.55, side: THREE.DoubleSide }))
wall.position.set(X(END) / 2, 0, -R - 0.6); scene.add(wall)
const floor = new THREE.Mesh(new THREE.PlaneGeometry(X(END) + 1.5, 2 * R + 1), new THREE.MeshBasicMaterial({ color: 0x1b2048, transparent: true, opacity: 0.55, side: THREE.DoubleSide }))
floor.rotation.x = -Math.PI / 2; floor.position.set(X(END) / 2, -R - 0.6, 0); scene.add(floor)
for (const [a, t] of [[Math.PI / 2, '90°'], [Math.PI, '180°'], [2 * Math.PI, '360°'], [3 * Math.PI, '540°'], [4 * Math.PI, '720°']]) {
  const l = label(t, { size: 0.4 }); l.position.set(X(a), -R - 0.3, R + 0.4); scene.add(l)
}
// единичната окръжност при x = 0
const circ = new THREE.Line(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 97 }, (_, i) => pt((i / 96) * 2 * Math.PI).setX(0))), new THREE.LineBasicMaterial({ color: 0x62b6ff }))
scene.add(circ)
// пълните (бледи) криви и изминатите (ярки)
const curve = (f, m) => new THREE.Line(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 401 }, (_, i) => f((i / 400) * END))), m)
const helixAll = curve(pt, new THREE.LineBasicMaterial({ color: 0xff8fa0, transparent: true, opacity: 0.2 })); scene.add(helixAll)
const N = 600
const mk = color => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); const l = new THREE.Line(g, new THREE.LineBasicMaterial({ color })); scene.add(l); return l }
const helix = mk(0xff8fa0); const sinW = mk(0xf5c451); const cosW = mk(0x3dd6c6)
const sinP = a => new THREE.Vector3(X(a), R * Math.sin(a), -R - 0.58)
const cosP = a => new THREE.Vector3(X(a), -R - 0.58, R * Math.cos(a))
const dot = (c, r = 0.14) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), new THREE.MeshBasicMaterial({ color: c })); scene.add(m); return m }
const P = dot(0xffffff, 0.18); const Ps = dot(0xf5c451); const Pc = dot(0x3dd6c6); const Pcirc = dot(0xff8fa0, 0.12)
const radius = ln(new THREE.Vector3(), new THREE.Vector3(), new THREE.LineBasicMaterial({ color: 0xffffff }))
const toSin = ln(new THREE.Vector3(), new THREE.Vector3(), new THREE.LineDashedMaterial({ color: 0xf5c451, dashSize: 0.15, gapSize: 0.12 }))
const toCos = ln(new THREE.Vector3(), new THREE.Vector3(), new THREE.LineDashedMaterial({ color: 0x3dd6c6, dashSize: 0.15, gapSize: 0.12 }))
scene.add(radius, toSin, toCos)

function fill (line, f, a) {
  const arr = line.geometry.attributes.position.array; const k = Math.max(2, Math.round((a / END) * (N - 1)) + 1)
  for (let i = 0; i < k; i++) { const p = f((i / (k - 1)) * a); arr[i * 3] = p.x; arr[i * 3 + 1] = p.y; arr[i * 3 + 2] = p.z }
  line.geometry.setDrawRange(0, k); line.geometry.attributes.position.needsUpdate = true
}
function draw () {
  const a = th.value
  fill(helix, pt, a); fill(sinW, sinP, a); fill(cosW, cosP, a)
  const p = pt(a); P.position.copy(p); Ps.position.copy(sinP(a)); Pc.position.copy(cosP(a))
  const c = pt(a).setX(0); Pcirc.position.copy(c)
  radius.geometry.setFromPoints([new THREE.Vector3(0, 0, 0), c])
  toSin.geometry.setFromPoints([p, sinP(a)]); toSin.computeLineDistances()
  toCos.geometry.setFromPoints([p, cosP(a)]); toCos.computeLineDistances()
}
// изгледи: отстрани (sin), отгоре (cos), по оста (окръжност)
const VIEWS = { '3d': [[4, 5, 13.5], [6, 0, 0]], sin: [[6, 0, 18], [6, 0, 0]], cos: [[6, 18, 0.01], [6, 0, 0]], circle: [[-12, 0, 0.01], [0, 0, 0]] }
watch(view, v => {
  const [c, t] = VIEWS[v]; camera.position.set(...c); three.controls?.target.set(...t); three.controls?.update()
})
function step (dt) {
  if (playing.value) { deg.value = (deg.value + dt * 60) % 720 }
  draw()
}
watch(deg, draw, { immediate: true })
function reset () { deg.value = 45; playing.value = false; view.value = '3d'; three.reset() }
</script>

<style scoped>
.s3d-host { width: 100%; min-height: 220px; }
.small { font-size: .88rem; }
</style>
