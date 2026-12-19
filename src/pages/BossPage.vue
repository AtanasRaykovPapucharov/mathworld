<template>
  <q-page v-if="world">
    <div class="page-wrap" :style="{ '--wc': world.color }">
      <div class="row items-center no-wrap q-mb-md">
        <q-btn flat round icon="arrow_back" :to="{ name: 'world', params: { worldId } }" class="q-mr-sm" />
        <div>
          <div class="text-overline" :style="{ color: world.color }">{{ $t(`worlds.${worldId}.name`) }} · {{ $t('play.boss.kicker') }}</div>
          <h2>{{ $t(`play.boss.names.${worldId}`) }}</h2>
          <div class="text-faint was">{{ $t('legend.was', { name: $t(`legend.guardians.${worldId}`) }) }}</div>
        </div>
      </div>

      <div v-if="!unlocked" class="glass q-pa-xl text-center">
        <q-icon name="lock" size="48px" color="grey-6" />
        <p class="text-soft q-mt-md">{{ $t('play.boss.locked') }}</p>
      </div>

      <template v-else>
        <!-- босът -->
        <div class="arena glass q-pa-lg q-mb-lg row items-center no-wrap" :class="{ hit: hitAnim, win: phase === 'win' }">
          <div class="boss" :style="{ '--bc': world.color }">
            <svg viewBox="-60 -60 120 120"><path :d="bossPath" :fill="world.color" fill-opacity=".85" /><circle cx="-14" cy="-8" r="6" fill="#141731" /><circle cx="14" cy="-8" r="6" fill="#141731" />
              <circle :cx="-12 + eye" cy="-8" r="2.5" fill="#fff" /><circle :cx="16 + eye" cy="-8" r="2.5" fill="#fff" />
              <path :d="phase === 'lose' ? 'M-14 16 Q0 6 14 16' : 'M-14 12 Q0 22 14 12'" stroke="#141731" stroke-width="4" fill="none" stroke-linecap="round" /></svg>
          </div>
          <div class="col q-ml-lg">
            <div class="text-weight-bold">{{ $t('play.boss.hp') }}</div>
            <q-linear-progress rounded size="16px" :value="hp / HP" color="negative" track-color="grey-9" class="q-mb-sm" />
            <div class="row items-center q-gutter-xs">
              <span class="text-weight-bold q-mr-sm">{{ $t('play.boss.lives') }}</span>
              <q-icon v-for="k in LIVES" :key="k" :name="k <= lives ? 'favorite' : 'favorite_border'" color="pink-4" size="26px" />
            </div>
            <p class="text-soft q-mt-sm q-mb-none">{{ line }}</p>
          </div>
        </div>

        <div v-if="phase === 'intro'" class="text-center">
          <p class="legend text-soft q-mx-auto q-mb-lg">{{ $t(`legend.worlds.${worldId}`) }}</p>
          <q-btn unelevated rounded color="primary" text-color="dark" size="lg" no-caps icon="flash_on" :label="$t('play.boss.fight')" class="btn-glow" @click="start" />
        </div>

        <div v-else-if="phase === 'fight' && q" class="glass q-pa-lg" :class="{ shake }">
          <div class="text-overline" :style="{ color: world.color }">{{ $t(`chapters.${q.chapter}.title`) }}</div>
          <p class="question">{{ $t(`chapters.${q.chapter}.challenge.q`, q.params) }}</p>
          <div v-if="q.c.type === 'number'" class="row q-gutter-md items-center">
            <q-input v-model="answer" outlined dark :autofocus="$q.platform.is.desktop" color="primary" class="answer-input" inputmode="decimal" :placeholder="$t('ui.yourAnswer')" @keyup.enter="check" />
            <q-btn unelevated rounded color="primary" text-color="dark" no-caps size="lg" icon-right="bolt" :label="$t('play.boss.strike')" :disable="!answer" @click="check" />
          </div>
          <div v-else class="row q-gutter-md">
            <q-btn v-for="(c, i) in q.c.choices" :key="i" outline rounded no-caps size="lg" color="grey-4" :label="c.key ? $t(c.key) : c.text" @click="pick(i)" />
          </div>
          <div v-if="reveal" class="solution q-mt-md"><span class="text-faint q-mr-sm">{{ $t('ui.solution') }}</span><span class="formula" style="font-size:1.1rem;white-space:normal">{{ reveal }}</span></div>
        </div>

        <div v-else-if="phase === 'win' || phase === 'lose'" class="glass q-pa-xl text-center">
          <div class="font-title" style="font-size:2rem">{{ phase === 'win' ? $t('play.boss.won') : $t('play.boss.lost') }}</div>
          <template v-if="phase === 'win'">
            <div class="text-overline q-mt-sm" :style="{ color: world.color }">{{ $t('legend.freedTitle') }}</div>
            <p class="legend freed q-mx-auto">{{ $t(`legend.freed.${worldId}`) }}</p>
          </template>
          <p class="text-soft q-mt-sm">{{ phase === 'win' ? $t('play.boss.wonText') : $t('play.boss.lostText') }}</p>
          <div class="row justify-center q-gutter-md q-mt-md">
            <q-btn v-if="phase === 'win' && afterWin.kind !== 'end'" unelevated rounded color="primary" text-color="dark" no-caps icon-right="arrow_forward"
              :label="$t('chapter.next', { title: $t(`worlds.${afterWin.worldId}.name`) })" :to="journey.routeOf(afterWin)" />
            <q-btn :unelevated="phase !== 'win'" :outline="phase === 'win'" rounded :color="phase === 'win' ? 'grey-4' : 'primary'" :text-color="phase === 'win' ? undefined : 'dark'" no-caps icon="replay" :label="$t('play.boss.again')" @click="start" />
            <q-btn outline rounded color="grey-4" no-caps icon="map" :label="$t('nav.atlas')" :to="{ name: 'atlas' }" />
          </div>
        </div>
      </template>
    </div>
  </q-page>
</template>

<script setup>
import { useJourney } from 'src/composables/journey'
import { ref, computed, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import { getWorld } from 'src/data/worlds'
import { makeChallenge, parseAnswer } from 'src/data/challenges'
import { useProgress } from 'stores/progress'
import { usePlay } from 'stores/play'
import { blobPath } from 'src/composables/svg'
import { sfx } from 'src/composables/sound'

/* Бос в края на всеки свят: задачи от всички глави, босът има 5 живота, ти: 3. */
const props = defineProps({ worldId: String })
const journey = useJourney()
const afterWin = computed(() => journey.afterBoss(props.worldId))
const { t, locale } = useI18n()
const progress = useProgress(); const play = usePlay()
const world = computed(() => getWorld(props.worldId))
// отключва се, когато са решени всички глави, отворени за класа на ученика; задачите са само от тях
const unlocked = computed(() => progress.freeMode || progress.isWorldComplete(props.worldId))
const pool = computed(() => { const o = progress.openChapters(props.worldId); return o.length ? o : world.value.chapters })
const HP = 5; const LIVES = 3
const hp = ref(HP); const lives = ref(LIVES); const phase = ref('intro'); const q = ref(null); const answer = ref(''); const reveal = ref(''); const shake = ref(false); const hitAnim = ref(false)
const line = ref(t(`play.boss.taunts.${props.worldId}`))
const bossPath = computed(() => blobPath(0, 0, 46 + (HP - hp.value) * -3, 7 + hp.value, 10, 0.25, 0.95))
const eye = ref(0); const eyeT = setInterval(() => { eye.value = Math.sin(Date.now() / 500) * 2 }, 120)
onBeforeUnmount(() => clearInterval(eyeT))
const nf = (x, d = 2) => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: d }).format(x)
function newQuestion () {
  const chs = pool.value
  const ch = chs[Math.floor(Math.random() * chs.length)]
  const c = makeChallenge(ch.id, 1 + Math.floor(Math.random() * 6), 1 + Math.floor(Math.random() * 6), nf)
  const params = Object.fromEntries(Object.entries(c.params || {}).map(([k, v]) => [k, typeof v === 'string' && v.startsWith('t:') ? t(v.slice(2)) : v]))
  q.value = { chapter: ch.id, c, params }; answer.value = ''; reveal.value = ''
}
function start () { hp.value = HP; lives.value = LIVES; phase.value = 'fight'; line.value = t(`play.boss.taunts.${props.worldId}`); sfx('whoosh'); newQuestion() }
function result (ok) {
  if (ok) {
    hp.value--; sfx('zap'); hitAnim.value = true; setTimeout(() => { hitAnim.value = false }, 450)
    line.value = t(`play.nula.good${1 + Math.floor(Math.random() * 6)}`)
    if (hp.value <= 0) { phase.value = 'win'; sfx('win'); play.beatBoss(props.worldId); return }
    newQuestion()
  } else {
    lives.value--; sfx('error'); shake.value = true; setTimeout(() => { shake.value = false }, 500)
    reveal.value = q.value.c.solution; line.value = t('play.boss.laugh')
    if (lives.value <= 0) { phase.value = 'lose'; return }
    setTimeout(newQuestion, 2600)
  }
}
function check () { const v = parseAnswer(answer.value); if (Number.isNaN(v)) return; result(Math.abs(v - q.value.c.answer) <= (q.value.c.tol ?? 1e-9)) }
function pick (i) { result(i === q.value.c.answer) }
</script>

<style scoped>
.was { font-style: italic; margin-top: -2px; }
.legend { max-width: 640px; font-size: 1.05rem; line-height: 1.6; text-align: left; }
.legend.freed { font-style: italic; color: var(--gold-hi, #ffe7a3); text-align: center; }
.arena { border: 1px solid color-mix(in srgb, var(--wc) 45%, transparent); transition: transform .2s; }
/* телефон: босът отгоре, силата и животите под него на цялата ширина */
@media (max-width: 599px) {
  .arena { flex-direction: column; flex-wrap: wrap; padding: 16px !important; }
  .arena .boss { width: 112px; height: 112px; }
  .arena > .col { width: 100%; margin: 10px 0 0 !important; }
  .question { font-size: 1.12rem; }
  .answer-input { width: 140px; }
}
.arena.hit .boss { animation: hurt .45s ease; }
.arena.win .boss { animation: vanish 1.2s ease forwards; }
.boss { width: 150px; height: 150px; flex: none; filter: drop-shadow(0 0 20px var(--bc)); animation: hover 3s ease-in-out infinite; }
@keyframes hover { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-8px); } }
@keyframes hurt { 0% { transform: translateX(0); filter: brightness(3); } 30% { transform: translateX(-12px); } 60% { transform: translateX(10px); } 100% { transform: none; } }
@keyframes vanish { to { transform: scale(.2) rotate(180deg); opacity: 0; } }
.question { font-size: 1.3rem; font-weight: 600; line-height: 1.45; }
.answer-input { width: 180px; font-size: 1.3rem; }
.solution { padding: 10px 14px; border-radius: 12px; background: rgba(255,255,255,.04); }
.shake { animation: shakeX .45s; }
@keyframes shakeX { 20%, 60% { transform: translateX(-8px); } 40%, 80% { transform: translateX(8px); } }
</style>
