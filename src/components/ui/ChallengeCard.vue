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
      <q-btn v-if="challenge && !solved && !showSolution && profile.has('joker')" flat rounded dense no-caps icon="style" color="pink-3" :label="'× ' + profile.owned.joker" @click="joker">
        <q-tooltip>{{ $t('shop.useJoker') }}</q-tooltip>
      </q-btn>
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
        <p class="question">{{ $t(`chapters.${chapterId}.challenge.q`, qp) }}</p>

        <div v-if="challenge.type === 'number'" class="row q-gutter-md items-center">
          <q-input v-model="answer" outlined dark autofocus color="primary" class="answer-input" inputmode="decimal"
            :placeholder="$t('ui.yourAnswer')" :disable="solved" @keyup.enter="check" />
          <q-btn unelevated rounded color="primary" text-color="dark" no-caps size="lg" icon-right="check"
            :label="$t('ui.check')" :disable="solved || !answer" @click="check" />
        </div>

        <div v-else class="row q-gutter-md">
          <q-btn v-for="(c, i) in challenge.choices" :key="i" outline rounded no-caps size="lg" class="choice"
            :color="picked === i ? (i === challenge.answer ? 'positive' : 'negative') : 'grey-4'"
            :label="c.key ? $t(c.key) : c.text" :disable="solved" @click="pick(i)" />
        </div>

        <transition name="fade-up">
          <div v-if="feedback" class="feedback q-mt-md row items-start no-wrap" :class="feedback">
            <NulaOrb :size="46" :mood="feedback === 'ok' ? 'happy' : 'worried'" class="q-mr-md" />
            <div>
              <div class="text-weight-bold">{{ feedback === 'ok' ? $t('ui.correct') : $t('ui.wrong') }}</div>
              <div v-if="feedback === 'bad'" class="text-soft">{{ $t(`chapters.${chapterId}.challenge.hint`, qp) }}</div>
            </div>
          </div>
        </transition>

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
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import DiceRoll from './DiceRoll.vue'
import NulaOrb from './NulaOrb.vue'
import { makeChallenge, parseAnswer } from 'src/data/challenges'
import { sfx } from 'src/composables/sound'
import { useProfile } from 'stores/profile'
import CalcPad from './CalcPad.vue'

const props = defineProps({ chapterId: { type: String, required: true } })
const emit = defineEmits(['solved'])
const { locale, t } = useI18n()
// параметри със стойност „t:ключ“ се превеждат (напр. „наредени“ / „ненаредени“)
const qp = computed(() => Object.fromEntries(Object.entries(challenge.value?.params || {}).map(([k, v]) => [k, typeof v === 'string' && v.startsWith('t:') ? t(v.slice(2)) : v])))
const profile = useProfile()
function joker () { if (profile.useJoker()) { showSolution.value = true; sfx('zap') } }

const challenge = ref(null)
const dice = ref([1, 1])
const answer = ref('')
const picked = ref(null)
const attempts = ref(0)
const feedback = ref(null)
const solved = ref(false)
const shaking = ref(false)
const showSolution = ref(false)

const nf = (x, digits = 2) => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'bg-BG', { maximumFractionDigits: digits }).format(x)

function onRolled (d) {
  dice.value = d
  challenge.value = makeChallenge(props.chapterId, d[0], d[1], nf)
  answer.value = ''; picked.value = null; feedback.value = null; showSolution.value = false
}

function reroll () { challenge.value = null }

function verdict (ok) {
  if (ok) {
    solved.value = true; feedback.value = 'ok'; sfx('success')
    const stars = attempts.value === 0 ? 3 : attempts.value === 1 ? 2 : 1
    setTimeout(() => emit('solved', { stars }), 1100)
  } else {
    attempts.value++; feedback.value = 'bad'; sfx('error')
    shaking.value = false; requestAnimationFrame(() => { shaking.value = true; setTimeout(() => { shaking.value = false }, 500) })
  }
}

function check () {
  const v = parseAnswer(answer.value)
  if (Number.isNaN(v)) return
  const tol = challenge.value.tol ?? 1e-9
  verdict(Math.abs(v - challenge.value.answer) <= tol)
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
.solution { padding: 10px 14px; border-radius: 12px; background: rgba(255,255,255,.04); }
</style>
