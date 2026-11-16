<template>
  <SimFrame :title="$t('sims.spectrum.title')" :hint="$t('sims.spectrum.hint')" @reset="reset">
    <div class="row justify-center q-mb-sm">
      <q-btn-toggle v-model="mode" rounded unelevated no-caps toggle-color="primary" toggle-text-color="dark" color="dark" text-color="grey-4"
        :options="[{ label: $t('sims.spectrum.modeH'), value: 'h' }, { label: $t('sims.spectrum.modeEl'), value: 'el' }]" />
    </div>
    <!-- спектрите на елементите: „пръстовите отпечатъци“ на атомите -->
    <svg v-if="mode === 'el'" viewBox="0 0 760 330" class="sim-svg">
      <defs>
        <linearGradient id="sp-band" x1="0" x2="1"><stop v-for="(st, i) in BAND" :key="i" :offset="st[0]" :stop-color="st[1]" /></linearGradient>
        <radialGradient id="sp-flame" cx=".5" cy=".7" r=".6"><stop offset="0" stop-color="#fff" stop-opacity=".9" /><stop offset=".35" :stop-color="glowColor" /><stop offset="1" :stop-color="glowColor" stop-opacity="0" /></radialGradient>
      </defs>
      <!-- непрекъснат спектър (за сравнение) -->
      <text x="40" y="26" class="tk">{{ $t('sims.spectrum.continuous') }}</text>
      <rect x="40" y="34" width="680" height="34" rx="6" fill="url(#sp-band)" />
      <!-- линеен спектър на елемента -->
      <text x="40" y="100" class="tk">{{ mystery ? $t('sims.spectrum.mystery') : $t('sims.spectrum.emission', { el: elName(shown) }) }}</text>
      <rect x="40" y="108" width="680" height="70" rx="6" fill="#05060f" stroke="#3a3f73" />
      <g v-for="(ln, i) in SPEC[shown].lines" :key="shown + i">
        <line :x1="lx(ln[0])" y1="110" :x2="lx(ln[0])" y2="176" :stroke="wlColor(ln[0])" :stroke-width="2 + ln[1] * 2.5" :stroke-opacity="0.35 + ln[1] * 0.65" class="ln" :style="{ animationDelay: i * 60 + 'ms' }" />
        <text v-if="!mystery && ln[1] >= 0.5" :x="lx(ln[0])" y="194" text-anchor="middle" class="tk2">{{ nf0(ln[0]) }}</text>
      </g>
      <g v-for="w in [400, 450, 500, 550, 600, 650, 700]" :key="w"><line :x1="lx(w)" y1="178" :x2="lx(w)" y2="183" stroke="#a9a6d6" /><text :x="lx(w)" y="210" text-anchor="middle" class="tk">{{ w }} nm</text></g>
      <!-- пламък / газоразрядна тръба -->
      <g transform="translate(140, 275)">
        <ellipse cx="0" cy="0" rx="44" ry="58" fill="url(#sp-flame)" class="flame" />
        <rect x="-30" y="40" width="60" height="12" rx="4" fill="#555a8a" />
      </g>
      <text x="220" y="262" class="lbl" :style="{ fill: mystery ? '#a9a6d6' : glowColor }">{{ mystery ? '?' : elName(shown) }}</text>
      <text x="220" y="288" class="tk">{{ mystery ? $t('sims.spectrum.guess') : $t('sims.spectrum.src.' + SPEC[shown].src) }}</text>
      <text x="720" y="288" text-anchor="end" class="tk">{{ $t('sims.spectrum.score', { n: score }) }}</text>
    </svg>
    <svg v-else viewBox="0 0 760 420" class="sim-svg">
      <!-- енергийни нива -->
      <g transform="translate(40, 20)">
        <g v-for="n in 6" :key="n" style="cursor: pointer" @click="pick(n)">
          <rect x="0" :y="ly(n) - 10" width="300" height="20" fill="transparent" />
          <line x1="40" :y1="ly(n)" x2="300" :y2="ly(n)" :stroke="n === from || n === to ? '#f5c451' : '#a9a6d6'" :stroke-width="n === from || n === to ? 3 : 2" />
          <text x="0" :y="ly(n) + 5" class="lbl">n={{ n }}</text>
          <text x="305" :y="ly(n) + 4" class="tk">{{ nf(E(n)) }} eV</text>
        </g>
        <line v-if="from !== to" x1="170" :y1="ly(from)" x2="170" :y2="ly(to)" :stroke="col" stroke-width="4" marker-end="url(#sp-a)" />
        <circle :cx="170" :cy="ly(eY)" r="9" fill="#62b6ff" stroke="#fff" stroke-width="2" />
        <!-- фотон -->
        <path v-if="photon >= 0" :d="wavy" fill="none" :stroke="col" stroke-width="3" :transform="`translate(${190 + photon * 200}, ${ly(to)})`" />
      </g>
      <defs><marker id="sp-a" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0,0 L10,5 L0,10 z" :fill="col" /></marker></defs>
      <!-- спектрална лента -->
      <g transform="translate(40, 350)">
        <rect width="680" height="34" rx="6" fill="#0d0f24" stroke="#3a3f73" />
        <rect :x="sx(380)" width="0" height="34" />
        <defs><linearGradient id="sp-vis" x1="0" x2="1"><stop offset="0" stop-color="#7a00ff" /><stop offset=".25" stop-color="#0050ff" /><stop offset=".45" stop-color="#00d0a0" /><stop offset=".6" stop-color="#e8f000" /><stop offset=".8" stop-color="#ff8800" /><stop offset="1" stop-color="#ff0000" /></linearGradient></defs>
        <rect :x="sx(380)" y="0" :width="sx(750) - sx(380)" height="34" fill="url(#sp-vis)" fill-opacity=".25" />
        <line v-for="(l, i) in seen" :key="i" :x1="sx(l)" y1="0" :x2="sx(l)" y2="34" :stroke="wlColor(l)" stroke-width="3" />
        <text x="4" y="52" class="tk">UV · Lyman</text><text :x="sx(560)" y="52" text-anchor="middle" class="tk">{{ $t('sims.spectrum.visible') }} · Balmer</text><text x="676" y="52" text-anchor="end" class="tk">IR · Paschen</text>
      </g>
    </svg>
    <template #controls>
      <template v-if="mode === 'el'">
        <div class="row justify-center q-gutter-xs q-mb-md">
          <q-btn v-for="k in KEYS" :key="k" dense rounded no-caps unelevated class="q-px-sm" :color="!mystery && shown === k ? 'primary' : 'dark'" :text-color="!mystery && shown === k ? 'dark' : 'grey-4'"
            :label="elName(k)" @click="choose(k)" />
        </div>
        <div class="sim-controls">
          <q-btn unelevated rounded no-caps color="warning" text-color="dark" icon="help" :label="$t('sims.spectrum.play')" @click="newMystery" />
          <div class="text-soft">{{ $t('sims.spectrum.noteEl') }}</div>
        </div>
      </template>
      <template v-else>
      <div class="row justify-center q-gutter-md q-mb-md">
        <div class="readout formula" style="font-size:1.05rem">Eₙ = −13,6 / n² eV</div>
        <div class="readout formula" style="font-size:1.05rem">ΔE = {{ nf(dE) }} eV → λ = 1240 / ΔE = {{ from > to ? nf0(1240 / dE) + ' nm' : '—' }}</div>
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label"><span>{{ $t('sims.spectrum.from') }}</span> <b>n = {{ from }}</b></div><q-slider v-model="from" :min="2" :max="6" markers color="warning" /></div>
        <div class="ctl"><div class="ctl-label"><span>{{ $t('sims.spectrum.to') }}</span> <b>n = {{ to }}</b></div><q-slider v-model="to" :min="1" :max="5" markers color="info" /></div>
        <q-btn unelevated rounded no-caps color="primary" text-color="dark" icon="flare" :label="$t('sims.spectrum.emit')" :disable="from <= to || photon >= 0" @click="emit" />
        <div class="text-soft">{{ from <= to ? $t('sims.spectrum.down') : $t('sims.spectrum.note') }}</div>
      </div>
      </template>
    </template>
  </SimFrame>
</template>

<script setup>
import { useReport } from 'src/composables/report'
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import { animate } from 'src/composables/svg'
import { sfx } from 'src/composables/sound'
import { PERIODIC } from 'src/data/periodic'

const { locale } = useI18n()
const nf = v => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 2 }).format(v)
const nf0 = v => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 0 }).format(v)
const E = n => -13.6 / (n * n)
const ly = n => 300 - (Math.log(n) / Math.log(6)) * 270 // схематично: n=1 долу, по-високите нива — нагоре
const from = ref(3); const to = ref(2); const photon = ref(-1); const eY = ref(3); const seen = ref([])
const dE = computed(() => Math.abs(E(from.value) - E(to.value)))
const lambda = computed(() => 1240 / dE.value)
function wlColor (l) {
  if (l < 380) return '#b48cff'; if (l > 750) return '#ff8080'
  const stops = [[380, [122, 0, 255]], [450, [0, 80, 255]], [500, [0, 208, 160]], [570, [232, 240, 0]], [620, [255, 136, 0]], [750, [255, 0, 0]]]
  for (let i = 1; i < stops.length; i++) if (l <= stops[i][0]) { const [a, ca] = stops[i - 1]; const [b, cb] = stops[i]; const k = (l - a) / (b - a); return `rgb(${ca.map((c, j) => Math.round(c + (cb[j] - c) * k)).join(',')})` }
  return '#fff'
}
const col = computed(() => (from.value > to.value ? wlColor(lambda.value) : '#a9a6d6'))
// логаритмична скала 90–2000 nm
const sx = l => (Math.log(l / 90) / Math.log(2000 / 90)) * 680
const wavy = computed(() => { const k = Math.max(3, Math.min(14, lambda.value / 60)); let d = 'M0 0'; for (let x = 0; x <= 60; x += 2) d += ` L${x} ${Math.sin(x / k * 2) * 7}`; return d })
function pick (n) { if (n > to.value) from.value = n; else to.value = n }
async function emit () {
  eY.value = from.value; sfx('zap')
  await animate(500, k => { eY.value = from.value + (to.value - from.value) * k })
  photon.value = 0
  await animate(900, k => { photon.value = k })
  photon.value = -1; eY.value = from.value
  if (!seen.value.some(l => Math.abs(l - lambda.value) < 0.5)) seen.value = [...seen.value, lambda.value]
  sfx('crystal')
}
// Видими емисионни линии (nm, относителна яркост) и цвят на пламъка/тръбата
const SPEC = {
  H: { src: 'tube', glow: '#ff7aa8', lines: [[410.2, 0.3], [434.0, 0.4], [486.1, 0.6], [656.3, 1]] },
  He: { src: 'tube', glow: '#ffd9a8', lines: [[447.1, 0.5], [471.3, 0.3], [492.2, 0.3], [501.6, 0.5], [587.6, 1], [667.8, 0.6], [706.5, 0.5]] },
  Ne: { src: 'tube', glow: '#ff5a2a', lines: [[540.1, 0.4], [585.2, 1], [588.2, 0.5], [594.5, 0.6], [607.4, 0.5], [614.3, 0.6], [616.4, 0.4], [621.7, 0.4], [626.6, 0.5], [633.4, 0.7], [640.2, 1], [650.7, 0.7], [659.9, 0.5], [692.9, 0.6], [703.2, 0.7]] },
  Hg: { src: 'tube', glow: '#a8b8ff', lines: [[404.7, 0.6], [435.8, 1], [546.1, 0.9], [577.0, 0.6], [579.1, 0.6]] },
  Li: { src: 'flame', glow: '#e0303a', lines: [[460.3, 0.2], [610.4, 0.5], [670.8, 1]] },
  Na: { src: 'flame', glow: '#ffc21a', lines: [[498.3, 0.15], [568.8, 0.2], [589.0, 1], [589.6, 0.9]] },
  K: { src: 'flame', glow: '#c38bff', lines: [[404.4, 0.5], [766.5, 1], [769.9, 0.9]] },
  Ca: { src: 'flame', glow: '#ff6a2a', lines: [[422.7, 1], [445.5, 0.4], [558.9, 0.3], [616.2, 0.5], [643.9, 0.5], [646.3, 0.4]] },
  Sr: { src: 'flame', glow: '#ff2a2a', lines: [[460.7, 1], [640.8, 0.6], [650.4, 0.5], [687.8, 0.4], [707.0, 0.5]] },
  Ba: { src: 'flame', glow: '#a8e85a', lines: [[455.4, 1], [493.4, 0.6], [553.5, 0.9], [577.8, 0.3], [614.2, 0.4]] },
  Cu: { src: 'flame', glow: '#2ad4a0', lines: [[510.6, 0.8], [515.3, 0.9], [521.8, 1], [578.2, 0.6]] }
}
const KEYS = Object.keys(SPEC)
const BAND = [[0, '#7a00ff'], [0.19, '#0050ff'], [0.32, '#00d0a0'], [0.51, '#e8f000'], [0.65, '#ff8800'], [1, '#c00000']]
const mode = ref('h'); const shown = ref('Na'); const mystery = ref(false); const score = ref(0)
useReport('SpectrumSim', () => ({ seen: seen.value.length, score: score.value }))
const lx = l => 40 + ((l - 380) / (780 - 380)) * 680
const glowColor = computed(() => (mystery.value ? '#a9a6d6' : SPEC[shown.value].glow))
const elName = k => { const e = PERIODIC.find(x => x.sym === k); return e ? e[locale.value === 'en' ? 'en' : 'bg'] : k }
function newMystery () { const others = KEYS.filter(k => k !== shown.value); shown.value = others[Math.floor(Math.random() * others.length)]; mystery.value = true; sfx('whoosh') }
function choose (k) {
  if (!mystery.value) { shown.value = k; sfx('pop'); return }
  if (k === shown.value) { mystery.value = false; score.value++; sfx('success') } else sfx('error')
}
function reset () { from.value = 3; to.value = 2; seen.value = []; photon.value = -1; eY.value = 3 }
</script>

<style scoped>.lbl { font-size: 14px; font-weight: 800; } .tk { font-size: 12px; fill: #a9a6d6; }.tk2 { font-size: 10px; fill: #c9c6ee; }
.ln { animation: lnIn .5s ease both; }
@keyframes lnIn { from { opacity: 0; transform: scaleY(0); } to { opacity: 1; transform: none; } }
.ln { transform-box: fill-box; transform-origin: center; }
.flame { animation: flick .18s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: 50% 90%; }
@keyframes flick { from { transform: scale(1, 1); } to { transform: scale(.96, 1.05); } }
</style>
