<template>
  <SimFrame :title="$t('sims.bfield.title')" :hint="$t('sims.bfield.hint')" @reset="reset">
    <div class="row justify-center q-mb-sm">
      <q-btn-toggle v-model="mode" rounded unelevated no-caps toggle-color="primary" toggle-text-color="dark" color="grey-10" text-color="grey-4"
        :options="[{ label: $t('sims.bfield.wire'), value: 'wire', icon: 'radio_button_checked' }, { label: $t('sims.bfield.coil'), value: 'coil', icon: 'waves' }, { label: $t('sims.bfield.force'), value: 'force', icon: 'swipe_right' }]" />
    </div>

    <svg v-if="mode !== 'force'" viewBox="0 0 700 420" class="sim-svg no-pan" @pointerdown="grab" @pointermove="moveProbe" @pointerup="dragging = false" @pointercancel="dragging = false">
      <!-- компаси: сочат по посоката на B (+ земното поле, ако е включено) -->
      <g v-for="(c, i) in compasses" :key="i" :transform="`translate(${c.x} ${c.y}) rotate(${c.deg})`" :opacity="0.35 + 0.65 * c.k">
        <circle r="13" fill="#141731" stroke="#3b3f78" />
        <path d="M0 -11 L4 0 L-4 0Z" fill="#ff6b81" /><path d="M0 11 L4 0 L-4 0Z" fill="#c9cbe6" />
      </g>
      <!-- прав проводник, перпендикулярен на екрана -->
      <g v-if="mode === 'wire'">
        <circle v-for="r in [40, 70, 110, 160, 230]" :key="r" :cx="CX" :cy="CY" :r="r" fill="none" stroke="#c58cff" :stroke-opacity="I ? 0.45 : 0" stroke-dasharray="4 6" />
        <circle :cx="CX" :cy="CY" r="18" fill="#e0a060" stroke="#fff" stroke-width="2" />
        <circle v-if="I > 0" :cx="CX" :cy="CY" r="5" fill="#141731" />
        <path v-else-if="I < 0" :d="`M${CX - 8} ${CY - 8} L${CX + 8} ${CY + 8} M${CX + 8} ${CY - 8} L${CX - 8} ${CY + 8}`" stroke="#141731" stroke-width="3" />
        <text :x="CX" :y="CY + 40" text-anchor="middle" class="lbl small">{{ I > 0 ? $t('sims.bfield.out') : I < 0 ? $t('sims.bfield.in') : $t('sims.bfield.noI') }}</text>
      </g>
      <!-- соленоид (разрез): горните навивки ⊙, долните ⊗ -->
      <g v-else>
        <rect :x="CX - SL / 2" :y="CY - 52" :width="SL" height="104" fill="#e0a060" fill-opacity=".08" stroke="#e0a060" stroke-opacity=".4" />
        <g v-for="(tx, i) in turns" :key="i">
          <circle :cx="tx" :cy="CY - 52" r="7" fill="#e0a060" /><circle :cx="tx" :cy="CY + 52" r="7" fill="#e0a060" />
          <circle v-if="I" :cx="tx" :cy="I > 0 ? CY - 52 : CY + 52" r="2.4" fill="#141731" />
          <path v-if="I" :d="cross(tx, I > 0 ? CY + 52 : CY - 52)" stroke="#141731" stroke-width="1.6" />
        </g>
        <text v-if="I" :x="CX + (I > 0 ? 1 : -1) * (SL / 2 + 24)" :y="CY + 6" text-anchor="middle" class="lbl" style="fill:#ff6b81">N</text>
        <text v-if="I" :x="CX - (I > 0 ? 1 : -1) * (SL / 2 + 24)" :y="CY + 6" text-anchor="middle" class="lbl" style="fill:#c9cbe6">S</text>
      </g>
      <!-- сондата -->
      <g :transform="`translate(${probe.x} ${probe.y})`" class="probe">
        <circle r="10" fill="none" stroke="#7fe0a8" stroke-width="2.5" />
        <line v-if="vec" :x2="arrow.x" :y2="arrow.y" stroke="#7fe0a8" stroke-width="3" marker-end="url(#bf-ar)" />
        <rect x="14" y="-30" width="118" height="24" rx="8" fill="#0b0d22" fill-opacity=".85" />
        <text x="73" y="-13" text-anchor="middle" class="lbl small" style="fill:#7fe0a8">B = {{ fmtB(Bp.m) }}</text>
      </g>
      <defs><marker id="bf-ar" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L10 5 L0 10z" fill="#7fe0a8" /></marker></defs>
      <text x="14" y="24" class="lbl small">{{ mode === 'wire' ? 'B = μ₀·I / (2π·r)' : 'B = μ₀·N·I / ℓ' }}</text>
      <text v-if="earth" x="686" y="24" text-anchor="end" class="lbl small">↑ {{ $t('sims.bfield.north') }}</text>
    </svg>

    <!-- сила на Ампер: проводник-люлка между полюсите на магнит -->
    <svg v-else viewBox="0 0 700 420" class="sim-svg">
      <rect x="230" y="40" width="240" height="40" rx="6" fill="#62b6ff" /><text x="350" y="66" text-anchor="middle" class="lbl" style="fill:#141731">S</text>
      <rect x="230" y="320" width="240" height="40" rx="6" fill="#ff6b81" /><text x="350" y="346" text-anchor="middle" class="lbl" style="fill:#141731">N</text>
      <g v-for="k in 5" :key="k"><line :x1="250 + k * 33" y1="300" :x2="250 + k * 33" y2="96" stroke="#c58cff" stroke-opacity=".5" marker-end="url(#bf-ar3)" /></g>
      <defs><marker id="bf-ar3" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0 L10 5 L0 10z" fill="#c58cff" /></marker>
        <marker id="bf-ar2" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L10 5 L0 10z" fill="#7fe0a8" /></marker></defs>
      <!-- люлката (поглед отпред: проводникът е перпендикулярен на екрана, люлее се наляво-надясно) -->
      <line x1="350" y1="0" :x2="350 + 150 * Math.sin(swing)" :y2="150 * Math.cos(swing) + 50" stroke="#c9cbe6" stroke-width="2" />
      <g :transform="`translate(${350 + 150 * Math.sin(swing)} ${150 * Math.cos(swing) + 50 + 0})`">
        <circle r="14" fill="#e0a060" stroke="#fff" stroke-width="2" />
        <circle v-if="I > 0" r="4" fill="#141731" />
        <path v-else-if="I < 0" d="M-6 -6 L6 6 M6 -6 L-6 6" stroke="#141731" stroke-width="3" />
        <line v-if="vec && F !== 0" x1="0" y1="0" :x2="Math.sign(F) * Math.min(120, 20 + Math.abs(F) * 400)" y2="0" stroke="#7fe0a8" stroke-width="4" marker-end="url(#bf-ar2)" />
      </g>
      <text x="16" y="28" class="lbl">F = B · I · ℓ</text>
      <text x="16" y="52" class="lbl small">{{ fmt(Bm * 1000) }} mT · {{ fmt(Math.abs(I)) }} A · {{ fmt(ell * 100) }} cm = {{ fmt(Math.abs(F) * 1000) }} mN</text>
    </svg>

    <template #controls>
      <div class="row justify-center q-gutter-md q-mb-md">
        <div v-if="mode !== 'force'" class="readout">{{ $t('sims.bfield.dist') }}: <b>{{ fmt(Bp.r * 100) }} cm</b></div>
        <div v-if="mode === 'coil'" class="readout">{{ $t('sims.bfield.inside') }}: <b>{{ fmtB(Bin) }}</b></div>
        <div v-if="mode !== 'force'" class="readout">{{ $t('sims.bfield.earthB') }}: <b>50 μT</b></div>
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">{{ $t('sims.bfield.current') }} I <b>{{ fmt(I) }} A</b></div><q-slider v-model="I" :min="mode === 'coil' ? -5 : -20" :max="mode === 'coil' ? 5 : 20" :step="mode === 'coil' ? 0.5 : 1" color="amber" /></div>
        <div v-if="mode === 'coil'" class="ctl"><div class="ctl-label">{{ $t('sims.bfield.turns') }} N <b>{{ nTurns }}</b></div><q-slider v-model="nTurns" :min="2" :max="16" color="orange" /></div>
        <div v-if="mode === 'force'" class="ctl"><div class="ctl-label">B <b>{{ fmt(Bm * 1000) }} mT</b></div><q-slider v-model="Bm" :min="0" :max="0.3" :step="0.01" color="purple-3" /></div>
        <q-toggle v-if="mode !== 'force'" v-model="earth" color="light-blue-3" :label="$t('sims.bfield.earth')" />
        <q-btn outline rounded no-caps color="grey-4" icon="swap_vert" :label="$t('sims.bfield.flip')" @click="I = -I" />
      </div>
      <div class="row justify-center q-mt-sm"><VectorToggle /></div>
    </template>
  </SimFrame>
</template>

<script setup>
import VectorToggle from 'components/ui/VectorToggle.vue'
import { useVectors } from 'src/composables/vectors'
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import { useReport } from 'src/composables/report'
const vec = useVectors()

// Магнитна индукция B. Прав проводник: B = μ₀I/(2πr), линиите са окръжности (правило на дясната ръка).
// Соленоид (разрез): сбор от полетата на навивките, вътре почти еднородно, B ≈ μ₀·N·I/ℓ.
// Сила на Ампер: F = B·I·ℓ върху проводник в магнитно поле. Мащаб: 1 px = 1 mm.
const { locale } = useI18n()
const mode = ref('wire'); const I = ref(8); const earth = ref(true); const nTurns = ref(8); const Bm = ref(0.1)
const CX = 350; const CY = 210; const SL = 260; const MU = 4e-7 * Math.PI; const EARTH = 50e-6
const probe = ref({ x: 470, y: 210 }); const dragging = ref(false)
const fmt = n => { const r = Math.round(n * 10) / 10; const s = Number.isInteger(r) ? String(r) : r.toFixed(1); return locale.value === 'en' ? s : s.replace('.', ',') }
const fmtB = b => (b >= 1e-3 ? fmt(b * 1000) + ' mT' : fmt(b * 1e6) + ' μT')
const cross = (x, y) => `M${x - 4} ${y - 4} L${x + 4} ${y + 4} M${x + 4} ${y - 4} L${x - 4} ${y + 4}`
const turns = computed(() => Array.from({ length: nTurns.value }, (_, i) => CX - SL / 2 + 10 + (i * (SL - 20)) / Math.max(1, nTurns.value - 1)))

// поле на безкраен проводник в равнината (ток I към нас > 0): B = μ₀I/(2πr), посока, обратно на часовника
function wireB (px, py, wx, wy, cur) {
  const dx = (px - wx) / 1000; const dy = (py - wy) / 1000; const r2 = dx * dx + dy * dy; if (r2 < 1e-6) return [0, 0]
  const k = (MU * cur) / (2 * Math.PI * r2)
  return [k * dy, -k * dx] // в екранни координати (y надолу): обратно на часовника за ток към нас
}
// за соленоида всяка навивка се вижда като два проводника: горе ток към нас, долу, от нас.
// 2D сечението е безкрайно дълго в дълбочина, затова умножаваме, за да отговаря вътре на μ₀·N·I/ℓ.
function field (px, py) {
  let bx = 0; let by = 0
  if (mode.value === 'wire') [bx, by] = wireB(px, py, CX, CY, I.value)
  else {
    const scale = 0.5 // 2D „соленоид“ от двойки проводници дава вътре μ₀·n·I, същата формула
    for (const tx of turns.value) {
      const a = wireB(px, py, tx, CY - 52, I.value * scale * 2); const b = wireB(px, py, tx, CY + 52, -I.value * scale * 2)
      bx += a[0] + b[0]; by += a[1] + b[1]
    }
  }
  return [bx, by]
}
const Bin = computed(() => (MU * nTurns.value * Math.abs(I.value)) / (SL / 1000))
const compasses = computed(() => {
  const out = []
  for (let y = 45; y <= 395; y += 50) {
    for (let x = 45; x <= 665; x += 52) {
      if (mode.value === 'wire' && Math.hypot(x - CX, y - CY) < 30) continue
      if (mode.value === 'coil' && Math.abs(y - CY - 52) < 16 && Math.abs(x - CX) < SL / 2 + 10) continue
      if (mode.value === 'coil' && Math.abs(y - CY + 52) < 16 && Math.abs(x - CX) < SL / 2 + 10) continue
      let [bx, by] = field(x, y)
      if (earth.value) by -= EARTH // север е нагоре
      const m = Math.hypot(bx, by)
      out.push({ x, y, deg: m ? (Math.atan2(by, bx) * 180) / Math.PI + 90 : 0, k: Math.min(1, m / 60e-6) })
    }
  }
  return out
})
const Bp = computed(() => {
  const [bx, by] = field(probe.value.x, probe.value.y)
  return { bx, by, m: Math.hypot(bx, by), r: Math.hypot(probe.value.x - CX, probe.value.y - CY) / 1000 }
})
const arrow = computed(() => { const m = Bp.value.m || 1; const L = Math.min(46, 14 + Math.log10(1 + Bp.value.m / 1e-6) * 14); return { x: (Bp.value.bx / m) * L, y: (Bp.value.by / m) * L } })
function svgPt (e) { const r = e.currentTarget.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width) * 700, y: ((e.clientY - r.top) / r.height) * 420 } }
function grab (e) { dragging.value = true; e.currentTarget.setPointerCapture?.(e.pointerId); probe.value = svgPt(e) }
function moveProbe (e) { if (dragging.value) probe.value = svgPt(e) }

// ── сила на Ампер ──
const ell = 0.05 // 5 cm проводник в полето
// посока: F = I·ℓ × B; B сочи нагоре (от N към S), ток към нас → силата е наляво
const F = computed(() => -Bm.value * I.value * ell) // N, + = надясно
const swing = ref(0); let vel = 0; let raf = 0; let last = 0
function frame (now) {
  const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now
  // махало: m = 20 g, L = 15 cm; F прибавя хоризонтална сила
  const m = 0.02; const L = 0.15; const g = 9.8
  const acc = (-g * Math.sin(swing.value) + (F.value / m) * Math.cos(swing.value)) / L - vel * 1.6
  vel += acc * dt; swing.value += vel * dt
  raf = requestAnimationFrame(frame)
}
onMounted(() => { raf = requestAnimationFrame(frame) })
onBeforeUnmount(() => cancelAnimationFrame(raf))

const seen = ref({ flip: false, coil: false, force: false, near: false })
watch(I, (n, o) => { if (n * o < 0) seen.value.flip = true })
watch([mode, I, nTurns, Bm, () => Bp.value.m], () => {
  if (mode.value === 'coil' && nTurns.value >= 12 && Math.abs(I.value) >= 3) seen.value.coil = true
  if (mode.value === 'force' && Math.abs(F.value) >= 0.0005) seen.value.force = true
  if (mode.value === 'wire' && Bp.value.m >= 100e-6) seen.value.near = true
})
function reset () { mode.value = 'wire'; I.value = 8; earth.value = true; nTurns.value = 8; Bm.value = 0.1; probe.value = { x: 470, y: 210 } }
useReport('MagFieldSim', () => ({ ...seen.value }))
</script>

<style scoped>
.small { font-size: 12px; }
.probe { cursor: grab; }
</style>
