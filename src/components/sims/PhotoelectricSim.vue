<template>
  <SimFrame :title="$t('sims.photo.title')" :hint="$t('sims.photo.hint')" @reset="reset">
    <svg viewBox="0 0 760 400" class="sim-svg">
      <!-- лампа -->
      <g transform="translate(70, 70)">
        <circle r="30" :fill="col" fill-opacity=".85" /><circle r="44" :fill="col" fill-opacity=".15" />
        <rect x="-12" y="30" width="24" height="18" rx="3" fill="#555a8a" />
      </g>
      <path d="M100 80 L300 170 L300 300 L100 100 Z" :fill="col" :fill-opacity="0.05 + I / 600" />
      <!-- фотони -->
      <g v-for="(p, i) in photons" :key="'f' + i" :transform="`translate(${p.x}, ${p.y}) rotate(${p.a})`">
        <path :d="wig" fill="none" :stroke="col" stroke-width="2.5" />
      </g>
      <!-- метална плоча -->
      <rect x="300" y="150" width="22" height="170" rx="4" :fill="metal.col" />
      <text x="311" y="342" text-anchor="middle" class="lbl">{{ $t('sims.photo.metals.' + metal.k) }}</text>
      <!-- колектор, източник на задържащо напрежение и амперметър -->
      <rect x="452" y="150" width="10" height="170" rx="3" fill="#8f9bb0" />
      <path d="M311 320 V372 H360 M405 372 H457 V320" fill="none" stroke="#a9a6d6" stroke-width="2" />
      <line x1="364" y1="360" x2="364" y2="384" stroke="#fff" stroke-width="3" /><line x1="372" y1="366" x2="372" y2="378" stroke="#fff" stroke-width="3" />
      <circle cx="390" cy="372" r="13" fill="#1b1f3f" stroke="#f5c451" stroke-width="2" /><text x="390" y="377" text-anchor="middle" class="em" style="fill:#f5c451">A</text>
      <text x="384" y="352" text-anchor="middle" class="tk">U = {{ nf(U) }} V</text>
      <text x="457" y="140" text-anchor="middle" class="tk">I = {{ current }} e⁻/s</text>
      <!-- електрони -->
      <circle v-for="(e, i) in electrons" :key="'e' + i" :cx="e.x" :cy="e.y" r="6" fill="#62b6ff" stroke="#fff" stroke-width="1.5" />
      <text v-for="(e, i) in electrons" :key="'m' + i" :x="e.x" :y="e.y + 4" text-anchor="middle" class="em">−</text>
      <!-- графика Ek(f) -->
      <g transform="translate(480, 40)">
        <rect width="260" height="230" rx="10" fill="#1b1f3f" stroke="#3a3f73" />
        <text x="10" y="20" class="tk">Eₖ, eV</text><text x="250" y="222" text-anchor="end" class="tk">f, 10¹⁵ Hz</text>
        <line x1="20" y1="200" x2="250" y2="200" stroke="#a9a6d6" stroke-opacity=".5" />
        <line :x1="gx(f0)" y1="200" :x2="gx(3)" :y2="gy(4.136 * 3 - metal.W)" stroke="#5be39b" stroke-width="2.5" />
        <text :x="gx(f0)" y="216" text-anchor="middle" class="tk" style="fill:#5be39b">f₀</text>
        <circle :cx="gx(f)" :cy="gy(Math.max(0, Ek))" r="7" :fill="Ek > 0 ? '#f5c451' : '#ff6b81'" stroke="#fff" stroke-width="2" />
      </g>
      <text x="610" y="300" text-anchor="middle" class="big" :style="{ fill: Ek > 0 ? '#5be39b' : '#ff6b81' }">{{ Ek > 0 ? $t('sims.photo.yes') : $t('sims.photo.no') }}</text>
    </svg>
    <template #controls>
      <div class="row justify-center q-gutter-md q-mb-md">
        <div class="readout formula" style="font-size:1.05rem">E = hf = 1240 / λ = {{ nf(E) }} eV</div>
        <div class="readout formula" style="font-size:1.05rem">Eₖ = hf − A = {{ nf(E) }} − {{ nf(metal.W) }} = <b class="q-ml-xs" :class="Ek > 0 ? 'text-positive' : 'text-negative'">{{ Ek > 0 ? nf(Ek) : '-' }}</b> eV</div>
      </div>
      <div class="row justify-center q-gutter-sm q-mb-md">
        <q-btn-toggle v-model="mi" rounded unelevated no-caps toggle-color="primary" toggle-text-color="dark" color="dark" :options="METALS.map((x, i) => ({ label: $t('sims.photo.metals.' + x.k) + ' (' + nf(x.W) + ' eV)', value: i }))" />
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label"><i class="sym">λ</i> <b>{{ lam }} nm</b></div><q-slider v-model="lam" :min="120" :max="750" :step="5" color="info" /></div>
        <div class="ctl"><div class="ctl-label">{{ $t('sims.photo.intensity') }} <b>{{ I }}%</b></div><q-slider v-model="I" :min="10" :max="100" :step="10" color="warning" /></div>
        <div class="ctl"><div class="ctl-label"><span>{{ $t('sims.photo.stop') }} <i class="sym">U</i></span> <b>{{ nf(U) }} V</b></div><q-slider v-model="U" :min="-1" :max="4" :step="0.1" color="negative" /></div>
        <div class="text-soft">{{ $t('sims.photo.note') }} {{ Ek > 0 ? $t('sims.photo.stopNote', { u: nf(Ek) }) : '' }}</div>
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'

const { locale } = useI18n()
const nf = v => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 2 }).format(v)
const METALS = [{ k: 'cs', W: 2.1, col: '#c9b26b' }, { k: 'na', W: 2.28, col: '#b9c2cf' }, { k: 'zn', W: 4.3, col: '#8f9bb0' }, { k: 'pt', W: 5.65, col: '#dfe4ec' }]
const mi = ref(1); const metal = computed(() => METALS[mi.value])
const lam = ref(400); const I = ref(60); const U = ref(0); const current = ref(0); let arrivals = []
const E = computed(() => 1240 / lam.value); const Ek = computed(() => E.value - metal.value.W)
const f = computed(() => E.value / 4.136); const f0 = computed(() => metal.value.W / 4.136) // 10¹⁵ Hz
const gx = v => 20 + (v / 3) * 230; const gy = v => 200 - (v / 6) * 180
function col0 (l) {
  if (l < 380) return '#b48cff'; if (l > 700) return '#ff3b3b'
  const st = [[380, [122, 0, 255]], [450, [0, 80, 255]], [500, [0, 208, 160]], [570, [232, 240, 0]], [620, [255, 136, 0]], [700, [255, 30, 30]]]
  for (let i = 1; i < st.length; i++) if (l <= st[i][0]) { const [a, ca] = st[i - 1]; const [b, cb] = st[i]; const k = (l - a) / (b - a); return `rgb(${ca.map((c, j) => Math.round(c + (cb[j] - c) * k)).join(',')})` }
  return '#fff'
}
const col = computed(() => col0(lam.value))
const wig = computed(() => { const k = Math.max(2.5, lam.value / 90); let d = 'M-14 0'; for (let x = -14; x <= 14; x += 2) d += ` L${x} ${(Math.sin(x / k) * 5).toFixed(1)}`; return d })
const photons = ref([]); const electrons = ref([])
let raf = 0; let last = 0; let acc = 0
function loop (now) {
  const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now
  acc += dt * I.value / 8
  while (acc > 1) { acc -= 1; const y = 160 + Math.random() * 150; photons.value.push({ x: 100, y: 90 + (y - 160) * 0.1, ty: y, a: 0 }) }
  const ph = []
  for (const p of photons.value) {
    const vx = 260 * dt; const t = (p.x - 100) / 200
    p.x += vx; p.y = 90 + (p.ty - 90) * t; p.a = Math.atan2(p.ty - 90, 200) * 180 / Math.PI
    if (p.x >= 300) { if (Ek.value > 0) electrons.value.push({ x: 326, y: p.y, e0: Ek.value * (0.35 + 0.65 * Math.sqrt(Math.random())), dir: 1, vy: (Math.random() - 0.5) * 30 }) } else ph.push(p)
  }
  photons.value = ph.slice(-60)
  // задържащо поле между плочата (x = 326) и колектора (x = 452): Eₖ(x) = E₀ − eU·(x − 326)/126
  const tNow = performance.now() / 1000
  electrons.value = electrons.value.filter(e => {
    const ek = e.e0 - U.value * (e.x - 326) / 126
    if (ek <= 0.01 && e.dir > 0) e.dir = -1
    e.x += e.dir * (30 + Math.sqrt(Math.max(0.02, ek)) * 120) * dt; e.y += e.vy * dt
    if (e.x >= 452) { arrivals.push(tNow); return false }
    return e.x > 320
  }).slice(-80)
  arrivals = arrivals.filter(a => tNow - a < 1)
  current.value = arrivals.length
  raf = requestAnimationFrame(loop)
}
function reset () { mi.value = 1; lam.value = 400; I.value = 60; U.value = 0; photons.value = []; electrons.value = [] }
onMounted(() => { raf = requestAnimationFrame(loop) })
onBeforeUnmount(() => cancelAnimationFrame(raf))
</script>

<style scoped>.lbl { font-size: 14px; font-weight: 800; } .tk { font-size: 12px; fill: #a9a6d6; } .em { font-size: 11px; font-weight: 900; fill: #141731; pointer-events: none; } .big { font-size: 20px; font-weight: 900; }</style>
