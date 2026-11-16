<template>
  <SimFrame :title="$t('sims.mystery.title')" :hint="$t('sims.mystery.hint')" @reset="newPuzzle">
    <svg viewBox="0 0 680 330" class="sim-svg">
      <text x="340" y="40" text-anchor="middle" class="eq">{{ eqText }}</text>
      <!-- везната -->
      <g transform="translate(340 170)">
        <polygon points="-24,130 24,130 0,10" fill="#8c8fb8" />
        <g :transform="`rotate(${tiltT})`">
          <rect x="-240" y="-4" width="480" height="8" rx="4" fill="#c0c0c8" />
          <line x1="-200" y1="0" x2="-200" y2="40" stroke="#c0c0c8" stroke-width="2" /><line x1="200" y1="0" x2="200" y2="40" stroke="#c0c0c8" stroke-width="2" />
          <rect x="-270" y="40" width="140" height="8" rx="4" fill="#c0c0c8" /><rect x="130" y="40" width="140" height="8" rx="4" fill="#c0c0c8" />
          <!-- лява страна: кутията (+ a тежести) -->
          <g transform="translate(-200 40)">
            <template v-if="op === 'times'">
              <g v-for="k in a" :key="'bx' + k" :transform="`translate(${(k - (a + 1) / 2) * 22 - 10} -30)`"><rect width="20" height="30" rx="3" fill="#9d8cff" /><text x="10" y="21" text-anchor="middle" class="q">?</text></g>
            </template>
            <template v-else>
              <rect x="-62" y="-44" width="44" height="44" rx="6" fill="#9d8cff" /><text x="-40" y="-14" text-anchor="middle" class="qb">{{ guess === null ? '?' : guess }}</text>
              <text x="22" y="-14" text-anchor="middle" class="w">{{ op === 'plus' ? '+' + a : '−' + a }}</text>
            </template>
          </g>
          <!-- дясна страна -->
          <g transform="translate(200 40)"><rect x="-30" y="-34" width="60" height="34" rx="6" fill="#f5c451" /><text y="-11" text-anchor="middle" class="w2">{{ b }}</text></g>
        </g>
      </g>
      <text v-if="guess !== null" x="340" y="80" text-anchor="middle" class="verdict" :style="{ fill: guess === x ? '#5be39b' : '#ffb27a' }">
        {{ guess === x ? $t('sims.mystery.right') : leftValue > b ? $t('sims.mystery.heavy') : $t('sims.mystery.light') }}
      </text>
    </svg>
    <template #controls>
      <div class="row justify-center q-mb-sm">
        <q-btn-toggle v-model="op" unelevated rounded no-caps toggle-color="primary" toggle-text-color="dark" color="grey-9"
          :options="[{ value: 'plus', label: '□ + a' }, { value: 'minus', label: '□ − a' }, { value: 'times', label: 'a · □' }]" />
      </div>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">{{ $t('sims.mystery.guess') }} <b>{{ guess === null ? '—' : guess }}</b></div>
          <q-slider :model-value="guess ?? 0" :min="0" :max="30" markers color="purple-3" @update:model-value="setGuess" /></div>
      </div>
      <div class="row justify-center q-gutter-sm q-mt-sm">
        <q-btn outline rounded no-caps color="grey-4" icon="lightbulb" :label="$t('sims.mystery.inverse')" @click="showInv = !showInv" />
        <q-btn unelevated rounded no-caps color="primary" text-color="dark" icon="casino" :label="$t('sims.mystery.new')" @click="newPuzzle" />
      </div>
      <div v-if="showInv" class="readout formula q-mt-md text-center" style="font-size:1.2rem">{{ inverse }}</div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import SimFrame from 'components/ui/SimFrame.vue'
import { sfx } from 'src/composables/sound'
import { useTween } from 'src/composables/svg'
import { useReport } from 'src/composables/report'

const op = ref('plus'); const x = ref(9); const a = ref(5)
const guess = ref(null); const tries = ref(0); const solved = ref(0); const showInv = ref(false)
const b = computed(() => (op.value === 'plus' ? x.value + a.value : op.value === 'minus' ? x.value - a.value : a.value * x.value))
const leftValue = computed(() => (guess.value === null ? 0 : op.value === 'plus' ? guess.value + a.value : op.value === 'minus' ? guess.value - a.value : a.value * guess.value))
const tilt = computed(() => (guess.value === null ? -8 : Math.max(-12, Math.min(12, (b.value - leftValue.value) * -1.5))))
const tiltT = useTween(() => tilt.value, 500)
const eqText = computed(() => (op.value === 'plus' ? `□ + ${a.value} = ${b.value}` : op.value === 'minus' ? `□ − ${a.value} = ${b.value}` : `${a.value} · □ = ${b.value}`))
const inverse = computed(() => (op.value === 'plus' ? `□ = ${b.value} − ${a.value} = ${x.value}` : op.value === 'minus' ? `□ = ${b.value} + ${a.value} = ${x.value}` : `□ = ${b.value} : ${a.value} = ${x.value}`))
function setGuess (v) {
  guess.value = v; tries.value++
  if (v === x.value) { solved.value++; sfx('success') } else sfx('tick')
}
function newPuzzle () {
  if (op.value === 'times') { a.value = 2 + Math.floor(Math.random() * 5); x.value = 2 + Math.floor(Math.random() * 6) }
  else { a.value = 2 + Math.floor(Math.random() * 9); x.value = (op.value === 'minus' ? a.value : 0) + 3 + Math.floor(Math.random() * 15) }
  guess.value = null; tries.value = 0; showInv.value = false
}
watch(op, newPuzzle)
useReport('MysteryBoxSim', () => ({ op: op.value, ok: guess.value === x.value, tries: tries.value, solved: solved.value }))
</script>

<style scoped>
.eq { fill: #fff; font-size: 30px; font-weight: 800; font-family: 'Philosopher', serif; }
.q { fill: #141731; font-size: 16px; font-weight: 900; }
.qb { fill: #141731; font-size: 22px; font-weight: 900; }
.w { fill: #ffe7a3; font-size: 22px; font-weight: 900; }
.w2 { fill: #141731; font-size: 18px; font-weight: 900; }
.verdict { font-size: 18px; font-weight: 800; }
</style>
