<template>
  <SimFrame :title="$t('sims.hamming.title')" :hint="$t('sims.hamming.hint')" @reset="reset">
    <svg viewBox="0 0 700 380" class="sim-svg">
      <!-- кръговете на Вен: всеки кръг трябва да има четен брой единици -->
      <g transform="translate(200 200)">
        <circle v-for="(c, i) in CIRCLES" :key="i" :cx="c.x" :cy="c.y" r="105" :fill="checks[i] ? 'rgba(255,107,129,.16)' : c.fill" :stroke="checks[i] ? '#ff6b81' : c.stroke" stroke-width="3" />
        <text v-for="(c, i) in CIRCLES" :key="'l' + i" :x="c.lx" :y="c.ly" text-anchor="middle" class="lbl small" :style="{ fill: checks[i] ? '#ff6b81' : c.stroke }">{{ c.name }} {{ checks[i] ? '✗' : '✓' }}</text>
        <g v-for="(pos, k) in SLOT" :key="k" :transform="`translate(${pos[0]} ${pos[1]})`" class="slot" role="button" tabindex="0" @click="flip(k)" @keydown.enter="flip(k)">
          <rect x="-20" y="-20" width="40" height="40" rx="8" :fill="k === fixedAt ? '#7fe0a8' : flipped.includes(k) ? '#ff9f5a' : '#141731'" :stroke="isParity(k) ? '#f5c451' : '#c9cbe6'" stroke-width="2" />
          <text y="8" text-anchor="middle" class="bit" :style="{ fill: k === fixedAt || flipped.includes(k) ? '#141731' : '#fff' }">{{ recv[k] }}</text>
          <text y="34" text-anchor="middle" class="lbl tiny">{{ NAMES[k] }}</text>
        </g>
      </g>
      <!-- изпратено / получено / поправено -->
      <g transform="translate(400 70)" class="lbl">
        <text y="0">{{ $t('sims.hamming.sent') }}</text>
        <text y="26" class="mono">{{ sent.join(' ') }}</text>
        <text y="70">{{ $t('sims.hamming.recv') }}</text>
        <text y="96" class="mono" style="fill:#ff9f5a">{{ recv.join(' ') }}</text>
        <text y="140">{{ $t('sims.hamming.syndrome') }}: <tspan style="fill:#ffe7a3">{{ syndrome ? $t('sims.hamming.errAt', { p: syndrome }) : $t('sims.hamming.noErr') }}</tspan></text>
        <text y="184">{{ $t('sims.hamming.data') }}: <tspan class="mono" :style="{ fill: dataOk ? '#7fe0a8' : '#ff6b81' }">{{ decoded.join('') }}</tspan> {{ dataOk ? '✓' : '✗' }}</text>
        <text v-if="flipped.length >= 2" y="226" class="small" style="fill:#ffb86b">{{ $t('sims.hamming.two') }}</text>
      </g>
    </svg>
    <template #controls>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">{{ $t('sims.hamming.message') }}</div>
          <div class="row q-gutter-xs">
            <q-btn v-for="(d, i) in data" :key="i" round unelevated :color="d ? 'amber' : 'grey-9'" :text-color="d ? 'dark' : 'white'" :label="String(d)" @click="toggleData(i)" />
          </div>
        </div>
        <q-btn unelevated rounded no-caps color="negative" icon="bolt" :label="$t('sims.hamming.noise')" @click="noise" />
        <q-btn outline rounded no-caps color="positive" icon="build" :label="$t('sims.hamming.fix')" :disable="!syndrome" @click="fix" />
        <q-btn flat rounded no-caps color="grey-4" icon="send" :label="$t('sims.hamming.resend')" @click="send" />
      </div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import { sfx } from 'src/composables/sound'
import { useReport } from 'src/composables/report'

// Код на Хеминг (7,4): към 4 бита данни се добавят 3 бита за четност p₁, p₂, p₃.
// Всеки кръг съдържа 4 бита и броят на единиците в него трябва да е четен. Ако един бит се обърне,
// точно кръговете, които го съдържат, „светват“ и номерът на грешния бит е p₁·1 + p₂·2 + p₃·4.
const { t } = useI18n()
// позиции 1..7: p1 p2 d1 p3 d2 d3 d4 (индекси 0..6)
const NAMES = ['p₁', 'p₂', 'd₁', 'p₃', 'd₂', 'd₃', 'd₄']
const COVER = [[0, 2, 4, 6], [1, 2, 5, 6], [3, 4, 5, 6]] // кои позиции проверява всеки бит за четност
const CIRCLES = [
  { x: -55, y: -35, fill: 'rgba(98,182,255,.1)', stroke: '#62b6ff', name: 'p₁', lx: -110, ly: -150 },
  { x: 55, y: -35, fill: 'rgba(245,196,81,.1)', stroke: '#f5c451', name: 'p₂', lx: 110, ly: -150 },
  { x: 0, y: 55, fill: 'rgba(127,224,168,.1)', stroke: '#7fe0a8', name: 'p₃', lx: 0, ly: 178 }
]
// къде е всеки бит в диаграмата
const SLOT = [[-95, -70], [95, -70], [0, -70], [0, 115], [-50, 30], [50, 30], [0, -5]]
const isParity = k => k === 0 || k === 1 || k === 3
const data = ref([1, 0, 1, 1])
const encode = d => { const c = [0, 0, d[0], 0, d[1], d[2], d[3]]; COVER.forEach((cov, i) => { const pi = [0, 1, 3][i]; c[pi] = cov.filter(x => x !== pi).reduce((s, x) => s ^ c[x], 0) }); return c }
const sent = ref(encode(data.value)); const recv = ref([...sent.value]); const flipped = ref([]); const fixedAt = ref(-1)
const checks = computed(() => COVER.map(cov => cov.reduce((s, x) => s ^ recv.value[x], 0)))
const syndrome = computed(() => checks.value[0] + 2 * checks.value[1] + 4 * checks.value[2])
const decoded = computed(() => [recv.value[2], recv.value[4], recv.value[5], recv.value[6]])
const dataOk = computed(() => decoded.value.join('') === data.value.join(''))
const seen = ref({ sent: 0, fixed: 0, two: false })
function send () { sent.value = encode(data.value); recv.value = [...sent.value]; flipped.value = []; fixedAt.value = -1; seen.value.sent++; sfx('whoosh') }
function toggleData (i) { const d = [...data.value]; d[i] ^= 1; data.value = d; send() }
function flip (k) { const r = [...recv.value]; r[k] ^= 1; recv.value = r; flipped.value = flipped.value.includes(k) ? flipped.value.filter(x => x !== k) : [...flipped.value, k]; fixedAt.value = -1; if (flipped.value.length >= 2) seen.value.two = true; sfx('zap') }
function noise () { flip(Math.floor(Math.random() * 7)) }
function fix () {
  const k = syndrome.value - 1; const r = [...recv.value]; r[k] ^= 1; recv.value = r; fixedAt.value = k
  if (dataOk.value && flipped.value.length === 1) { seen.value.fixed++; sfx('success') } else sfx('error')
  flipped.value = flipped.value.filter(x => x !== k)
}
function reset () { data.value = [1, 0, 1, 1]; send(); seen.value = { sent: 0, fixed: 0, two: false } }
useReport('HammingSim', () => ({ sent: seen.value.sent, fixed: seen.value.fixed, two: seen.value.two }))
void t
</script>

<style scoped>
.slot { cursor: pointer; }
.bit { font-size: 20px; font-weight: 800; pointer-events: none; }
.mono { font-family: monospace; font-size: 20px; letter-spacing: 2px; fill: #e9e6ff; }
.small { font-size: 13px; }
.tiny { font-size: 10px; }
</style>
