<template>
  <div class="cq">
    <!-- горна лента: назад, рунд, резултат -->
    <div class="row items-center no-wrap q-mb-sm top">
      <q-btn flat round icon="arrow_back" :aria-label="$t('cq.back')" @click="$emit('exit')" />
      <div class="text-overline q-ml-xs ellipsis">{{ $t('cq.name') }}<span v-if="phase === 'play'" class="gt-xs"> · {{ $t('cq.round', { n: Math.min(round, ROUNDS), m: ROUNDS }) }}</span><span v-if="phase === 'play'" class="lt-sm"> · {{ Math.min(round, ROUNDS) }}/{{ ROUNDS }}</span></div>
      <q-space />
      <div v-if="phase !== 'setup'" class="score row no-wrap">
        <div v-for="(p, i) in PLAYERS" :key="i" class="chip" :style="{ '--pc': p.color }" :title="$t(`cq.p${i}`)">
          <span class="dot" /><span class="gt-xs q-mr-xs">{{ $t(`cq.p${i}`) }}</span><b>{{ counts[i] }}</b>
        </div>
      </div>
    </div>

    <!-- подсказка какво да направиш сега -->
    <div class="status row items-center no-wrap" :class="{ busy }" aria-live="polite">
      <q-icon :name="phase === 'setup' ? 'flag' : busy ? 'hourglass_top' : phase === 'over' ? 'emoji_events' : 'touch_app'" size="20px" class="q-mr-sm" />
      <span>{{ statusText }}</span>
    </div>

    <!-- край -->
    <div v-if="phase === 'over'" ref="overEl" class="glass q-pa-lg q-mb-md text-center over">
      <div class="font-title" style="font-size:1.8rem">{{ winner === 0 ? $t('cq.win') : $t('cq.lose', { p: $t(`cq.p${winner}`) }) }}</div>
      <p class="text-soft q-mt-sm">{{ $t('cq.result', { n: counts[0], m: REGIONS.length }) }}</p>
      <div class="text-gold text-h6 q-mb-md">{{ $t('play.arcade.reward', { n: reward }) }}</div>
      <q-btn unelevated rounded no-caps color="primary" text-color="dark" icon="replay" :label="$t('cq.again')" @click="reset" />
    </div>

    <!-- настройки преди играта -->
    <div v-if="phase === 'setup'" class="row items-center q-gutter-sm q-my-sm">
      <span class="text-soft">{{ $t('cq.level') }}</span>
      <q-select v-model="grade" dense outlined emit-value map-options :options="gradeOpts" style="min-width: 150px" />
      <q-btn rounded outline no-caps color="primary" icon="shuffle" :label="$t('cq.random')" @click="pending = REGIONS[Math.floor(Math.random() * REGIONS.length)].id" />
    </div>
    <div v-if="phase === 'setup' && pending" class="row items-center q-gutter-sm q-mb-sm confirm">
      <span class="text-h6">🏰 {{ rName(pending) }}</span>
      <q-btn unelevated rounded no-caps color="primary" text-color="dark" icon-right="arrow_forward" :label="$t('cq.startHere')" @click="start(pending)" />
    </div>

    <!-- картата -->
    <div class="map-wrap">
      <svg :viewBox="`0 0 ${MAP_W} ${MAP_H}`" class="map" role="group" :aria-label="$t('cq.map')">
        <path v-for="r in REGIONS" :key="r.id" :d="r.d" class="reg"
          :class="{ can: canPick(r.id), pickable: phase === 'setup', target: qRegion === r.id, flash: flashId === r.id }"
          :fill="fillOf(r.id)" @click="onRegion(r.id)" @mouseenter="hover = r.id" @mouseleave="hover = null">
          <title>{{ rName(r.id) }}</title>
        </path>
        <g class="labels" pointer-events="none">
          <text v-for="r in REGIONS" v-show="r.r >= 19 || hover === r.id" :key="r.id" :x="r.c[0]" :y="r.c[1] + 4" text-anchor="middle" class="rl">{{ rName(r.id) }}</text>
        </g>
        <g pointer-events="none">
          <text v-for="(h, i) in homes" :key="'h' + i" :x="REGION[h].c[0]" :y="REGION[h].c[1] - 10" text-anchor="middle" class="castle">🏰</text>
        </g>
      </svg>
      <div v-if="hover" class="hover-name">{{ rName(hover) }}</div>
    </div>

    <!-- дневник и легенда -->
    <div v-if="phase !== 'setup'" class="row q-col-gutter-md q-mt-xs">
      <div class="col-12 col-sm-7">
        <div v-for="(l, i) in log" :key="l.k" class="log" :style="{ opacity: 1 - i * 0.2 }">{{ l.text }}</div>
      </div>
      <div class="col-12 col-sm-5 text-faint legend">
        <div>🏰 {{ $t('cq.legendHome') }}</div>
        <div><span class="dash" /> {{ $t('cq.legendCan') }}</div>
      </div>
    </div>

    <!-- въпросът -->
    <q-dialog v-model="qOpen" persistent :maximized="$q.screen.lt.sm" transition-show="scale" transition-hide="fade">
      <div class="glass qcard column" :style="{ '--pc': PLAYERS[qBy].color }">
        <div class="text-overline" :style="{ color: PLAYERS[qBy].color }">
          {{ qKind === 'attack' ? $t('cq.attack', { r: rName(qRegion) }) : $t('cq.defend', { p: $t(`cq.p${qBy}`), r: rName(qRegion) }) }}
        </div>
        <div class="qtext q-my-md">{{ quiz.q }}</div>
        <div class="opts">
          <button v-for="(o, i) in quiz.opts" :key="i" type="button" class="opt"
            :class="{ ok: picked !== null && i === quiz.correct, bad: picked === i && i !== quiz.correct }" :disabled="picked !== null" @click="answer(i)">{{ o }}</button>
        </div>
        <transition name="fade-up">
          <div v-if="picked !== null" class="q-mt-md">
            <div class="fb" :class="picked === quiz.correct ? 'text-positive' : 'text-orange-3'">
              {{ picked === quiz.correct ? (qKind === 'attack' ? $t('cq.took', { r: rName(qRegion) }) : $t('cq.held', { r: rName(qRegion) })) : $t('cq.wrong', { a: quiz.ans }) }}
            </div>
            <div v-if="picked === quiz.correct && qRegion" class="fact q-mt-sm">📍 {{ $t(`cq.r.${qRegion}.fact`) }}</div>
            <div class="row justify-end q-mt-md">
              <q-btn unelevated rounded no-caps color="primary" text-color="dark" icon-right="arrow_forward" :label="$t('cq.continue')" autofocus @click="closeQ" />
            </div>
          </div>
        </transition>
      </div>
    </q-dialog>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useQuasar } from 'quasar'
import { REGIONS, REGION, MAP_W, MAP_H } from 'src/data/bulgaria'
import { quizQuestion } from 'src/composables/quiz'
import { useProfile } from 'stores/profile'
import { usePlay } from 'stores/play'
import { sfx } from 'src/composables/sound'

// „Завоевател“: трима играчи си поделят областите на България. Превземаш съседна област, като решиш задача;
// противниците (Мъглата и Шумът) също се разширяват и понякога нападат — тогава защитаваш с вярна задача.
// Родните области (🏰) не могат да бъдат превзети. След 14 рунда печели този с най-много области.
defineEmits(['exit'])
const $q = useQuasar(); const { t, locale } = useI18n(); const play = usePlay(); const profile = useProfile()
const ROUNDS = 14
const PLAYERS = [{ color: '#62b6ff' }, { color: '#b49cff' }, { color: '#ff9f5a' }]
const gradeOpts = computed(() => [...Array.from({ length: 12 }, (_, i) => ({ label: t('cq.grade', { n: i + 1 }), value: i + 1 })), { label: t('cq.gradeAll'), value: 0 }])
const grade = ref(profile.grade ?? 4)

const phase = ref('setup'); const own = ref({}); const homes = ref([]); const round = ref(1)
const busy = ref(false); const log = ref([]); const reward = ref(0); const hover = ref(null); const flashId = ref(null)
let logK = 0
const rName = id => (id ? t(`cq.r.${id}.name`) : '')
const counts = computed(() => [0, 1, 2].map(p => REGIONS.filter(r => own.value[r.id] === p).length))
const winner = computed(() => { const c = counts.value; return c[0] >= c[1] && c[0] >= c[2] ? 0 : c[1] >= c[2] ? 1 : 2 })
const pending = ref(null); const overEl = ref(null)
const fillOf = id => (own.value[id] === undefined ? (phase.value === 'setup' && pending.value === id ? PLAYERS[0].color : phase.value === 'setup' && hover.value === id ? '#3d4380' : '#262a55') : PLAYERS[own.value[id]].color)
const isHome = id => homes.value.includes(id)
const adjacentTo = (id, p) => REGION[id].n.some(n => own.value[n] === p)
const canPick = id => phase.value === 'play' && !busy.value && !qOpen.value && own.value[id] !== 0 && !isHome(id) && adjacentTo(id, 0)
const targets = computed(() => REGIONS.filter(r => own.value[r.id] !== 0 && !isHome(r.id) && adjacentTo(r.id, 0)))
const statusText = computed(() => {
  if (phase.value === 'setup') return pending.value ? t('cq.confirmHome') : t('cq.pickHome')
  if (phase.value === 'over') return t('cq.over')
  if (busy.value) return t('cq.enemyTurn')
  return targets.value.length ? t('cq.yourTurn') : t('cq.stuck')
})
function say (text) { log.value = [{ k: logK++, text }, ...log.value].slice(0, 4) }
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))

// разстояния по съседство — противниците тръгват далеч от теб и един от друг
function dist (from) {
  const d = { [from]: 0 }; const q = [from]
  while (q.length) { const x = q.shift(); for (const n of REGION[x].n) if (d[n] === undefined) { d[n] = d[x] + 1; q.push(n) } }
  return d
}
function start (id) {
  if (phase.value !== 'setup') return
  const d0 = dist(id)
  const b1 = REGIONS.map(r => r.id).sort((a, b) => d0[b] - d0[a] || Math.random() - 0.5)[0]
  const d1 = dist(b1)
  const b2 = REGIONS.map(r => r.id).filter(r => r !== id && r !== b1).sort((a, b) => Math.min(d0[b], d1[b]) - Math.min(d0[a], d1[a]) || Math.random() - 0.5)[0]
  own.value = { [id]: 0, [b1]: 1, [b2]: 2 }; homes.value = [id, b1, b2]
  phase.value = 'play'; round.value = 1; log.value = []
  say(t('cq.started', { r: rName(id) })); sfx('whoosh')
}
function reset () { pending.value = null; phase.value = 'setup'; own.value = {}; homes.value = []; log.value = []; reward.value = 0 }

// ── въпроси ──
const qOpen = ref(false); const quiz = ref({ q: '', opts: [] }); const picked = ref(null)
const qKind = ref('attack'); const qRegion = ref(null); const qBy = ref(0)
let resolveQ = null
function ask (kind, region, by) {
  quiz.value = quizQuestion(grade.value, locale.value); picked.value = null
  qKind.value = kind; qRegion.value = region; qBy.value = by; qOpen.value = true
  return new Promise(resolve => { resolveQ = resolve })
}
function answer (i) { picked.value = i; sfx(i === quiz.value.correct ? 'success' : 'error') }
function closeQ () { qOpen.value = false; setTimeout(() => { qRegion.value = null }, 300); const ok = picked.value === quiz.value.correct; setTimeout(() => resolveQ?.(ok), 200) }
function flash (id) { flashId.value = id; setTimeout(() => { if (flashId.value === id) flashId.value = null }, 900) }

async function onRegion (id) {
  if (phase.value === 'setup') { pending.value = id; sfx('tick'); return }
  if (!canPick(id)) return
  const from = own.value[id]
  const ok = await ask('attack', id, 0)
  if (ok) {
    own.value = { ...own.value, [id]: 0 }; flash(id)
    say(from === undefined ? t('cq.logTook', { r: rName(id) }) : t('cq.logTookFrom', { r: rName(id), p: t(`cq.p${from}`) }))
  } else say(t('cq.logMissed', { r: rName(id) }))
  await enemies()
}
async function enemies () {
  busy.value = true
  for (const b of [1, 2]) {
    await sleep(650)
    const mine = REGIONS.filter(r => own.value[r.id] === b)
    const cand = REGIONS.filter(r => own.value[r.id] !== b && !isHome(r.id) && mine.some(m => m.n.includes(r.id)))
    if (!cand.length) continue
    const free = cand.filter(r => own.value[r.id] === undefined)
    // свободните области първо; после — нападение (по-често срещу по-силния играч)
    const pool = free.length && Math.random() < 0.8 ? free : cand.filter(r => own.value[r.id] !== undefined).length ? cand.filter(r => own.value[r.id] !== undefined) : free
    const target = pool[Math.floor(Math.random() * pool.length)]
    const victim = own.value[target.id]
    if (victim === 0) {
      const held = await ask('defend', target.id, b)
      if (held) say(t('cq.logHeld', { r: rName(target.id), p: t(`cq.p${b}`) }))
      else { own.value = { ...own.value, [target.id]: b }; flash(target.id); say(t('cq.logLost', { r: rName(target.id), p: t(`cq.p${b}`) })) }
    } else if (Math.random() < (victim === undefined ? 0.75 : 0.5)) {
      own.value = { ...own.value, [target.id]: b }; flash(target.id)
      say(victim === undefined ? t('cq.logBotTook', { p: t(`cq.p${b}`), r: rName(target.id) }) : t('cq.logBotFight', { p: t(`cq.p${b}`), q: t(`cq.p${victim}`), r: rName(target.id) }))
      sfx('tick')
    }
  }
  round.value++
  busy.value = false
  if (round.value > ROUNDS || counts.value[0] === REGIONS.length) finish()
  else if (!targets.value.length) { say(t('cq.stuck')); await enemies() }
}
function finish () {
  phase.value = 'over'
  const n = counts.value[0]; reward.value = Math.round(n / 2) + (winner.value === 0 ? 6 : 0)
  play.arcadeScore('conquest', n, reward.value); sfx(winner.value === 0 ? 'win' : 'ding')
  setTimeout(() => overEl.value?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 100)
}
</script>

<style scoped>
.top { min-height: 44px; }
.score { gap: 6px; }
.chip { display: inline-flex; align-items: center; gap: 4px; padding: 3px 10px; border-radius: 999px; background: color-mix(in srgb, var(--pc) 16%, transparent); font-size: .85rem; white-space: nowrap; }
.chip .dot { width: 10px; height: 10px; border-radius: 50%; background: var(--pc); margin-right: 2px; }
.status { padding: 8px 14px; border-radius: 12px; background: rgba(245,196,81,.08); color: var(--gold-hi, #ffe7a3); margin-bottom: 8px; font-size: .98rem; }
.status.busy { background: rgba(180,156,255,.1); color: #d9ccff; }
.map-wrap { position: relative; border-radius: 16px; background: radial-gradient(ellipse at 50% 40%, rgba(98,182,255,.08), transparent 70%); }
.map { width: 100%; height: auto; max-height: 72vh; display: block; margin: 0 auto; touch-action: manipulation; }
.reg { stroke: #0b0d22; stroke-width: 1.4; stroke-linejoin: round; transition: fill .35s, filter .2s; }
.reg.pickable { cursor: pointer; }
.reg.pickable:hover { filter: brightness(1.35); }
.reg.can { cursor: pointer; stroke: #f5c451; stroke-width: 2.2; stroke-dasharray: 7 5; animation: march 1.4s linear infinite; }
.reg.can:hover { filter: brightness(1.25); }
.reg.target { stroke: #fff; stroke-width: 3; }
.reg.flash { animation: flash .9s ease-out; }
@keyframes march { to { stroke-dashoffset: -24; } }
@keyframes flash { 0% { filter: brightness(2); } 100% { filter: brightness(1); } }
.rl { font-size: 13px; font-weight: 700; fill: #f4f2ff; paint-order: stroke; stroke: rgba(11,13,34,.85); stroke-width: 3px; }
.castle { font-size: 18px; }
.hover-name { position: absolute; left: 10px; bottom: 8px; padding: 2px 10px; border-radius: 999px; background: rgba(11,13,34,.8); font-size: .85rem; pointer-events: none; }
.log { font-size: .92rem; padding: 2px 0; }
.confirm { padding: 6px 4px; }
.legend { font-size: .85rem; }
.dash { display: inline-block; width: 22px; height: 0; border-top: 2px dashed #f5c451; vertical-align: middle; margin-right: 4px; }
.qcard { width: 100%; max-width: 520px; padding: 22px; border: 2px solid var(--pc); background: #161a3c !important; box-shadow: 0 20px 60px rgba(0,0,0,.6); }
.qtext { font-size: 1.8rem; font-weight: 800; text-align: center; line-height: 1.3; word-break: break-word; }
.opts { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.opt { min-height: 58px; border-radius: 14px; border: 2px solid var(--line); background: rgba(255,255,255,.05); color: inherit; font: inherit; font-size: 1.35rem; font-weight: 700; cursor: pointer; transition: transform .12s, background .2s, border-color .2s; }
.opt:hover:not(:disabled) { transform: translateY(-2px); border-color: var(--pc); }
.opt:focus-visible { outline: 3px solid var(--gold); }
.opt.ok { background: rgba(127,224,168,.22); border-color: #7fe0a8; }
.opt.bad { background: rgba(255,107,129,.18); border-color: #ff6b81; }
.opt:disabled { cursor: default; }
.fb { font-weight: 800; font-size: 1.1rem; }
.fact { padding: 8px 12px; border-radius: 12px; background: rgba(255,255,255,.05); font-size: .95rem; }
@media (max-width: 599px) {
  .rl { font-size: 17px; }
  .labels text { display: none; }
  .qcard { max-width: none; height: 100%; justify-content: center; border-radius: 0; }
  .qtext { font-size: 1.6rem; }
}
@media (prefers-reduced-motion: reduce) { .reg.can { animation: none; } }
</style>
