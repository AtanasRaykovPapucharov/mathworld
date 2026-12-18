<template>
  <SimFrame :title="$t('s3d.pend.title')" :hint="$t('s3d.pend.hint')" @reset="reset">
    <template #controls>
      <div class="row justify-center q-gutter-sm q-mb-sm">
        <div class="readout formula">T = 2π√(L/g) = {{ fx(Tth, 2) }} s</div>
        <div class="readout">{{ $t('s3d.pend.measured') }}: <b class="q-ml-xs text-gold">{{ Tm ? fx(Tm, 2) + ' s' : '…' }}</b></div>
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">{{ $t('s3d.pend.length') }} <b>{{ fx(L, 1) }} m</b></div><q-slider v-model="L" :min="0.5" :max="2.4" :step="0.1" color="primary" /></div>
        <div class="ctl"><div class="ctl-label">{{ $t('s3d.pend.amp') }} <b>{{ amp }}°</b></div><q-slider v-model="amp" :min="5" :max="40" color="info" /></div>
        <div class="ctl"><div class="ctl-label">{{ $t('s3d.pend.side') }} <b>{{ side }}%</b></div><q-slider v-model="side" :min="0" :max="100" :step="5" color="accent" /></div>
        <div class="ctl row items-center q-gutter-sm">
          <q-btn unelevated rounded color="primary" text-color="dark" no-caps :icon="running ? 'pause' : 'play_arrow'" :label="running ? $t('s3d.pause') : $t('s3d.play')" @click="running = !running" />
          <q-btn flat rounded color="grey-5" no-caps icon="replay" :label="$t('s3d.pend.release')" @click="release" />
        </div>
      </div>
      <p class="text-soft small text-center q-mb-none">{{ $t('s3d.pend.note') }}</p>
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

// Сферично махало: топчето може да се люлее във всяка посока. С „тласък встрани“ пътят става елипса,
// а при 100 % и малък ъгъл – почти кръг (конично махало). Периодът при малки ъгли не зависи от посоката.
const { fx } = useNum()
const G = 9.8; const SC = 2.4 // 1 m = 2.4 единици в сцената
const L = ref(1.6); const amp = ref(20); const side = ref(0); const running = ref(true)
const Tth = computed(() => 2 * Math.PI * Math.sqrt(L.value / G))
const Tm = ref(0)
const host = ref(null)
const three = useThree(host, { cam: [5, 3, 8], target: [0, -2.2, 0], step, maxDist: 40 })
const { scene, ok, touch } = three
const TOP = 1.2
const beam = new THREE.Mesh(new THREE.BoxGeometry(3, 0.2, 0.4), mat(0x4a4f8a)); beam.position.y = TOP + 0.1; scene.add(beam)
const floor = new THREE.PolarGridHelper(4, 12, 6, 64, 0x3a4180, 0x262b56); scene.add(floor)
const bob = new THREE.Mesh(new THREE.SphereGeometry(0.28, 32, 20), mat(0xf5c451, { metalness: 0.3 })); scene.add(bob)
const rod = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, TOP, 0), new THREE.Vector3()]), new THREE.LineBasicMaterial({ color: 0xa9a6d6 })); scene.add(rod)
const shade = new THREE.Mesh(new THREE.CircleGeometry(0.22, 20), new THREE.MeshBasicMaterial({ color: 0x3dd6c6, transparent: true, opacity: 0.6 })); shade.rotation.x = -Math.PI / 2; scene.add(shade)
const MAX = 900; const trGeo = new THREE.BufferGeometry(); trGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(MAX * 3), 3)); trGeo.setDrawRange(0, 0)
const trail = new THREE.Line(trGeo, new THREE.LineBasicMaterial({ color: 0x3dd6c6, transparent: true, opacity: 0.8 })); scene.add(trail)

// състояние: единичен вектор u от окачването към топчето и скорост w (по сферата)
let u = new THREE.Vector3(); let w = new THREE.Vector3(); let n = 0; let lastSign = 0; let clock = 0; let crossings = []
function release () {
  const a = (amp.value * Math.PI) / 180
  u.set(Math.sin(a), -Math.cos(a), 0)
  // скорост за кръгово (конично) движение: ω² = g / (L cos a); тласъкът е част от нея
  const wc = Math.sqrt(G / (L.value * Math.cos(a))) * Math.sin(a)
  w.set(0, 0, -wc * (side.value / 100))
  n = 0; trGeo.setDrawRange(0, 0); Tm.value = 0; lastSign = 0; clock = 0; crossings = []
  draw()
}
function draw () {
  const P = u.clone().multiplyScalar(L.value * SC); P.y += TOP
  bob.position.copy(P); rod.geometry.setFromPoints([new THREE.Vector3(0, TOP, 0), P])
  const fy = TOP - L.value * SC - 0.35; floor.position.y = fy; shade.position.set(P.x, fy + 0.01, P.z)
  return new THREE.Vector3(P.x, fy + 0.02, P.z)
}
function step (dt) {
  if (!running.value) return
  const sub = 10; const h = Math.min(dt, 0.05) / sub
  for (let i = 0; i < sub; i++) {
    // ускорение по сферата: тангенциалната част на g минус центростремителната
    const g = new THREE.Vector3(0, -G / L.value, 0)
    const a = g.clone().sub(u.clone().multiplyScalar(g.dot(u))).sub(u.clone().multiplyScalar(w.lengthSq()))
    w.addScaledVector(a, h); u.addScaledVector(w, h).normalize(); w.sub(u.clone().multiplyScalar(w.dot(u)))
    clock += h
    // измерен период: преминаване през x = 0 в една и съща посока
    const s = Math.sign(u.x)
    if (lastSign < 0 && s > 0) { crossings.push(clock); if (crossings.length > 1) Tm.value = crossings.at(-1) - crossings.at(-2) }
    if (s) lastSign = s
  }
  const F = draw()
  const arr = trGeo.attributes.position.array
  if (n < MAX) { arr.set([F.x, F.y, F.z], n * 3); n++ } else { arr.copyWithin(0, 3); arr.set([F.x, F.y, F.z], (MAX - 1) * 3) }
  trGeo.setDrawRange(0, n); trGeo.attributes.position.needsUpdate = true
}
watch([L, amp, side], release, { immediate: true })
function reset () { L.value = 1.6; amp.value = 20; side.value = 0; running.value = true; three.reset(); release() }
</script>

<style scoped>
.s3d-host { width: 100%; min-height: 220px; }
.small { font-size: .88rem; }
</style>
