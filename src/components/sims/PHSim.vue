<template>
  <SimFrame :title="$t('sims.ph.title')" :hint="$t('sims.ph.hint')" @reset="reset">
    <svg viewBox="0 0 760 445" class="sim-svg">
      <!-- бюрета -->
      <rect x="148" y="20" width="24" height="190" rx="4" fill="rgba(255,255,255,.05)" stroke="#a9a6d6" />
      <rect x="150" :y="22 + (V / 100) * 186" width="20" :height="186 - (V / 100) * 186" fill="#62b6ff" fill-opacity=".5" />
      <path d="M156 210 h8 l-2 22 h-4 z" fill="#a9a6d6" />
      <text x="180" y="40" class="ax">NaOH 0,1 mol/l</text>
      <circle v-for="d in drops" :key="d.id" cx="160" :cy="d.y" r="4" fill="#62b6ff" />
      <!-- колба -->
      <path :d="`M100 270 V384 Q100 396 112 396 H208 Q220 396 220 384 V270`" fill="none" stroke="#cfe8ff" stroke-width="3" />
      <rect x="102" :y="liqTop" width="116" :height="394 - liqTop" rx="8" :fill="color" class="liq" />
      <text x="160" y="414" text-anchor="middle" class="ax">HCl 0,1 mol/l · 50 ml</text>
      <!-- графика -->
      <g transform="translate(300, 20)">
        <rect width="430" height="300" fill="rgba(255,255,255,.02)" />
        <line x1="0" y1="300" x2="430" y2="300" stroke="#a9a6d6" /><line x1="0" y1="0" x2="0" y2="300" stroke="#a9a6d6" />
        <line x1="0" :y1="py(7)" x2="430" :y2="py(7)" stroke="#5be39b" stroke-dasharray="4 5" stroke-opacity=".5" />
        <line :x1="vx(50)" y1="0" :x2="vx(50)" y2="300" stroke="#ffb86b" stroke-dasharray="4 5" stroke-opacity=".5" />
        <text v-for="k in [0, 7, 14]" :key="k" x="-6" :y="py(k) + 4" text-anchor="end" class="ax">{{ k }}</text>
        <text v-for="k in [0, 25, 50, 75, 100]" :key="'v' + k" :x="vx(k)" y="316" text-anchor="middle" class="ax">{{ k }}</text>
        <text x="430" y="332" text-anchor="end" class="ax">V(NaOH), ml</text><text x="6" y="12" class="ax">pH</text>
        <polyline :points="pts.map(p => `${vx(p[0])},${py(p[1])}`).join(' ')" fill="none" stroke="#fff" stroke-width="3" />
        <circle :cx="vx(V)" :cy="py(pH)" r="7" :fill="color" stroke="#fff" stroke-width="2" />
      </g>
      <!-- скала -->
      <g transform="translate(300, 370)">
        <rect v-for="k in 14" :key="'s' + k" :x="(k - 1) * 30.7" y="0" width="30.7" height="16" :fill="univ(k - 0.5)" />
        <polygon :points="`${pH * 30.7},-4 ${pH * 30.7 - 7},-14 ${pH * 30.7 + 7},-14`" fill="#fff" class="ptr" />
        <!-- вещества от бита -->
        <g v-for="(s, i) in ITEMS" :key="s.k" style="cursor: pointer" @click="sel = i">
          <circle :cx="s.ph * 30.7" cy="25" :r="sel === i ? 5 : 3.2" :fill="sel === i ? '#fff' : univ(s.ph)" stroke="#141731" />
        </g>
        <text v-if="sel >= 0" :x="Math.max(40, Math.min(390, ITEMS[sel].ph * 30.7))" y="66" text-anchor="middle" class="ax" style="fill:#fff;font-weight:800">{{ $t('sims.ph.items.' + ITEMS[sel].k) }} ≈ {{ nf(ITEMS[sel].ph) }}</text>
        <text x="0" y="44" class="ax">{{ $t('sims.ph.acid') }}</text><text x="215" y="44" text-anchor="middle" class="ax">{{ $t('sims.ph.neutral') }}</text><text x="430" y="44" text-anchor="end" class="ax">{{ $t('sims.ph.base') }}</text>
      </g>
    </svg>
    <template #controls>
      <div class="row justify-center q-gutter-md q-mb-md">
        <div class="readout formula" style="font-size:1.3rem">pH = {{ nf(pH) }}</div>
        <div class="readout">{{ pH < 6.9 ? $t('sims.ph.acidic') : pH > 7.1 ? $t('sims.ph.basic') : $t('sims.ph.neutralSol') }}</div>
        <div class="readout formula" style="font-size:1rem">HCl + NaOH → NaCl + H₂O</div>
      </div>
      <div class="sim-controls">
        <q-btn unelevated rounded color="info" text-color="dark" no-caps label="+1 ml" :disable="V >= 100" @click="add(1)" />
        <q-btn unelevated rounded color="info" text-color="dark" no-caps label="+5 ml" :disable="V >= 100" @click="add(5)" />
        <q-btn outline rounded color="grey-4" no-caps :icon="auto ? 'pause' : 'water_drop'" :label="$t('sims.ph.drip')" @click="toggle" />
        <q-select v-model="sel" dense outlined dark emit-value map-options options-dense color="primary" style="min-width: 220px" :label="$t('sims.ph.everyday')"
          :options="ITEMS.map((s, i) => ({ label: `${$t('sims.ph.items.' + s.k)}, pH ${nf(s.ph)}`, value: i }))" />
        <q-btn-toggle v-model="ind" rounded unelevated no-caps toggle-color="primary" toggle-text-color="dark" color="dark" text-color="grey-4"
          :options="[{ label: $t('sims.ph.universal'), value: 'u' }, { label: $t('sims.ph.phenol'), value: 'p' }]" />
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import { sfx } from 'src/composables/sound'

const { locale } = useI18n()
const nf = v => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 2 }).format(v)
const V = ref(0); const ind = ref('u'); const auto = ref(false); const drops = ref([]); const pts = ref([[0, 1]])
function phAt (v) {
  const acid = 5; const base = 0.1 * v; const vol = 50 + v
  if (Math.abs(acid - base) < 1e-9) return 7
  return acid > base ? -Math.log10((acid - base) / vol) : 14 + Math.log10((base - acid) / vol)
}
const pH = computed(() => phAt(V.value))
// pH на вещества от бита (приблизително)
const ITEMS = [
  { k: 'battery', ph: 0.5 }, { k: 'stomach', ph: 1.5 }, { k: 'lemon', ph: 2.2 }, { k: 'cola', ph: 2.5 }, { k: 'vinegar', ph: 2.9 },
  { k: 'orange', ph: 3.5 }, { k: 'tomato', ph: 4.3 }, { k: 'coffee', ph: 5 }, { k: 'rain', ph: 5.6 }, { k: 'milk', ph: 6.6 },
  { k: 'water', ph: 7 }, { k: 'blood', ph: 7.4 }, { k: 'sea', ph: 8.1 }, { k: 'soda', ph: 8.3 }, { k: 'toothpaste', ph: 9 },
  { k: 'soap', ph: 10 }, { k: 'ammonia', ph: 11.5 }, { k: 'bleach', ph: 12.5 }, { k: 'drain', ph: 13.8 }
]
const sel = ref(2)
const STOPS = [[0, [215, 38, 61]], [3, [244, 96, 54]], [5, [246, 201, 14]], [7, [61, 214, 92]], [9, [46, 134, 222]], [11, [95, 39, 205]], [14, [142, 68, 173]]]
function univ (p) {
  for (let i = 1; i < STOPS.length; i++) if (p <= STOPS[i][0]) { const [a, ca] = STOPS[i - 1]; const [b, cb] = STOPS[i]; const k = (p - a) / (b - a); return `rgb(${ca.map((c, j) => Math.round(c + (cb[j] - c) * k)).join(',')})` }
  return 'rgb(142,68,173)'
}
const color = computed(() => {
  if (ind.value === 'u') return univ(pH.value)
  const k = Math.max(0, Math.min(1, (pH.value - 8.2) / 1.8))
  return `rgba(255,79,163,${0.12 + k * 0.75})`
})
const liqTop = computed(() => 394 - (50 + V.value) * 0.7)
const vx = v => (v / 100) * 430
const py = p => 300 - (p / 14) * 300
let uid = 0; let timer = 0
function add (ml) {
  for (let k = 0; k < Math.min(ml, 5); k++) setTimeout(() => drop(), k * 90)
  setTimeout(() => {
    const steps = ml * 4
    for (let s = 1; s <= steps; s++) { const v = Math.min(100, V.value + ml / steps); V.value = v; pts.value.push([v, phAt(v)]) }
  }, 250)
}
function drop () {
  const d = { id: ++uid, y: 236 }; drops.value.push(d); setTimeout(() => sfx('bubble'), 300)
  const fall = () => { d.y += 6; drops.value = [...drops.value]; if (d.y < liqTop.value) requestAnimationFrame(fall); else drops.value = drops.value.filter(x => x !== d) }
  requestAnimationFrame(fall)
}
function toggle () {
  auto.value = !auto.value
  const tick = () => { if (!auto.value || V.value >= 100) { auto.value = false; return } add(V.value > 44 && V.value < 56 ? 0.25 : 1); timer = setTimeout(tick, 280) }
  if (auto.value) tick()
}
function reset () { auto.value = false; clearTimeout(timer); V.value = 0; pts.value = [[0, 1]]; drops.value = [] }
onBeforeUnmount(() => { auto.value = false; clearTimeout(timer) })
</script>

<style scoped>
.ax { font-size: 12px; fill: #a9a6d6; }
.liq { transition: fill .5s, y .3s, height .3s; }
.ptr { transition: all .4s var(--ease-out); }
</style>
