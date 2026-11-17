<template>
  <SimFrame :title="$t('sims.binary.title')" :hint="$t('sims.binary.hint')" @reset="reset">
    <svg viewBox="0 0 700 360" class="sim-svg">
      <text x="350" y="40" text-anchor="middle" class="lbl" style="fill:#ffe7a3">{{ $t('sims.binary.target', { n: target }) }}</text>
      <g v-for="(on, i) in bits" :key="i" :transform="`translate(${70 + i * 80} 150)`" class="lamp" role="button" tabindex="0"
        :aria-label="`${VALUES[i]}: ${on ? 1 : 0}`" @click="flip(i)" @keydown.enter="flip(i)">
        <circle r="30" :fill="on ? '#ffe7a3' : '#262a55'" :stroke="on ? '#f5c451' : '#4a4f8a'" stroke-width="3" :class="{ lit: on }" />
        <text y="8" text-anchor="middle" class="bit" :style="{ fill: on ? '#141731' : '#9aa0c8' }">{{ on ? 1 : 0 }}</text>
        <text y="60" text-anchor="middle" class="lbl small">{{ VALUES[i] }}</text>
        <text y="80" text-anchor="middle" class="lbl tiny">2{{ SUP[7 - i] }}</text>
      </g>
      <text x="350" y="270" text-anchor="middle" class="sum">{{ sumText }}</text>
      <text x="350" y="318" text-anchor="middle" class="lbl">{{ $t('sims.binary.letter') }}: <tspan style="fill:#7fe0a8; font-weight:800">{{ letter }}</tspan></text>
    </svg>
    <template #controls>
      <div class="row justify-center q-gutter-md q-mb-md">
        <div class="readout">{{ $t('sims.binary.binary') }}: <b class="mono">{{ bits.map(b => (b ? 1 : 0)).join('') }}</b></div>
        <div class="readout">{{ $t('sims.binary.decimal') }}: <b>{{ value }}</b></div>
        <div class="readout">{{ $t('sims.binary.solved') }}: <b>{{ solved }}</b></div>
      </div>
      <div class="sim-controls">
        <q-btn unelevated rounded no-caps color="primary" text-color="dark" icon="casino" :label="$t('sims.binary.newTarget')" @click="newTarget" />
        <q-btn outline rounded no-caps color="grey-4" icon="power_settings_new" :label="$t('sims.binary.allOff')" @click="bits = Array(8).fill(false)" />
        <q-btn outline rounded no-caps color="grey-4" icon="text_fields" label="A = 65" @click="setValue(65)" />
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import SimFrame from 'components/ui/SimFrame.vue'
import { sfx } from 'src/composables/sound'
import { useReport } from 'src/composables/report'

// Двоични числа: 8 лампички = 8 бита = 1 байт. Всяка лампичка струва двойно повече от дясната си съседка.
// Компютърът пази буквите като числа: A = 65, B = 66… (кодът ASCII).
const VALUES = [128, 64, 32, 16, 8, 4, 2, 1]
const SUP = ['⁰', '¹', '²', '³', '⁴', '⁵', '⁶', '⁷']
const bits = ref(Array(8).fill(false)); const target = ref(13); const solved = ref(0); const allLit = ref(false); const madeA = ref(false)
const value = computed(() => bits.value.reduce((s, b, i) => s + (b ? VALUES[i] : 0), 0))
const sumText = computed(() => { const parts = VALUES.filter((v, i) => bits.value[i]); return parts.length ? `${parts.join(' + ')} = ${value.value}` : '0' })
const letter = computed(() => (value.value >= 33 && value.value <= 126 ? String.fromCharCode(value.value) : '-'))
function flip (i) { const b = [...bits.value]; b[i] = !b[i]; bits.value = b; sfx('click') }
function setValue (n) { bits.value = VALUES.map(v => (n & v) > 0) }
function newTarget () { target.value = 1 + Math.floor(Math.random() * (solved.value < 3 ? 31 : 255)); sfx('pop') }
watch(value, v => {
  if (v === target.value) { solved.value++; sfx('success'); setTimeout(newTarget, 700) }
  if (v === 255) allLit.value = true
  if (v === 65) madeA.value = true
})
function reset () { bits.value = Array(8).fill(false); solved.value = 0; target.value = 13 }
useReport('BinarySim', () => ({ solved: solved.value, all: allLit.value, a: madeA.value }))
</script>

<style scoped>
.lamp { cursor: pointer; }
.lamp:focus-visible circle { stroke: #fff; }
.lit { filter: drop-shadow(0 0 12px #f5c451); }
.bit { font-size: 24px; font-weight: 800; fill: #141731; pointer-events: none; }
.small { font-size: 14px; }
.tiny { font-size: 11px; }
.sum { font-size: 22px; font-weight: 700; fill: #e9e6ff; font-family: 'Philosopher', serif; }
.mono { font-family: monospace; letter-spacing: 2px; }
</style>
