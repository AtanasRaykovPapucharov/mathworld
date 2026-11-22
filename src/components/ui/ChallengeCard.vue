<template>
  <div class="challenge glass q-pa-lg">
    <div class="row items-center q-gutter-sm q-mb-md">
      <q-icon name="emoji_events" color="primary" size="26px" />
      <div class="text-overline text-gold">{{ $t('ui.challenge') }}</div>
      <q-space />
      <q-btn v-if="profile.has('calculator')" flat round dense icon="calculate" color="positive">
        <q-tooltip>{{ $t('shop.items.calculator.name') }}</q-tooltip>
        <q-menu anchor="bottom right" self="top right" class="bg-dark"><CalcPad /></q-menu>
      </q-btn>
      <!-- помагала от Магазина -->
      <q-btn v-for="tool in tools" :key="tool.id" flat round dense :icon="tool.icon" :color="tool.on ? 'primary' : 'grey-5'" @click="tool.toggle">
        <q-tooltip>{{ $t(`shop.items.${tool.id}.name`) }}: {{ $t(`shop.items.${tool.id}.desc`) }}</q-tooltip>
      </q-btn>
      <q-btn v-if="challenge && !solved && !showSolution && profile.has('joker')" flat rounded dense no-caps icon="style" color="pink-3" :label="'× ' + profile.owned.joker" @click="joker">
        <q-tooltip>{{ $t('shop.useJoker') }}</q-tooltip>
      </q-btn>
      <!-- помощ от освободените Пазители: всеки по веднъж на ден -->
      <q-btn v-for="g in guardians" :key="g.w" flat round dense :disable="g.used" :style="{ color: g.used ? '#555a8a' : g.color }" :icon="g.icon" class="guard-btn" @click="useGuard(g)">
        <q-tooltip>{{ $t(`legend.guardians.${g.w}`) }}: {{ $t(`guard.fx.${g.fx}`) }} · {{ g.used ? $t('guard.usedToday') : $t('guard.oncePerDay') }}</q-tooltip>
      </q-btn>
      <ShareChallenge v-if="challenge && !noShare" :chapter-id="chapterId" :dice="dice" flat dense :label="false" />
      <q-badge v-if="challenge" outline color="grey-5" :label="$t('ui.attempt', { n: attempts + 1 })" />
    </div>

    <!-- 1) Заровете -->
    <transition name="fade-up" mode="out-in">
      <div v-if="!challenge" key="dice" class="column items-center q-py-md">
        <p class="text-soft text-center q-mb-lg" style="max-width:460px">{{ $t('ui.diceIntro') }}</p>
        <DiceRoll pulse @rolled="onRolled" />
      </div>

      <!-- 2) Въпросът -->
      <div v-else key="q" :class="{ shake: shaking }">
        <div class="row items-center q-gutter-sm q-mb-sm text-faint">
          <q-icon name="casino" /> <span>{{ dice[0] }} · {{ dice[1] }}</span>
        </div>
        <div class="row no-wrap items-start">
          <p class="question col">{{ $t(`chapters.${chapterId}.challenge.q`, qp) }}</p>
          <SpeakButton :id="`q-${chapterId}`" :text="$t(`chapters.${chapterId}.challenge.q`, qp)" class="q-ml-sm q-mt-xs" :mini="$q.screen.xs" />
        </div>
        <transition-group name="fade-up" tag="div" class="column q-gutter-xs q-mb-sm">
          <div v-if="showHint && !solved" key="h" class="aid"><q-icon name="straighten" class="q-mr-sm" />{{ $t(`chapters.${chapterId}.challenge.hint`, qp) }}</div>
          <div v-if="showFormula" key="f" class="aid"><q-icon name="architecture" class="q-mr-sm" /><MathFormula :text="$t(`chapters.${chapterId}.idea.formula`)" :chem="isChem || undefined" style="font-size:1.05rem" /></div>
          <div v-if="showStep && !solved && !showSolution" key="s" class="aid"><q-icon name="science" class="q-mr-sm" /><span class="formula" style="font-size:1.05rem;white-space:normal">{{ firstStep }}</span></div>
        </transition-group>

        <!-- телефон: поле, което отваря собствената цифрова клавиатура -->
        <div v-if="challenge.type === 'number' && usePad" class="row no-wrap items-center q-gutter-sm">
          <button type="button" class="ans-field col" :class="{ empty: !answer, ok: solved, bad: feedback === 'bad' }" :disabled="solved" @click="padOpen = true">
            <q-icon name="dialpad" size="20px" class="q-mr-sm" /><span class="col text-left">{{ answer || $t('ux.pad.open') }}</span>
            <q-icon v-if="solved" name="check_circle" color="positive" size="22px" />
          </button>
          <q-btn unelevated rounded color="primary" text-color="dark" no-caps size="lg" icon="check" :aria-label="$t('ui.check')" :disable="solved || !answer" @click="check" />
        </div>
        <div v-else-if="challenge.type === 'number'" class="row q-gutter-md items-center">
          <q-input v-model="answer" outlined dark autofocus color="primary" class="answer-input" inputmode="decimal"
            :placeholder="$t('ui.yourAnswer')" :disable="solved" @keyup.enter="check" />
          <q-btn unelevated rounded color="primary" text-color="dark" no-caps size="lg" icon-right="check"
            :label="$t('ui.check')" :disable="solved || !answer" @click="check" />
        </div>
        <AnswerPad v-if="usePad && challenge.type === 'number'" v-model="padOpen" v-model:value="answer" :question="$t(`chapters.${chapterId}.challenge.q`, qp)"
          :hint="$t(`chapters.${chapterId}.challenge.hint`, qp)" :feedback="feedback" :attempt="attempts" :solved="solved" @check="check" />

        <div v-else class="row q-gutter-md choices">
          <q-btn v-for="(c, i) in challenge.choices" :key="i" outline rounded no-caps size="lg" class="choice"
            :color="picked === i ? (i === challenge.answer ? 'positive' : 'negative') : 'grey-4'"
            :label="c.key ? $t(c.key) : c.text" :disable="solved" @click="pick(i)" />
        </div>

        <transition name="fade-up">
          <div v-if="feedback" class="feedback q-mt-md row items-start no-wrap" :class="feedback">
            <NulaOrb :size="46" :mood="feedback === 'ok' ? 'happy' : 'worried'" class="q-mr-md" />
            <div>
              <div class="text-weight-bold">{{ feedback === 'ok' ? $t('ui.correct') : $t('ui.wrong') }} <span class="text-soft text-weight-regular">{{ nulaLine }}</span></div>
              <div v-if="feedback === 'ok' && play.combo >= 2" class="combo">🔥 {{ $t('play.combo', { n: play.combo }) }}</div>
              <div v-if="feedback === 'bad'" class="text-soft">💡 {{ $t(`chapters.${chapterId}.challenge.hint`, qp) }}</div>
              <!-- втори намек: решението без последното число -->
              <div v-if="feedback === 'bad' && attempts >= 2 && challenge.solution && !showSolution" class="q-mt-xs">
                <span class="text-gold">🪜 {{ $t('help.step') }}</span> <span class="formula" style="font-size:1.02rem;white-space:normal">{{ firstStep }}</span>
              </div>
              <div v-if="feedback === 'bad' && closeness" class="q-mt-xs text-info"><q-icon name="biotech" class="q-mr-xs" />{{ closeness }}</div>
            </div>
          </div>
        </transition>

        <!-- стълбичката на помощта: намек → стъпка → решение -->
        <div v-if="!solved && attempts >= 1" class="ladder row items-center q-gutter-xs q-mt-sm">
          <span v-for="(k, i) in ['hint', 'step', 'solution']" :key="k" class="rung" :class="{ on: attempts > i || (i === 2 && showSolution) }">{{ $t(`help.rung.${k}`) }}</span>
        </div>
        <div v-if="!solved && attempts >= 2" class="row q-gutter-sm q-mt-md">
          <q-btn flat no-caps color="grey-4" icon="casino" :label="$t('ui.reroll')" @click="reroll" />
          <q-btn v-if="attempts >= 3" flat no-caps color="grey-4" icon="visibility" :label="$t('ui.showSolution')" @click="showSolution = true" />
        </div>
        <transition name="fade-up">
          <div v-if="showSolution || solved" class="solution q-mt-md">
            <span class="text-faint q-mr-sm">{{ $t('ui.solution') }}</span><span class="formula" style="font-size:1.15rem;white-space:normal">{{ challenge.solution }}</span>
          </div>
        </transition>
      </div>
    </transition>
  </div>
</template>

<script setup>
import MathFormula from 'components/ui/MathFormula.vue'
import { chapterById } from 'src/composables/journey'
import { ref, computed, onMounted } from 'vue'
import { PLAYABLE_WORLDS } from 'src/data/worlds'
import ShareChallenge from './ShareChallenge.vue'
import { useI18n } from 'vue-i18n'
import DiceRoll from './DiceRoll.vue'
import NulaOrb from './NulaOrb.vue'
import { makeChallenge, parseAnswer } from 'src/data/challenges'
import { sfx } from 'src/composables/sound'
import { useProfile } from 'stores/profile'
import { usePlay } from 'stores/play'
import CalcPad from './CalcPad.vue'
import SpeakButton from './SpeakButton.vue'
import AnswerPad from './AnswerPad.vue'
import { useQuasar } from 'quasar'

const props = defineProps({ chapterId: { type: String, required: true }, fixedDice: { type: Array, default: null }, noShare: Boolean })
const isChem = computed(() => chapterById(props.chapterId)?.worldId === 'chemistry')
const emit = defineEmits(['solved'])
const { locale, t } = useI18n()
// параметри със стойност „t:ключ“ се превеждат (напр. „наредени“ / „ненаредени“)
const qp = computed(() => Object.fromEntries(Object.entries(challenge.value?.params || {}).map(([k, v]) => [k, typeof v === 'string' && v.startsWith('t:') ? t(v.slice(2)) : v])))
const profile = useProfile()
const play = usePlay()
const nulaLine = ref('')
function joker () { if (profile.useJoker()) { showSolution.value = true; sfx('zap') } }

const $q = useQuasar()
// на телефон (или малък сензорен екран) отговорът се въвежда със собствена клавиатура
const usePad = computed(() => $q.screen.lt.sm || ($q.platform.has.touch && $q.screen.lt.md))
const padOpen = ref(false)
const challenge = ref(null)
const dice = ref([1, 1])
const answer = ref('')
const picked = ref(null)
const attempts = ref(0)
const feedback = ref(null)
const solved = ref(false)
const shaking = ref(false)
const showSolution = ref(false)
// помагала: линийка, подсказка, транспортир, формула, колба, решението без отговора, микроскоп, колко си близо
const showHint = ref(false); const showFormula = ref(false); const showStep = ref(false); const closeness = ref('')
const tools = computed(() => {
  if (!challenge.value) return []
  const list = [
    { id: 'ruler', icon: 'straighten', on: showHint.value, toggle: () => { showHint.value = !showHint.value; sfx('click') } },
    { id: 'protractor', icon: 'architecture', on: showFormula.value, toggle: () => { showFormula.value = !showFormula.value; sfx('click') } },
    { id: 'flask', icon: 'science', on: showStep.value, toggle: () => { showStep.value = !showStep.value; sfx('bubble') } }
  ]
  return list.filter(x => profile.has(x.id) && !solved.value)
})
const firstStep = computed(() => (challenge.value?.solution || '').replace(/(=|→|≈)\s*[^=→≈]*$/, '$1 ?'))

const nf = (x, digits = 2) => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: digits }).format(x)

function onRolled (d) {
  dice.value = d
  challenge.value = makeChallenge(props.chapterId, d[0], d[1], nf)
  answer.value = ''; picked.value = null; feedback.value = null; showSolution.value = false
  showHint.value = false; showFormula.value = false; showStep.value = false; closeness.value = ''
  if (usePad.value && challenge.value?.type === 'number') setTimeout(() => { padOpen.value = true }, 450)
}

function reroll () { challenge.value = null }
// задача от приятел: числата са дадени, без хвърляне
onMounted(() => { if (Array.isArray(props.fixedDice) && props.fixedDice.length === 2) onRolled(props.fixedDice) })

// ── Пазителите ──
const GUARD_FX = { numbers: 'step', algebra: 'formula', geometry: 'hint', chance: 'hint', chemistry: 'formula', physics: 'formula', space: 'step', cyber: 'step', advanced: 'step' }
const guardians = computed(() => {
  if (!challenge.value || solved.value) return []
  return PLAYABLE_WORLDS.filter(w => play.bosses[w.id]).map(w => ({ w: w.id, color: w.color, icon: w.icon, fx: GUARD_FX[w.id] || 'hint', used: play.guardUsed(w.id) }))
})
function useGuard (g) {
  if (!play.useGuardian(g.w)) return
  if (g.fx === 'hint') showHint.value = true
  else if (g.fx === 'formula') showFormula.value = true
  else showStep.value = true
  nulaLine.value = t('guard.helped', { name: t(`legend.guardians.${g.w}`) })
  sfx('zap')
}

function verdict (ok) {
  play.onAnswer(ok, attempts.value === 0, props.chapterId)
  nulaLine.value = t(`play.nula.${ok ? 'good' : 'bad'}${1 + Math.floor(Math.random() * 6)}`)
  if (ok) {
    solved.value = true; feedback.value = 'ok'; sfx('success')
    if (padOpen.value) setTimeout(() => { padOpen.value = false }, 750)
    const stars = attempts.value === 0 ? 3 : attempts.value === 1 ? 2 : 1
    setTimeout(() => emit('solved', { stars, dice: dice.value.slice() }), 1100)
  } else {
    attempts.value++; feedback.value = 'bad'; sfx('error')
    shaking.value = false; requestAnimationFrame(() => { shaking.value = true; setTimeout(() => { shaking.value = false }, 500) })
  }
}

function check () {
  const v = parseAnswer(answer.value)
  if (Number.isNaN(v)) return
  const tol = challenge.value.tol ?? 1e-9
  const ans = challenge.value.answer; const ok = Math.abs(v - ans) <= tol
  closeness.value = ''
  if (!ok && profile.has('microscope')) {
    const rel = Math.abs(v - ans) / Math.max(1, Math.abs(ans))
    const how = rel < 0.05 ? t('shop.close.veryClose') : rel < 0.25 ? t('shop.close.close') : t('shop.close.far')
    closeness.value = `${how} ${v < ans ? t('shop.close.bigger') : t('shop.close.smaller')}`
  }
  verdict(ok)
}

function pick (i) { picked.value = i; verdict(i === challenge.value.answer) }
</script>

<style scoped>
.question { font-size: 1.3rem; font-weight: 600; line-height: 1.45; }
.answer-input { width: 180px; font-size: 1.3rem; }
.choice { min-width: 110px; font-size: 1.2rem; font-weight: 800; }
.feedback { padding: 12px 16px; border-radius: 14px; }
.feedback.ok { background: rgba(91,227,155,.1); border: 1px solid rgba(91,227,155,.35); }
.feedback.bad { background: rgba(255,107,129,.08); border: 1px solid rgba(255,107,129,.3); }
.combo { display: inline-block; margin-top: 4px; padding: 2px 10px; border-radius: 999px; font-weight: 900; color: #141731; background: linear-gradient(90deg, #ffb86b, #ff6b81); animation: comboPop .5s var(--ease-spring) both; }
@keyframes comboPop { from { transform: scale(.4); opacity: 0; } to { transform: none; opacity: 1; } }
.aid { padding: 8px 12px; border-radius: 10px; background: rgba(245,196,81,.07); border: 1px dashed rgba(245,196,81,.35); color: var(--ink); }
.ladder { font-size: .8rem; }
.rung { padding: 2px 10px; border-radius: 999px; background: rgba(255,255,255,.05); color: var(--ink-faint, #8b8fb8); }
.rung.on { background: rgba(245,196,81,.16); color: var(--gold-hi, #ffe7a3); }
.ans-field { display: flex; align-items: center; min-height: 52px; padding: 8px 14px; border-radius: 14px; border: 2px solid rgba(245,196,81,.5); background: rgba(0,0,0,.22); color: #fff; font: inherit; font-size: 1.35rem; font-weight: 800; cursor: pointer; text-align: left; }
.ans-field.empty { color: var(--ink-soft); font-size: 1rem; font-weight: 700; border-style: dashed; }
.ans-field.ok { border-color: #5be39b; }
.ans-field.bad { border-color: #ff8fa0; }
@media (max-width: 599px) {
  .challenge { padding: 14px !important; }
  .question { font-size: 1.1rem; }
  .choices { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin: 0; }
  .choices > .q-btn { margin: 0 !important; min-width: 0; font-size: 1rem; }
}
.solution { padding: 10px 14px; border-radius: 12px; background: rgba(255,255,255,.04); }
</style>
