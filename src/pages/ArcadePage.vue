<template>
  <q-page>
    <div class="page-wrap">
      <div class="text-overline text-accent">{{ $t('play.arcade.kicker') }}</div>
      <h2>{{ $t('play.arcade.title') }}</h2>

      <!-- избор на игра -->
      <div v-if="!game" class="row q-col-gutter-lg q-mt-sm">
        <div v-for="g in GAMES" :key="g.id" class="col-12 col-sm-6 col-md-4">
          <div class="glass game q-pa-lg column" :class="{ locked: !un.isOpen('game', g.id) }" :style="{ '--gc': g.color }" @click="open(g.id)">
            <div class="row items-center no-wrap">
              <q-icon :name="g.icon" size="44px" :style="{ color: g.color }" />
              <q-chip v-if="!un.isOpen('game', g.id)" dense icon="lock" color="grey-9" text-color="grey-4" class="q-ml-sm">{{ un.unlockOf('game', g.id).price }} 💎</q-chip>
              <q-badge v-if="g.isNew" rounded color="accent" text-color="dark" class="q-ml-sm" :label="$t('play.arcade.new')" />
            </div>
            <div class="font-title q-mt-sm" style="font-size:1.5rem">{{ $t(g.key ? `${g.key}.name` : `play.arcade.${g.id}.name`) }}</div>
            <p class="text-soft col q-mt-xs">{{ $t(g.key ? `${g.key}.desc` : `play.arcade.${g.id}.desc`) }}</p>
            <div v-if="!un.isOpen('game', g.id)" class="text-faint">{{ $t('shop.unlock.orEarn', { n: un.unlockOf('game', g.id).crystals, have: progress.crystals }) }}</div>
            <div v-else-if="g.id === 'quick'" class="text-faint">{{ $t('quick.best', { n: play.quick.best }) }}</div>
            <div v-else-if="g.id === 'conquest'" class="text-faint">{{ $t('cq.best', { n: play.arcade.conquest || 0 }) }}</div>
            <div v-else-if="g.id !== 'duel'" class="text-faint">{{ $t('play.arcade.best', { n: play.arcade[g.id] || 0 }) }}</div>
          </div>
        </div>
      </div>

      <!-- „Завоевател“ и „Двойки“ -->
      <div v-else-if="game === 'conquest'" class="glass q-pa-md q-pa-sm-lg"><ConquestGame @exit="game = null" /></div>
      <div v-else-if="game === 'pairs'" class="glass q-pa-md q-pa-sm-lg"><PairsGame @exit="game = null" /></div>

      <!-- „Прецени на око“ -->
      <div v-else-if="game === 'est'" class="glass q-pa-lg">
        <div class="row items-center q-mb-md"><q-btn flat round icon="arrow_back" @click="game = null" /><div class="text-overline q-ml-sm">{{ $t('play.arcade.est.name') }} · {{ round + 1 }}/10</div><q-space /><div class="readout">{{ $t('play.arcade.points') }}: <b class="q-ml-xs text-gold">{{ score }}</b></div></div>
        <template v-if="round < 10">
          <p class="question">{{ eq.text }}</p>
          <svg v-if="eq.kind === 'angle'" viewBox="-110 -110 220 130" class="est-svg">
            <line x1="0" y1="0" x2="100" y2="0" stroke="#e6e9ff" stroke-width="4" stroke-linecap="round" />
            <line x1="0" y1="0" :x2="100 * Math.cos(eq.ans * Math.PI / 180)" :y2="-100 * Math.sin(eq.ans * Math.PI / 180)" stroke="#e6e9ff" stroke-width="4" stroke-linecap="round" />
            <path :d="`M30 0 A30 30 0 ${eq.ans > 180 ? 1 : 0} 0 ${30 * Math.cos(eq.ans * Math.PI / 180)} ${-30 * Math.sin(eq.ans * Math.PI / 180)}`" fill="none" stroke="#f5c451" stroke-width="3" />
          </svg>
          <svg v-else-if="eq.kind === 'bar'" viewBox="0 0 400 50" class="est-svg">
            <rect x="0" y="5" width="400" height="40" rx="8" fill="rgba(255,255,255,.08)" stroke="#a9a6d6" />
            <rect x="0" y="5" :width="4 * eq.ans" height="40" rx="8" fill="#62b6ff" />
          </svg>
          <div class="ctl q-mt-md" style="max-width: 560px">
            <div class="ctl-label">{{ $t('play.arcade.est.guess') }} <b>{{ guess }}{{ eq.unit }}</b></div>
            <q-slider v-model="guess" :min="eq.min" :max="eq.max" :step="eq.step" color="warning" :disable="shown" />
          </div>
          <div class="row items-center q-gutter-md q-mt-md">
            <q-btn v-if="!shown" unelevated rounded color="primary" text-color="dark" no-caps icon="check" :label="$t('ui.check')" @click="reveal" />
            <template v-else>
              <div class="readout">{{ $t('play.arcade.est.answer') }}: <b class="q-ml-xs">{{ eq.ansText }}</b> · +{{ last }}</div>
              <q-btn unelevated rounded color="primary" text-color="dark" no-caps icon-right="arrow_forward" :label="$t('play.arcade.next')" @click="nextEst" />
            </template>
          </div>
        </template>
        <div v-else class="text-center q-pa-lg"><div class="font-title" style="font-size:2rem">{{ score }} / 1000</div><p class="text-soft">{{ $t('play.arcade.reward', { n: reward }) }}</p><q-btn unelevated rounded color="primary" text-color="dark" no-caps icon="replay" :label="$t('play.boss.again')" @click="open('est')" /></div>
      </div>

      <!-- „Светкавица“ -->
      <div v-else-if="game === 'blitz'" class="glass q-pa-lg" :class="{ shake }">
        <div class="row items-center q-mb-md"><q-btn flat round icon="arrow_back" @click="stop" /><div class="text-overline q-ml-sm">{{ $t('play.arcade.blitz.name') }}</div><q-space />
          <div class="readout q-mr-sm"><q-icon name="timer" class="q-mr-xs" />{{ Math.ceil(left) }} s</div><div class="readout">{{ $t('play.arcade.points') }}: <b class="q-ml-xs text-gold">{{ score }}</b></div></div>
        <template v-if="left > 0">
          <q-linear-progress :value="left / 60" color="warning" track-color="grey-9" rounded class="q-mb-lg" />
          <div class="blitz-q formula">{{ bq.text }} = ?</div>
          <div class="row justify-center q-mt-md"><q-input ref="bin" v-model="answer" outlined dark autofocus color="primary" class="answer-input" inputmode="numeric" @keyup.enter="blitzCheck" /></div>
          <div v-if="streak >= 3" class="text-center q-mt-sm combo-t">🔥 ×{{ streak }}</div>
        </template>
        <div v-else class="text-center q-pa-lg"><div class="font-title" style="font-size:2rem">{{ score }}</div><p class="text-soft">{{ $t('play.arcade.reward', { n: reward }) }}</p><q-btn unelevated rounded color="primary" text-color="dark" no-caps icon="replay" :label="$t('play.boss.again')" @click="open('blitz')" /></div>
      </div>

      <!-- „Дуел“ на едно устройство -->
      <div v-else class="glass q-pa-lg">
        <div class="row items-center q-mb-md"><q-btn flat round icon="arrow_back" @click="game = null" /><div class="text-overline q-ml-sm">{{ $t('play.arcade.duel.name') }} · {{ $t('play.arcade.duel.to', { n: WIN }) }}</div></div>
        <div v-if="!duelWinner" class="blitz-q formula q-mb-md">{{ dq.text }} = ?</div>
        <div v-else class="text-center q-pa-md"><div class="font-title" style="font-size:2rem">{{ $t('play.arcade.duel.winner', { n: duelWinner }) }}</div><q-btn unelevated rounded color="primary" text-color="dark" no-caps icon="replay" class="q-mt-md" :label="$t('play.boss.again')" @click="open('duel')" /></div>
        <div class="row q-col-gutter-md">
          <div v-for="pl in [1, 2]" :key="pl" class="col-6">
            <div class="duel-side q-pa-md" :class="'p' + pl">
              <div class="row items-center"><b>{{ $t('play.arcade.duel.player', { n: pl }) }}</b><q-space /><span class="font-title" style="font-size:1.6rem">{{ pts[pl - 1] }}</span></div>
              <div class="text-faint q-mb-sm" style="font-size:.8rem">{{ $t('play.arcade.duel.keys') }}: {{ pl === 1 ? 'A S D' : 'J K L' }}</div>
              <div class="row q-gutter-sm justify-center">
                <q-btn v-for="(o, i) in dq.opts" :key="i" unelevated rounded no-caps size="lg" class="opt" :color="pl === 1 ? 'pink-4' : 'light-blue-4'" text-color="dark" :label="String(o)" :disable="!!duelWinner || locked" @click="duelPick(pl, i)" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <q-dialog :model-value="!!lockedItem" @update:model-value="v => { if (!v) lockedItem = null }">
      <div style="width:min(460px,94vw)"><LockedPanel v-if="lockedItem" :item="lockedItem" /></div>
    </q-dialog>
  </q-page>
</template>

<script setup>
import ConquestGame from 'components/arcade/ConquestGame.vue'
import PairsGame from 'components/arcade/PairsGame.vue'
import LockedPanel from 'components/ui/LockedPanel.vue'
import { useUnlocks } from 'src/composables/unlocks'
import { useProgress } from 'stores/progress'
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePlay } from 'stores/play'
import { useRouter } from 'vue-router'
import { parseAnswer } from 'src/data/challenges'
import { sfx } from 'src/composables/sound'

const { t, locale } = useI18n(); const play = usePlay(); const router = useRouter()
const nf = v => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: 2 }).format(v)
const GAMES = [
  { id: 'quick', key: 'quick', icon: 'timer', color: '#3dd6c6', isNew: true },
  { id: 'conquest', key: 'cq', icon: 'flag', color: '#7fe0a8', isNew: true },
  { id: 'pairs', key: 'cq.pairs', icon: 'style', color: '#b49cff', isNew: true },
  { id: 'geo', key: 'map.quiz', icon: 'travel_explore', color: '#a3e635', isNew: true },
  { id: 'est', icon: 'visibility', color: '#f5c451' }, { id: 'blitz', icon: 'bolt', color: '#ff6b81' }, { id: 'duel', icon: 'people', color: '#62b6ff' }
]
const game = ref(null); const score = ref(0); const reward = ref(0)
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1))

// ── Прецени на око ──
const round = ref(0); const guess = ref(0); const shown = ref(false); const last = ref(0); const eq = ref({})
function makeEst () {
  const k = ['pct', 'sqrt', 'angle', 'bar', 'mult', 'pi'][R(0, 5)]
  if (k === 'pct') { const p = [5, 10, 15, 20, 25, 30, 40, 60, 75][R(0, 8)]; const n = R(4, 40) * 10; const ans = (p * n) / 100; return { kind: k, text: t('play.arcade.est.pct', { p, n }), ans, ansText: nf(ans), min: 0, max: n, step: 1, unit: '', scale: n } }
  if (k === 'sqrt') { const n = R(10, 900); const ans = Math.sqrt(n); return { kind: k, text: t('play.arcade.est.sqrt', { n }), ans, ansText: nf(ans), min: 0, max: 30, step: 0.5, unit: '', scale: 30 } }
  if (k === 'angle') { const ans = R(10, 170); return { kind: k, text: t('play.arcade.est.angle'), ans, ansText: ans + '°', min: 0, max: 180, step: 1, unit: '°', scale: 180 } }
  if (k === 'bar') { const ans = R(3, 97); return { kind: k, text: t('play.arcade.est.bar'), ans, ansText: ans + '%', min: 0, max: 100, step: 1, unit: '%', scale: 100 } }
  if (k === 'mult') { const a = R(12, 49); const b = R(12, 49); const ans = a * b; return { kind: k, text: t('play.arcade.est.mult', { a, b }), ans, ansText: nf(ans), min: 0, max: 2500, step: 10, unit: '', scale: 2500 } }
  const r = R(2, 15); const ans = Math.PI * r * r; return { kind: k, text: t('play.arcade.est.pi', { r }), ans, ansText: nf(ans), min: 0, max: 720, step: 2, unit: '', scale: 720 }
}
function nextEst () { round.value++; shown.value = false; if (round.value >= 10) { finish('est', score.value, Math.floor(score.value / 100)); return } eq.value = makeEst(); guess.value = Math.round((eq.value.min + eq.value.max) / 2 / eq.value.step) * eq.value.step }
function reveal () {
  const err = Math.abs(guess.value - eq.value.ans) / eq.value.scale
  last.value = Math.max(0, Math.round(100 * (1 - err * 5))); score.value += last.value; shown.value = true
  sfx(last.value >= 80 ? 'success' : last.value >= 40 ? 'ding' : 'error')
}

// ── Светкавица ──
const left = ref(60); const answer = ref(''); const bq = ref({}); const streak = ref(0); const shake = ref(false); const bin = ref(null)
let timer = 0
function makeArith () {
  const k = R(0, 4)
  if (k === 0) { const a = R(2, 12); const b = R(2, 12); return { text: `${a} × ${b}`, ans: a * b } }
  if (k === 1) { const a = R(10, 99); const b = R(10, 99); return { text: `${a} + ${b}`, ans: a + b } }
  if (k === 2) { const a = R(30, 120); const b = R(5, a); return { text: `${a} − ${b}`, ans: a - b } }
  if (k === 3) { const b = R(2, 12); const ans = R(2, 12); return { text: `${b * ans} : ${b}`, ans } }
  const a = R(2, 15); return { text: `${a}²`, ans: a * a }
}
function blitzCheck () {
  const v = parseAnswer(answer.value); if (Number.isNaN(v)) return
  if (v === bq.value.ans) { streak.value++; score.value += 1 + Math.floor(streak.value / 3); sfx(streak.value % 3 === 0 ? 'zap' : 'tick') } else { streak.value = 0; sfx('error'); shake.value = true; setTimeout(() => { shake.value = false }, 400) }
  answer.value = ''; bq.value = makeArith()
}
function stop () { clearInterval(timer); game.value = null }

// ── Дуел ──
const WIN = 7; const pts = ref([0, 0]); const dq = ref({ opts: [] }); const locked = ref(false)
const duelWinner = computed(() => (pts.value[0] >= WIN ? 1 : pts.value[1] >= WIN ? 2 : 0))
function makeDuel () {
  const q = makeArith(); const opts = new Set([q.ans])
  while (opts.size < 3) opts.add(q.ans + R(-12, 12) || q.ans + 1)
  const arr = [...opts].sort(() => Math.random() - 0.5)
  return { ...q, opts: arr, correct: arr.indexOf(q.ans) }
}
function duelPick (pl, i) {
  if (locked.value || duelWinner.value) return
  const ok = i === dq.value.correct; const winner = ok ? pl : 3 - pl
  pts.value = pts.value.map((p, k) => (k === winner - 1 ? p + 1 : p)); sfx(ok ? 'ding' : 'error')
  locked.value = true
  setTimeout(() => { locked.value = false; if (!duelWinner.value) dq.value = makeDuel(); else { sfx('win'); play.arcadeScore('duels', (play.arcade.duels || 0) + 1, 0) } }, 500)
}
function onKey (e) {
  if (game.value !== 'duel') return
  const m = { a: [1, 0], s: [1, 1], d: [1, 2], j: [2, 0], k: [2, 1], l: [2, 2] }[e.key.toLowerCase()]
  if (m) duelPick(m[0], m[1])
}

function finish (mode, sc, dia) { reward.value = dia; play.arcadeScore(mode, sc, dia) }
const un = useUnlocks(); const progress = useProgress()
const lockedItem = ref(null)
function open (id) {
  if (!un.isOpen('game', id)) { lockedItem.value = un.unlockOf('game', id); return }
  if (id === 'geo') { router.push({ name: 'map', query: { quiz: '1' } }); return }
  if (id === 'quick') { router.push({ name: 'quick' }); return }
  clearInterval(timer); game.value = id; score.value = 0; reward.value = 0
  if (id === 'est') { round.value = -1; nextEst() }
  if (id === 'blitz') {
    left.value = 60; streak.value = 0; answer.value = ''; bq.value = makeArith()
    timer = setInterval(() => { left.value -= 0.1; if (left.value <= 0) { clearInterval(timer); left.value = 0; sfx('win'); finish('blitz', score.value, Math.floor(score.value / 4)) } }, 100)
  }
  if (id === 'duel') { pts.value = [0, 0]; dq.value = makeDuel() }
  sfx('whoosh')
}
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => { clearInterval(timer); window.removeEventListener('keydown', onKey) })
</script>

<style scoped>
.game { height: 100%; cursor: pointer; transition: transform .25s var(--ease-spring), border-color .25s; border: 1px solid transparent; }
.game:hover { transform: translateY(-4px); border-color: color-mix(in srgb, var(--gc) 55%, transparent); }
.question { font-size: 1.35rem; font-weight: 700; }
.est-svg { width: 100%; max-width: 420px; display: block; margin: 0 auto; }
.blitz-q { font-size: 3rem; text-align: center; }
.answer-input { width: 200px; font-size: 1.5rem; }
.combo-t { font-weight: 900; color: #ffb86b; font-size: 1.3rem; }
.duel-side { border-radius: 16px; background: rgba(255,255,255,.04); }
.duel-side.p1 { border: 1px solid rgba(255,107,129,.4); } .duel-side.p2 { border: 1px solid rgba(98,182,255,.4); }
.opt { min-width: 80px; font-weight: 900; font-size: 1.3rem; }
.shake { animation: shakeX .4s; }
@keyframes shakeX { 20%, 60% { transform: translateX(-6px); } 40%, 80% { transform: translateX(6px); } }
.game.locked { opacity: .72; filter: saturate(.6); }
</style>
