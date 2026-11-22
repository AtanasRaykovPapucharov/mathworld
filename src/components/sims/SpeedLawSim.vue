<template>
  <SimFrame :title="$t('sims.speedlaw.title')" :hint="$t('sims.speedlaw.hint')" @reset="reset">
    <svg viewBox="0 0 700 420" class="sim-svg">
      <!-- пътят и капките -->
      <rect x="0" y="70" width="700" height="70" fill="#2a2e4a" />
      <line x1="0" y1="105" x2="700" y2="105" stroke="#f5c451" stroke-dasharray="18 14" stroke-width="2" opacity=".5" />
      <g v-for="m in 11" :key="'m' + m">
        <line :x1="X((m - 1) * 10)" y1="140" :x2="X((m - 1) * 10)" y2="148" stroke="#6f73b8" />
        <text :x="X((m - 1) * 10)" y="162" text-anchor="middle" class="lbl tiny">{{ (m - 1) * 10 }} m</text>
      </g>
      <g v-for="(d, i) in drops" :key="'d' + i">
        <circle :cx="X(d.x)" cy="128" r="5" fill="#ff6b81" />
        <text :x="X(d.x)" y="64" text-anchor="middle" class="lbl tiny">{{ i }} s</text>
      </g>
      <!-- колата -->
      <g :transform="`translate(${X(x)} 98)`">
        <rect x="-40" y="-14" width="44" height="22" rx="6" fill="#62b6ff" />
        <rect x="-30" y="-24" width="24" height="12" rx="4" fill="#9fd2ff" />
        <circle cx="-30" cy="9" r="6" fill="#141731" /><circle cx="-6" cy="9" r="6" fill="#141731" />
        <path d="M-40 -2 l-8 6 l8 2z" fill="#ff6b81" />
      </g>
      <!-- скоростомер -->
      <g transform="translate(90 290)">
        <path d="M-62 0 A62 62 0 0 1 62 0" fill="none" stroke="#3b3f78" stroke-width="10" />
        <path :d="arcTo(v / VMAX)" fill="none" stroke="#7fe0a8" stroke-width="10" />
        <line x1="0" y1="0" :x2="-56 * Math.cos(Math.PI * v / VMAX)" :y2="-56 * Math.sin(Math.PI * v / VMAX)" stroke="#ffe7a3" stroke-width="3" />
        <text y="28" text-anchor="middle" class="lbl">{{ fmt(v) }} m/s</text>
        <text y="46" text-anchor="middle" class="lbl tiny">t = {{ fmt(t) }} s</text>
      </g>
      <!-- графика v(t) -->
      <g transform="translate(220 196)">
        <rect x="0" y="0" width="460" height="200" rx="10" fill="#0b0d22" fill-opacity=".6" />
        <line x1="40" y1="170" x2="450" y2="170" stroke="#6f73b8" /><line x1="40" y1="10" x2="40" y2="170" stroke="#6f73b8" />
        <text x="446" y="188" text-anchor="end" class="lbl tiny">t, s</text><text x="8" y="16" class="lbl tiny">v, m/s</text>
        <text v-for="k in 6" :key="'tk' + k" :x="gx((k - 1) * 2)" y="184" text-anchor="middle" class="lbl tiny">{{ (k - 1) * 2 }}</text>
        <text v-for="k in 3" :key="'vk' + k" x="34" :y="gy((k - 1) * 10) + 4" text-anchor="end" class="lbl tiny">{{ (k - 1) * 10 }}</text>
        <!-- законът v = v₀ + a·t -->
        <line :x1="gx(0)" :y1="gy(v0)" :x2="gx(tEnd)" :y2="gy(Math.max(0, v0 + a * tEnd))" stroke="#f5c451" stroke-dasharray="6 5" />
        <!-- измерени средни скорости между капките -->
        <g v-for="(p, i) in measured" :key="'p' + i">
          <rect :x="gx(i)" :y="gy(p)" :width="gx(1) - gx(0)" :height="170 - gy(p)" fill="#62b6ff" fill-opacity=".25" stroke="#62b6ff" />
        </g>
        <circle :cx="gx(t)" :cy="gy(v)" r="5" fill="#ffe7a3" />
        <text x="250" y="24" text-anchor="middle" class="lbl" style="fill:#f5c451">v = {{ fmt(v0) }} m/s {{ a < 0 ? '−' : '+' }} {{ fmt(Math.abs(a)) }} m/s² · t</text>
      </g>
    </svg>
    <template #controls>
      <div class="row justify-center q-gutter-md q-mb-md">
        <div class="readout">{{ $t('sims.speedlaw.kind') }}: <b>{{ a === 0 ? $t('sims.speedlaw.uniform') : a > 0 ? $t('sims.speedlaw.accel') : $t('sims.speedlaw.decel') }}</b></div>
        <div v-if="gaps.length" class="readout">Δs: <b>{{ gaps.map(g => fmt(g)).join(' · ') }}</b> m</div>
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">v₀ <b>{{ v0 }} m/s</b></div><q-slider v-model="v0" :min="0" :max="15" color="primary" :disable="running" /></div>
        <div class="ctl"><div class="ctl-label">a <b>{{ fmt(a) }} m/s²</b></div><q-slider v-model="a" :min="-3" :max="3" :step="0.5" markers color="amber" :disable="running" /></div>
        <q-btn unelevated rounded no-caps color="primary" text-color="dark" :icon="running ? 'stop' : 'play_arrow'" :label="running ? $t('sims.speedlaw.stop') : $t('sims.speedlaw.go')" @click="running ? stop() : go()" />
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import { sfx } from 'src/composables/sound'
import { useReport } from 'src/composables/report'

// Закон за скоростта: v = v₀ + a·t. Колата пуска по една капка боя всяка секунда.
// Разстоянията между капките са средните скорости за всяка секунда: при равномерно движение са равни,
// при ускорително растат с по a метра всяка секунда.
const { locale } = useI18n()
const VMAX = 30
const v0 = ref(4); const a = ref(1.5)
const x = ref(0); const v = ref(4); const t = ref(0); const running = ref(false); const drops = ref([])
const runs = ref({ uniform: false, accel: false, brake: false })
const X = m => 30 + m * 6.4
const gx = s => 40 + (s / 10) * 400
const gy = vv => 170 - (Math.max(0, vv) / VMAX) * 160
const tEnd = computed(() => (a.value < 0 ? Math.min(10, v0.value / -a.value) : 10))
const fmt = n => { const s = Number.isInteger(n) ? String(n) : n.toFixed(1); return locale.value === 'en' ? s : s.replace('.', ',') }
const arcTo = f => { const k = Math.max(0, Math.min(1, f)); return `M-62 0 A62 62 0 0 1 ${-62 * Math.cos(Math.PI * k)} ${-62 * Math.sin(Math.PI * k)}` }
const gaps = computed(() => drops.value.slice(1).map((d, i) => d.x - drops.value[i].x))
const measured = computed(() => gaps.value) // за 1 s изминатият път е равен на средната скорост
let raf = 0; let last = 0
function go () {
  x.value = 0; t.value = 0; v.value = v0.value; drops.value = [{ x: 0 }]; running.value = true; last = 0; sfx('whoosh')
  raf = requestAnimationFrame(frame)
}
function stop () { running.value = false; cancelAnimationFrame(raf) }
function frame (now) {
  const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now
  const prevT = t.value
  t.value += dt
  v.value = Math.max(0, v0.value + a.value * t.value)
  // точна формула за пътя (с спиране, ако спирачката изчерпи скоростта)
  const tt = a.value < 0 ? Math.min(t.value, v0.value / -a.value) : t.value
  x.value = v0.value * tt + (a.value * tt * tt) / 2
  if (Math.floor(t.value) > Math.floor(prevT) && x.value <= 100) { drops.value = [...drops.value, { x: x.value }]; sfx('tick') }
  const stopped = a.value < 0 && v.value === 0 && t.value > v0.value / -a.value + 1
  if (x.value > 100 || t.value >= 10 || stopped || (v0.value === 0 && a.value <= 0)) {
    running.value = false
    if (a.value === 0 && v0.value > 0 && drops.value.length >= 3) runs.value.uniform = true
    if (a.value > 0 && v0.value === 0 && drops.value.length >= 3) runs.value.accel = true
    if (a.value < 0 && stopped) runs.value.brake = true
    return
  }
  raf = requestAnimationFrame(frame)
}
onBeforeUnmount(() => cancelAnimationFrame(raf))
function reset () { stop(); v0.value = 4; a.value = 1.5; x.value = 0; t.value = 0; v.value = 4; drops.value = [] }
useReport('SpeedLawSim', () => ({ ...runs.value }))
</script>

<style scoped>
.tiny { font-size: 10px; }
</style>
