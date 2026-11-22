<template>
  <SimFrame :title="$t('sims.meissner.title')" :hint="$t('sims.meissner.hint')" @reset="reset">
    <svg viewBox="0 0 700 420" class="sim-svg">
      <defs>
        <linearGradient id="ms-disc" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" :stop-color="sc ? '#8fd3ff' : '#9a9cb8'" /><stop offset="1" :stop-color="sc ? '#2b5d8f' : '#4a4c66'" />
        </linearGradient>
      </defs>
      <!-- полеви линии -->
      <path v-for="(d, i) in lines" :key="i" :d="d" fill="none" stroke="#c58cff" stroke-opacity=".55" stroke-width="1.5" />
      <!-- пара от течния азот / хелий -->
      <g v-if="T < 100" class="mist">
        <ellipse v-for="k in 7" :key="k" :cx="200 + k * 40" :cy="318 + (k % 2) * 6" :rx="40" ry="10" fill="#e9f6ff" :fill-opacity="0.05 + (100 - T) / 1400" />
      </g>
      <!-- свръхпроводникът -->
      <ellipse cx="350" :cy="PLANE + 22" rx="190" ry="16" fill="#1b1e40" />
      <rect x="160" :y="PLANE" width="380" height="22" rx="6" fill="url(#ms-disc)" />
      <ellipse cx="350" :cy="PLANE" rx="190" ry="10" :fill="sc ? '#bfe8ff' : '#b8b9cf'" fill-opacity=".85" />
      <!-- токове по повърхността, които изтласкват полето -->
      <g v-if="sc">
        <path v-for="k in 3" :key="k" :d="`M${350 - 40 * k} ${PLANE} A${40 * k} ${4 * k} 0 1 0 ${350 + 40 * k} ${PLANE}`" fill="none" stroke="#ffe7a3" stroke-width="1.2" stroke-dasharray="5 6" class="flow" />
      </g>
      <!-- магнитът -->
      <g :transform="`translate(350 ${magY})`">
        <ellipse cx="0" :cy="PLANE - magY + 3" :rx="34 + gapPx * 0.1" :ry="5" fill="#000" :fill-opacity="0.35 - Math.min(0.25, gapPx / 300)" />
        <rect x="-30" y="-44" width="60" height="22" rx="4" fill="#ff6b81" />
        <rect x="-30" y="-22" width="60" height="22" rx="4" fill="#62b6ff" />
        <text x="0" y="-29" text-anchor="middle" class="lbl" style="fill:#141731">N</text>
        <text x="0" y="-7" text-anchor="middle" class="lbl" style="fill:#141731">S</text>
      </g>
      <!-- състояние -->
      <text x="16" y="30" class="lbl" :style="{ fill: sc ? '#7fe0a8' : '#ffb86b' }">{{ sc ? $t('sims.meissner.sc') : $t('sims.meissner.normal') }}</text>
      <text x="16" y="52" class="lbl small">{{ $t(`sims.meissner.m.${mat}`) }} · T<tspan baseline-shift="sub" font-size="9">c</tspan> = {{ MATS[mat].tc }} K</text>
      <!-- графика R(T) -->
      <g transform="translate(520 24)">
        <rect x="0" y="0" width="164" height="96" rx="8" fill="#0b0d22" fill-opacity=".7" />
        <text x="8" y="16" class="lbl small">{{ $t('sims.meissner.resistance') }}</text>
        <polyline :points="rCurve" fill="none" stroke="#ffb86b" stroke-width="1.8" />
        <line :x1="xT(MATS[mat].tc)" y1="22" :x2="xT(MATS[mat].tc)" y2="86" stroke="#7fe0a8" stroke-dasharray="3 3" />
        <circle :cx="xT(T)" :cy="yRT(T)" r="4.5" fill="#ffe7a3" />
        <text x="8" y="92" class="lbl tiny">0 K</text><text x="156" y="92" text-anchor="end" class="lbl tiny">300 K</text>
      </g>
    </svg>
    <template #controls>
      <div class="row justify-center q-gutter-md q-mb-md">
        <div class="readout">T = <b>{{ fx(T, T < 20 ? 1 : 0) }} K ≈ {{ Math.round(T - 273.15) }} °C</b></div>
        <div class="readout">{{ $t('sims.meissner.resistanceShort') }}: <b>{{ sc ? '0 Ω' : fx(r(T) * 10, 1) + ' mΩ' }}</b></div>
        <div class="readout">{{ $t('sims.meissner.height') }}: <b>{{ fx(gapPx / 10, 1) }} mm</b></div>
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">{{ $t('sims.meissner.material') }}</div>
          <q-btn-toggle v-model="mat" dense rounded unelevated no-caps toggle-color="primary" toggle-text-color="dark" color="grey-10" text-color="grey-4"
            :options="Object.keys(MATS).map(k => ({ label: MATS[k].f, value: k }))" />
        </div>
        <div class="ctl"><div class="ctl-label">{{ $t('sims.meissner.temp') }} <b>{{ fx(T, T < 20 ? 1 : 0) }} K</b></div><q-slider v-model="u" :min="0" :max="100" :step="0.5" color="light-blue-3" /></div>
        <div class="row q-gutter-sm">
          <q-btn rounded outline no-caps size="sm" color="orange-3" icon="wb_sunny" :label="$t('sims.meissner.room')" @click="setT(293)" />
          <q-btn rounded outline no-caps size="sm" color="light-blue-3" icon="water_drop" :label="$t('sims.meissner.n2')" @click="setT(77)" />
          <q-btn rounded outline no-caps size="sm" color="cyan-2" icon="ac_unit" :label="$t('sims.meissner.he')" @click="setT(4.2)" />
        </div>
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { useNum } from 'src/composables/num'
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import SimFrame from 'components/ui/SimFrame.vue'
import { sfx } from 'src/composables/sound'
import { useReport } from 'src/composables/report'
const { fx } = useNum()

// Ефект на Майснер: под критичната температура свръхпроводникът изтласква магнитното поле от себе си.
// Полето отгоре се изчислява като поле на магнита + „огледален“ магнит с обратна посока под повърхността
// така никоя линия не прониква в свръхпроводника и магнитът левитира.
const MATS = {
  pb: { f: 'Pb', tc: 7.2 },
  nb: { f: 'Nb', tc: 9.3 },
  mgb2: { f: 'MgB₂', tc: 39 },
  ybco: { f: 'YBa₂Cu₃O₇', tc: 92 }
}
const PLANE = 300
const mat = ref('ybco'); const u = ref(100)
const T = computed(() => 2 * 150 ** (u.value / 100)) // 2 K … 300 K, логаритмична скала
const setT = k => { u.value = Math.max(0, Math.min(100, (100 * Math.log(k / 2)) / Math.log(150))) }
const sc = computed(() => T.value < MATS[mat.value].tc)
const r = t => (t < MATS[mat.value].tc ? 0 : 0.2 + t / 60)
const xT = t => 8 + (Math.min(t, 300) / 300) * 148
const yRT = t => 82 - r(t) * 10
const rCurve = computed(() => { const p = []; for (let t = 0; t <= 300; t += 2) p.push(`${xT(t).toFixed(1)},${yRT(t).toFixed(1)}`); const tc = MATS[mat.value].tc; p.splice(Math.ceil(tc / 2), 0, `${xT(tc)},${yRT(0)}`, `${xT(tc)},${yRT(tc + 0.01)}`); return p.join(' ') })

// височина на магнита над повърхността (пиксели): плавно „пружинира“ към целта
const gapPx = ref(0); let vel = 0
const target = computed(() => (sc.value ? 70 : 0))
const magY = computed(() => PLANE - 2 - gapPx.value)
const floated = ref(false); const dropped = ref(false)
watch(sc, (now, was) => {
  if (now) { floated.value = true; sfx('crystal') } else if (was && gapPx.value > 20) { dropped.value = true; sfx('land') }
})

// диполно поле (3D дипол, сечение в равнината); при свръхпроводимост се добавя огледален дипол
function field (x, y, my) {
  const dip = (cx, cy, m) => {
    const dx = x - cx; const dy = cy - y; const r2 = dx * dx + dy * dy; const r = Math.sqrt(r2); if (r < 1) return [0, 0]
    const mr = (m * dy) / r; const k = 1 / (r2 * r)
    return [k * (3 * mr * (dx / r)), -k * (3 * mr * (dy / r) - m)] // екранни координати: y надолу
  }
  const a = dip(350, my, 1)
  if (!sc.value) return a
  const b = dip(350, 2 * PLANE - my, -1)
  return [a[0] + b[0], a[1] + b[1]]
}
const lines = ref([])
function trace () {
  const my = magY.value - 22; const out = []
  for (const side of [-1, 1]) {
    for (const deg of [12, 24, 36, 50, 64, 78]) {
      const a = (deg * Math.PI) / 180
      let x = 350 + side * 20 * Math.sin(a); let y = my - 20 * Math.cos(a); let d = `M${x.toFixed(1)} ${y.toFixed(1)}`
      for (let i = 0; i < 900; i++) {
        const [bx, by] = field(x, y, my); const m = Math.hypot(bx, by); if (!m) break
        x += (bx / m) * 3; y += (by / m) * 3
        if (i % 2) d += `L${x.toFixed(1)} ${y.toFixed(1)}`
        if (x < -20 || x > 720 || y < -20 || y > 440) break
        if (sc.value && y > PLANE - 3) y = PLANE - 3 // полето не влиза, линията се плъзга по повърхността
        if (i > 10 && Math.hypot(x - 350, y - my) < 18) break
      }
      out.push(d)
    }
  }
  lines.value = out
}
let raf = 0; let last = 0
function frame (now) {
  const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now
  const acc = (target.value - gapPx.value) * 30 - vel * 6
  vel += acc * dt; gapPx.value = Math.max(0, gapPx.value + vel * dt)
  if (gapPx.value === 0 && vel < 0) vel = 0
  if (sc.value && Math.abs(vel) < 2) gapPx.value += Math.sin(now / 600) * 0.06 // леко полюшване
  trace()
  raf = requestAnimationFrame(frame)
}
onMounted(() => { raf = requestAnimationFrame(frame) })
onBeforeUnmount(() => cancelAnimationFrame(raf))
function reset () { mat.value = 'ybco'; u.value = 100; floated.value = false; dropped.value = false }
useReport('MeissnerSim', () => ({ sc: sc.value, mat: mat.value, T: T.value, floated: floated.value, dropped: dropped.value }))
</script>

<style scoped>
.small { font-size: 12px; }
.tiny { font-size: 9px; }
.flow { animation: flow 1.2s linear infinite; }
@keyframes flow { to { stroke-dashoffset: -22; } }
.mist ellipse { animation: mist 3s ease-in-out infinite alternate; }
@keyframes mist { to { transform: translateY(-6px); } }
@media (prefers-reduced-motion: reduce) { .flow, .mist ellipse { animation: none; } }
</style>
