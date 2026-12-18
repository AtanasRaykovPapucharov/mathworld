<template>
  <!-- Приветствие при първото отваряне: име → клас → аватар. -->
  <q-dialog v-model="open" persistent :maximized="$q.screen.lt.sm" transition-show="jump-up" transition-hide="fade" class="welcome-dialog">
    <q-card class="wd-card" :class="{ full: $q.screen.lt.sm }" role="dialog" aria-labelledby="wd-title">
      <!-- шапка -->
      <header class="wd-head">
        <div class="wd-hero">
          <transition name="swap" mode="out-in">
            <UserAvatar v-if="step === 2 || draftFace" :key="faceKey" :avatar="draftFace" :size="64" :alt="$t('avatar.preview')" class="wd-face" />
            <NulaOrb v-else :size="64" mood="happy" />
          </transition>
          <div class="col">
            <div class="text-overline text-gold wd-step">{{ $t('onboard.stepOf', { n: step + 1, total: STEPS.length }) }}</div>
            <h2 id="wd-title" class="wd-title">{{ step === 0 ? $t('onboard.hello') : (name.trim() ? name.trim() : $t('onboard.hello')) }}</h2>
          </div>
          <q-btn flat dense no-caps rounded color="grey-5" :label="$t('onboard.skip')" class="wd-skip" @click="finish" />
        </div>
        <!-- стъпки -->
        <nav class="wd-steps" :aria-label="$t('onboard.stepOf', { n: step + 1, total: STEPS.length })">
          <button v-for="(s, i) in STEPS" :key="s.id" type="button" class="wd-dot" :class="{ on: i === step, done: i < step }"
            :aria-current="i === step ? 'step' : undefined" :disabled="i > step" @click="go(i)">
            <q-icon :name="i < step ? 'check' : s.icon" size="16px" /><span>{{ $t(`onboard.steps.${s.id}`) }}</span>
          </button>
        </nav>
      </header>

      <!-- съдържание -->
      <section class="wd-body thin-scroll">
        <transition :name="dir > 0 ? 'slide-l' : 'slide-r'" mode="out-in">
          <!-- 1. име -->
          <div v-if="step === 0" key="name" class="wd-pane">
            <p class="wd-lead">{{ $t('onboard.lead') }}</p>
            <label class="wd-q" for="wd-name">{{ $t('onboard.nameQ') }}</label>
            <q-input for="wd-name" ref="nameInput" v-model="name" dark outlined rounded maxlength="24" counter :placeholder="$t('onboard.namePh')"
              autocomplete="nickname" enterkeyhint="next" class="wd-name" @keyup.enter="next">
              <template #prepend><q-icon name="badge" color="primary" /></template>
            </q-input>
            <p class="wd-hint"><q-icon name="lock" size="14px" class="q-mr-xs" />{{ $t('onboard.nameHint') }}</p>
          </div>

          <!-- 2. клас -->
          <div v-else-if="step === 1" key="grade" class="wd-pane">
            <div class="wd-q">{{ $t('onboard.gradeQ') }}</div>
            <p class="wd-hint">{{ $t('onboard.gradeHint') }}</p>
            <div class="wd-grades" role="radiogroup" :aria-label="$t('onboard.gradeQ')">
              <button v-for="g in 12" :key="g" type="button" role="radio" class="wd-g" :class="{ on: grade === g, jr: g <= 4 }"
                :aria-checked="grade === g" :aria-label="$t('profile.gradeN', { n: g })" @click="pickGrade(g)">
                <b>{{ g }}</b><small>{{ $t('path.gradeShort') }}</small>
              </button>
              <button type="button" role="radio" class="wd-g wide" :class="{ on: grade === 0 }" :aria-checked="grade === 0" @click="pickGrade(0)">
                <q-icon name="all_inclusive" size="18px" class="q-mr-xs" />{{ $t('profile.gradeOtherHint') }}
              </button>
            </div>
            <transition name="fade">
              <div v-if="grade !== null" class="wd-open">
                <q-icon name="lock_open" class="q-mr-xs" />
                {{ openLimit === null ? $t('onboard.gradeOpenAll') : $t('onboard.gradeOpen', { n: openLimit }) }}
              </div>
            </transition>
          </div>

          <!-- 3. аватар -->
          <div v-else key="avatar" class="wd-pane">
            <div class="wd-q">{{ $t('onboard.avatarQ') }}</div>
            <p class="wd-hint">{{ $t('onboard.avatarHint') }}</p>
            <div class="wd-faces" role="radiogroup" :aria-label="$t('onboard.avatarQ')">
              <button v-for="(p, i) in faces" :key="i" type="button" role="radio" class="wd-f" :class="{ on: pick === i }"
                :aria-checked="pick === i" :aria-label="$t('onboard.presetN', { n: i + 1 })" @click="pickFace(i)">
                <UserAvatar :avatar="{ kind: 'built', config: p }" :size="faceSize" />
                <q-icon v-if="pick === i" name="check_circle" class="wd-tick" size="22px" />
              </button>
            </div>
            <div class="wd-face-actions">
              <q-btn outline rounded no-caps color="primary" icon="casino" :label="$t('onboard.surprise')" @click="surprise" />
              <q-btn outline rounded no-caps color="info" icon="brush" :label="$t('onboard.custom')" @click="openBuilder" />
            </div>
          </div>
        </transition>
      </section>

      <!-- бутони -->
      <footer class="wd-foot">
        <q-btn v-if="step > 0" flat rounded no-caps color="grey-4" icon="arrow_back" :label="$t('onboard.back')" @click="go(step - 1)" />
        <q-space />
        <q-btn v-if="step < STEPS.length - 1" unelevated rounded no-caps color="primary" text-color="dark" icon-right="arrow_forward"
          :label="$t('onboard.next')" class="wd-main" @click="next" />
        <q-btn v-else unelevated rounded no-caps color="primary" text-color="dark" icon-right="rocket_launch" :label="$t('onboard.start')" class="wd-main" @click="finish" />
      </footer>
    </q-card>
    <AvatarBuilder v-model="builder" />
  </q-dialog>
</template>

<script setup>
import { ref, computed, watch, nextTick } from 'vue'
import { useI18n } from 'vue-i18n'
import { useQuasar } from 'quasar'
import { useRoute, useRouter } from 'vue-router'
import { useProfile, GRADE_AHEAD, WELCOME } from 'stores/profile'
import { useSettings } from 'stores/settings'
import { usePlay } from 'stores/play'
import { sfx } from 'src/composables/sound'
import UserAvatar from 'components/avatar/UserAvatar.vue'
import AvatarBuilder from 'components/avatar/AvatarBuilder.vue'
import NulaOrb from 'components/ui/NulaOrb.vue'
import { AVATAR_PRESETS } from 'components/avatar/presets'
import { randomConfig } from 'components/avatar/avatar'

const { t } = useI18n()
const $q = useQuasar()
const route = useRoute()
const router = useRouter()
const profile = useProfile()
const settings = useSettings()

const STEPS = [{ id: 'name', icon: 'badge' }, { id: 'grade', icon: 'school' }, { id: 'avatar', icon: 'face' }]
// не пречим на внасянето на напредък от друго устройство и на режим „Урок“
const open = ref(false)
watch(() => [profile.onboarded, route.name, settings.lesson], ([done, r, lesson]) => {
  if (!done && r && r !== 'import' && !lesson) open.value = true
}, { immediate: true })

const step = ref(0)
const dir = ref(1)
const name = ref(profile.name || '')
const grade = ref(profile.grade)
const faces = ref(AVATAR_PRESETS.map(c => ({ ...c })))
const pick = ref(-1) // индекс в faces; -1 → още няма избор
const custom = ref(null) // лице от редактора
const builder = ref(false)
const nameInput = ref(null)
// при всяко отваряне (и след „Започни отначало“) започваме от профила
watch(open, o => {
  if (!o) return
  step.value = 0; dir.value = 1; name.value = profile.name || ''; grade.value = profile.grade
  pick.value = -1; custom.value = profile.face || null
})

const draftFace = computed(() => custom.value || (pick.value >= 0 ? { kind: 'built', config: faces.value[pick.value] } : null))
const faceKey = computed(() => JSON.stringify(draftFace.value || 'nula'))
const faceSize = computed(() => ($q.screen.lt.sm ? 64 : 76))
const openLimit = computed(() => grade.value === null || grade.value === 0 ? null : (grade.value + GRADE_AHEAD >= 12 ? null : grade.value + GRADE_AHEAD))

function go (i) {
  if (i < 0 || i >= STEPS.length || i === step.value) return
  dir.value = i > step.value ? 1 : -1
  step.value = i
  sfx('click')
}
function next () { go(step.value + 1) }
function pickGrade (g) { grade.value = g; sfx('click') }
function pickFace (i) { pick.value = i; custom.value = null; sfx('click') }
function surprise () {
  const i = pick.value >= 0 ? pick.value : 0
  faces.value[i] = randomConfig(); pick.value = i; custom.value = null; sfx('dice')
}
// редакторът започва от избраното лице и записва директно в профила
function openBuilder () {
  if (draftFace.value) profile.setFace(draftFace.value)
  builder.value = true
}
watch(builder, isOpen => {
  if (!isOpen && profile.face) { custom.value = profile.face; pick.value = -1 }
})

// на компютър курсорът е готов в полето за име; на телефон не вадим клавиатурата сама
watch([open, step], async ([o, s]) => {
  if (o && s === 0 && $q.platform.is.desktop) { await nextTick(); setTimeout(() => nameInput.value?.focus(), 250) }
}, { immediate: true })

function finish () {
  const n = name.value.trim().slice(0, 24)
  if (n) profile.name = n
  if (grade.value !== null) profile.grade = grade.value
  if (draftFace.value) profile.setFace(draftFace.value)
  profile.onboarded = true
  usePlay().ensureDaily()
  open.value = false
  sfx('success')
  $q.notify({ message: n ? t('onboard.greet', { name: n }) : t('onboard.greetAnon'), color: 'primary', textColor: 'dark', icon: 'waving_hand', position: 'top', timeout: 2600 })
}

/* Подарък от 100 💎: идва веднага след „Да тръгваме!“ (или „Пропусни“), а не при отваряне на Атласа.
   Ако приветствието е минато по-рано без подарък (стари профили), подаръкът идва при следващото отваряне.
   В режим „Урок“ изчаква, докато режимът се изключи. */
let giftTimer = 0
function giveGift () {
  if (profile.onboarded !== true || settings.lesson || !profile.welcome()) return
  sfx('win')
  $q.dialog({
    title: t('welcome.title'),
    message: t('welcome.msg', { n: WELCOME }),
    cancel: { flat: true, label: t('welcome.later') },
    ok: { color: 'accent', textColor: 'dark', icon: 'storefront', label: t('welcome.shop') },
    persistent: true,
    dark: true
  }).onOk(() => router.push({ name: 'shop' }))
}
watch(() => [profile.onboarded, profile.welcomed, settings.lesson], ([done, given, lesson]) => {
  clearTimeout(giftTimer)
  if (done === true && !given && !lesson) giftTimer = setTimeout(giveGift, 600)
}, { immediate: true })
</script>

<style scoped>
.wd-card { width: 560px; max-width: calc(100vw - 24px); display: flex; flex-direction: column; max-height: min(92vh, 760px);
  background: radial-gradient(120% 80% at 0% 0%, rgba(124,108,242,.22), transparent 60%), rgba(16, 18, 44, .97);
  color: var(--ink); border: 1px solid var(--line); border-radius: 24px; box-shadow: 0 24px 80px rgba(0,0,0,.55); }
.wd-card.full { width: 100vw; max-width: 100vw; max-height: none; height: 100%; border-radius: 0; border: 0; background-color: #10122c;
  padding-top: env(safe-area-inset-top); padding-bottom: env(safe-area-inset-bottom); }
.wd-head { padding: 18px 20px 6px; }
.wd-hero { display: flex; align-items: center; gap: 14px; }
.wd-face { box-shadow: 0 0 0 3px var(--gold), 0 6px 20px rgba(0,0,0,.4); }
.wd-step { line-height: 1.2; }
.wd-title { font-size: clamp(1.35rem, 4.6vw, 1.75rem); color: var(--gold-hi); overflow-wrap: anywhere; }
.wd-skip { align-self: flex-start; }
.wd-steps { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; margin-top: 14px; }
.wd-dot { display: flex; align-items: center; justify-content: center; gap: 6px; min-height: 36px; padding: 4px 8px; border-radius: 999px; font: inherit; font-size: .85rem; font-weight: 800;
  border: 1px solid var(--line); background: rgba(255,255,255,.03); color: var(--ink-faint); cursor: pointer; transition: background .2s, color .2s; }
.wd-dot:disabled { cursor: default; }
.wd-dot.done { color: var(--mint); border-color: rgba(91,227,155,.35); }
.wd-dot.on { color: #141731; background: var(--gold); border-color: transparent; box-shadow: 0 4px 14px rgba(245,196,81,.3); }
.wd-dot:focus-visible { outline: 2px solid var(--gold); outline-offset: 2px; }
.wd-body { flex: 1 1 auto; overflow-y: auto; overflow-x: hidden; padding: 12px 20px 8px; }
.wd-pane { display: flex; flex-direction: column; gap: 10px; }
.wd-lead { margin: 0; color: var(--ink-soft); }
.wd-q { font-family: 'Philosopher', Georgia, serif; font-size: 1.3rem; font-weight: 700; color: var(--ink); }
.wd-hint { margin: 0; font-size: .88rem; color: var(--ink-faint); line-height: 1.45; }
.wd-name :deep(input) { font-size: 1.25rem; font-weight: 700; }
.wd-grades { display: grid; grid-template-columns: repeat(6, 1fr); gap: 8px; margin-top: 4px; }
.wd-g { display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 56px; border-radius: 14px; font: inherit; color: inherit; cursor: pointer;
  border: 1px solid var(--line); background: rgba(255,255,255,.04); transition: transform .15s, background .2s, box-shadow .2s; }
.wd-g b { font-size: 1.3rem; line-height: 1.1; }
.wd-g small { font-size: .68rem; color: var(--ink-faint); line-height: 1; }
.wd-g.jr { border-color: rgba(127,224,168,.35); }
.wd-g:hover { transform: translateY(-2px); background: rgba(245,196,81,.12); }
.wd-g.on { background: var(--gold); color: #141731; border-color: transparent; box-shadow: 0 4px 14px rgba(245,196,81,.35); }
.wd-g.on small { color: #141731; }
.wd-g.wide { grid-column: 1 / -1; flex-direction: row; min-height: 46px; font-weight: 800; font-size: .95rem; }
.wd-g:focus-visible, .wd-f:focus-visible { outline: 2px solid var(--gold); outline-offset: 2px; }
.wd-open { display: flex; align-items: center; padding: 10px 14px; border-radius: 14px; background: rgba(91,227,155,.1); color: #bff3d4; font-weight: 700; font-size: .95rem; }
.wd-faces { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; justify-items: center; margin-top: 4px; }
.wd-f { position: relative; padding: 4px; border-radius: 50%; border: 2px solid transparent; background: none; cursor: pointer; transition: transform .2s var(--ease-spring, ease), border-color .2s; }
.wd-f:hover { transform: scale(1.06); }
.wd-f.on { border-color: var(--gold); box-shadow: 0 0 0 4px rgba(245,196,81,.2); }
.wd-tick { position: absolute; right: -2px; bottom: -2px; color: var(--gold); background: #141731; border-radius: 50%; }
.wd-face-actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; margin-top: 6px; }
.wd-foot { display: flex; align-items: center; gap: 8px; padding: 12px 20px 18px; border-top: 1px solid rgba(255,255,255,.06); }
.wd-main { min-height: 46px; padding: 0 22px; font-weight: 800; font-size: 1rem; }
.full .wd-foot { padding-bottom: max(18px, env(safe-area-inset-bottom)); }
@media (max-width: 599px) {
  .wd-head { padding: 14px 16px 4px; }
  .wd-body { padding: 10px 16px 8px; }
  .wd-foot { padding: 10px 16px 16px; }
  .wd-grades { grid-template-columns: repeat(4, 1fr); }
  .wd-main { flex: 1 1 auto; }
  .wd-dot span { font-size: .8rem; }
}
.slide-l-enter-active, .slide-l-leave-active, .slide-r-enter-active, .slide-r-leave-active { transition: opacity .22s, transform .22s var(--ease-out, ease); }
.slide-l-enter-from, .slide-r-leave-to { opacity: 0; transform: translateX(24px); }
.slide-l-leave-to, .slide-r-enter-from { opacity: 0; transform: translateX(-24px); }
.swap-enter-active, .swap-leave-active { transition: opacity .2s, transform .2s; }
.swap-enter-from, .swap-leave-to { opacity: 0; transform: scale(.85); }
.fade-enter-active, .fade-leave-active { transition: opacity .2s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
@media (prefers-reduced-motion: reduce) {
  .slide-l-enter-active, .slide-l-leave-active, .slide-r-enter-active, .slide-r-leave-active, .swap-enter-active, .swap-leave-active { transition: none; }
}
</style>
