<template>
  <q-page v-if="chapter">
    <div class="page-wrap" :style="{ '--wc': world.color }">
      <!-- Заглавие и стъпки -->
      <div class="row items-center no-wrap q-mb-md">
        <q-btn flat round icon="arrow_back" :to="{ name: 'world', params: { worldId } }" class="q-mr-sm"><q-tooltip>{{ $t(`worlds.${worldId}.name`) }}</q-tooltip></q-btn>
        <div class="col">
          <div class="text-overline" :style="{ color: world.color }">{{ $t(`worlds.${worldId}.name`) }} · {{ $t('journey.chapterOf', { n: chapter.index + 1, m: world.chapters.length }) }} · {{ $t('ui.grade', { n: chapter.grade }) }}</div>
          <h2>{{ $t(`chapters.${chapterId}.title`) }}</h2>
        </div>
      </div>

      <nav class="steps row no-wrap q-mb-sm">
        <template v-for="(s, i) in STEPS" :key="s.id">
          <q-icon v-if="i" name="chevron_right" class="step-sep gt-xs" />
          <button class="step" :class="{ active: stage === s.id, visited: i <= maxStep, done: i < maxStep }"
            :disabled="i > maxStep" @click="stage = s.id">
            <span class="num">{{ i < maxStep && stage !== s.id ? '✓' : i + 1 }}</span><q-icon :name="s.icon" size="20px" /><span class="gt-xs">{{ $t(`chapter.steps.${s.id}`) }}</span>
          </button>
        </template>
      </nav>
      <div class="goal row no-wrap items-center q-mb-lg">
        <q-icon name="flag" size="18px" class="q-mr-sm" />
        <span><b>{{ $t('journey.stepOf', { n: stepIndex + 1, m: STEPS.length }) }}</b> · {{ $t('journey.goal') }}: {{ $t('journey.goals.' + stage) }}</span>
      </div>

      <transition name="fade-up" mode="out-in">
        <!-- 1. История -->
        <section v-if="stage === 'story'" key="story" class="story-grid">
          <RouteMap :chapter-id="chapterId" class="q-mb-md" />
          <CuriosityCard class="q-mb-md" :kicker="$t('curious.kicker')" :text="$t(`curious.chapters.${chapterId}`)" :color="world.color" icon="lightbulb_circle" />
          <ScientistStrip :chapter-id="chapterId" />
          <div class="glass q-pa-lg story-card">
            <div class="row no-wrap items-start">
              <NulaOrb :size="58" class="q-mr-md gt-xs" />
              <div class="col">
                <p v-for="(p, i) in paras" :key="i" class="para" :style="{ animationDelay: i * 0.35 + 's' }">{{ p }}</p>
              </div>
            </div>
            <div class="q-mt-md">
              <div class="text-overline text-faint q-mb-sm">{{ $t('chapter.whatDoYouDo') }}</div>
              <div class="column q-gutter-sm">
                <q-btn v-for="opt in ['a', 'b']" :key="opt" outline rounded no-caps align="left" class="choice-btn"
                  :color="choice === opt ? 'primary' : 'grey-5'" :icon="choice === opt ? 'radio_button_checked' : 'radio_button_unchecked'"
                  :label="$t(`chapters.${chapterId}.choice.${opt}`)" @click="choice = opt" />
              </div>
              <transition name="fade-up">
                <div v-if="choice" class="response q-mt-md row no-wrap items-start">
                  <NulaOrb :size="40" mood="happy" class="q-mr-sm" still />
                  <p class="q-mb-none">{{ $t(`chapters.${chapterId}.choice.r${choice}`) }}</p>
                </div>
              </transition>
            </div>
            <div class="row justify-end q-mt-lg">
              <q-btn unelevated rounded color="primary" text-color="dark" no-caps size="lg" icon-right="arrow_forward"
                :label="$t('chapter.toExplore')" :disable="!choice" :class="{ 'btn-glow': choice }" @click="next('explore')" />
            </div>
          </div>
        </section>

        <!-- 2. Изследване -->
        <section v-else-if="stage === 'explore'" key="explore">
          <p class="lead q-mb-md"><q-icon name="explore" color="accent" class="q-mr-sm" />{{ $t(`chapters.${chapterId}.sim`) }}</p>
          <div class="row q-col-gutter-lg">
            <div class="col-12 col-lg-8"><component :is="SIMS[chapter.sim]" /></div>
            <div class="col-12 col-lg-4">
              <MissionPanel :sim="chapter.sim" class="q-mb-md" />
              <KeyIdea v-bind="idea" />
              <q-btn unelevated rounded color="primary" text-color="dark" no-caps size="lg" icon-right="emoji_events" class="full-width q-mt-lg btn-glow"
                :label="$t('chapter.toChallenge')" @click="next('challenge')" />
            </div>
          </div>
          <div class="stage-nav row items-center justify-between q-mt-lg">
            <q-btn flat rounded no-caps color="grey-4" icon="arrow_back" :label="$t('journey.back', { s: $t('chapter.steps.story') })" @click="next('story')" />
            <q-btn flat rounded no-caps :style="{ color: world.color }" icon-right="arrow_forward" :label="$t('journey.forward', { s: $t('chapter.steps.challenge') })" @click="next('challenge')" />
          </div>
        </section>

        <!-- 3. Изпитание -->
        <section v-else-if="stage === 'challenge'" key="challenge" class="row q-col-gutter-lg">
          <div class="col-12 col-md-7">
            <ChallengeCard :chapter-id="chapterId" @solved="onSolved" />
            <q-expansion-item class="q-mt-md glass" icon="science" :label="$t('chapter.reopenSim')" header-class="text-soft">
              <div class="q-pa-sm"><component :is="SIMS[chapter.sim]" /></div>
            </q-expansion-item>
          </div>
          <div class="col-12 col-md-5"><KeyIdea v-bind="idea" /></div>
          <div class="col-12 stage-nav row items-center justify-between">
            <q-btn flat rounded no-caps color="grey-4" icon="arrow_back" :label="$t('journey.back', { s: $t('chapter.steps.explore') })" @click="next('explore')" />
            <span class="text-faint row items-center no-wrap"><q-icon name="diamond" class="q-mr-xs" :style="{ color: world.color }" />{{ $t('journey.solveFirst') }}</span>
          </div>
        </section>

        <!-- 4. Награда -->
        <section v-else key="done" class="glass q-pa-xl column items-center text-center done-card">
          <CrystalReward :color="world.color" :glow="world.glow" :stars="earned" />
          <h3 class="q-mt-md">{{ $t('chapter.crystalFound') }}</h3>
          <p class="text-soft q-mt-sm" style="max-width:560px">{{ $t(`chapters.${chapterId}.outro`) }}</p>
          <RouteMap :chapter-id="chapterId" finished class="q-mt-md full-width text-left" />
          <div class="row q-gutter-md justify-center q-mt-lg">
            <q-btn v-if="afterStep.kind !== 'end'" unelevated rounded color="primary" text-color="dark" no-caps size="lg" icon-right="arrow_forward"
              :label="afterLabel" :to="journey.routeOf(afterStep)" />
            <q-btn v-else unelevated rounded color="primary" text-color="dark" no-caps size="lg" icon="map" :label="$t('chapter.worldDone')" :to="{ name: 'atlas' }" />
            <q-btn outline rounded no-caps size="lg" color="grey-4" icon="map" :label="$t('chapter.backToMap')" :to="{ name: 'world', params: { worldId } }" />
            <q-btn flat rounded no-caps size="lg" color="grey-5" icon="replay" :label="$t('chapter.replay')" @click="replay" />
          </div>
        </section>
      </transition>
    </div>
    <!-- на по-тесен екран бутонът към изпитанието е винаги под ръка -->
    <q-page-sticky v-if="stage === 'explore' && $q.screen.lt.lg" position="bottom" :offset="[0, 16]">
      <q-btn unelevated rounded color="primary" text-color="dark" no-caps icon-right="emoji_events" class="btn-glow sticky-cta" :label="$t('chapter.toChallenge')" @click="next('challenge')" />
    </q-page-sticky>
  </q-page>
</template>

<script setup>
import { computed, ref, watch, onUnmounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { getChapter } from 'src/data/worlds'
import { SIMS } from 'src/data/sims'
import { useProgress } from 'stores/progress'
import { useProfile } from 'stores/profile'
import { usePlay } from 'stores/play'
import NulaOrb from 'components/ui/NulaOrb.vue'
import KeyIdea from 'components/ui/KeyIdea.vue'
import MissionPanel from 'components/play/MissionPanel.vue'
import CuriosityCard from 'components/ui/CuriosityCard.vue'
import ScientistStrip from 'components/play/ScientistStrip.vue'
import RouteMap from 'components/ui/RouteMap.vue'
import { useJourney, live, chapterById } from 'src/composables/journey'
import ChallengeCard from 'components/ui/ChallengeCard.vue'
import CrystalReward from 'components/ui/CrystalReward.vue'
import { sfx } from 'src/composables/sound'

const props = defineProps({ worldId: String, chapterId: String })
const { t, tm, rt, te } = useI18n()
const router = useRouter()
const progress = useProgress()

const chapter = computed(() => getChapter(props.worldId, props.chapterId))
const world = computed(() => chapter.value?.world)
// мисиите на деня са „пропуск“ — отварят се и когато главата още е заключена
if (!chapter.value || !(progress.isUnlocked(props.worldId, chapter.value.index) || usePlay().isDaily(props.chapterId))) router.replace({ name: 'world', params: { worldId: props.worldId } })
else useProfile().visit(props.worldId, props.chapterId)

const STEPS = [
  { id: 'story', icon: 'auto_stories' },
  { id: 'explore', icon: 'science' },
  { id: 'challenge', icon: 'casino' },
  { id: 'done', icon: 'diamond' }
]
const stage = ref('story')
const maxStep = ref(0)
const choice = ref(null)
const earned = ref(0)
const stepIndex = computed(() => STEPS.findIndex(x => x.id === stage.value))
watch(stage, s => { sfx('whoosh'); maxStep.value = Math.max(maxStep.value, STEPS.findIndex(x => x.id === s)); window.scrollTo({ top: 0, behavior: 'smooth' }) })
// пътеводителят горе показва стъпката, в която си
watch(stepIndex, i => { live.chapterId = props.chapterId; live.stage = stage.value; live.step = i }, { immediate: true })
onUnmounted(() => { if (live.chapterId === props.chapterId) { live.chapterId = null; live.stage = null; live.step = 0 } })

const paras = computed(() => tm(`chapters.${props.chapterId}.story`).map(p => rt(p)))
const idea = computed(() => {
  const k = `chapters.${props.chapterId}.idea`
  return { title: t(`${k}.title`), text: t(`${k}.text`), formula: t(`${k}.formula`), why: te(`${k}.why`) ? t(`${k}.why`) : '', essence: te(`essence.chapters.${props.chapterId}`) ? t(`essence.chapters.${props.chapterId}`) : '' }
})
const journey = useJourney()
const afterStep = computed(() => journey.after(chapterById(props.chapterId)) || { kind: 'end' })
const afterLabel = computed(() => {
  const s = afterStep.value
  if (s.kind === 'chapter' && s.chapter) return t('chapter.next', { title: t(`chapters.${s.chapter.id}.title`) })
  if (s.kind === 'boss') return t('chapter.next', { title: t('journey.boss') })
  return t('chapter.next', { title: t(`worlds.${s.worldId}.name`) })
})

function next (s) { stage.value = s }
function onSolved ({ stars }) {
  const prevAt = progress.done[props.chapterId]?.at
  earned.value = stars; progress.complete(props.chapterId, stars); stage.value = 'done'
  usePlay().onChapterSolved(props.chapterId, stars, prevAt)
}
function replay () { choice.value = null; stage.value = 'story' }
</script>

<style scoped>
.steps { gap: 8px; overflow-x: auto; }
.step { flex: 1; display: flex; align-items: center; justify-content: center; gap: 8px; padding: 10px 12px; border-radius: 999px; font: inherit; font-weight: 800; font-size: .9rem;
  border: 1px solid rgba(255,255,255,.08); background: rgba(255,255,255,.03); color: var(--ink-faint); cursor: pointer; transition: all .3s; }
.step.visited { color: var(--ink-soft); }
.step.done { color: var(--wc); border-color: color-mix(in srgb, var(--wc) 40%, transparent); }
.step.active { background: var(--wc); color: #141731; border-color: transparent; box-shadow: 0 6px 20px color-mix(in srgb, var(--wc) 40%, transparent); }
.step:disabled { cursor: not-allowed; }
.step .num { width: 20px; height: 20px; border-radius: 50%; display: inline-grid; place-items: center; font-size: .75rem; background: rgba(255,255,255,.1); }
.step.active .num { background: rgba(20,23,49,.25); }
.step-sep { align-self: center; color: var(--ink-faint); flex: none; }
.goal { color: var(--ink-soft); font-size: .95rem; padding: 6px 14px; border-radius: 12px; background: color-mix(in srgb, var(--wc) 8%, transparent); border-left: 3px solid var(--wc); }
.goal .q-icon { color: var(--wc); }
.sticky-cta { box-shadow: 0 8px 24px rgba(0,0,0,.5); }
.stage-nav { border-top: 1px solid var(--line); padding-top: 10px; }
.story-card { max-width: 820px; margin: 0 auto; }
.para { font-size: 1.12rem; opacity: 0; animation: fadeUp .7s var(--ease-out) forwards; }
.choice-btn { padding: 8px 16px; font-size: 1.02rem; }
.response { padding: 12px 16px; border-radius: 14px; background: rgba(245,196,81,.07); border-left: 3px solid var(--gold); }
.lead { font-size: 1.1rem; color: var(--ink-soft); }
.done-card { max-width: 820px; margin: 0 auto; }
@keyframes fadeUp { from { opacity: 0; transform: translateY(10px) } to { opacity: 1; transform: none } }
</style>
