<template>
  <SimFrame :title="$t('sims.twos.title')" :hint="$t('sims.twos.hint')" @reset="reset">
    <svg viewBox="0 0 700 360" class="sim-svg">
      <!-- кръгът на 4-битовите кодове: като брояч на километри, след 1111 идва 0000 -->
      <g v-if="n === 4" transform="translate(180 185)">
        <circle r="128" fill="none" stroke="#262a55" stroke-width="30" />
        <g v-for="k in 16" :key="k" :transform="`rotate(${(k - 1) * 22.5})`">
          <g :transform="`translate(0 -128) rotate(${-(k - 1) * 22.5})`">
            <circle r="17" :fill="k - 1 === code ? '#ffd76a' : (k - 1) >= 8 ? 'rgba(255,107,129,.18)' : 'rgba(61,214,198,.14)'" :stroke="k - 1 === code ? '#f5c451' : 'transparent'" stroke-width="2" />
            <text y="5" text-anchor="middle" class="lbl tiny" :style="{ fill: k - 1 === code ? '#141731' : (k - 1) >= 8 ? '#ff9fae' : '#9ff0e6' }">{{ mn(signedOf(k - 1)) }}</text>
          </g>
        </g>
        <text y="-8" text-anchor="middle" class="lbl mono">{{ bits.join('') }}</text>
        <text y="22" text-anchor="middle" class="lbl big" style="fill:#ffe7a3">{{ mn(value) }}</text>
      </g>
      <!-- при 8 бита: числова права от −128 до 127 -->
      <g v-else transform="translate(40 185)">
        <line x1="0" x2="300" y1="0" y2="0" stroke="#4a4f8a" stroke-width="4" />
        <line x1="150" x2="150" y1="-10" y2="10" stroke="#c9cbe6" stroke-width="2" />
        <text x="0" y="30" class="lbl tiny" text-anchor="middle">−128</text><text x="150" y="30" class="lbl tiny" text-anchor="middle">0</text><text x="300" y="30" class="lbl tiny" text-anchor="middle">127</text>
        <circle :cx="(value + 128) / 255 * 300" cy="0" r="11" fill="#ffd76a" />
        <text :x="(value + 128) / 255 * 300" y="-22" text-anchor="middle" class="lbl big" style="fill:#ffe7a3">{{ mn(value) }}</text>
      </g>
      <!-- битовете -->
      <g :transform="`translate(${n === 4 ? 400 : 370} 70)`">
        <g v-for="(b, i) in bits" :key="i" :transform="`translate(${i * (n === 4 ? 66 : 38)} 0)`" class="bit" role="button" tabindex="0" @click="flip(i)" @keydown.enter="flip(i)">
          <rect :x="n === 4 ? -26 : -16" y="-24" :width="n === 4 ? 52 : 32" height="48" rx="10" :fill="b ? '#ffd76a' : '#262a55'" :stroke="i === 0 ? '#ff6b81' : b ? '#f5c451' : '#4a4f8a'" stroke-width="2.5" />
          <text y="8" text-anchor="middle" class="lbl big" :style="{ fill: b ? '#141731' : '#c9cbe6' }">{{ b }}</text>
          <text y="44" text-anchor="middle" class="lbl tiny">{{ i === 0 ? '−' : '' }}{{ 2 ** (n - 1 - i) }}</text>
        </g>
      </g>
      <g :transform="`translate(${n === 4 ? 380 : 360} 160)`" class="lbl" :class="{ narrow: n === 8 }">
        <text y="0">{{ $t('sims.twos.unsigned') }}: <tspan style="fill:#9ff0e6">{{ code }}</tspan></text>
        <text y="30">{{ $t('sims.twos.signed') }}: <tspan style="fill:#ffe7a3">{{ mn(value) }}</tspan></text>
        <text y="60" class="tiny">{{ sumText }}</text>
        <text v-if="steps.length" y="100" class="mono small">{{ steps[0] }}</text>
        <text v-if="steps.length > 1" y="126" class="mono small" style="fill:#7fe0a8">{{ steps[1] }}</text>
        <text v-if="check" y="166" class="mono small" style="fill:#ff9f5a">{{ check }}</text>
      </g>
    </svg>
    <template #controls>
      <div class="sim-controls">
        <q-btn-toggle v-model="n" rounded unelevated no-caps toggle-color="primary" toggle-text-color="dark" color="grey-9" text-color="grey-4" :options="[{ label: '4 bit', value: 4 }, { label: '8 bit', value: 8 }]" />
        <q-btn unelevated rounded no-caps color="primary" text-color="dark" icon="swap_vert" label="−x = ¬x + 1" @click="negate" />
        <q-btn outline rounded no-caps color="grey-4" label="x + (−x)" @click="sumCheck" />
        <q-btn flat rounded no-caps color="grey-4" label="+1" @click="setCode((code + 1) % 2 ** n)" />
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import SimFrame from 'components/ui/SimFrame.vue'
import { sfx } from 'src/composables/sound'
import { useReport } from 'src/composables/report'

// Допълнителен код (two's complement): най-старшият бит „струва“ −2ⁿ⁻¹. Отрицанието е „обърни всички битове и добави 1“,
// а събирането на положителни и отрицателни числа става с един и същ суматор.
const n = ref(4); const code = ref(5); const steps = ref([]); const check = ref('')
const negDone = ref(false); const minDone = ref(false); const zeroDone = ref(false)
const bits = computed(() => [...code.value.toString(2).padStart(n.value, '0')].map(Number))
const mn = v => String(v).replace('-', '−')
const signedOf = c => (c >= 2 ** (n.value - 1) ? c - 2 ** n.value : c)
const value = computed(() => signedOf(code.value))
const sumText = computed(() => {
  const terms = bits.value.map((b, i) => (b ? (i === 0 ? -1 : 1) * 2 ** (n.value - 1 - i) : 0)).filter(Boolean)
  if (!terms.length) return '0'
  return terms.map((v, k) => (k === 0 ? (v < 0 ? '−' + -v : String(v)) : (v < 0 ? ' − ' + -v : ' + ' + v))).join('') + ' = ' + String(value.value).replace('-', '−')
})
const toBits = c => c.toString(2).padStart(n.value, '0')
function setCode (c) { code.value = c; steps.value = []; check.value = '' }
function flip (i) { const v = [...bits.value]; v[i] = 1 - v[i]; setCode(parseInt(v.join(''), 2)); sfx('click') }
function negate () {
  const M = 2 ** n.value; const inv = (M - 1) ^ code.value; const neg = (inv + 1) % M
  steps.value = [`¬${toBits(code.value)} = ${toBits(inv)}`, `${toBits(inv)} + 1 = ${toBits(neg)}  (${mn(signedOf(neg))})`]
  if (value.value > 0) negDone.value = true
  code.value = neg; check.value = ''; sfx('whoosh')
}
function sumCheck () {
  const M = 2 ** n.value; const neg = ((M - 1) ^ code.value) + 1
  check.value = `${toBits(code.value)} + ${toBits(neg % M)} = 1${'0'.repeat(n.value)} → ${'0'.repeat(n.value)}`
  if (code.value) zeroDone.value = true
  sfx('ding')
}
watch(n, (v, o) => { const old = code.value >= 2 ** (o - 1) ? code.value - 2 ** o : code.value; const lim = 2 ** (v - 1); const nv = Math.max(-lim, Math.min(lim - 1, old)); code.value = ((nv % 2 ** v) + 2 ** v) % 2 ** v; steps.value = []; check.value = '' })
watch(code, c => { if (c === 2 ** (n.value - 1)) minDone.value = true })
function reset () { n.value = 4; setCode(5); negDone.value = false; minDone.value = false; zeroDone.value = false }
useReport('TwosSim', () => ({ neg: negDone.value, min: minDone.value, zero: zeroDone.value }))
</script>

<style scoped>
.bit { cursor: pointer; }
.bit:focus-visible rect { stroke: #fff; }
.big { font-size: 22px; }
.tiny { font-size: 13px; }
.small { font-size: 15px; }
.narrow .small { font-size: 12.5px; }
.mono { font-family: monospace; letter-spacing: 1px; }
</style>
