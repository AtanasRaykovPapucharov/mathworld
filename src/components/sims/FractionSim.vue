<template>
  <SimFrame :title="$t('sims.fraction.title')" :hint="$t('sims.fraction.hint')" @reset="reset">
    <svg viewBox="0 0 720 330" class="sim-svg">
      <g v-for="(f, k) in shown" :key="k">
        <circle :cx="f.cx" cy="140" r="110" fill="rgba(255,255,255,.03)" stroke="rgba(255,255,255,.15)" stroke-width="2" />
        <path v-for="s in f.slices" :key="f.den + '-' + s.i" :d="s.d" class="slice"
          :fill="s.on ? f.color : 'rgba(255,255,255,.05)'" :stroke="s.on ? '#141731' : 'rgba(255,255,255,.25)'" stroke-width="2"
          :style="{ transform: s.on ? `translate(${s.dx}px, ${s.dy}px)` : 'none', transitionDelay: s.i * 25 + 'ms' }" />
        <text :x="f.cx" y="290" text-anchor="middle" class="frac" :fill="f.color" :style="{ fill: f.color }">{{ f.num }}/{{ f.den }}</text>
        <text :x="f.cx" y="318" text-anchor="middle" class="dec">≈ {{ nf(f.num / f.den) }}</text>
      </g>
      <!-- знак за сравнение -->
      <g :key="sign" class="pop-in" style="transform-origin: 360px 140px">
        <circle cx="360" cy="140" r="34" fill="rgba(245,196,81,.12)" stroke="#f5c451" stroke-opacity=".5" />
        <text x="360" y="155" text-anchor="middle" class="sign">{{ sign }}</text>
      </g>
    </svg>
    <svg viewBox="0 0 720 96" class="sim-svg">
      <g v-for="(f, k) in shown" :key="'b' + k" :transform="`translate(0, ${10 + k * 42})`">
        <rect v-for="j in f.den" :key="f.den + '_' + j" class="cell" :x="80 + (j - 1) * (560 / f.den)" y="0" :width="560 / f.den" height="30"
          :fill="j <= f.num ? f.color : 'rgba(255,255,255,.04)'" stroke="#141731" stroke-width="2" rx="3" />
        <text x="66" y="21" text-anchor="end" class="lbl" :style="{ fill: f.color }">{{ f.num }}/{{ f.den }}</text>
      </g>
    </svg>

    <template #controls>
      <div class="row q-col-gutter-lg">
        <div v-for="(f, k) in fr" :key="k" class="col-12 col-sm-6">
          <div class="sim-controls">
            <div class="ctl">
              <div class="ctl-label">{{ $t('sims.fraction.numerator') }} <b :style="{ color: COLORS[k] }">{{ f.num }}</b></div>
              <q-slider v-model="f.num" :min="0" :max="f.den" markers :color="k ? 'secondary' : 'primary'" />
            </div>
            <div class="ctl">
              <div class="ctl-label">{{ $t('sims.fraction.denominator') }} <b :style="{ color: COLORS[k] }">{{ f.den }}</b></div>
              <q-slider v-model="f.den" :min="1" :max="12" markers :color="k ? 'secondary' : 'primary'" @update:model-value="v => (f.num = Math.min(f.num, v))" />
            </div>
          </div>
        </div>
      </div>
      <div class="row items-center justify-between q-mt-md q-gutter-sm">
        <q-toggle v-model="common" color="accent" :label="$t('sims.fraction.common', { L })" :disable="L > 24" />
        <div class="readout formula" style="font-size:1.2rem">
          <template v-if="common">{{ fr[0].num }}/{{ fr[0].den }} = {{ shown[0].num }}/{{ L }} &nbsp; {{ sign }} &nbsp; {{ shown[1].num }}/{{ L }} = {{ fr[1].num }}/{{ fr[1].den }}</template>
          <template v-else>{{ fr[0].num }}/{{ fr[0].den }} {{ sign }} {{ fr[1].num }}/{{ fr[1].den }}</template>
        </div>
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { reactive, ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'

const { locale } = useI18n()
const nf = x => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 3 }).format(x)
const COLORS = ['#f5c451', '#9d8cff']
const gcd = (a, b) => (b ? gcd(b, a % b) : a)

const fr = reactive([{ num: 1, den: 2 }, { num: 2, den: 4 }])
const common = ref(false)
const L = computed(() => (fr[0].den * fr[1].den) / gcd(fr[0].den, fr[1].den))

function slices (num, den, cx) {
  const out = []
  for (let i = 0; i < den; i++) {
    const a0 = -Math.PI / 2 + (i * 2 * Math.PI) / den
    const a1 = a0 + (2 * Math.PI) / den
    const mid = (a0 + a1) / 2
    const r = 110
    let d
    if (den === 1) d = `M${cx - r},140 a${r},${r} 0 1,0 ${2 * r},0 a${r},${r} 0 1,0 ${-2 * r},0`
    else {
      const p0 = [cx + r * Math.cos(a0), 140 + r * Math.sin(a0)]; const p1 = [cx + r * Math.cos(a1), 140 + r * Math.sin(a1)]
      d = `M${cx},140 L${p0[0].toFixed(2)},${p0[1].toFixed(2)} A${r},${r} 0 ${den === 2 ? 0 : 0},1 ${p1[0].toFixed(2)},${p1[1].toFixed(2)} Z`
    }
    out.push({ i, d, on: i < num, dx: den > 1 ? Math.cos(mid) * 7 : 0, dy: den > 1 ? Math.sin(mid) * 7 : 0 })
  }
  return out
}

const shown = computed(() => fr.map((f, k) => {
  const den = common.value && L.value <= 24 ? L.value : f.den
  const num = f.num * (den / f.den)
  return { num, den, color: COLORS[k], cx: k ? 560 : 160, slices: slices(num, den, k ? 560 : 160) }
}))

const sign = computed(() => {
  const l = fr[0].num * fr[1].den; const r = fr[1].num * fr[0].den
  return l > r ? '>' : l < r ? '<' : '='
})

function reset () { fr[0].num = 1; fr[0].den = 2; fr[1].num = 2; fr[1].den = 4; common.value = false }
</script>

<style scoped>
.slice { transition: fill .35s, transform .45s var(--ease-spring); }
.frac { font-family: 'Philosopher', serif; font-size: 34px; font-weight: 700; }
.dec { font-size: 16px; fill: #a9a6d6 !important; }
.sign { font-family: 'Philosopher', serif; font-size: 44px; font-weight: 700; fill: #ffe7a3 !important; }
.cell { transition: fill .35s; }
</style>
