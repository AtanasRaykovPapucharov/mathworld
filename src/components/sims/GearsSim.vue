<template>
  <SimFrame :title="$t('sims.gears.title')" :hint="$t('sims.gears.hint')" @reset="reset">
    <svg viewBox="0 0 720 430" class="sim-svg">
      <g v-for="g in gears" :key="g.id">
        <polygon :points="`${g.x - 9},${g.y - g.r - 30} ${g.x + 9},${g.y - g.r - 30} ${g.x},${g.y - g.r - 16}`" :fill="aligned ? '#5be39b' : '#fff'" class="ptr" />
        <g :transform="`translate(${g.x}, ${g.y}) rotate(${g.angle})`">
          <path :d="g.path" :fill="g.color" stroke="#141731" stroke-width="2" />
          <circle :r="g.r * 0.62" fill="#141731" fill-opacity=".25" />
          <circle r="10" fill="#141731" />
          <circle :cx="g.markX" :cy="g.markY" r="9" fill="#ff6b81" stroke="#fff" stroke-width="2" />
        </g>
        <text :x="g.x" :y="g.y + g.r + 34" text-anchor="middle" class="glbl" :style="{ fill: g.color }">{{ g.z }} {{ $t('sims.gears.teethShort') }}</text>
        <text :x="g.x" :y="g.y + g.r + 54" text-anchor="middle" class="glbl2">{{ nf(tt / g.z) }} {{ $t('sims.gears.turns') }}</text>
      </g>
      <text x="360" y="34" text-anchor="middle" class="counter">{{ Math.round(tt) }}</text>
      <text x="360" y="54" text-anchor="middle" class="sub">{{ $t('sims.gears.passed') }}</text>
    </svg>
    <template #controls>
      <div class="row justify-center q-mb-md q-gutter-md">
        <div class="readout formula" style="font-size:1.3rem">{{ $t('sims.gears.lcm') }}({{ za }}, {{ zb }}) = <span class="text-positive">{{ L }}</span></div>
        <div class="readout formula" style="font-size:1.3rem">{{ $t('sims.gears.gcd') }}({{ za }}, {{ zb }}) = <span class="text-gold">{{ G }}</span></div>
        <div class="readout formula" style="font-size:1.1rem">{{ G }} · {{ L }} = {{ za }} · {{ zb }}</div>
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">{{ $t('sims.gears.teethA') }} <b>{{ za }}</b></div><q-slider v-model="za" :min="4" :max="16" markers color="primary" :disable="busy" @update:model-value="tt = 0" /></div>
        <div class="ctl"><div class="ctl-label">{{ $t('sims.gears.teethB') }} <b style="color:#3dd6c6">{{ zb }}</b></div><q-slider v-model="zb" :min="4" :max="16" markers color="accent" :disable="busy" @update:model-value="tt = 0" /></div>
        <q-btn unelevated rounded color="primary" text-color="dark" no-caps icon="settings" :label="$t('sims.gears.run')" :disable="busy" @click="run" />
        <q-btn outline rounded color="grey-4" no-caps icon="skip_next" :label="$t('sims.gears.step')" :disable="busy" @click="step" />
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import { animate } from 'src/composables/svg'
import { sfx } from 'src/composables/sound'

const { locale } = useI18n()
const nf = x => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 2 }).format(x)
const gcd = (a, b) => (b ? gcd(b, a % b) : a)
const za = ref(6); const zb = ref(8); const tt = ref(0); const busy = ref(false)
const G = computed(() => gcd(za.value, zb.value))
const L = computed(() => (za.value * zb.value) / G.value)
const aligned = computed(() => tt.value > 0.5 && Math.abs(tt.value - Math.round(tt.value / L.value) * L.value) < 0.05)

const M = computed(() => Math.min(22, 470 / (za.value + zb.value)))
function gearPath (z, Mv) {
  const M = Mv
  const r = (M * z) / 2; const ra = r + M * 0.9; const rr = r - M; const hp = Math.PI / z
  const P = (rad, a) => `${(rad * Math.cos(a)).toFixed(2)},${(rad * Math.sin(a)).toFixed(2)}`
  const pts = []
  for (let k = 0; k < z; k++) {
    const a = (k * 2 * Math.PI) / z
    pts.push(P(rr, a - hp * 0.6), P(ra, a - hp * 0.32), P(ra, a + hp * 0.32), P(rr, a + hp * 0.6))
  }
  return 'M' + pts.join(' L') + 'Z'
}
const gears = computed(() => {
  const m = M.value; const rA = (m * za.value) / 2; const rB = (m * zb.value) / 2
  const ax = 360 - (rA + rB) / 2; const y = 210
  const phaseB = 180 + 180 / zb.value
  const mk = (r, ang) => ({ markX: r * 0.62 * Math.cos((ang * Math.PI) / 180), markY: r * 0.62 * Math.sin((ang * Math.PI) / 180) })
  return [
    { id: 'A', z: za.value, r: rA, x: ax, y, color: '#f5c451', path: gearPath(za.value, m), angle: (tt.value * 360) / za.value, ...mk(rA, -90) },
    { id: 'B', z: zb.value, r: rB, x: ax + rA + rB, y, color: '#3dd6c6', path: gearPath(zb.value, m), angle: phaseB - (tt.value * 360) / zb.value, ...mk(rB, -90 - phaseB) }
  ]
})

async function run () {
  busy.value = true
  const from = Math.round(tt.value); const to = from + L.value
  await animate(Math.min(9000, Math.max(2200, L.value * 160)), e => { tt.value = from + (to - from) * e })
  tt.value = to; busy.value = false; sfx('ding')
}
async function step () { busy.value = true; const f = tt.value; await animate(350, e => { tt.value = f + e }); tt.value = Math.round(f + 1); busy.value = false }
function reset () { za.value = 6; zb.value = 8; tt.value = 0 }
</script>

<style scoped>
.glbl { font-size: 15px; font-weight: 800; }
.glbl2 { font-size: 13px; fill: #a9a6d6; }
.counter { font-family: 'Philosopher', serif; font-size: 30px; font-weight: 700; fill: #ffe7a3; }
.sub { font-size: 12px; fill: #a9a6d6; letter-spacing: .08em; text-transform: uppercase; }
.ptr { transition: fill .3s; }
</style>
