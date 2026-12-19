<template>
  <q-page>
    <div class="page-wrap finale">
      <div class="text-overline text-accent">{{ $t('fin.kicker') }}</div>
      <h2>{{ $t('fin.title') }}</h2>

      <!-- заключено: трябват победени пазители -->
      <div v-if="!unlocked" class="glass q-pa-xl text-center q-mt-md">
        <q-icon name="lock" size="48px" color="grey-6" />
        <p class="text-soft q-mt-md">{{ $t('fin.locked', { n: NEED, k: beaten }) }}</p>
        <div class="row justify-center q-gutter-sm q-mt-sm">
          <router-link v-for="w in PLAYABLE_WORLDS" :key="w.id" :to="{ name: 'boss', params: { worldId: w.id } }" class="wpill" :class="{ ok: play.bosses[w.id] }" :style="{ '--wc': w.color }">
            {{ play.bosses[w.id] ? '✓' : '·' }} {{ $t(`worlds.${w.id}.name`) }}
          </router-link>
        </div>
      </div>

      <template v-else>
        <div v-if="phase === 'intro'" class="glass q-pa-lg q-mt-md intro">
          <p v-for="(p, i) in tm('fin.intro')" :key="i" class="para">{{ rt(p) }}</p>
          <div class="row justify-center"><q-btn unelevated rounded color="primary" text-color="dark" size="lg" no-caps icon="flash_on" :label="$t('fin.go')" class="btn-glow" @click="begin" /></div>
        </div>

        <!-- атласът: островите се оцветяват при всеки верен отговор -->
        <div class="glass q-pa-md q-mt-md arena" :class="{ hit: hitAnim }">
          <svg viewBox="-270 -185 540 370" class="atlas">
            <defs>
              <radialGradient id="fog-g"><stop offset="0" stop-color="#9aa0c8" stop-opacity=".95" /><stop offset="1" stop-color="#4a4f8a" stop-opacity=".2" /></radialGradient>
            </defs>
            <g v-for="(w, i) in PLAYABLE_WORLDS" :key="w.id" :transform="`translate(${pos(i).x} ${pos(i).y})`">
              <circle r="30" :fill="cleared[i] ? w.color : dim(w.color)" :stroke="i === stage && phase === 'fight' ? '#fff' : 'rgba(255,255,255,.15)'" :stroke-width="i === stage && phase === 'fight' ? 3 : 1.5" class="isle" :class="{ glow: cleared[i] }" :style="{ '--wc': w.color }" />
              <text y="5" text-anchor="middle" class="isle-t" :class="{ on: cleared[i] }">{{ cleared[i] ? '✦' : '?' }}</text>
              <text y="46" text-anchor="middle" class="lbl tiny">{{ shortName(w.id) }}</text>
            </g>
            <!-- Мъглата в средата се свива -->
            <g v-if="phase !== 'won'" :transform="`scale(${0.35 + 0.65 * (1 - doneCount / NW)})`">
              <path :d="fogPath" fill="url(#fog-g)" />
              <circle cx="-14" cy="-6" r="6" fill="#141731" /><circle cx="14" cy="-6" r="6" fill="#141731" />
              <path :d="phase === 'lost' ? 'M-14 16 Q0 26 14 16' : 'M-14 18 Q0 8 14 18'" stroke="#141731" stroke-width="4" fill="none" stroke-linecap="round" />
            </g>
            <g v-else class="sun"><circle r="44" fill="#ffe7a3" /><text y="10" text-anchor="middle" style="font-size:30px">✦</text></g>
          </svg>
          <div class="row items-center justify-center q-gutter-md">
            <div class="row items-center q-gutter-xs"><q-icon v-for="k in LIVES" :key="k" :name="k <= lives ? 'favorite' : 'favorite_border'" color="pink-4" size="24px" /></div>
            <div class="readout">{{ $t('fin.freed', { n: doneCount, m: NW }) }}</div>
          </div>
          <p class="text-soft text-center q-mt-sm q-mb-none">{{ line }}</p>
        </div>

        <div v-if="phase === 'fight' && q" class="glass q-pa-lg q-mt-md" :class="{ shake }" :style="{ borderTop: `3px solid ${PLAYABLE_WORLDS[stage].color}` }">
          <div class="text-overline" :style="{ color: PLAYABLE_WORLDS[stage].color }">{{ $t(`worlds.${PLAYABLE_WORLDS[stage].id}.name`) }}<span v-if="q.chapter"> · {{ $t(`chapters.${q.chapter}.title`) }}</span></div>
          <p class="question">{{ q.text }}</p>
          <div v-if="q.kind === 'number'" class="row q-gutter-md items-center">
            <q-input v-model="answer" outlined dark :autofocus="$q.platform.is.desktop" color="primary" class="answer-input" inputmode="decimal" :placeholder="$t('ui.yourAnswer')" @keyup.enter="check" />
            <q-btn unelevated rounded color="primary" text-color="dark" no-caps size="lg" icon-right="bolt" :label="$t('play.boss.strike')" :disable="!answer" @click="check" />
          </div>
          <div v-else class="opts">
            <button v-for="(o, i) in q.opts" :key="i" type="button" class="opt" @click="pick(i)">{{ o }}</button>
          </div>
          <div v-if="reveal" class="solution q-mt-md"><span class="text-faint q-mr-sm">{{ $t('ui.solution') }}</span><span class="formula" style="font-size:1.1rem;white-space:normal">{{ reveal }}</span></div>
        </div>

        <div v-else-if="phase === 'lost'" class="glass q-pa-xl text-center q-mt-md">
          <div class="font-title" style="font-size:1.8rem">{{ $t('fin.lost') }}</div>
          <p class="text-soft q-mt-sm">{{ $t('fin.lostText') }}</p>
          <q-btn unelevated rounded color="primary" text-color="dark" no-caps icon="replay" :label="$t('fin.again')" @click="begin" />
        </div>

        <div v-else-if="phase === 'won'" class="glass q-pa-xl q-mt-md ending">
          <div class="font-title text-center" style="font-size:2rem">{{ $t('fin.won') }}</div>
          <p v-for="(p, i) in tm('fin.ending')" :key="i" class="para q-mt-md" :style="{ animationDelay: i * 0.6 + 's' }">{{ rt(p) }}</p>
          <div class="text-center q-mt-lg">
            <div class="badge-title">🏅 {{ $t('fin.titleBadge') }}</div>
            <div v-if="firstWin" class="text-gold q-mt-sm">{{ $t('fin.reward') }}</div>
            <div class="row justify-center q-gutter-md q-mt-md">
              <q-btn unelevated rounded color="primary" text-color="dark" no-caps icon="map" :label="$t('nav.atlas')" :to="{ name: 'atlas' }" />
              <q-btn outline rounded color="grey-4" no-caps icon="replay" :label="$t('fin.again')" @click="begin" />
            </div>
          </div>
          <SeriesCard compact class="q-mt-xl" />
        </div>
      </template>
    </div>
  </q-page>
</template>

<script setup>
import SeriesCard from 'components/ui/SeriesCard.vue'
// неосвободеният остров: цветът на света, смесен с тъмносиньо (по-светъл от чистия тъмен фон)
const dim = hex => { const h = parseInt(hex.slice(1), 16); const m = (c, b) => Math.round(c * 0.42 + b * 0.58); return `rgb(${m(h >> 16, 42)}, ${m((h >> 8) & 255, 46)}, ${m(h & 255, 92)})` }
import { ref, computed, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import { PLAYABLE_WORLDS } from 'src/data/worlds'
import { makeChallenge, parseAnswer } from 'src/data/challenges'
import { quizQuestion } from 'src/composables/quiz'
import { useProgress } from 'stores/progress'
import { usePlay } from 'stores/play'
import { useProfile } from 'stores/profile'
import { blobPath } from 'src/composables/svg'
import { sfx } from 'src/composables/sound'

// Финалът: „Сърцето на Мъглата“. По една задача от всеки свят; верният отговор освобождава острова.
// Задачата е от решена глава в този свят (до класа на детето); ако няма такава, бърза задача за класа.
// Отключва се след NEED победени пазители (или в свободен режим).
const { t, tm, rt, locale } = useI18n(); const progress = useProgress(); const play = usePlay(); const profile = useProfile()
const NEED = 3; const LIVES = 3
const beaten = computed(() => PLAYABLE_WORLDS.filter(w => play.bosses[w.id]).length)
const unlocked = computed(() => progress.freeMode || beaten.value >= NEED)
const phase = ref('intro'); const stage = ref(0); const lives = ref(LIVES); const NW = PLAYABLE_WORLDS.length; const cleared = ref(Array(NW).fill(false))
const q = ref(null); const answer = ref(''); const reveal = ref(''); const shake = ref(false); const hitAnim = ref(false); const firstWin = ref(false)
const line = ref(t('fin.taunt'))
const doneCount = computed(() => cleared.value.filter(Boolean).length)
const pos = i => { const a = -Math.PI / 2 + (i * 2 * Math.PI) / NW; return { x: Math.cos(a) * 205, y: Math.sin(a) * 128 } }
// кратко име на острова: без „Светът на“
const shortName = id => t(`worlds.${id}.name`).replace(/^(Светът на |The World of |World of )/, '')
const wob = ref(0); const timer = setInterval(() => { wob.value++ }, 140); onBeforeUnmount(() => clearInterval(timer))
const fogPath = computed(() => blobPath(0, 0, 70, 3 + (wob.value % 7), 11, 0.18, 0.8))
const nf = (x, d = 2) => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: d }).format(x)
const grade = () => (profile.grade === null || profile.grade === 0 ? 12 : profile.grade)

function newQuestion () {
  const w = PLAYABLE_WORLDS[stage.value]; const g = grade()
  const pool = w.chapters.filter(c => c.grade <= g)
  const done = pool.filter(c => progress.isDone(c.id))
  const list = done.length ? done : pool
  if (list.length) {
    const ch = list[Math.floor(Math.random() * list.length)]
    const c = makeChallenge(ch.id, 1 + Math.floor(Math.random() * 6), 1 + Math.floor(Math.random() * 6), nf)
    const params = Object.fromEntries(Object.entries(c.params || {}).map(([k, v]) => [k, typeof v === 'string' && v.startsWith('t:') ? t(v.slice(2)) : v]))
    q.value = { chapter: ch.id, kind: c.type, c, text: t(`chapters.${ch.id}.challenge.q`, params), opts: c.type === 'number' ? [] : c.choices.map(x => (x.key ? t(x.key) : x.text)) }
  } else {
    // светът е над класа на детето, бърза задача за неговия клас
    const z = quizQuestion(g, locale.value)
    q.value = { chapter: null, kind: 'choice', c: { answer: z.correct, solution: `${z.q} = ${z.ans}` }, text: `${z.q} = ?`, opts: z.opts }
  }
  answer.value = ''; reveal.value = ''
}
function begin () { phase.value = 'fight'; stage.value = 0; lives.value = LIVES; cleared.value = Array(NW).fill(false); line.value = t('fin.taunt'); sfx('whoosh'); newQuestion() }
function result (ok) {
  if (ok) {
    cleared.value[stage.value] = true; sfx('crystal'); hitAnim.value = true; setTimeout(() => { hitAnim.value = false }, 450)
    line.value = t('fin.freedLine', { w: t(`worlds.${PLAYABLE_WORLDS[stage.value].id}.name`) })
    if (stage.value === NW - 1) { win(); return }
    stage.value++; newQuestion()
  } else {
    lives.value--; sfx('error'); shake.value = true; setTimeout(() => { shake.value = false }, 500)
    reveal.value = q.value.c.solution; line.value = t('fin.laugh')
    if (lives.value <= 0) { phase.value = 'lost'; return }
    setTimeout(newQuestion, 2800)
  }
}
function win () {
  phase.value = 'won'; sfx('win')
  firstWin.value = play.beatFinale()
}
function check () { const v = parseAnswer(answer.value); if (Number.isNaN(v)) return; result(Math.abs(v - q.value.c.answer) <= (q.value.c.tol ?? 1e-9)) }
function pick (i) { result(i === q.value.c.answer) }
</script>

<style scoped>
.atlas { width: 100%; max-width: 560px; display: block; margin: 0 auto; }
.isle { transition: fill .6s; }
.isle.glow { filter: drop-shadow(0 0 10px var(--wc)); }
.isle-t { font-size: 22px; font-weight: 800; fill: #f2f0ff; }
.isle-t.on { fill: #141731; }
.lbl { fill: #e8e6ff; font-weight: 700; paint-order: stroke; stroke: rgba(13,18,51,.85); stroke-width: 3px; }
.tiny { font-size: 11px; }
.arena.hit { animation: pulse .45s; }
@keyframes pulse { 50% { box-shadow: 0 0 0 6px rgba(127,224,168,.25); } }
.sun { animation: sunIn 1.2s var(--ease-spring, ease) both; }
@keyframes sunIn { from { transform: scale(0); } to { transform: scale(1); } }
.question { font-size: 1.3rem; font-weight: 600; line-height: 1.45; }
.answer-input { width: 180px; font-size: 1.3rem; }
.opts { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; max-width: 520px; }
.opt { min-height: 56px; border-radius: 14px; border: 2px solid var(--line); background: rgba(255,255,255,.05); color: inherit; font: inherit; font-size: 1.2rem; font-weight: 700; cursor: pointer; }
.opt:hover { border-color: var(--gold); }
.solution { padding: 10px 14px; border-radius: 12px; background: rgba(255,255,255,.04); }
.para { font-size: 1.08rem; line-height: 1.6; animation: fadeUp .6s both; }
@keyframes fadeUp { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
.badge-title { display: inline-block; padding: 8px 18px; border-radius: 999px; background: linear-gradient(90deg, #f5c451, #ff9fb6); color: #141731; font-weight: 900; font-size: 1.1rem; }
.wpill { padding: 4px 12px; border-radius: 999px; background: rgba(255,255,255,.05); color: inherit; text-decoration: none; border: 1px solid color-mix(in srgb, var(--wc) 50%, transparent); }
.wpill.ok { background: color-mix(in srgb, var(--wc) 25%, transparent); }
.shake { animation: shake .4s; }
@keyframes shake { 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); } }
</style>
