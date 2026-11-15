<template>
  <SimFrame :title="$t('sims.solution.title')" :hint="$t('sims.solution.hint')" @reset="reset">
    <svg viewBox="0 0 760 420" class="sim-svg">
      <rect :x="BX" :y="waterTop" :width="BW" :height="BOT - waterTop" fill="#62b6ff" fill-opacity=".28" />
      <path :d="`M${BX - 6} 90 V${BOT} Q${BX - 6} ${BOT + 8} ${BX + 4} ${BOT + 8} H${BX + BW - 4} Q${BX + BW + 6} ${BOT + 8} ${BX + BW + 6} ${BOT} V90`" fill="none" stroke="#cfe8ff" stroke-width="4" />
      <circle v-for="(d, i) in ions" :key="'i' + i" :cx="d.x" :cy="d.y" :r="3.2" :fill="sub.ion[i % 2]" />
      <g v-for="(c, i) in pile" :key="'c' + i" class="cry"><rect :x="c.x" :y="c.y" width="12" height="12" rx="2" fill="#fff" fill-opacity=".9" stroke="#a9a6d6" /></g>
      <g v-for="f in falling" :key="f.id"><rect :x="f.x" :y="f.y" width="10" height="10" rx="2" fill="#fff" /></g>
      <!-- мерки -->
      <g transform="translate(540, 90)">
        <text class="lbl" y="0">{{ $t('sims.solution.water') }}: {{ water }} g</text>
        <text class="lbl" y="28">{{ $t('sims.solution.added') }}: {{ added }} g</text>
        <text class="lbl" y="56" style="fill:#5be39b">{{ $t('sims.solution.dissolved') }}: {{ nf(dissolved) }} g</text>
        <text class="lbl" y="84" style="fill:#ffb86b">{{ $t('sims.solution.limit') }}: {{ nf(limit) }} g</text>
        <rect y="110" width="190" height="16" rx="8" fill="rgba(255,255,255,.08)" />
        <rect y="110" :width="Math.min(190, (dissolved / Math.max(1, limit)) * 190)" height="16" rx="8" :fill="saturated ? '#ff8fa0' : '#5be39b'" class="bar" />
        <text y="146" class="small">{{ saturated ? $t('sims.solution.saturated') : $t('sims.solution.unsaturated') }}</text>
      </g>
    </svg>
    <template #controls>
      <div class="row justify-center q-mb-md">
        <div class="readout formula" style="font-size:1.2rem">w = m(в-во) / m(р-р) = {{ nf(dissolved) }} / {{ nf(dissolved + water) }} = <span class="text-positive">{{ nf((dissolved / (dissolved + water)) * 100) }}%</span></div>
      </div>
      <div class="sim-controls">
        <q-btn-toggle v-model="si" rounded unelevated no-caps toggle-color="primary" toggle-text-color="dark" color="dark" text-color="grey-4" :options="SUBS.map((s, i) => ({ label: s.label, value: i }))" @update:model-value="reset(true)" />
        <q-btn unelevated rounded color="primary" text-color="dark" no-caps icon="add" :label="$t('sims.solution.spoon')" :disable="added >= 200" @click="spoon" />
        <div class="ctl"><div class="ctl-label">{{ $t('sims.solution.water') }} <b>{{ water }} g</b></div><q-slider v-model="water" :min="50" :max="200" :step="10" color="info" /></div>
        <div class="ctl"><div class="ctl-label">{{ $t('sims.solution.temp') }} <b>{{ temp }} °C</b></div><q-slider v-model="temp" :min="0" :max="100" :step="5" color="warning" /></div>
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'

const { locale } = useI18n()
const nf = v => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 1 }).format(v)
// разтворимост в g на 100 g вода
const SUBS = [
  { label: 'NaCl', ion: ['#b06cff', '#3ddc5a'], sol: T => 35.7 + 0.035 * T },
  { label: 'KNO₃', ion: ['#ffd23d', '#4d7bff'], sol: T => { const P = [[0, 13.3], [20, 31.6], [40, 63.9], [60, 110], [80, 169], [100, 246]]; for (let i = 1; i < P.length; i++) if (T <= P[i][0]) { const [a, b] = [P[i - 1], P[i]]; return a[1] + ((b[1] - a[1]) * (T - a[0])) / (b[0] - a[0]) } return 246 } }
]
const BX = 200; const BW = 320; const BOT = 390
const si = ref(0); const water = ref(100); const temp = ref(20); const added = ref(0)
const sub = computed(() => SUBS[si.value])
const limit = computed(() => (sub.value.sol(temp.value) * water.value) / 100)
const dissolved = computed(() => Math.min(added.value, limit.value))
const saturated = computed(() => added.value >= limit.value - 1e-9 && added.value > 0)
const waterTop = computed(() => BOT - water.value * 1.3)
const pile = computed(() => {
  const n = Math.min(60, Math.ceil((added.value - dissolved.value) / 2)); const out = []
  for (let i = 0; i < n; i++) { const row = Math.floor(i / 16); out.push({ x: BX + 40 + (i % 16) * 15 + (row % 2) * 7, y: BOT - 14 - row * 13 }) }
  return out
})
const ions = ref([]); const falling = ref([])
let raf = 0; let uid = 0
function spoon () { added.value += 5; for (let k = 0; k < 4; k++) falling.value.push({ id: ++uid, x: BX + BW / 2 - 30 + Math.random() * 60, y: 60 - k * 12, vy: 1 }) }
function loop () {
  const want = Math.min(160, Math.round(dissolved.value * 1.4))
  const I = ions.value
  while (I.length < want) I.push({ x: BX + BW / 2 + (Math.random() - 0.5) * 60, y: BOT - 20, vx: 0, vy: 0 })
  if (I.length > want) I.length = want
  const top = waterTop.value + 6
  I.forEach(d => {
    d.vx += (Math.random() - 0.5) * 0.5; d.vy += (Math.random() - 0.5) * 0.5; d.vx *= 0.94; d.vy *= 0.94
    d.x += d.vx; d.y += d.vy
    if (d.x < BX + 4) d.x = BX + 4; if (d.x > BX + BW - 4) d.x = BX + BW - 4
    if (d.y < top) d.y = top; if (d.y > BOT - 4) d.y = BOT - 4
  })
  falling.value = falling.value.filter(f => { f.vy += 0.25; f.y += f.vy; return f.y < BOT - 20 })
  ions.value = [...I]
  raf = requestAnimationFrame(loop)
}
function reset (keep) { added.value = 0; ions.value = []; falling.value = []; if (keep !== true) { si.value = 0; water.value = 100; temp.value = 20 } }
onMounted(() => { raf = requestAnimationFrame(loop) })
onBeforeUnmount(() => cancelAnimationFrame(raf))
</script>

<style scoped>
.lbl { font-size: 14px; font-weight: 800; }
.small { font-size: 13px; fill: #a9a6d6; }
.bar { transition: width .4s; }
.cry { animation: popIn .4s var(--ease-spring) both; transform-box: fill-box; transform-origin: center; }
</style>
