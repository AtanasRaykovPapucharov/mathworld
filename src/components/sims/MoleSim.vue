<template>
  <SimFrame :title="$t('sims.mole.title')" :hint="$t('sims.mole.hint')" @reset="reset">
    <svg viewBox="0 0 760 400" class="sim-svg">
      <!-- моларна маса от атомите -->
      <text x="20" y="34" class="hdr">M({{ sub(f) }}) = {{ breakdown }} = {{ nf(M) }} g/mol</text>
      <g transform="translate(20, 48)">
        <g v-for="(b, i) in bricks" :key="f + i" class="brick" :style="{ animationDelay: i * 0.08 + 's' }">
          <rect :x="b.x" y="0" :width="Math.max(1, b.w - 2)" height="32" rx="5" :fill="atomColor(b.el)" stroke="#141731" />
          <text v-if="b.w >= 18" :x="b.x + b.w / 2" y="21" text-anchor="middle" class="bl" :style="{ fill: ['C', 'Pb', 'I', 'Br', 'K'].includes(b.el) ? '#fff' : '#141731' }">{{ b.el }}</text>
        </g>
      </g>
      <!-- маса на n мола -->
      <text x="20" y="122" class="hdr">m = n · M = {{ nf(n) }} · {{ nf(M) }} = <tspan style="fill:#5be39b">{{ nf(n * M) }} g</tspan></text>
      <g transform="translate(20, 136)">
        <g v-for="row in rows" :key="f + '-' + row.i" class="row">
          <rect :x="0" :y="row.i * 34" :width="M * S * row.frac" height="28" rx="5" fill="#5be39b" fill-opacity=".75" stroke="#141731" />
          <text :x="8" :y="row.i * 34 + 19" class="bl" style="fill:#141731">{{ row.frac === 1 ? '1 mol' : '½ mol' }}</text>
        </g>
      </g>
      <!-- везна -->
      <g transform="translate(655, 250)">
        <rect x="-70" y="60" width="140" height="70" rx="14" fill="#2a2f66" stroke="#a9a6d6" />
        <rect x="-80" y="48" width="160" height="12" rx="6" fill="#a9a6d6" />
        <rect x="-50" y="80" width="100" height="34" rx="6" fill="#0b0d22" />
        <text y="104" text-anchor="middle" class="scale">{{ nf(mShown) }} g</text>
        <ellipse cx="0" :cy="44 - pile * 0.3" :rx="20 + pile * 0.5" :ry="6 + pile * 0.25" fill="#cfe8ff" fill-opacity=".7" />
      </g>
      <text x="655" y="226" text-anchor="middle" class="hdr" style="fill:#ffb86b">N = n · Nₐ ≈ {{ nf(n * 6.022) }}·10²³</text>
    </svg>
    <template #controls>
      <div class="sim-controls">
        <q-input v-model="typed" dense outlined dark color="primary" class="formula-in" :label="$t('sims.mole.formula')" :error="!parsed" :error-message="$t('sims.mole.bad')" hide-bottom-space @update:model-value="sfxTick" />
        <div class="row q-gutter-xs">
          <q-btn v-for="s in SUBS" :key="s" dense outline rounded no-caps :color="s === typed ? 'primary' : 'grey-5'" class="q-px-sm" :label="sub(s)" @click="typed = s" />
        </div>
        <div class="ctl"><div class="ctl-label">n (mol) <b>{{ nf(n) }}</b></div><q-slider v-model="n" :min="0.5" :max="5" :step="0.5" markers color="positive" /></div>
        <div class="text-soft">{{ $t('sims.mole.note') }}</div>
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { useReport } from 'src/composables/report'
import { ref, computed, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import { sub } from 'src/data/elements'
import { parseAnyFormula, schoolMass, atomColor } from 'src/data/periodic'
import { sfx } from 'src/composables/sound'
import { useTween } from 'src/composables/svg'

const { locale } = useI18n()
const nf = v => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 2 }).format(v)
// всяка формула с елементи от цялата таблица, скоби и кристалохидрати (напр. CuSO4·5H2O)
const SUBS = ['H2O', 'O2', 'CO2', 'NaCl', 'CH4', 'NH3', 'C6H12O6', 'CaCO3', 'H2SO4', 'Ca(OH)2', 'Fe2O3', 'C2H5OH', 'CuSO4·5H2O', 'Al2(SO4)3']
const typed = ref('H2O'); const n = ref(2)
const parsed = computed(() => parseAnyFormula(typed.value))
// при грешно написана формула показваме последната вярна
const counts = ref({ H: 2, O: 1 }); const f = ref('H2O')
watch(parsed, v => { if (v) { counts.value = v; f.value = typed.value.replace(/\s+/g, '') } })
const M = computed(() => Object.entries(counts.value).reduce((s, [el, k]) => s + schoolMass(el) * k, 0))
useReport('MoleSim', () => ({ M: M.value, f: f.value }))
const S = computed(() => Math.min(8.5, 600 / M.value)) // мащаб: блокчетата винаги се побират
const bricks = computed(() => {
  const out = []; let x = 0
  Object.entries(counts.value).forEach(([el, k]) => {
    const w = schoolMass(el) * S.value
    if (k > 24) { out.push({ el, x, w: w * k }); x += w * k } else for (let i = 0; i < k; i++) { out.push({ el, x, w }); x += w }
  })
  return out
})
const breakdown = computed(() => Object.entries(counts.value).map(([el, k]) => (k > 1 ? `${k}·${nf(schoolMass(el))}` : `${nf(schoolMass(el))}`)).join(' + '))
let tickT = 0
function sfxTick () { const now = performance.now(); if (now - tickT > 120 && parsed.value) { sfx('tick'); tickT = now } }
const rows = computed(() => { const out = []; let left = n.value; let i = 0; while (left > 0) { out.push({ i, frac: left >= 1 ? 1 : 0.5 }); left -= 1; i++ } return out })
const mShown = useTween(() => n.value * M.value, 600)
const pile = computed(() => Math.min(60, mShown.value / 5))
function reset () { typed.value = 'H2O'; n.value = 2 }
</script>

<style scoped>
.hdr { font-size: 16px; font-weight: 800; fill: #e9e6ff; }
.bl { font-size: 13px; font-weight: 800; }
.brick { animation: popIn .4s var(--ease-spring) both; transform-box: fill-box; transform-origin: center; }
.formula-in { width: 190px; }
.row { animation: fadeIn .35s both; }
.scale { font-family: monospace; font-size: 18px; font-weight: 700; fill: #5be39b; }
@keyframes fadeIn { from { opacity: 0; transform: translateX(-20px) } to { opacity: 1; transform: none } }
</style>
