<template>
  <SimFrame :title="$t('sims.twenty.title')" :hint="$t('sims.twenty.hint')" @reset="newGame">
    <svg viewBox="0 0 700 260" class="sim-svg">
      <!-- интервалът, в който още може да е тайното число -->
      <rect x="40" y="90" width="620" height="40" rx="8" fill="#262a55" />
      <rect :x="X(lo)" y="90" :width="Math.max(4, X(hi + 1) - X(lo))" height="40" rx="8" fill="#62b6ff" fill-opacity=".75" />
      <text x="40" y="160" class="lbl small">1</text>
      <text x="660" y="160" text-anchor="end" class="lbl small">{{ fmt(N) }}</text>
      <text :x="(X(lo) + X(hi + 1)) / 2" y="80" text-anchor="middle" class="lbl" style="fill:#cfe6ff">{{ fmt(lo) }} … {{ fmt(hi) }}</text>
      <line v-if="!done" :x1="X(ask + 0.5)" :x2="X(ask + 0.5)" y1="84" y2="136" stroke="#ffe7a3" stroke-width="3" />
      <text x="350" y="40" text-anchor="middle" class="big">{{ done ? $t('sims.twenty.found', { n: fmt(secret), q: asked }) : $t('sims.twenty.left', { n: fmt(hi - lo + 1) }) }}</text>
      <!-- лента с битове: всеки въпрос с отговор да/не = 1 бит -->
      <g transform="translate(40 190)">
        <rect v-for="i in Math.max(best, asked)" :key="i" :x="(i - 1) * 30" y="0" width="24" height="24" rx="5" :fill="i <= asked ? (i <= best ? '#7fe0a8' : '#ff9f5a') : 'rgba(255,255,255,.08)'" />
        <text x="0" y="48" class="lbl small">{{ $t('sims.twenty.bits', { q: asked, b: best }) }}</text>
      </g>
    </svg>
    <template #controls>
      <div class="sim-controls">
        <div class="ctl"><div class="ctl-label">{{ $t('sims.twenty.range') }}</div>
          <q-btn-toggle v-model="N" dense rounded unelevated no-caps toggle-color="primary" toggle-text-color="dark" color="grey-10" text-color="grey-4"
            :options="[16, 100, 1000, 1000000].map(v => ({ label: '1–' + fmt(v), value: v }))" @update:model-value="newGame" />
        </div>
        <div class="ctl"><div class="ctl-label">{{ $t('sims.twenty.question', { x: fmt(ask) }) }}</div><q-slider v-model="ask" :min="lo" :max="Math.max(lo, hi - 1)" :disable="done" color="amber" /></div>
        <div class="row q-gutter-sm">
          <q-btn unelevated rounded no-caps color="primary" text-color="dark" icon="help" :label="$t('sims.twenty.ask', { x: fmt(ask) })" :disable="done || lo === hi" @click="question" />
          <q-btn outline rounded no-caps color="teal-3" icon="call_split" :label="$t('sims.twenty.half')" :disable="done" @click="ask = Math.floor((lo + hi) / 2)" />
          <q-btn flat rounded no-caps color="grey-4" icon="replay" :label="$t('sims.twenty.again')" @click="newGame" />
        </div>
      </div>
      <div v-if="answer" class="text-center q-mt-sm answer">{{ answer }}</div>
    </template>
  </SimFrame>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import SimFrame from 'components/ui/SimFrame.vue'
import { sfx } from 'src/composables/sound'
import { useReport } from 'src/composables/report'

// Игра на 20 въпроса: компютърът си е намислил число. Всеки въпрос с отговор „да“/„не“ носи най-много 1 бит
// информация, ако разделя възможностите наполовина. Затова за N числа стигат ⌈log₂ N⌉ въпроса (за милион: 20).
const { t, locale } = useI18n()
const N = ref(100); const lo = ref(1); const hi = ref(100); const ask = ref(50); const asked = ref(0); const secret = ref(1); const answer = ref('')
const wins = ref([]) // [{ N, asked, best }]
const best = computed(() => Math.ceil(Math.log2(N.value)))
const done = computed(() => lo.value === hi.value)
const fmt = n => n.toLocaleString(locale.value === 'en' ? 'en-US' : 'bg-BG')
const X = v => 40 + ((v - 1) / N.value) * 620
function newGame () { lo.value = 1; hi.value = N.value; secret.value = 1 + Math.floor(Math.random() * N.value); asked.value = 0; ask.value = Math.floor((1 + N.value) / 2); answer.value = '' }
function question () {
  asked.value++
  const yes = secret.value > ask.value
  answer.value = t(yes ? 'sims.twenty.yes' : 'sims.twenty.no', { x: fmt(ask.value) })
  if (yes) lo.value = ask.value + 1; else hi.value = ask.value
  sfx('tick')
  if (lo.value === hi.value) { wins.value.push({ N: N.value, asked: asked.value, best: best.value }); sfx('success') } else ask.value = Math.floor((lo.value + hi.value) / 2) - (Math.random() < 0.5 ? 0 : Math.floor((hi.value - lo.value) / 4))
  ask.value = Math.max(lo.value, Math.min(hi.value - 1, ask.value))
}
newGame()
useReport('TwentySim', () => ({ wins: wins.value.length, optimal: wins.value.some(w => w.N >= 100 && w.asked <= w.best), million: wins.value.some(w => w.N === 1000000 && w.asked <= 20) }))
</script>

<style scoped>
.small { font-size: 13px; }
.big { font-size: 22px; font-weight: 800; fill: #e9e6ff; }
.answer { font-size: 1.1rem; font-weight: 700; color: #ffe7a3; }
</style>
