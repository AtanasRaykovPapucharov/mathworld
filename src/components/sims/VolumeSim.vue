<template>
  <SimFrame :title="$t('sims.volume.title')" :hint="$t('sims.volume.hint')" @reset="reset">
    <svg viewBox="0 0 640 470" class="sim-svg">
      <!-- задни ръбове на кутията -->
      <g stroke="#a9a6d6" stroke-opacity=".35" fill="none" stroke-dasharray="4 4">
        <path :d="`M${q(0, 0, 0)} L${q(a, 0, 0)} M${q(0, 0, 0)} L${q(0, b, 0)} M${q(0, 0, 0)} L${q(0, 0, c)}`" />
      </g>
      <g v-for="cb in visible" :key="cb.key" class="cube">
        <polygon :points="face(cb, 'top')" :fill="shade(cb.z, 1)" stroke="#141731" stroke-width="1" />
        <polygon :points="face(cb, 'x')" :fill="shade(cb.z, 0.72)" stroke="#141731" stroke-width="1" />
        <polygon :points="face(cb, 'y')" :fill="shade(cb.z, 0.52)" stroke="#141731" stroke-width="1" />
      </g>
      <!-- предни ръбове -->
      <g stroke="#fff" stroke-opacity=".7" fill="none" stroke-width="1.5">
        <path :d="`M${q(a, 0, 0)} L${q(a, b, 0)} L${q(0, b, 0)} M${q(a, b, 0)} L${q(a, b, c)} M${q(a, 0, 0)} L${q(a, 0, c)} M${q(0, b, 0)} L${q(0, b, c)} M${q(0, 0, c)} L${q(a, 0, c)} L${q(a, b, c)} L${q(0, b, c)} Z`" />
      </g>
      <text :x="(P(a / 2, b, 0).x) - 16" :y="P(a / 2, b, 0).y + 30" class="dim" style="fill:#f5c451">a = {{ a }}</text>
      <text :x="P(a, b / 2, 0).x + 14" :y="P(a, b / 2, 0).y + 30" class="dim" style="fill:#3dd6c6">b = {{ b }}</text>
      <text :x="P(a, 0, c / 2).x + 14" :y="P(a, 0, c / 2).y" class="dim" style="fill:#ff8fa0">c = {{ c }}</text>
    </svg>
    <template #controls>
      <div class="row justify-center q-mb-md">
        <div class="readout formula" style="font-size:1.3rem">
          V = a · b · c = {{ a }} · {{ b }} · {{ c }} = <span class="text-positive">{{ a * b * c }}</span>
          <span class="text-faint q-ml-md" style="font-size:1rem">{{ $t('sims.volume.cubes', { n: k }) }}</span>
        </div>
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">a <b>{{ a }}</b></div><q-slider v-model="a" :min="1" :max="6" markers color="primary" :disable="busy" @update:model-value="k = 0" /></div>
        <div class="ctl"><div class="ctl-label">b <b style="color:#3dd6c6">{{ b }}</b></div><q-slider v-model="b" :min="1" :max="6" markers color="accent" :disable="busy" @update:model-value="k = 0" /></div>
        <div class="ctl"><div class="ctl-label">c <b style="color:#ff8fa0">{{ c }}</b></div><q-slider v-model="c" :min="1" :max="6" markers color="pink-3" :disable="busy" @update:model-value="k = 0" /></div>
        <q-btn unelevated rounded color="primary" text-color="dark" no-caps icon="deployed_code" :label="$t('sims.volume.fill')" :disable="busy" @click="fill" />
        <q-btn outline rounded color="grey-4" no-caps icon="layers" :label="$t('sims.volume.layer')" :disable="busy || k >= a * b * c" @click="layer" />
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed } from 'vue'
import SimFrame from 'components/ui/SimFrame.vue'
import { sleep } from 'src/composables/svg'

const S = 30; const CX = 320; const CY = 250
const P = (x, y, z) => ({ x: CX + (x - y) * S * 0.866, y: CY + (x + y) * S * 0.5 - z * S })
const q = (x, y, z) => { const p = P(x, y, z); return `${p.x.toFixed(1)},${p.y.toFixed(1)}` }
const a = ref(4); const b = ref(3); const c = ref(3); const k = ref(0); const busy = ref(false)
const COLORS = ['#f5c451', '#ffb86b', '#ff8fa0', '#9d8cff', '#62b6ff', '#3dd6c6']
function shade (z, f) {
  const hex = COLORS[z % COLORS.length]; const n = parseInt(hex.slice(1), 16)
  const r = Math.round(((n >> 16) & 255) * f); const g = Math.round(((n >> 8) & 255) * f); const bl = Math.round((n & 255) * f)
  return `rgb(${r},${g},${bl})`
}
const visible = computed(() => {
  const out = []
  for (let z = 0; z < c.value; z++) for (let y = 0; y < b.value; y++) for (let x = 0; x < a.value; x++) {
    const idx = z * a.value * b.value + y * a.value + x
    if (idx < k.value) out.push({ x, y, z, key: `${x}-${y}-${z}` })
  }
  return out.sort((p, r) => (p.x + p.y + p.z) - (r.x + r.y + r.z) || p.z - r.z)
})
function face ({ x, y, z }, f) {
  if (f === 'top') return [q(x, y, z + 1), q(x + 1, y, z + 1), q(x + 1, y + 1, z + 1), q(x, y + 1, z + 1)].join(' ')
  if (f === 'x') return [q(x + 1, y, z), q(x + 1, y + 1, z), q(x + 1, y + 1, z + 1), q(x + 1, y, z + 1)].join(' ')
  return [q(x, y + 1, z), q(x + 1, y + 1, z), q(x + 1, y + 1, z + 1), q(x, y + 1, z + 1)].join(' ')
}
async function fill () {
  busy.value = true; k.value = 0
  const N = a.value * b.value * c.value; const dt = Math.max(8, 2600 / N)
  for (let i = 1; i <= N; i++) { k.value = i; await sleep(dt) }
  busy.value = false
}
async function layer () {
  busy.value = true
  const base = a.value * b.value; const target = Math.min(a.value * b.value * c.value, (Math.floor(k.value / base) + 1) * base)
  while (k.value < target) { k.value++; await sleep(Math.max(10, 600 / base)) }
  busy.value = false
}
function reset () { a.value = 4; b.value = 3; c.value = 3; k.value = 0 }
</script>

<style scoped>
.cube { animation: drop .35s var(--ease-out) both; }
.dim { font-family: 'Philosopher', serif; font-size: 18px; font-weight: 700; }
@keyframes drop { from { transform: translateY(-40px); opacity: 0 } to { transform: none; opacity: 1 } }
</style>
