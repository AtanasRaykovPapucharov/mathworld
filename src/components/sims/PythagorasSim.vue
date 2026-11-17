<template>
  <SimFrame :title="$t('sims.pythagoras.title')" :hint="mode === 'squares' ? $t('sims.pythagoras.hint') : $t('sims.pythagoras.proofHint')" @reset="reset">
    <div class="row justify-center q-pt-sm">
      <q-btn-toggle v-model="mode" rounded unelevated no-caps toggle-color="primary" toggle-text-color="dark" color="dark" text-color="grey-4"
        :options="[{ label: $t('sims.pythagoras.squares'), value: 'squares' }, { label: $t('sims.pythagoras.proof'), value: 'proof' }]" />
    </div>

    <svg v-if="mode === 'squares'" ref="svg" :viewBox="`${-7 * U} ${-12.5 * U} ${20 * U} ${19.5 * U}`" class="sim-svg no-pan" v-bind="drag.svgEvents">
      <!-- квадрат върху b -->
      <rect :x="-bv * U" :y="-bv * U" :width="bv * U" :height="bv * U" fill="#f5c451" fill-opacity=".85" stroke="#141731" stroke-width="2" />
      <g stroke="#141731" stroke-opacity=".3"><line v-for="i in cells(bv)" :key="'bx' + i" :x1="-i * U" :x2="-i * U" :y1="-bv * U" y2="0" /><line v-for="i in cells(bv)" :key="'by' + i" :y1="-i * U" :y2="-i * U" :x1="-bv * U" x2="0" /></g>
      <text :x="(-bv * U) / 2" :y="(-bv * U) / 2 + 9" text-anchor="middle" class="sq-lbl">b² = {{ fmt(bv * bv) }}</text>
      <!-- квадрат върху a -->
      <rect x="0" y="0" :width="av * U" :height="av * U" fill="#3dd6c6" fill-opacity=".85" stroke="#141731" stroke-width="2" />
      <g stroke="#141731" stroke-opacity=".3"><line v-for="i in cells(av)" :key="'ax' + i" :x1="i * U" :x2="i * U" y1="0" :y2="av * U" /><line v-for="i in cells(av)" :key="'ay' + i" :y1="i * U" :y2="i * U" x1="0" :x2="av * U" /></g>
      <text :x="(av * U) / 2" :y="(av * U) / 2 + 9" text-anchor="middle" class="sq-lbl">a² = {{ fmt(av * av) }}</text>
      <!-- квадрат върху c -->
      <polygon :points="hypSquare" fill="#9d8cff" fill-opacity=".85" stroke="#141731" stroke-width="2" />
      <text :x="hypCenter.x" :y="hypCenter.y + 9" text-anchor="middle" class="sq-lbl">c² = {{ fmt(av * av + bv * bv) }}</text>

      <!-- триъгълникът -->
      <polygon :points="`0,0 ${av * U},0 0,${-bv * U}`" fill="#141731" stroke="#fff" stroke-width="3" stroke-linejoin="round" />
      <path d="M14,0 V-14 H0" fill="none" stroke="#fff" stroke-width="2" />
      <text :x="(av * U) / 2" y="-10" text-anchor="middle" class="side" style="fill:#3dd6c6">a</text>
      <text x="12" :y="(-bv * U) / 2 + 6" class="side" style="fill:#f5c451">b</text>
      <text :x="(av * U) / 2 - 10" :y="(-bv * U) / 2 - 8" text-anchor="end" class="side txt-halo" style="fill:#c9bfff">c</text>

      <g class="handle" @pointerdown="drag.begin($event, p => (a = snapV(p.x / U)))">
        <circle class="halo" :cx="av * U" cy="0" r="18" fill="#fff" /><circle :cx="av * U" cy="0" r="9" fill="#fff" stroke="#3dd6c6" stroke-width="4" />
      </g>
      <g class="handle" @pointerdown="drag.begin($event, p => (b = snapV(-p.y / U)))">
        <circle class="halo" cx="0" :cy="-bv * U" r="18" fill="#fff" /><circle cx="0" :cy="-bv * U" r="9" fill="#fff" stroke="#f5c451" stroke-width="4" />
      </g>
    </svg>

    <svg v-else viewBox="0 0 520 420" class="sim-svg no-pan">
      <g :transform="`translate(${PX}, ${PY})`">
        <rect x="0" y="0" :width="S" :height="S" fill="none" stroke="#a9a6d6" stroke-width="2" stroke-dasharray="5 5" />
        <!-- „дупки“ -->
        <g class="holes" :class="{ show: !arranged }">
          <polygon :points="`${A},0 ${S},${A} ${Bp},${S} 0,${Bp}`" fill="#9d8cff" fill-opacity=".85" />
          <text :x="S / 2" :y="S / 2 + 12" text-anchor="middle" class="big">c²</text>
        </g>
        <g class="holes" :class="{ show: arranged }">
          <rect x="0" y="0" :width="A" :height="A" fill="#3dd6c6" fill-opacity=".85" />
          <rect :x="A" :y="A" :width="Bp" :height="Bp" fill="#f5c451" fill-opacity=".85" />
          <text :x="A / 2" :y="A / 2 + 12" text-anchor="middle" class="big">a²</text>
          <text :x="A + Bp / 2" :y="A + Bp / 2 + 12" text-anchor="middle" class="big">b²</text>
        </g>
        <!-- четирите триъгълника -->
        <g v-for="(t, i) in tris" :key="i" class="tri" :style="{ transform: arranged ? t.B : t.A, transitionDelay: i * 160 + 'ms' }">
          <polygon :points="`0,0 ${A},0 0,${Bp}`" :fill="TRI_COLORS[i]" stroke="#e9e6ff" stroke-width="2" stroke-linejoin="round" />
        </g>
      </g>
      <text x="260" y="410" text-anchor="middle" class="caption">{{ arranged ? $t('sims.pythagoras.capB') : $t('sims.pythagoras.capA') }}</text>
    </svg>

    <template #controls>
      <div class="row justify-center q-mb-md">
        <div class="readout formula" style="font-size:1.3rem;white-space:normal;text-align:center">
          <span style="color:#3dd6c6">a²</span> + <span style="color:#f5c451">b²</span> = <span style="color:#c9bfff">c²</span>
          &nbsp;→&nbsp; {{ fmt(av * av) }} + {{ fmt(bv * bv) }} = {{ fmt(av * av + bv * bv) }} &nbsp;→&nbsp; c {{ isInt ? '=' : '≈' }} {{ fmt(cVal) }}
        </div>
      </div>
      <div class="sim-controls">
        <template v-if="mode === 'proof'">
          <div class="ctl"><div class="ctl-label">a <b style="color:#3dd6c6">{{ fmt(a) }}</b></div><q-slider v-model="a" :min="1" :max="6" :step="0.5" color="accent" /></div>
          <div class="ctl"><div class="ctl-label">b <b>{{ fmt(b) }}</b></div><q-slider v-model="b" :min="1" :max="6" :step="0.5" color="primary" /></div>
          <q-btn unelevated rounded color="secondary" no-caps icon="swap_horiz" :label="$t('sims.pythagoras.rearrange')" @click="arranged = !arranged" />
        </template>
        <q-toggle v-else v-model="snap" color="primary" :label="$t('sims.pythagoras.snap')" />
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import { useSvgDrag, useTween, clamp } from 'src/composables/svg'

const { locale } = useI18n()
const fmt = n => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 2 }).format(n)
const svg = ref(null)
const drag = useSvgDrag(svg)
const U = 24
const mode = ref('squares')
const a = ref(4); const b = ref(3)
const snap = ref(true)
const arranged = ref(false)
const av = useTween(() => a.value, 160)
const bv = useTween(() => b.value, 160)

const snapV = v => (snap.value ? clamp(Math.round(v), 1, 6) : clamp(Math.round(v * 10) / 10, 1, 6))
const cells = v => Math.max(0, Math.ceil(v - 1e-6) - 1)
const cVal = computed(() => Math.hypot(a.value, b.value))
const isInt = computed(() => Math.abs(cVal.value - Math.round(cVal.value)) < 1e-9)

const hypSquare = computed(() => {
  const A1 = [0, -bv.value * U]; const B1 = [av.value * U, 0]; const n = [bv.value * U, -av.value * U]
  return [A1, B1, [B1[0] + n[0], B1[1] + n[1]], [A1[0] + n[0], A1[1] + n[1]]].map(p => p.join(',')).join(' ')
})
const hypCenter = computed(() => ({ x: (av.value * U + bv.value * U) / 2, y: (-bv.value * U - av.value * U) / 2 }))

// Доказателство с пренареждане: квадрат със страна a + b
const PX = 90; const PY = 20; const SIDE = 360
const unit = computed(() => SIDE / (av.value + bv.value))
const A = computed(() => av.value * unit.value)
const Bp = computed(() => bv.value * unit.value)
const S = SIDE
const TRI_COLORS = ['#2b3a86', '#33449a', '#283278', '#3a4ca8']
const tr = (x, y, r) => `translate(${x}px, ${y}px) rotate(${r}deg)`
const tris = computed(() => {
  const a1 = A.value
  return [
    { A: tr(0, 0, 0), B: tr(0, a1, 0) },
    { A: tr(S, 0, 90), B: tr(S, 0, 90) },
    { A: tr(S, S, 180), B: tr(a1, S, 180) },
    { A: tr(0, S, 270), B: tr(a1, a1, 270) }
  ]
})
function reset () { a.value = 4; b.value = 3; snap.value = true; arranged.value = false }
</script>

<style scoped>
.sq-lbl { font-family: 'Philosopher', serif; font-size: 17px; font-weight: 700; fill: #141731; pointer-events: none; }
.side { font-family: 'Philosopher', serif; font-style: italic; font-size: 22px; font-weight: 700; }
.tri { transform-origin: 0 0; transform-box: view-box; transition: transform 1.2s var(--ease-spring); }
.holes { opacity: 0; transition: opacity .6s .5s; }
.holes.show { opacity: 1; }
.big { font-family: 'Philosopher', serif; font-size: 34px; font-weight: 700; fill: #141731; }
.caption { font-size: 15px; fill: #a9a6d6; }
</style>
