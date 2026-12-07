<template>
  <SimFrame :title="$t('s3d.moon.title')" :hint="$t('s3d.moon.hint')" @reset="reset">
    <template #controls>
      <div class="row justify-center q-mb-sm">
        <div class="readout">{{ $t('s3d.moon.day', { d: fx(day, 1) }) }} · <b style="color:#f5c451">{{ $t('s3d.moon.ph.' + phase) }}</b> · {{ $t('s3d.moon.lit') }} {{ Math.round(lit * 100) }}%</div>
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">{{ $t('s3d.moon.days') }} <b>{{ fx(day, 1) }}</b></div><q-slider v-model="day" :min="0" :max="29.5" :step="0.1" color="primary" /></div>
        <div class="ctl row items-center q-gutter-sm">
          <q-btn unelevated rounded no-caps color="primary" text-color="dark" :icon="play ? 'pause' : 'play_arrow'" :label="play ? $t('s3d.pause') : $t('s3d.play')" @click="play = !play" />
          <q-btn-toggle v-model="view" dense unelevated rounded no-caps toggle-color="accent" toggle-text-color="dark" color="grey-9"
            :options="[{ label: $t('s3d.moon.space'), value: 'space' }, { label: $t('s3d.moon.earth'), value: 'earth' }]" />
        </div>
      </div>
      <p class="text-soft small text-center q-mb-none">{{ $t('s3d.moon.note') }}</p>
    </template>
    <div ref="host" class="s3d-host" />
    <Help3D :ok="ok" :touch="touch" />
  </SimFrame>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import SimFrame from 'components/ui/SimFrame.vue'
import Help3D from './Help3D.vue'
import { useThree, THREE } from 'src/composables/three3d'
import { useNum } from 'src/composables/num'
import { earthTexture } from './earth'

// Слънцето е далеч вдясно (успоредни лъчи); Луната обикаля Земята за 29,5 денонощия (синодичен месец).
// Осветената част, която виждаме от Земята: (1 − cos θ) / 2, θ е ъгълът Слънце–Земя–Луна.
const { fx } = useNum()
const host = ref(null); const day = ref(7.4); const play = ref(false); const view = ref('space')
const MR = 7 // разстоянието Земя–Луна в сцената (не е в мащаб)
const theta = computed(() => (day.value / 29.53) * Math.PI * 2)
const lit = computed(() => (1 - Math.cos(theta.value)) / 2)
const phase = computed(() => { const k = Math.round((day.value / 29.53) * 8) % 8; return ['new', 'waxc', 'fq', 'waxg', 'full', 'wang', 'lq', 'wanc'][k] })
const three = useThree(host, { cam: [0, 11, 14], step, maxDist: 60 })
const { scene, ok, touch, camera } = three
scene.children.filter(x => x.isHemisphereLight).forEach(x => { x.intensity = 0.06 })
const sunL = scene.children.find(x => x.isDirectionalLight); sunL.position.set(100, 0, 0); sunL.intensity = 2.6
// Слънцето като далечен диск
const sunDisc = new THREE.Mesh(new THREE.SphereGeometry(2.5, 32, 20), new THREE.MeshBasicMaterial({ color: 0xffd36b })); sunDisc.position.set(40, 0, 0); scene.add(sunDisc)
const earth = new THREE.Mesh(new THREE.SphereGeometry(1.6, 64, 40), new THREE.MeshStandardMaterial({ map: earthTexture(THREE), roughness: 0.85 })); scene.add(earth)
// петна („морета“ и кратери) в текстурата: личи, че Луната е обърната винаги с една страна към нас
function moonTexture () {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d')
  g.fillStyle = '#d9d6cf'; g.fillRect(0, 0, 512, 256)
  const spots = [[300, 90, 38], [350, 130, 30], [255, 120, 26], [320, 165, 22], [390, 95, 18], [120, 70, 14], [90, 160, 12], [200, 200, 10], [440, 180, 12], [60, 110, 9]]
  for (const [x, y, r] of spots) { g.fillStyle = 'rgba(120,116,108,.55)'; g.beginPath(); g.ellipse(x, y, r * 1.2, r, 0, 0, 6.3); g.fill() }
  for (let i = 0; i < 60; i++) { g.strokeStyle = 'rgba(140,136,128,.5)'; g.lineWidth = 1.5; g.beginPath(); g.arc(Math.random() * 512, 20 + Math.random() * 216, 2 + Math.random() * 5, 0, 6.3); g.stroke() }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t
}
const moon = new THREE.Mesh(new THREE.SphereGeometry(0.45, 48, 32), new THREE.MeshStandardMaterial({ map: moonTexture(), roughness: 1 })); scene.add(moon)
const orbit = new THREE.Mesh(new THREE.TorusGeometry(MR, 0.012, 6, 160), new THREE.MeshBasicMaterial({ color: 0x8fa0ff, transparent: true, opacity: 0.35 })); orbit.rotation.x = Math.PI / 2; scene.add(orbit)
// лъчи от Слънцето
for (let i = -3; i <= 3; i++) { const l = new THREE.ArrowHelper(new THREE.Vector3(-1, 0, 0), new THREE.Vector3(20, 0, i * 2.2), 5, 0xffd36b, 0.5, 0.3); l.line.material.transparent = true; l.line.material.opacity = 0.5; scene.add(l) }
function step (dt) {
  if (play.value) day.value = (day.value + dt * 2) % 29.53
  // новолуние: Луната е между Земята и Слънцето (+x); обикаля обратно на часовниковата стрелка гледано от север
  const a = theta.value
  moon.position.set(Math.cos(a) * MR, 0, -Math.sin(a) * MR)
  moon.rotation.y = a + Math.PI
  earth.rotation.y += dt * 0.4
  if (view.value === 'earth') {
    // камерата е на Земята и гледа към Луната
    const dir = moon.position.clone().normalize()
    camera.position.copy(dir.clone().multiplyScalar(1.7)).add(new THREE.Vector3(0, 0.25, 0))
    camera.lookAt(moon.position)
  }
}
watch(view, v => {
  orbit.visible = v === 'space'
  if (three.controls) three.controls.enabled = v === 'space'
  if (v === 'earth') { camera.fov = 16; camera.updateProjectionMatrix() } else { camera.fov = 45; camera.updateProjectionMatrix(); three.reset() }
})
function reset () { day.value = 7.4; play.value = false; view.value = 'space'; three.reset() }
</script>

<style scoped>
.s3d-host { width: 100%; min-height: 220px; }
.small { font-size: .88rem; }
</style>
