<template>
  <SimFrame :title="$t('s3d.seasons.title')" :hint="$t('s3d.seasons.hint')" @reset="reset">
    <template #controls>
      <div class="row justify-center q-gutter-sm q-mb-sm">
        <div class="readout">{{ dateText }} · <b style="color:#f5c451">{{ $t('s3d.seasons.s.' + season) }}</b></div>
        <div class="readout formula">δ = {{ fx(decl, 1) }}° · {{ $t('s3d.seasons.day') }} ≈ {{ dayLen }}</div>
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">{{ $t('s3d.seasons.dayOfYear') }} <b>{{ Math.round(day) }}</b></div><q-slider v-model="day" :min="1" :max="365" :step="1" color="primary" /></div>
        <div class="ctl row items-center q-gutter-sm">
          <q-btn unelevated rounded no-caps color="primary" text-color="dark" :icon="play ? 'pause' : 'play_arrow'" :label="play ? $t('s3d.pause') : $t('s3d.play')" @click="play = !play" />
          <q-toggle v-model="close" color="accent" :label="$t('s3d.seasons.close')" />
        </div>
      </div>
      <p class="text-soft small text-center q-mb-none">{{ $t('s3d.seasons.note') }}</p>
    </template>
    <div ref="host" class="s3d-host" />
    <Help3D :ok="ok" :touch="touch" />
  </SimFrame>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import Help3D from './Help3D.vue'
import { useThree, THREE } from 'src/composables/three3d'
import { earthTexture } from './earth'
import { useNum } from 'src/composables/num'

// Земната ос е наклонена на 23,44° и сочи винаги в една посока (към Полярната звезда).
// Деклинация на Слънцето: δ ≈ 23,44° · sin(360° · (d − 80) / 365). Дължина на деня при φ = 42,7° (София):
// cos H = −tg φ · tg δ, денят е 2H / 15° часа.
const { locale } = useI18n(); const { fx } = useNum()
const host = ref(null); const day = ref(172); const play = ref(false); const close = ref(false)
const TILT = (23.44 * Math.PI) / 180; const LAT = 42.7; const R = 9
const decl = computed(() => 23.44 * Math.sin((2 * Math.PI * (day.value - 80)) / 365))
const dayLen = computed(() => {
  const H = Math.acos(Math.max(-1, Math.min(1, -Math.tan((LAT * Math.PI) / 180) * Math.tan((decl.value * Math.PI) / 180)))) * 180 / Math.PI
  const h = (2 * H) / 15; const hh = Math.floor(h); const mm = Math.round((h - hh) * 60)
  return `${hh} h ${String(mm).padStart(2, '0')} min`
})
const season = computed(() => { const d = day.value; return d < 80 || d >= 355 ? 'winter' : d < 172 ? 'spring' : d < 266 ? 'summer' : 'autumn' })
const dateText = computed(() => new Date(2025, 0, Math.round(day.value)).toLocaleDateString(locale.value === 'en' ? 'en-GB' : 'bg-BG', { day: 'numeric', month: 'long' }))
const three = useThree(host, { cam: [0, 9, 20], step, maxDist: 80 })
const { scene, ok, touch } = three
scene.children.filter(x => x.isDirectionalLight || x.isHemisphereLight).forEach(x => { x.intensity = x.isHemisphereLight ? 0.12 : 0 })
const sun = new THREE.Mesh(new THREE.SphereGeometry(1.6, 48, 32), new THREE.MeshBasicMaterial({ color: 0xffd36b })); scene.add(sun)
scene.add(new THREE.PointLight(0xffffff, 4, 0, 0))
const orbit = new THREE.Mesh(new THREE.TorusGeometry(R, 0.015, 6, 160), new THREE.MeshBasicMaterial({ color: 0x8fa0ff, transparent: true, opacity: 0.4 })); orbit.rotation.x = Math.PI / 2; scene.add(orbit)
// Земята: наклонена група (ос) + въртяща се сфера с паралели
const earth = new THREE.Group(); scene.add(earth)
const tilt = new THREE.Group(); tilt.rotation.z = -TILT; earth.add(tilt)
const globe = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 40), new THREE.MeshStandardMaterial({ map: earthTexture(THREE), roughness: 0.85 })); tilt.add(globe)
const lat = (deg, color, w = 0.012) => { const r = Math.cos((deg * Math.PI) / 180) * 1.003; const m = new THREE.Mesh(new THREE.TorusGeometry(r, w, 6, 96), new THREE.MeshBasicMaterial({ color })); m.rotation.x = Math.PI / 2; m.position.y = Math.sin((deg * Math.PI) / 180) * 1.003; globe.add(m) }
lat(0, 0xffffff, 0.016); lat(23.44, 0xffb86b); lat(-23.44, 0xffb86b); lat(66.56, 0x9fd2ff); lat(-66.56, 0x9fd2ff)
// България (42,7° с. ш., 25,5° и. д.)
const bg = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8), new THREE.MeshBasicMaterial({ color: 0xff3b6b }))
const phi = (LAT * Math.PI) / 180; const lam = (25.5 * Math.PI) / 180
bg.position.set(Math.cos(phi) * Math.cos(lam) * 1.02, Math.sin(phi) * 1.02, -Math.cos(phi) * Math.sin(lam) * 1.02); globe.add(bg)
const axis = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 3, 8), new THREE.MeshBasicMaterial({ color: 0xffffff })); tilt.add(axis)
function step (dt) {
  if (play.value) day.value = ((day.value - 1 + dt * 30) % 365) + 1
  // 21 юни: Земята е от страната, където северният полюс сочи към Слънцето (ос наклонена към −x)
  const a = ((day.value - 172) / 365) * Math.PI * 2
  earth.position.set(-Math.cos(a) * R, 0, Math.sin(a) * R)
  globe.rotation.y += dt * (play.value ? 3 : 0.6)
  if (close.value && three.controls) { three.controls.target.lerp(earth.position, Math.min(1, dt * 4)) }
}
watch(close, v => { if (v) { const p = earth.position; three.camera.position.set(p.x * 1.35, 2.2, p.z * 1.35 + 0.01) } else { three.controls?.target.set(0, 0, 0); three.reset() } })
function reset () { day.value = 172; play.value = false; close.value = false; three.reset() }
</script>

<style scoped>
.s3d-host { width: 100%; min-height: 220px; }
.small { font-size: .88rem; }
</style>
