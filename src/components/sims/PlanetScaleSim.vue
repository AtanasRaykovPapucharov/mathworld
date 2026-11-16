<template>
  <SimFrame :title="$t('sims.planets.title')" :hint="$t('sims.planets.hint')" @reset="reset">
    <svg viewBox="0 0 760 300" class="sim-svg">
      <defs><radialGradient id="psun"><stop offset="0" stop-color="#fff3b0" /><stop offset="1" stop-color="#ff9e3d" /></radialGradient></defs>
      <circle cx="0" cy="150" r="70" fill="url(#psun)" />
      <line x1="70" y1="150" x2="750" y2="150" stroke="rgba(255,255,255,.12)" stroke-dasharray="4 6" />
      <g v-for="(p, i) in PLANETS" :key="p.k" class="pl" @click="pick(i)">
        <circle :cx="X(p.au)" cy="150" :r="p.r" :fill="p.c" :stroke="sel === i ? '#fff' : 'none'" stroke-width="3" />
        <ellipse v-if="p.k === 'saturn'" :cx="X(p.au)" cy="150" :rx="p.r * 1.9" :ry="p.r * 0.45" fill="none" stroke="#e8d7a8" stroke-width="2" />
        <text :x="X(p.au)" :y="i % 2 ? 196 : 112" text-anchor="middle" class="nm" :style="{ fill: sel === i ? '#fff' : '' }">{{ $t('sims.orbit.planets.' + p.k) }}</text>
      </g>
      <!-- фотонът -->
      <circle v-if="photon >= 0" :cx="X(photon)" cy="150" r="5" fill="#fff" class="ph" />
      <text x="380" y="40" text-anchor="middle" class="clock">{{ photon >= 0 ? $t('sims.planets.travel', { m: nf(photon * MIN_PER_AU, 1) }) : '' }}</text>
      <text x="740" y="285" text-anchor="end" class="note">{{ $t('sims.planets.scale') }}</text>
    </svg>
    <template #controls>
      <div class="row q-gutter-md justify-center q-mb-md">
        <div class="readout">{{ $t('sims.planets.dist') }}: <b>{{ nf(cur.au, 2) }} AU</b> ≈ <b>{{ nf(cur.au * 150, 0) }}</b> {{ $t('sims.planets.mkm') }}</div>
        <div class="readout">{{ $t('sims.planets.light') }}: <b style="color:#ffe7a3">{{ lightText }}</b></div>
        <div class="readout">{{ $t('sims.planets.car') }}: <b>{{ nf(cur.au * 150e6 / 100 / 24 / 365, 0) }}</b> {{ $t('sims.planets.years') }}</div>
      </div>
      <div class="row justify-center">
        <q-btn unelevated rounded no-caps color="primary" text-color="dark" icon="flare" :label="$t('sims.planets.send')" :disable="busy" @click="send" />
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

// разстояния в астрономически единици (1 AU ≈ 150 млн. km); светлината минава 1 AU за ≈ 8,3 минути
const PLANETS = [
  { k: 'mercury', au: 0.39, r: 4, c: '#b7b0a8' }, { k: 'venus', au: 0.72, r: 7, c: '#f1d9a0' }, { k: 'earth', au: 1, r: 7, c: '#62b6ff' },
  { k: 'mars', au: 1.52, r: 5, c: '#ff8a65' }, { k: 'jupiter', au: 5.2, r: 16, c: '#e8b98a' }, { k: 'saturn', au: 9.58, r: 13, c: '#f2d38b' },
  { k: 'uranus', au: 19.2, r: 10, c: '#9be3e6' }, { k: 'neptune', au: 30.1, r: 10, c: '#5b7bff' }
]
const MIN_PER_AU = 8.32
const { locale, t } = useI18n()
const nf = (v, d) => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: d, minimumFractionDigits: d }).format(v)
const X = au => 80 + (Math.log(Math.max(au, 0.3) / 0.3) / Math.log(31 / 0.3)) * 650 // логаритмичен мащаб — иначе вътрешните планети се сливат
const sel = ref(2); const photon = ref(-1); const busy = ref(false); const sent = ref({})
const cur = computed(() => PLANETS[sel.value])
const lightText = computed(() => {
  const m = cur.value.au * MIN_PER_AU
  return m < 60 ? `${nf(m, 1)} min` : `${nf(m / 60, 1)} h`
})
let raf = 0
function pick (i) { sel.value = i; photon.value = -1; sfx('pop') }
function send () {
  busy.value = true; const target = cur.value.au; const t0 = performance.now()
  const dur = 1200 + Math.sqrt(target) * 900
  const step = now => {
    const k = Math.min(1, (now - t0) / dur)
    photon.value = 0.3 * (target / 0.3) ** k
    if (k < 1) raf = requestAnimationFrame(step)
    else { busy.value = false; sent.value = { ...sent.value, [cur.value.k]: true }; sfx('ding') }
  }
  raf = requestAnimationFrame(step)
}
onBeforeUnmount(() => cancelAnimationFrame(raf))
function reset () { sel.value = 2; photon.value = -1 }
void t
useReport('PlanetScaleSim', () => ({ sel: cur.value.k, sent: { ...sent.value } }))
</script>

<style scoped>
.pl { cursor: pointer; }
.nm { fill: var(--ink-soft); font-size: 12px; font-weight: 700; }
.clock { fill: #ffe7a3; font-size: 18px; font-weight: 800; }
.note { fill: var(--ink-faint); font-size: 11px; }
.ph { filter: drop-shadow(0 0 6px #fff); }
</style>
