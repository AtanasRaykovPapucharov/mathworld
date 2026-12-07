<template>
  <SimFrame :title="$t('s3d.states.title')" :hint="$t('s3d.states.hint')" @reset="reset">
    <template #controls>
      <div class="row justify-center q-mb-sm"><div class="readout"><b :style="{ color: PH[phase].c }">{{ $t('s3d.states.' + phase) }}</b> · t = {{ mn(tC) }} °C · {{ $t('s3d.states.speed') }} ≈ {{ fx(vMean, 0) }} m/s</div></div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">{{ $t('s3d.states.temp') }} <b>{{ mn(tC) }} °C</b></div><q-slider v-model="tC" :min="-60" :max="160" :step="1" color="primary" /></div>
        <div class="ctl row items-center"><q-btn-toggle v-model="tC" dense unelevated rounded no-caps toggle-color="accent" toggle-text-color="dark" color="grey-9"
          :options="[{ label: '−20 °C', value: -20 }, { label: '20 °C', value: 20 }, { label: '130 °C', value: 130 }]" /></div>
      </div>
      <p class="text-soft small text-center q-mb-none">{{ $t('s3d.states.note.' + phase) }}</p>
    </template>
    <div ref="host" class="s3d-host" />
    <Help3D :ok="ok" :touch="touch" />
  </SimFrame>
</template>

<script setup>
import { ref, computed } from 'vue'
import SimFrame from 'components/ui/SimFrame.vue'
import Help3D from './Help3D.vue'
import { useThree, THREE, mat } from 'src/composables/three3d'
import { useNum } from 'src/composables/num'

// Вода в кутия: под 0 °C решетка, която трепти; до 100 °C течност (частиците се търкалят една
// около друга на дъното); над 100 °C газ (летят свободно). Средната скорост на молекулите H₂O
// е √(8RT / πM), M = 0,018 kg/mol.
const { fx } = useNum(); const mn = v => String(v).replace('-', '−')
const PH = { solid: { c: '#9fd2ff' }, liquid: { c: '#3dd6c6' }, gas: { c: '#ffb86b' } }
const tC = ref(20); const host = ref(null)
const phase = computed(() => (tC.value < 0 ? 'solid' : tC.value < 100 ? 'liquid' : 'gas'))
const vMean = computed(() => Math.sqrt((8 * 8.314 * (tC.value + 273.15)) / (Math.PI * 0.018)))
const BOX = 4; const N = 64; const R = 0.18
const three = useThree(host, { cam: [5.5, 4.2, 7], target: [0, 0, 0], step })
const { scene, ok, touch } = three
// кутията
const box = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(BOX, BOX, BOX)), new THREE.LineBasicMaterial({ color: 0x8fa0ff, transparent: true, opacity: 0.6 }))
scene.add(box)
const floor = new THREE.Mesh(new THREE.PlaneGeometry(BOX, BOX), mat(0x1d2150, { transparent: true, opacity: 0.55 })); floor.rotation.x = -Math.PI / 2; floor.position.y = -BOX / 2; scene.add(floor)
const geo = new THREE.SphereGeometry(R, 20, 14)
const P = []
const home = [] // възлите на решетката 4 × 4 × 4 на дъното
for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) home.push(new THREE.Vector3((i - 1.5) * 0.46, -BOX / 2 + R + j * 0.46, (k - 1.5) * 0.46))
for (let i = 0; i < N; i++) {
  const m = new THREE.Mesh(geo, mat(0x62b6ff, { roughness: 0.25, emissive: 0x0a1a40 }))
  m.position.copy(home[i]); scene.add(m)
  P.push({ m, p: home[i].clone(), v: new THREE.Vector3(), ph: Math.random() * 6.28 })
}
const colors = { solid: new THREE.Color(0x9fd2ff), liquid: new THREE.Color(0x3dd6c6), gas: new THREE.Color(0xffb86b) }
function step (dt) {
  const T = tC.value + 273.15; const s = Math.sqrt(T / 293) // скорост в сцената
  const ph = phase.value; const half = BOX / 2 - R
  for (let i = 0; i < N; i++) {
    const a = P[i]
    if (ph === 'solid') {
      // връщане към възела + трептене с амплитуда ∝ √T
      a.ph += dt * 18
      const tgt = home[i].clone().add(new THREE.Vector3(Math.sin(a.ph), Math.sin(a.ph * 1.3 + 1), Math.cos(a.ph * 0.9)).multiplyScalar(0.03 * s))
      a.p.lerp(tgt, Math.min(1, dt * 6)); a.v.set(0, 0, 0)
    } else {
      if (ph === 'liquid') {
        a.v.y -= 5 * dt // „гравитация“ задържа течността на дъното
        a.v.add(new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(6 * s * dt))
        a.v.multiplyScalar(Math.pow(0.35, dt))
      } else {
        const sp = a.v.length(); const want = 3.2 * s
        if (sp < 0.01) a.v.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).setLength(want)
        else a.v.multiplyScalar(1 + (want / sp - 1) * Math.min(1, dt * 2))
      }
      a.p.addScaledVector(a.v, dt)
      for (const k of ['x', 'y', 'z']) { if (a.p[k] > half) { a.p[k] = half; a.v[k] = -Math.abs(a.v[k]) } else if (a.p[k] < -half) { a.p[k] = -half; a.v[k] = Math.abs(a.v[k]) } }
    }
  }
  if (ph !== 'solid') { // частиците не минават една през друга
    for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
      const d = P[j].p.clone().sub(P[i].p); const L = d.length(); const min = 2 * R * (ph === 'liquid' ? 1.15 : 1)
      if (L < min && L > 1e-6) {
        d.divideScalar(L); const push = (min - L) / 2
        P[i].p.addScaledVector(d, -push); P[j].p.addScaledVector(d, push)
        const vn = P[i].v.clone().sub(P[j].v).dot(d)
        if (vn > 0) { P[i].v.addScaledVector(d, -vn); P[j].v.addScaledVector(d, vn) }
      }
    }
  }
  const c = colors[ph]
  for (const a of P) { a.m.position.copy(a.p); a.m.material.color.lerp(c, Math.min(1, dt * 3)) }
}
function reset () { tC.value = 20; three.reset() }
</script>

<style scoped>
.s3d-host { width: 100%; min-height: 220px; }
.small { font-size: .88rem; }
</style>
