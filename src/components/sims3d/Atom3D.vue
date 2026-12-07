<template>
  <SimFrame :title="$t('s3d.atom.title')" :hint="$t('s3d.atom.hint')" @reset="reset">
    <template #controls>
      <div class="row justify-center q-mb-sm">
        <div class="readout"><b style="color:#f5c451">{{ E.sym }}</b> · {{ locale === 'en' ? E.en : E.bg }} · Z = {{ E.Z }} · {{ $t('s3d.atom.p') }} {{ E.Z }} · {{ $t('s3d.atom.n') }} {{ E.n }} · {{ $t('s3d.atom.e') }} {{ E.Z }} · {{ $t('s3d.atom.shells') }} {{ sh.join(', ') }}</div>
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">{{ $t('s3d.atom.z') }} <b>{{ Z }}</b></div><q-slider v-model="Z" :min="1" :max="20" :step="1" markers color="primary" /></div>
        <div class="ctl row items-center"><q-toggle v-model="clouds" color="accent" :label="$t('s3d.atom.clouds')" /><q-toggle v-model="moving" color="accent" :label="$t('s3d.atom.move')" /></div>
      </div>
      <p class="text-soft small text-center q-mb-none">{{ $t('s3d.atom.note') }}</p>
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
import { useThree, THREE, mat } from 'src/composables/three3d'
import { ELEMENTS, shells } from 'src/data/elements'

// Модел на Бор: ядро от протони и неутрони (най-разпространеният изотоп) и електрони по слоеве 2, 8, 8, 2.
// Ядрото е увеличено около 10 000 пъти спрямо атома, иначе нямаше да се вижда.
const { locale } = useI18n()
const Z = ref(6); const clouds = ref(false); const moving = ref(true); const host = ref(null)
const E = computed(() => ELEMENTS[Z.value - 1]); const sh = computed(() => shells(Z.value))
const three = useThree(host, { cam: [0, 4, 11], step, maxDist: 40 })
const { scene, ok, touch } = three
const g = new THREE.Group(); scene.add(g)
let electrons = []
const RADII = [1.7, 2.9, 4.1, 5.3]; const TILT = [[0.3, 0], [1.1, 0.6], [-0.7, 1.2], [0.5, 2.1]]
function build () {
  g.traverse(x => { x.geometry?.dispose?.(); x.material?.dispose?.() }); g.clear(); electrons = []
  // ядрото: сфери, натрупани по спирала на Фибоначи
  const A = Z.value + E.value.n; const rN = 0.2 * Math.cbrt(A) + 0.15
  const kinds = Array.from({ length: A }, (_, i) => i < Z.value ? 'p' : 'n').sort(() => Math.random() - 0.5)
  const pm = mat(0xff5d6c, { roughness: 0.35 }); const nm = mat(0xb8bfd9, { roughness: 0.35 }); const sg = new THREE.SphereGeometry(0.17, 18, 12)
  kinds.forEach((k, i) => {
    const y = 1 - (2 * (i + 0.5)) / A; const r = Math.sqrt(1 - y * y); const a = i * 2.39996
    const d = rN * Math.cbrt((i + 1) / A)
    const m = new THREE.Mesh(sg, k === 'p' ? pm : nm); m.position.set(Math.cos(a) * r * d, y * d, Math.sin(a) * r * d); g.add(m)
  })
  const em = mat(0x62b6ff, { emissive: 0x3070ff, emissiveIntensity: 0.9 }); const eg = new THREE.SphereGeometry(0.11, 14, 10)
  sh.value.forEach((n, s) => {
    const ring = new THREE.Group(); ring.rotation.set(TILT[s][0], TILT[s][1], 0); g.add(ring)
    const orb = new THREE.Mesh(new THREE.TorusGeometry(RADII[s], 0.012, 6, 96), new THREE.MeshBasicMaterial({ color: 0x8fa0ff, transparent: true, opacity: 0.45 }))
    orb.rotation.x = Math.PI / 2; ring.add(orb)
    if (clouds.value) { const cl = new THREE.Mesh(new THREE.SphereGeometry(RADII[s], 32, 20), new THREE.MeshBasicMaterial({ color: 0x62b6ff, transparent: true, opacity: 0.05, depthWrite: false })); g.add(cl) }
    for (let i = 0; i < n; i++) { const e = new THREE.Mesh(eg, em); ring.add(e); electrons.push({ e, r: RADII[s], a: (2 * Math.PI * i) / n, w: 1.6 / Math.sqrt(s + 1) }) }
  })
}
watch([Z, clouds], build, { immediate: true })
function step (dt) {
  for (const x of electrons) { if (moving.value) x.a += x.w * dt; x.e.position.set(Math.cos(x.a) * x.r, 0, Math.sin(x.a) * x.r) }
  if (moving.value) g.rotation.y += dt * 0.08
}
function reset () { Z.value = 6; clouds.value = false; moving.value = true; three.reset() }
</script>

<style scoped>
.s3d-host { width: 100%; min-height: 220px; }
.small { font-size: .88rem; }
</style>
