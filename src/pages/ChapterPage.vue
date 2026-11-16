<template>
  <q-page v-if="chapter">
    <div class="page-wrap" :style="{ '--wc': world.color }">
      <!-- Заглавие и стъпки -->
      <div class="row items-center no-wrap q-mb-md">
        <q-btn flat round icon="arrow_back" :to="{ name: 'world', params: { worldId } }" class="q-mr-sm"><q-tooltip>{{ $t(`worlds.${worldId}.name`) }}</q-tooltip></q-btn>
        <div class="col">
          <div class="text-overline" :style="{ color: world.color }">{{ $t(`worlds.${worldId}.name`) }} · {{ $t('chapter.n', { n: chapter.index + 1 }) }} · {{ $t('ui.grade', { n: chapter.grade }) }}</div>
          <h2>{{ $t(`chapters.${chapterId}.title`) }}</h2>
        </div>
      </div>

      <nav class="steps row no-wrap q-mb-lg">
        <button v-for="(s, i) in STEPS" :key="s.id" class="step" :class="{ active: stage === s.id, visited: i <= maxStep, done: i < maxStep }"
          :disabled="i > maxStep" @click="stage = s.id">
          <q-icon :name="s.icon" size="20px" /><span class="gt-xs">{{ $t(`chapter.steps.${s.id}`) }}</span>
        </button>
      </nav>

      <transition name="fade-up" mode="out-in">
        <!-- 1. История -->
        <section v-if="stage === 'story'" key="story" class="story-grid">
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
        </section>

        <!-- 4. Награда -->
        <section v-else key="done" class="glass q-pa-xl column items-center text-center done-card">
          <CrystalReward :color="world.color" :glow="world.glow" :stars="earned" />
          <h3 class="q-mt-md">{{ $t('chapter.crystalFound') }}</h3>
          <p class="text-soft q-mt-sm" style="max-width:560px">{{ $t(`chapters.${chapterId}.outro`) }}</p>
          <div class="row q-gutter-md justify-center q-mt-lg">
            <q-btn v-if="nextChapter" unelevated rounded color="primary" text-color="dark" no-caps size="lg" icon-right="arrow_forward"
              :label="$t('chapter.next', { title: $t(`chapters.${nextChapter.id}.title`) })" @click="goNext" />
            <q-btn v-else unelevated rounded color="primary" text-color="dark" no-caps size="lg" icon="map" :label="$t('chapter.worldDone')" :to="{ name: 'atlas' }" />
            <q-btn outline rounded no-caps size="lg" color="grey-4" icon="map" :label="$t('chapter.backToMap')" :to="{ name: 'world', params: { worldId } }" />
            <q-btn flat rounded no-caps size="lg" color="grey-5" icon="replay" :label="$t('chapter.replay')" @click="replay" />
          </div>
        </section>
      </transition>
    </div>
  </q-page>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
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
import ChallengeCard from 'components/ui/ChallengeCard.vue'
import CrystalReward from 'components/ui/CrystalReward.vue'
import { sfx } from 'src/composables/sound'

const props = defineProps({ worldId: String, chapterId: String })
const { t, tm, rt, te } = useI18n()
const router = useRouter()
const progress = useProgress()

const chapter = computed(() => getChapter(props.worldId, props.chapterId))
const world = computed(() => chapter.value?.world)
if (!chapter.value || !progress.isUnlocked(props.worldId, chapter.value.index)) router.replace({ name: 'world', params: { worldId: props.worldId } })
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
watch(stage, s => { sfx('whoosh'); maxStep.value = Math.max(maxStep.value, STEPS.findIndex(x => x.id === s)); window.scrollTo({ top: 0, behavior: 'smooth' }) })

const paras = computed(() => tm(`chapters.${props.chapterId}.story`).map(p => rt(p)))
const idea = computed(() => {
  const k = `chapters.${props.chapterId}.idea`
  return { title: t(`${k}.title`), text: t(`${k}.text`), formula: t(`${k}.formula`), why: te(`${k}.why`) ? t(`${k}.why`) : '', essence: te(`essence.chapters.${props.chapterId}`) ? t(`essence.chapters.${props.chapterId}`) : '' }
})
const nextChapter = computed(() => world.value.chapters[chapter.value.index + 1])

function next (s) { stage.value = s }
function onSolved ({ stars }) {
  const prevAt = progress.done[props.chapterId]?.at
  earned.value = stars; progress.complete(props.chapterId, stars); stage.value = 'done'
  usePlay().onChapterSolved(props.chapterId, stars, prevAt)
}
function goNext () { router.push({ name: 'chapter', params: { worldId: props.worldId, chapterId: nextChapter.value.id } }) }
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
.story-card { max-width: 820px; margin: 0 auto; }
.para { font-size: 1.12rem; opacity: 0; animation: fadeUp .7s var(--ease-out) forwards; }
.choice-btn { padding: 8px 16px; font-size: 1.02rem; }
.response { padding: 12px 16px; border-radius: 14px; background: rgba(245,196,81,.07); border-left: 3px solid var(--gold); }
.lead { font-size: 1.1rem; color: var(--ink-soft); }
.done-card { max-width: 820px; margin: 0 auto; }
@keyframes fadeUp { from { opacity: 0; transform: translateY(10px) } to { opacity: 1; transform: none } }
</style>
