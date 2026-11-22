<template>
  <SimFrame :title="$t('sims.placeValue.title')" :hint="$t('sims.placeValue.hint')" @reset="setN(0)">
    <svg viewBox="0 0 760 330" class="sim-svg">
      <g v-for="(c, i) in COLS" :key="c.key">
        <rect :x="c.x" y="44" :width="c.w" height="262" rx="14" :fill="c.color" fill-opacity=".06" :stroke="c.color" stroke-opacity=".25" />
        <text :x="c.x + c.w / 2" y="30" text-anchor="middle" class="hdr" :style="{ fill: c.color }">{{ $t('sims.placeValue.' + c.key) }} · {{ [h, t, u][i] }}</text>
      </g>
      <!-- стотици -->
      <g v-for="i in h" :key="'h' + i" class="blk" :style="{ transform: `translate(${flatPos(i - 1).x}px, ${flatPos(i - 1).y}px)` }">
        <rect width="72" height="72" fill="#f5c451" stroke="#141731" stroke-width="1.5" />
        <path :d="gridPath(72, 10)" stroke="#141731" stroke-opacity=".35" fill="none" />
      </g>
      <!-- десетици -->
      <g v-for="i in t" :key="'t' + i" class="blk" :style="{ transform: rodTransform(i - 1) }">
        <rect width="14" height="140" fill="#9d8cff" stroke="#141731" stroke-width="1.5" />
        <path :d="rodPath" stroke="#141731" stroke-opacity=".35" fill="none" />
      </g>
      <!-- единици -->
      <g v-for="i in u" :key="'u' + i" class="blk" :style="{ transform: cubeTransform(i - 1) }">
        <rect width="14" height="14" rx="2" fill="#3dd6c6" stroke="#141731" stroke-width="1.5" />
      </g>
    </svg>
    <template #controls>
      <div class="row justify-center q-mb-md">
        <div class="readout formula" style="font-size:1.5rem">
          <span class="big"><span style="color:#f5c451">{{ h }}</span><span style="color:#b8abff">{{ t }}</span><span style="color:#3dd6c6">{{ u }}</span></span>
          &nbsp;=&nbsp; <span style="color:#f5c451">{{ h }}·100</span> + <span style="color:#b8abff">{{ t }}·10</span> + <span style="color:#3dd6c6">{{ u }}</span>
        </div>
      </div>
      <!-- първи ред: +100, +10, +1, −1, −10, −100; втори ред: броене и случайно число -->
      <div class="row q-gutter-sm justify-center no-wrap pv-row">
        <q-btn v-for="b in [100, 10, 1]" :key="'p' + b" unelevated rounded :color="b === 1 ? 'accent' : b === 10 ? 'secondary' : 'primary'" text-color="dark" no-caps :label="'+' + b" :disable="busy || value + b > 999" class="pv-btn" @click="add(b)" />
        <q-btn v-for="b in [1, 10, 100]" :key="'m' + b" outline rounded :color="b === 1 ? 'accent' : b === 10 ? 'secondary' : 'primary'" no-caps :label="'−' + b" :disable="busy || value < b" class="pv-btn" @click="minus(b)" />
      </div>
      <div class="row q-gutter-sm justify-center q-mt-xs">
        <q-btn flat rounded color="primary" no-caps :icon="auto ? 'pause' : 'play_arrow'" :label="$t('sims.placeValue.count')" @click="toggleAuto" />
        <q-btn flat rounded color="grey-5" no-caps icon="casino" :label="$t('sims.placeValue.random')" :disable="busy" @click="setN(Math.floor(Math.random() * 1000))" />
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed, onBeforeUnmount } from 'vue'
import SimFrame from 'components/ui/SimFrame.vue'
import { sleep } from 'src/composables/svg'
import { sfx } from 'src/composables/sound'

const COLS = [
  { key: 'hundreds', x: 16, w: 284, color: '#f5c451' },
  { key: 'tens', x: 316, w: 214, color: '#9d8cff' },
  { key: 'units', x: 546, w: 198, color: '#3dd6c6' }
]
const h = ref(1); const t = ref(2); const u = ref(7)
const bundleU = ref(false); const bundleT = ref(false); const busy = ref(false); const auto = ref(false)
const value = computed(() => h.value * 100 + t.value * 10 + u.value)
let timer = 0

const flatPos = i => ({ x: 30 + (i % 3) * 88, y: 222 - Math.floor(i / 3) * 84 })
const rodX = i => 330 + i * 20
const rodTransform = i => {
  if (bundleT.value) { const p = flatPos(h.value); return `translate(${p.x + i * 7.2}px, ${p.y}px) scale(.514)` }
  return `translate(${rodX(i)}px, 154px)`
}
const cubeTransform = i => {
  if (bundleU.value) return `translate(${rodX(t.value)}px, ${154 + i * 14}px)`
  return `translate(${562 + (i % 5) * 34}px, ${276 - Math.floor(i / 5) * 34}px)`
}
const gridPath = (s, n) => { let d = ''; for (let k = 1; k < n; k++) { const v = (k * s) / n; d += `M${v} 0V${s}M0 ${v}H${s}` } return d }
const rodPath = Array.from({ length: 9 }, (_, k) => `M0 ${(k + 1) * 14}H14`).join('')

async function carry () {
  if (u.value === 10) { await sleep(250); bundleU.value = true; sfx('pop'); await sleep(650); bundleU.value = false; u.value = 0; t.value++ }
  if (t.value === 10) { await sleep(250); bundleT.value = true; sfx('ding'); await sleep(750); bundleT.value = false; t.value = 0; h.value++ }
}
async function add (b) {
  busy.value = true
  if (b === 1) u.value++; else if (b === 10) t.value++; else h.value++
  await carry(); busy.value = false
}
// изваждане на 1, 10 или 100 (със заемане от по-горния ред)
function minus (b = 1) {
  const n = value.value - b; if (n < 0) return
  h.value = Math.floor(n / 100); t.value = Math.floor(n / 10) % 10; u.value = n % 10
}
function setN (n) { stopAuto(); h.value = Math.floor(n / 100); t.value = Math.floor(n / 10) % 10; u.value = n % 10 }
function toggleAuto () {
  if (auto.value) { stopAuto(); return }
  auto.value = true
  const tick = async () => { if (!auto.value) return; if (value.value >= 999) { stopAuto(); return } if (!busy.value) await add(1); timer = setTimeout(tick, 380) }
  tick()
}
function stopAuto () { auto.value = false; clearTimeout(timer) }
onBeforeUnmount(stopAuto)
</script>

<style scoped>
.blk { transition: transform .6s var(--ease-spring); transform-origin: 0 0; animation: fadeIn .35s; }
.hdr { font-size: 15px; font-weight: 800; letter-spacing: .06em; text-transform: uppercase; }
.big { font-size: 2.2rem; letter-spacing: .05em; }
@keyframes fadeIn { from { opacity: 0 } to { opacity: 1 } }
@media (max-width: 599px) {
  .pv-row { margin-left: -4px; }
  .pv-row > * { margin-left: 4px !important; }
  .pv-btn { padding: 4px 8px; min-width: 0; font-size: .85rem; }
}
</style>
