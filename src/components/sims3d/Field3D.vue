<template>
  <SimFrame :title="$t('s3d.field.title')" :hint="$t('s3d.field.hint')" @reset="reset">
    <template #controls>
      <div class="row justify-center q-mb-sm"><div class="readout formula">B = μ₀ · I / (2π · r) = {{ fx(B, 1) }} μT ({{ $t('s3d.field.at', { r: fx(r * 10, 0) }) }})</div></div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">{{ $t('s3d.field.current') }} <b>{{ mn(fx(I, 0)) }} A</b></div><q-slider v-model="I" :min="-20" :max="20" :step="1" color="primary" /></div>
        <div class="ctl"><div class="ctl-label">{{ $t('s3d.field.r') }} <b>{{ fx(r * 10, 0) }} cm</b></div><q-slider v-model="r" :min="0.5" :max="5" :step="0.1" color="accent" /></div>
        <div class="ctl row items-center"><q-btn-toggle v-model="mode" dense unelevated rounded no-caps toggle-color="accent" toggle-text-color="dark" color="grey-9"
          :options="[{ label: $t('s3d.field.wire'), value: 'wire' }, { label: $t('s3d.field.coil'), value: 'coil' }]" /></div>
      </div>
      <div class="row justify-center"><VectorToggle /></div>
      <p class="text-soft small text-center q-mb-none">{{ mode === 'wire' ? $t('s3d.field.noteWire') : $t('s3d.field.noteCoil') }}</p>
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

// Прав проводник: линиите на B са окръжности около него (правило на дясната ръка).
// Бобина: вътре полето е почти еднородно и успоредно на оста. 1 единица = 10 cm.
const { fx } = useNum(); const vec = useVectors(); const mn = v => String(v).replace('-', '−')
const host = ref(null); const I = ref(10); const r = ref(2); const mode = ref('wire')
const B = computed(() => (2e-7 * Math.abs(I.value)) / (r.value * 0.1) * 1e6)
const three = useThree(host, { cam: [7, 6, 9], target: [0, 0.5, 0], step, maxDist: 60 })
const { scene, ok, touch } = three
const g = new THREE.Group(); scene.add(g)
const table = new THREE.Mesh(new THREE.CylinderGeometry(6, 6, 0.08, 64), mat(0x1d2150, { transparent: true, opacity: 0.8 })); table.position.y = -0.04; scene.add(table)
let needles = []; let rings = []; let electrons = []
const probe = arrow(0x5be39b, 0.3); scene.add(probe)
function build () {
  g.traverse(x => { x.geometry?.dispose?.(); x.material?.dispose?.() }); g.clear(); needles = []; rings = []; electrons = []
  const cu = mat(0xd98b4a, { metalness: 0.7, roughness: 0.3 })
  if (mode.value === 'wire') {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 7, 16), cu); w.position.y = 0.5; g.add(w)
    for (const rr of [1, 2, 3, 4.2]) for (const y of [0.02, 1.5]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(rr, 0.015, 6, 96), new THREE.MeshBasicMaterial({ color: 0x62b6ff, transparent: true, opacity: y < 0.1 ? 0.55 : 0.25 })); ring.rotation.x = Math.PI / 2; ring.position.y = y; g.add(ring); rings.push(ring)
    }
  } else {
    // бобина: спирала около оста x
    const turns = 10; const pts = []; for (let i = 0; i <= turns * 48; i++) { const a = (i / 48) * Math.PI * 2; pts.push(new THREE.Vector3(-2.2 + (4.4 * i) / (turns * 48), 1 + Math.sin(a) * 0.9, Math.cos(a) * 0.9)) }
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 600, 0.05, 8), cu))
    // линии на полето като при магнитен дипол: r = C · sin²θ (вътре в бобината са почти прави)
    for (const C of [3, 4.5, 6.5]) for (const ph of [0, Math.PI / 2, Math.PI, 1.5 * Math.PI]) {
      const c = []; for (let i = 0; i <= 90; i++) { const th = 0.12 + (i / 90) * (Math.PI - 0.24); const rr = C * Math.sin(th) ** 2; c.push(new THREE.Vector3(rr * Math.cos(th), 1 + rr * Math.sin(th) * Math.cos(ph), rr * Math.sin(th) * Math.sin(ph))) }
      g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(c), new THREE.LineBasicMaterial({ color: 0x62b6ff, transparent: true, opacity: 0.4 })))
    }
    const axisL = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-4.5, 1, 0), new THREE.Vector3(4.5, 1, 0)]), new THREE.LineBasicMaterial({ color: 0x62b6ff })); g.add(axisL)
  }
  // компаси по масата
  const red = mat(0xff5d6c); const white = mat(0xe8eaf6)
  for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) {
    const x = i * 1.2; const z = j * 1.2; const rr = Math.hypot(x, z); if (rr < 0.6 || rr > 5.6) continue
    const n = new THREE.Group(); n.position.set(x, 0.08, z)
    const a = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.36, 8), red); a.rotation.z = -Math.PI / 2; a.position.x = 0.18; n.add(a)
    const b = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.36, 8), white); b.rotation.z = Math.PI / 2; b.position.x = -0.18; n.add(b)
    g.add(n); needles.push(n)
  }
  // електрони в проводника (посоката на тока е обратна на движението им)
  if (mode.value === 'wire') for (let k = 0; k < 10; k++) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), new THREE.MeshBasicMaterial({ color: 0x9fd2ff })); e.position.y = -3 + k * 0.7; g.add(e); electrons.push(e) }
}
watch(mode, build, { immediate: true })
function field (x, y, z) {
  if (mode.value === 'wire') { const rr = Math.hypot(x, z) || 1e-6; return new THREE.Vector3(z, 0, -x).multiplyScalar(Math.sign(I.value) / rr) } // ток нагоре (+y): B = ŷ × r̂, обратно на часовниковата стрелка гледано отгоре
  // бобина: приближено като магнитен дипол по оста x
  const p = new THREE.Vector3(x, y - 1, z); const R = Math.max(0.6, p.length()); const m = new THREE.Vector3(Math.sign(I.value), 0, 0)
  if (Math.abs(x) < 2.2 && Math.hypot(y - 1, z) < 0.9) return m.clone()
  return p.clone().multiplyScalar((3 * m.dot(p)) / R ** 5).sub(m.clone().divideScalar(R ** 3))
}
function step (dt) {
  for (const n of needles) {
    const f = field(n.position.x, n.position.y, n.position.z)
    if (I.value === 0 || f.lengthSq() < 1e-12) continue
    const want = Math.atan2(-f.z, f.x); let d = want - n.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); n.rotation.y += d * Math.min(1, dt * 6)
  }
  for (const e of electrons) { e.position.y -= Math.sign(I.value) * dt * Math.abs(I.value) * 0.08; if (e.position.y < -3) e.position.y += 7; if (e.position.y > 4) e.position.y -= 7 }
  const p = mode.value === 'wire' ? new THREE.Vector3(r.value, 0.3, 0) : new THREE.Vector3(0, 1 + r.value * 0.2, r.value)
  const f = field(p.x, p.y, p.z)
  probe.visible = vec.value && I.value !== 0
  if (probe.visible) { probe.position.copy(p); probe.setDirection(f.clone().normalize()); probe.setLength(0.4 + Math.min(2.5, B.value / 40), 0.3, 0.2) }
}
function reset () { I.value = 10; r.value = 2; mode.value = 'wire'; three.reset() }
</script>

<style scoped>
.s3d-host { width: 100%; min-height: 220px; }
.small { font-size: .88rem; }
</style>
