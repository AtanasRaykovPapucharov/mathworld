<template>
  <div>
    <div class="row items-center q-mb-sm q-gutter-y-xs">
      <q-btn flat round icon="arrow_back" :aria-label="$t('cq.back')" @click="$emit('exit')" />
      <div class="text-overline q-ml-xs">{{ $t('cq.pairs.name') }}</div>
      <q-space />
      <div class="row no-wrap q-gutter-x-sm">
        <div class="readout">{{ $t('cq.pairs.moves') }}: <b>{{ moves }}</b></div>
        <div class="readout">{{ $t('cq.pairs.found') }}: <b>{{ found }}/{{ N }}</b></div>
      </div>
    </div>
    <div class="row items-center q-gutter-sm q-mb-md">
      <span class="text-soft">{{ $t('cq.level') }}</span>
      <q-select v-model="grade" dense outlined emit-value map-options :options="gradeOpts" style="min-width: 150px" @update:model-value="deal" />
      <span class="text-faint gt-xs">{{ $t('cq.pairs.tip') }}</span>
    </div>
    <div class="grid">
      <button v-for="(c, i) in cards" :key="c.k" type="button" class="card" :class="{ up: c.up || c.done, done: c.done, bad: c.bad }"
        :aria-label="c.up || c.done ? c.text : '?'" :disabled="c.done" @click="flip(i)">
        <span class="face back">?</span>
        <span class="face front" :class="{ expr: c.expr }">{{ c.text }}</span>
      </button>
    </div>
    <div v-if="found === N" class="glass q-pa-lg q-mt-md text-center">
      <div class="font-title" style="font-size:1.6rem">{{ $t('cq.pairs.done', { n: moves }) }}</div>
      <div class="text-gold text-h6 q-my-sm">{{ $t('play.arcade.points') }}: {{ score }} · {{ $t('play.arcade.reward', { n: reward }) }}</div>
      <q-btn unelevated rounded no-caps color="primary" text-color="dark" icon="replay" :label="$t('cq.again')" @click="deal" />
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { quizPair } from 'src/composables/quiz'
import { useProfile } from 'stores/profile'
import { usePlay } from 'stores/play'
import { sfx } from 'src/composables/sound'

// „Двойки“: 6 израза и 6 резултата, обърнати с гръб. Намери кой израз към кой резултат отива.
defineEmits(['exit'])
const { t, locale } = useI18n(); const play = usePlay()
const N = 6
const grade = ref(useProfile().grade ?? 3)
const gradeOpts = computed(() => [...Array.from({ length: 12 }, (_, i) => ({ label: t('cq.grade', { n: i + 1 }), value: i + 1 })), { label: t('cq.gradeAll'), value: 0 }])
const cards = ref([]); const moves = ref(0); const score = ref(0); const reward = ref(0)
const found = computed(() => cards.value.filter(c => c.done).length / 2)
let open = []; let lock = false; let k = 0
function deal () {
  const used = new Set(); const list = []
  for (let guard = 0; list.length < N * 2 && guard < 200; guard++) {
    const q = quizPair(grade.value, locale.value)
    if (used.has(q.ans) || used.has(q.q)) continue
    used.add(q.ans); used.add(q.q)
    list.push({ k: k++, id: list.length / 2, text: q.q, expr: true }, { k: k++, id: list.length / 2, text: q.ans, expr: false })
  }
  cards.value = list.map(c => ({ ...c, up: false, done: false, bad: false })).sort(() => Math.random() - 0.5)
  moves.value = 0; score.value = 0; reward.value = 0; open = []; lock = false
}
function flip (i) {
  const c = cards.value[i]
  if (lock || c.up || c.done) return
  c.up = true; open.push(i); sfx('tick')
  if (open.length < 2) return
  moves.value++
  const [a, b] = open.map(j => cards.value[j]); open = []
  if (a.id === b.id) {
    a.done = b.done = true; sfx('ding')
    if (found.value === N) {
      score.value = Math.max(10, 100 - (moves.value - N) * 6); reward.value = Math.floor(score.value / 20)
      play.arcadeScore('pairs', score.value, reward.value); sfx('win')
    }
  } else {
    lock = true; a.bad = b.bad = true
    setTimeout(() => { a.up = b.up = false; a.bad = b.bad = false; lock = false }, 900)
  }
}
deal()
</script>

<style scoped>
.grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }
@media (max-width: 599px) { .grid { grid-template-columns: repeat(3, 1fr); gap: 8px; } }
.card { position: relative; aspect-ratio: 4 / 3; border: 0; padding: 0; background: none; cursor: pointer; perspective: 600px; font: inherit; color: inherit; }
.face { position: absolute; inset: 0; display: grid; place-items: center; border-radius: 14px; backface-visibility: hidden; transition: transform .45s var(--ease-out, ease); padding: 6px; text-align: center; }
.back { background: linear-gradient(135deg, #3b3f78, #262a55); border: 2px solid rgba(255,255,255,.08); font-size: 1.8rem; font-weight: 800; color: rgba(245,196,81,.6); }
.front { background: rgba(98,182,255,.14); border: 2px solid rgba(98,182,255,.5); transform: rotateY(180deg); font-weight: 800; font-size: clamp(1rem, 3.6vw, 1.5rem); line-height: 1.15; word-break: break-word; }
.front.expr { background: rgba(245,196,81,.12); border-color: rgba(245,196,81,.55); font-size: clamp(.85rem, 3vw, 1.2rem); }
.card.up .back { transform: rotateY(180deg); }
.card.up .front { transform: rotateY(360deg); }
.card.done .front { background: rgba(127,224,168,.2); border-color: #7fe0a8; }
.card.bad .front { border-color: #ff6b81; }
.card:focus-visible { outline: 3px solid var(--gold); border-radius: 14px; }
.card:disabled { cursor: default; }
</style>
