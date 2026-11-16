<template>
  <SimFrame :title="$t('sims.sg.title')" :hint="$t('sims.sg.hint')" @reset="reset">
    <svg viewBox="0 0 760 400" class="sim-svg">
      <!-- пещ -->
      <rect x="14" y="175" width="46" height="50" rx="6" fill="#ff8a4c" fill-opacity=".8" /><text x="37" y="245" text-anchor="middle" class="tk">Ag</text>
      <!-- апарати -->
      <g v-for="(a, k) in apps" :key="k">
        <template v-if="a.axis === 'Z'">
          <path :d="`M${a.x0} ${a.y - 70} H${a.x1} V${a.y - 30} L${(a.x0 + a.x1) / 2} ${a.y - 14} L${a.x0} ${a.y - 30} Z`" fill="#ff6b81" fill-opacity=".85" />
          <rect :x="a.x0" :y="a.y + 22" :width="a.x1 - a.x0" height="40" fill="#62b6ff" fill-opacity=".85" />
          <text :x="(a.x0 + a.x1) / 2" :y="a.y - 44" text-anchor="middle" class="pole">N</text><text :x="(a.x0 + a.x1) / 2" :y="a.y + 48" text-anchor="middle" class="pole">S</text>
        </template>
        <template v-else>
          <rect :x="a.x0" :y="a.y - 44" :width="a.x1 - a.x0" height="88" rx="8" fill="#9d8cff" fill-opacity=".25" stroke="#9d8cff" stroke-width="2" />
          <text :x="(a.x0 + a.x1) / 2" :y="a.y + 6" text-anchor="middle" class="pole" style="fill:#c9bfff">⊙ X ⊗</text>
        </template>
        <text :x="(a.x0 + a.x1) / 2" :y="a.y + 86" text-anchor="middle" class="lbl">SG-{{ a.axis }}</text>
        <rect v-if="k < apps.length - 1" :x="a.x1 + 22" :y="a.y + (a.axis === 'Z' ? -4 : -40)" width="6" :height="a.axis === 'Z' ? 70 : 34" fill="#a9a6d6" />
      </g>
      <!-- атоми -->
      <circle v-for="(p, i) in atoms" :key="i" :cx="p.x" :cy="p.y" r="3.2" :fill="p.dead ? '#555a8a' : '#e6e9ff'" :opacity="p.dead ? .5 : 1" />
      <!-- екран (страничен изглед) -->
      <rect x="600" y="40" width="8" height="320" fill="#3a3f73" />
      <!-- изглед на екрана отпред -->
      <g transform="translate(630, 60)">
        <rect width="120" height="280" rx="10" fill="#05060f" stroke="#3a3f73" />
        <text x="60" y="-8" text-anchor="middle" class="tk">{{ $t('sims.sg.screen') }}</text>
        <circle v-for="(h, i) in hits" :key="'h' + i" :cx="60 + h.x" :cy="140 + h.z" r="1.8" fill="#f5c451" opacity=".75" />
        <text x="6" y="16" class="tk">↑ z</text><text x="114" y="274" text-anchor="end" class="tk">x →</text>
      </g>
    </svg>
    <template #controls>
      <div class="row justify-center q-gutter-sm q-mb-md">
        <q-btn-toggle v-model="setup" rounded unelevated no-caps toggle-color="primary" toggle-text-color="dark" color="dark" :options="SETUPS.map(s => ({ label: s.replaceAll(',', ' → '), value: s }))" @update:model-value="clear" />
        <q-btn-toggle v-model="classical" rounded unelevated no-caps toggle-color="info" toggle-text-color="dark" color="dark" :options="[{ label: $t('sims.sg.real'), value: false }, { label: $t('sims.sg.classical'), value: true }]" @update:model-value="clear" />
      </div>
      <div class="row justify-center q-gutter-md q-mb-md">
        <div class="readout">↑ <b class="q-ml-xs text-gold">{{ up }}</b> &nbsp; ↓ <b class="q-ml-xs text-gold">{{ down }}</b></div>
        <div class="readout text-soft" style="max-width: 520px">{{ classical ? $t('sims.sg.noteC') : $t('sims.sg.note.' + setup.replaceAll(',', '')) }}</div>
      </div>
      <div class="sim-controls">
        <q-btn outline rounded no-caps color="grey-4" icon="delete_sweep" :label="$t('sims.dslit.clear')" @click="clear" />
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import SimFrame from 'components/ui/SimFrame.vue'

const SETUPS = ['Z', 'Z,Z', 'Z,X', 'Z,X,Z']
const setup = ref('Z'); const classical = ref(false)
const D = 22 // отклонение в рамките на един апарат (px)
const apps = computed(() => {
  const axes = setup.value.split(','); const n = axes.length; const span = 500 / n; let y = 200
  return axes.map((axis, k) => {
    const x0 = 90 + k * span + span * 0.12; const x1 = x0 + span * 0.55; const a = { axis, x0, x1, y }
    if (axis === 'Z' && k < n - 1) y -= D * 1.6 // следващият апарат е на височината на горния сноп
    return a
  })
})
const atoms = ref([]); const hits = ref([]); const up = ref(0); const down = ref(0)
// квантово правило: същата ос → същият резултат; различна ос → 50/50
function outcomes () {
  let state = null; const res = []
  for (const a of apps.value) {
    let s
    if (classical.value) s = state === null || state.axis !== a.axis ? Math.random() * 2 - 1 : state.s
    else s = state && state.axis === a.axis ? state.s : (Math.random() < 0.5 ? 1 : -1)
    res.push(s); state = { axis: a.axis, s: classical.value ? s : s }
  }
  return res
}
// височина на атома по време на полета
function yAt (p, x) {
  let y = 200; const A = apps.value
  for (let k = 0; k < A.length; k++) {
    const a = A[k]; const s = p.s[k]; const len = a.x1 - a.x0; const last = k === A.length - 1
    if (x <= a.x0) return y
    if (a.axis !== 'Z') { if (last || x < (A[k + 1]?.x0 ?? 600)) return y; continue }
    if (x < a.x1) return y - s * D * ((x - a.x0) / len) ** 2
    if (last) return y - s * D - s * D * 2 * (x - a.x1) / len
    // след филтъра „+“ снопът се изкачва до нивото на следващия апарат (y − 1,6D)
    const yy = y - s * D - s * D * 1.2 * (x - a.x1) / len
    const target = y - D * 1.6
    if (x < (A[k + 1]?.x0 ?? 600)) return s > 0 ? Math.max(target, yy) : yy
    y = target
  }
  return y
}
let raf = 0; let last = 0; let acc = 0
function loop (now) {
  const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now; acc += dt * 14
  while (acc > 1) { acc -= 1; atoms.value.push({ x: 60, y: 200, s: outcomes(), dead: false }) }
  const A = apps.value; const keep = []
  for (const p of atoms.value) {
    if (p.dead) { p.life -= dt; if (p.life > 0) keep.push(p); continue }
    p.x += 170 * dt; p.y = yAt(p, p.x)
    // поглъщане от блендите след апаратите (освен последния)
    const k = A.findIndex((a, i) => i < A.length - 1 && p.x >= a.x1 + 22 && p.x < a.x1 + 30)
    if (k >= 0 && (classical.value ? p.s[k] < 0.3 : p.s[k] < 0)) { p.dead = true; p.life = 0.6; keep.push(p); continue }
    if (p.x >= 600) {
      const L = A[A.length - 1]; const s = p.s[A.length - 1]
      const z = L.axis === 'Z' ? -(s * 70) + (200 - L.y) * -0.6 : (Math.random() - 0.5) * 8
      const x = L.axis === 'X' ? s * 34 : (Math.random() - 0.5) * 30
      hits.value = [...hits.value.slice(-700), { x: x + (Math.random() - 0.5) * 6, z: z + (Math.random() - 0.5) * 6 }]
      if (s > 0) up.value++; else down.value++
    } else keep.push(p)
  }
  atoms.value = keep
  raf = requestAnimationFrame(loop)
}
function clear () { atoms.value = []; hits.value = []; up.value = 0; down.value = 0 }
function reset () { setup.value = 'Z'; classical.value = false; clear() }
onMounted(() => { raf = requestAnimationFrame(loop) })
onBeforeUnmount(() => cancelAnimationFrame(raf))
</script>

<style scoped>.tk { font-size: 12px; fill: #a9a6d6; } .lbl { font-size: 14px; font-weight: 800; fill: #e6e9ff; } .pole { font-size: 16px; font-weight: 900; fill: #fff; }</style>
