<template>
  <SimFrame :title="$t('s3d.lorenz.title')" :hint="$t('s3d.lorenz.hint')" @reset="reset">
    <template #controls>
      <div class="row justify-center q-mb-sm"><div class="readout formula">ẋ = σ(y − x) · ẏ = x(ρ − z) − y · ż = xy − βz · {{ $t('s3d.lorenz.gap') }} {{ fx(gap, 3) }}</div></div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">ρ <b>{{ fx(rho, 1) }}</b></div><q-slider v-model="rho" :min="10" :max="40" :step="0.5" color="primary" /></div>
        <div class="ctl"><div class="ctl-label">σ <b>{{ fx(sigma, 1) }}</b></div><q-slider v-model="sigma" :min="4" :max="16" :step="0.5" color="accent" /></div>
        <div class="ctl row items-center"><q-btn unelevated rounded no-caps color="primary" text-color="dark" icon="replay" :label="$t('s3d.lorenz.restart')" @click="restart" /></div>
      </div>
      <p class="text-soft small text-center q-mb-none">{{ $t('s3d.lorenz.note') }}</p>
    </template>
    <div ref="host" class="s3d-host" />
    <Help3D :ok="ok" :touch="touch" />
  </SimFrame>
</template>

<script setup>
import { ref, watch } from 'vue'
import SimFrame from 'components/ui/SimFrame.vue'
import Help3D from './Help3D.vue'
import { useThree, THREE, mat } from 'src/composables/three3d'
import { useNum } from 'src/composables/num'

// Атракторът на Лоренц (β = 8/3). Две траектории тръгват на 0,001 една от друга и бързо се разделят: хаос.
const { fx } = useNum()
const host = ref(null); const rho = ref(28); const sigma = ref(10); const gap = ref(0.001)
const three = useThree(host, { cam: [55, 30, 55], target: [0, 0, 25], autoRotate: true, maxDist: 200, far: 1000, step })
const { scene, ok, touch } = three
three.camera.up.set(0, 0, 1)
const MAX = 6000
const tracks = [0xf5c451, 0x3dd6c6].map(c => {
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(MAX * 3), 3)); geo.setDrawRange(0, 0)
  const line = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: c })); scene.add(line)
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.7, 16, 12), mat(c, { emissive: c, emissiveIntensity: 0.6 })); scene.add(head)
  return { geo, head, p: [1, 1, 1], n: 0 }
})
const axes = new THREE.AxesHelper(20); scene.add(axes)
function restart () { tracks[0].p = [1, 1, 1]; tracks[1].p = [1.001, 1, 1]; for (const t of tracks) { t.n = 0; t.geo.setDrawRange(0, 0) } }
restart(); watch([rho, sigma], restart)
function step (dt) {
  const b = 8 / 3; const h = 0.004; const steps = Math.round(dt / 0.016 * 4)
  for (const t of tracks) {
    for (let k = 0; k < steps; k++) {
      let [x, y, z] = t.p
      // Рунге–Кута 4
      const f = (x, y, z) => [sigma.value * (y - x), x * (rho.value - z) - y, x * y - b * z]
      const k1 = f(x, y, z); const k2 = f(x + h / 2 * k1[0], y + h / 2 * k1[1], z + h / 2 * k1[2]); const k3 = f(x + h / 2 * k2[0], y + h / 2 * k2[1], z + h / 2 * k2[2]); const k4 = f(x + h * k3[0], y + h * k3[1], z + h * k3[2])
      x += (h / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]); y += (h / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]); z += (h / 6) * (k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2])
      t.p = [x, y, z]
      const arr = t.geo.attributes.position.array
      if (t.n < MAX) { arr.set(t.p, t.n * 3); t.n++ } else { arr.copyWithin(0, 3); arr.set(t.p, (MAX - 1) * 3) }
    }
    t.geo.setDrawRange(0, t.n); t.geo.attributes.position.needsUpdate = true
    t.head.position.set(...t.p)
  }
  const [a, c] = tracks; gap.value = Math.hypot(a.p[0] - c.p[0], a.p[1] - c.p[1], a.p[2] - c.p[2])
}
function reset () { rho.value = 28; sigma.value = 10; three.reset(); restart() }
</script>

<style scoped>
.s3d-host { width: 100%; min-height: 220px; }
.small { font-size: .88rem; }
</style>
