<template>
  <SimFrame :title="$t('sims.pair.title')" :hint="$t('sims.pair.hint')" @reset="reset">
    <svg viewBox="0 0 760 400" class="sim-svg">
      <!-- магнитно поле (към листа) -->
      <g v-if="field" fill="#9d8cff" fill-opacity=".35">
        <g v-for="i in 12" :key="i"><text v-for="j in 7" :key="j" :x="i * 62 - 20" :y="j * 56" text-anchor="middle" class="bf">×</text></g>
      </g>
      <!-- ядро -->
      <circle :cx="NX" cy="200" r="16" fill="#ff8a4c" /><text :x="NX" y="205" text-anchor="middle" class="em">Pb</text>
      <!-- фотон -->
      <path v-if="phase === 0" :d="wig" :transform="`translate(${gx}, 196)`" fill="none" stroke="#f5c451" stroke-width="3" />
      <!-- следи -->
      <polyline :points="trE.join(' ')" fill="none" stroke="#62b6ff" stroke-width="2.5" />
      <polyline :points="trP.join(' ')" fill="none" stroke="#ff6b81" stroke-width="2.5" />
      <g v-if="phase === 1">
        <circle :cx="pe.x" :cy="pe.y" r="7" fill="#62b6ff" stroke="#fff" stroke-width="1.5" /><text :x="pe.x" :y="pe.y + 4" text-anchor="middle" class="em">−</text>
        <circle :cx="pp.x" :cy="pp.y" r="7" fill="#ff6b81" stroke="#fff" stroke-width="1.5" /><text :x="pp.x" :y="pp.y + 4" text-anchor="middle" class="em">+</text>
      </g>
      <circle v-if="flash > 0" :cx="NX + 26" cy="198" :r="40 * (1 - flash)" fill="#fff" :opacity="flash" />
      <text v-if="Eg < 1.022" x="380" y="380" text-anchor="middle" class="lbl" style="fill:#ff6b81">{{ $t('sims.pair.below') }}</text>
      <text x="740" y="30" text-anchor="end" class="lbl" style="fill:#62b6ff">e⁻</text><text x="740" y="52" text-anchor="end" class="lbl" style="fill:#ff6b81">e⁺</text>
    </svg>
    <template #controls>
      <div class="row justify-center q-gutter-md q-mb-md">
        <div class="readout formula" style="font-size:1.05rem">E<sub>γ</sub> = 2mₑc² + Eₖ⁻ + Eₖ⁺ = {{ nf(1.022) }} MeV + {{ nf(Math.max(0, Eg - 1.022)) }} MeV</div>
        <div class="readout">E<sub>γ</sub> ≥ 2mₑc² = <b class="q-ml-xs text-gold">{{ nf(1.022) }} MeV</b></div>
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label"><i class="sym">E<sub>γ</sub></i> <b>{{ nf(Eg) }} MeV</b></div><q-slider v-model="Eg" :min="0.5" :max="6" :step="0.1" color="warning" /></div>
        <q-toggle v-model="field" color="info" :label="$t('sims.pair.field')" />
        <q-btn unelevated rounded no-caps color="primary" text-color="dark" icon="flare" :label="$t('sims.pair.fire')" :disable="busy" @click="fire" />
        <div class="text-soft">{{ $t('sims.pair.note') }}</div>
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, reactive, computed, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import { sfx } from 'src/composables/sound'

const { locale } = useI18n()
const nf = v => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 3 }).format(v)
const NX = 250
const Eg = ref(3); const field = ref(true); const busy = ref(false); const phase = ref(0); const gx = ref(-60); const flash = ref(0)
const pe = reactive({ x: 0, y: 0 }); const pp = reactive({ x: 0, y: 0 }); const trE = ref([]); const trP = ref([])
const wig = computed(() => { let d = 'M-30 0'; const k = Math.max(1.5, 6 / Eg.value); for (let x = -30; x <= 30; x += 1.5) d += ` L${x} ${(Math.sin(x / k) * 7).toFixed(1)}`; return d })
let raf = 0
function fire () {
  busy.value = true; phase.value = 0; gx.value = -40; trE.value = []; trP.value = []; sfx('whoosh')
  const ok = Eg.value >= 1.022; const ek = Math.max(0.02, (Eg.value - 1.022) / 2)
  // импулс → радиус на кривината в полето (r ∝ p); p = √(Eₖ² + 2Eₖ·mc²)
  const p = Math.sqrt(ek * ek + 2 * ek * 0.511); let R = 40 + p * 45
  const st = { e: { x: NX + 26, y: 202, a: 0.35 }, p: { x: NX + 26, y: 198, a: -0.35 } }
  let last = performance.now(); let t = 0
  const step = now => {
    const dt = Math.min(0.04, Math.max(0, (now - last) / 1000)); last = now; t += dt
    if (phase.value === 0) {
      gx.value += 420 * dt
      if (ok && gx.value >= NX + 26) { phase.value = 1; flash.value = 1; sfx('zap'); Object.assign(pe, st.e); Object.assign(pp, st.p) }
      if (!ok && gx.value > 800) { busy.value = false; return }
    } else {
      flash.value = Math.max(0, flash.value - dt * 2.5)
      const v = 150 + p * 60
      for (const [o, sgn, tr] of [[st.e, 1, trE], [st.p, -1, trP]]) {
        if (field.value) o.a += sgn * (v * dt) / R // F = qv×B: e⁻ завива надолу, e⁺ — нагоре
        o.x += Math.cos(o.a) * v * dt; o.y += Math.sin(o.a) * v * dt
        tr.value = [...tr.value, `${o.x.toFixed(1)},${o.y.toFixed(1)}`]
      }
      if (field.value) R = Math.max(10, R * (1 - dt * 0.35)) // губят енергия в средата → спирала
      Object.assign(pe, st.e); Object.assign(pp, st.p)
      if (t > 6 || (pe.x > 800 && pp.x > 800)) { busy.value = false; return }
    }
    raf = requestAnimationFrame(step)
  }
  raf = requestAnimationFrame(step)
}
function reset () { cancelAnimationFrame(raf); Eg.value = 3; field.value = true; busy.value = false; phase.value = 0; gx.value = -60; trE.value = []; trP.value = [] }
onBeforeUnmount(() => cancelAnimationFrame(raf))
</script>

<style scoped>.lbl { font-size: 16px; font-weight: 800; } .em { font-size: 11px; font-weight: 900; fill: #fff; pointer-events: none; } .bf { font-size: 18px; }</style>
