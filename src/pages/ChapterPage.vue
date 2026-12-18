<template>
    <q-page v-if="chapter">
        <div class="page-wrap" :style="{ '--wc': world.color }">
            <!-- Заглавие и стъпки -->
            <div class="row items-center no-wrap q-mb-md ch-head">
                <q-btn
                    flat
                    round
                    icon="arrow_back"
                    :to="{ name: 'world', params: { worldId } }"
                    class="q-mr-sm"
                    ><q-tooltip>{{
                        $t(`worlds.${worldId}.name`)
                    }}</q-tooltip></q-btn
                >
                <div class="col">
                    <div class="text-overline" :style="{ color: world.color }">
                        {{ $t(`worlds.${worldId}.name`) }} ·
                        {{
                            $t("journey.chapterOf", {
                                n: chapter.index + 1,
                                m: world.chapters.length,
                            })
                        }}
                        · {{ $t("ui.grade", { n: chapter.grade }) }}
                    </div>
                    <h2>{{ $t(`chapters.${chapterId}.title`) }}</h2>
                </div>
                <MyPath ref="pathRef" :color="world.color" class="q-ml-sm">
                    <RouteMap :chapter-id="chapterId" :finished="stage === 'done'" class="text-left" />
                </MyPath>
            </div>


            <nav class="steps row no-wrap q-mb-sm">
                <template v-for="(s, i) in STEPS" :key="s.id">
                    <q-icon
                        v-if="i"
                        name="chevron_right"
                        class="step-sep gt-xs"
                    />
                    <button
                        class="step"
                        :class="{
                            active: stage === s.id,
                            visited: i <= maxStep,
                            done: i < maxStep,
                        }"
                        :disabled="i > maxStep"
                        @click="stage = s.id"
                    >
                        <span class="num">{{
                            i < maxStep && stage !== s.id ? "✓" : i + 1
                        }}</span
                        ><q-icon :name="s.icon" size="20px" /><span
                            class="gt-xs"
                            >{{ $t(`chapter.steps.${s.id}`) }}</span
                        >
                    </button>
                </template>
            </nav>
            <!-- режим „Урок“: таймер за класа и бутон за следващата стъпка -->
            <div v-if="speechSettings.lesson" class="lesson-bar row items-center no-wrap q-mb-sm">
                <q-icon name="cast_for_education" class="q-mr-sm" />
                <b class="col ellipsis">{{ $t("lesson.bar") }}</b>
                <q-btn flat dense rounded no-caps :icon="lessonRunning ? 'pause' : 'play_arrow'" class="clock" :label="lessonClock" @click="lessonRunning = !lessonRunning"><q-tooltip>{{ $t("lesson.timer") }}</q-tooltip></q-btn>
                <q-btn flat dense round icon="restart_alt" @click="lessonSecs = 0"><q-tooltip>{{ $t("lesson.resetTimer") }}</q-tooltip></q-btn>
                <q-btn unelevated dense rounded no-caps color="accent" text-color="dark" icon-right="skip_next" class="q-ml-sm" :label="$t('lesson.next')" :disable="stage === 'challenge' || stage === 'done'" @click="lessonNext" />
            </div>
            <div class="goal row no-wrap items-center q-mb-lg">
                <q-icon name="flag" size="18px" class="q-mr-sm" />
                <span
                    ><b>{{
                        $t("journey.stepOf", {
                            n: stepIndex + 1,
                            m: STEPS.length,
                        })
                    }}</b>
                    · {{ $t("journey.goal") }}:
                    {{ $t("journey.goals." + stage) }}</span
                >
            </div>
            <transition name="fade-up" mode="out-in">
                <!-- 1. История -->
                <section
                    v-if="stage === 'story'"
                    key="story"
                    class="story-grid"
                >
                    <ScientistStrip :chapter-id="chapterId" />
                    <div class="glass q-pa-lg story-card">
                        <div class="row no-wrap items-start">
                            <NulaOrb :size="58" class="q-mr-md gt-xs" />
                            <div class="col">
                                <div class="row justify-end speak-row">
                                    <SpeakButton
                                        :id="`story-${chapterId}`"
                                        :text="storyToRead"
                                    />
                                </div>
                                <p
                                    v-for="(p, i) in paras"
                                    :key="i"
                                    class="para"
                                    :style="{ animationDelay: i * 0.35 + 's' }"
                                >
                                    {{ p }}
                                </p>
                            </div>
                        </div>
                        <!-- „Ти как мислиш?“: засега скрито (SHOW_THINK); бутонът към изследването е активен веднага -->
                        <div v-if="SHOW_THINK" class="think q-mt-lg">
                            <div class="row items-center no-wrap q-mb-xs">
                                <span class="think-ico" aria-hidden="true"
                                    >🤔</span
                                >
                                <div class="text-h6 text-weight-bold q-ml-sm">
                                    {{ $t("chapter.think") }}
                                </div>
                            </div>
                            <div
                                class="opts q-my-md"
                                role="radiogroup"
                                :aria-label="$t('chapter.think')"
                            >
                                <button
                                    v-for="(opt, i) in ['a', 'b']"
                                    :key="opt"
                                    type="button"
                                    role="radio"
                                    :aria-checked="choice === opt"
                                    class="opt"
                                    :class="{
                                        on: choice === opt,
                                        dim: choice && choice !== opt,
                                    }"
                                    @click="pick(opt)"
                                >
                                    <span class="letter">{{
                                        $t(
                                            i
                                                ? "chapter.letterB"
                                                : "chapter.letterA",
                                        )
                                    }}</span>
                                    <span class="opt-text">{{
                                        $t(
                                            `chapters.${chapterId}.choice.${opt}`,
                                        )
                                    }}</span>
                                    <q-icon
                                        v-if="choice === opt"
                                        name="check_circle"
                                        size="22px"
                                        class="q-ml-sm"
                                    />
                                </button>
                            </div>
                            <p class="text-soft q-mb-md think-sub">
                                {{ $t("chapter.thinkSub") }}
                            </p>
                            <transition name="fade-up">
                                <div
                                    v-if="choice"
                                    class="response q-mt-md"
                                    aria-live="polite"
                                >
                                    <div class="row no-wrap items-start">
                                        <NulaOrb
                                            :size="40"
                                            mood="happy"
                                            class="q-mr-sm"
                                            still
                                        />
                                        <div class="col">
                                            <div v-if="praised" class="praise">
                                                ⭐ {{ $t("chapter.praise") }}
                                            </div>
                                            <p class="q-mb-none">
                                                {{
                                                    $t(
                                                        `chapters.${chapterId}.choice.r${choice}`,
                                                    )
                                                }}
                                            </p>
                                        </div>
                                    </div>
                                    <div v-if="showOther" class="other q-mt-sm">
                                        <b>{{
                                            $t("chapter.otherSaid", {
                                                l: $t(
                                                    choice === "a"
                                                        ? "chapter.letterB"
                                                        : "chapter.letterA",
                                                ),
                                            })
                                        }}</b>
                                        {{
                                            $t(
                                                `chapters.${chapterId}.choice.r${choice === "a" ? "b" : "a"}`,
                                            )
                                        }}
                                    </div>
                                    <q-btn
                                        v-else
                                        flat
                                        dense
                                        no-caps
                                        size="sm"
                                        color="grey-5"
                                        icon="visibility"
                                        class="q-mt-xs"
                                        :label="$t('chapter.seeOther')"
                                        @click="showOther = true"
                                    />
                                </div>
                            </transition>
                        </div>
                        <div
                            class="row items-center justify-end q-mt-lg q-gutter-sm"
                        >
                            <q-btn
                                v-if="SHOW_THINK && !choice"
                                flat
                                rounded
                                no-caps
                                color="grey-5"
                                :label="$t('chapter.skipThink')"
                                @click="toLab"
                            />
                            <q-btn
                                unelevated
                                rounded
                                color="primary"
                                text-color="dark"
                                no-caps
                                size="lg"
                                icon-right="arrow_forward"
                                :label="
                                    choice
                                        ? $t('chapter.checkInLab')
                                        : $t('chapter.toExplore')
                                "
                                :disable="SHOW_THINK && !choice"
                                :class="{ 'btn-glow': choice || !SHOW_THINK }"
                                @click="toLab"
                            />
                        </div>
                    </div>
                </section>

                <!-- 2. Изследване -->
                <section v-else-if="stage === 'explore'" key="explore" class="explore">
                    <p class="lead q-mb-md">
                        <q-icon
                            name="explore"
                            color="accent"
                            class="q-mr-sm"
                        />{{ $t(`chapters.${chapterId}.sim`) }}
                    </p>
                    <div class="row q-col-gutter-lg">
                        <div class="col-12 col-lg-8">
                            <SimHost :is="SIMS[chapter.sim]" :name="chapter.sim" />
                        </div>
                        <div class="col-12 col-lg-4">
                            <MissionPanel :sim="chapter.sim" class="q-mb-md" />
                            <KeyIdea v-bind="idea" />
                            <ChapterExtras
                                :chapter-id="chapterId"
                                class="q-mt-md"
                            />
                            <q-btn
                                ref="inlineCta"
                                unelevated
                                rounded
                                color="primary"
                                text-color="dark"
                                no-caps
                                size="lg"
                                icon-right="emoji_events"
                                class="full-width q-mt-lg btn-glow"
                                :label="$t('chapter.toChallenge')"
                                @click="next('challenge')"
                            />
                        </div>
                    </div>
                    <div
                        class="stage-nav row items-center justify-between q-mt-lg"
                    >
                        <q-btn
                            flat
                            rounded
                            no-caps
                            color="grey-4"
                            icon="arrow_back"
                            :label="
                                $t('journey.back', {
                                    s: $t('chapter.steps.story'),
                                })
                            "
                            @click="next('story')"
                        />
                        <q-btn
                            flat
                            rounded
                            no-caps
                            :style="{ color: world.color }"
                            icon-right="arrow_forward"
                            :label="
                                $t('journey.forward', {
                                    s: $t('chapter.steps.challenge'),
                                })
                            "
                            @click="next('challenge')"
                        />
                    </div>
                </section>

                <!-- 3. Изпитание -->
                <section
                    v-else-if="stage === 'challenge'"
                    key="challenge"
                    class="row q-col-gutter-lg"
                >
                    <div class="col-12 col-md-7">
                        <ChallengeCard
                            :chapter-id="chapterId"
                            @solved="onSolved"
                        />
                        <q-expansion-item
                            class="q-mt-md glass"
                            icon="science"
                            :label="$t('chapter.reopenSim')"
                            header-class="text-soft"
                        >
                            <div class="q-pa-sm">
                                <SimHost :is="SIMS[chapter.sim]" :name="chapter.sim" />
                            </div>
                        </q-expansion-item>
                    </div>
                    <div class="col-12 col-md-5"><KeyIdea v-bind="idea" /></div>
                    <div
                        class="col-12 stage-nav row items-center justify-between"
                    >
                        <q-btn
                            flat
                            rounded
                            no-caps
                            color="grey-4"
                            icon="arrow_back"
                            :label="
                                $t('journey.back', {
                                    s: $t('chapter.steps.explore'),
                                })
                            "
                            @click="next('explore')"
                        />
                        <span class="text-faint row items-center no-wrap"
                            ><q-icon
                                name="diamond"
                                class="q-mr-xs"
                                :style="{ color: world.color }"
                            />{{ $t("journey.solveFirst") }}</span
                        >
                    </div>
                </section>

                <!-- 4. Награда -->
                <section
                    v-else
                    key="done"
                    class="glass q-pa-xl column items-center text-center done-card"
                >
                    <CrystalReward
                        :color="world.color"
                        :glow="world.glow"
                        :stars="earned"
                    />
                    <h3 class="q-mt-md">{{ $t("chapter.crystalFound") }}</h3>
                    <p class="text-soft q-mt-sm" style="max-width: 560px">
                        {{ $t(`chapters.${chapterId}.outro`) }}
                    </p>
                    <q-btn
                        flat
                        rounded
                        no-caps
                        icon="route"
                        class="q-mt-sm"
                        :style="{ color: world.color }"
                        :label="$t('chapter.route')"
                        @click="pathRef?.open()"
                    />
                    <ShareChallenge v-if="solvedDice" :chapter-id="chapterId" :dice="solvedDice" flat :label="$t('friend.share')" class="q-mt-xs" />
                    <div class="row q-gutter-md justify-center q-mt-lg">
                        <q-btn
                            v-if="afterStep.kind !== 'end'"
                            unelevated
                            rounded
                            color="primary"
                            text-color="dark"
                            no-caps
                            size="lg"
                            icon-right="arrow_forward"
                            :label="afterLabel"
                            :to="journey.routeOf(afterStep)"
                        />
                        <q-btn
                            v-else
                            unelevated
                            rounded
                            color="primary"
                            text-color="dark"
                            no-caps
                            size="lg"
                            icon="map"
                            :label="$t('chapter.worldDone')"
                            :to="{ name: 'atlas' }"
                        />
                        <q-btn
                            outline
                            rounded
                            no-caps
                            size="lg"
                            color="grey-4"
                            icon="map"
                            :label="$t('chapter.backToMap')"
                            :to="{ name: 'world', params: { worldId } }"
                        />
                        <q-btn
                            flat
                            rounded
                            no-caps
                            size="lg"
                            color="grey-5"
                            icon="replay"
                            :label="$t('chapter.replay')"
                            @click="replay"
                        />
                    </div>
                </section>
            </transition>
        </div>
        <!-- „Любопитно“: показва се най-накрая, след решената задача -->
        <q-dialog v-model="curiousOpen" transition-show="jump-up" transition-hide="fade">
            <q-card class="curious-dialog" :style="{ '--wc': world.color }">
                <q-card-section class="q-pb-sm">
                    <CuriosityCard
                        :kicker="$t('curious.kicker')"
                        :text="$t(`curious.chapters.${chapterId}`)"
                        :color="world.color"
                        icon="lightbulb_circle"
                    />
                </q-card-section>
                <q-card-actions align="right" class="q-px-md q-pb-md">
                    <q-btn
                        unelevated
                        rounded
                        no-caps
                        color="primary"
                        text-color="dark"
                        icon-right="auto_awesome"
                        :label="$t('chapterX.curiousOk')"
                        v-close-popup
                    />
                </q-card-actions>
            </q-card>
        </q-dialog>
        <!-- на по-тесен екран бутонът към изпитанието е винаги под ръка -->
        <!-- скрива се, когато долният бутон „Готов съм за изпитанието“ се вижда, за да няма два -->
        <transition name="fade">
        <q-page-sticky
            v-if="stage === 'explore' && $q.screen.gt.xs && $q.screen.lt.lg && !ctaVisible"
            position="bottom"
            :offset="[0, 16]"
        >
            <q-btn
                unelevated
                rounded
                text-color="white"
                no-caps
                icon-right="emoji_events"
                class="sticky-cta"
                :label="$t('chapter.toChallenge')"
                @click="next('challenge')"
            />
        </q-page-sticky>
        </transition>
    </q-page>
</template>

<script setup>
import ChapterExtras from "components/ui/ChapterExtras.vue";
import SpeakButton from "components/ui/SpeakButton.vue";
import { speak, stopSpeaking } from "src/composables/speech";
import { useSettings } from "stores/settings";
import { useProfile as useProfileForSpeech } from "stores/profile";
import { computed, ref, watch, onUnmounted } from "vue";
import { useI18n } from "vue-i18n";
import { useRouter } from "vue-router";
import { getChapter } from "src/data/worlds";
import { SIMS } from "src/data/sims";
import { useProgress } from "stores/progress";
import { useProfile } from "stores/profile";
import { usePlay } from "stores/play";
import NulaOrb from "components/ui/NulaOrb.vue";
import KeyIdea from "components/ui/KeyIdea.vue";
import SimHost from "components/ui/SimHost.vue";
import ShareChallenge from "components/ui/ShareChallenge.vue";
import MissionPanel from "components/play/MissionPanel.vue";
import CuriosityCard from "components/ui/CuriosityCard.vue";
import ScientistStrip from "components/play/ScientistStrip.vue";
import RouteMap from "components/ui/RouteMap.vue";
import MyPath from "components/ui/MyPath.vue";
import { useJourney, live, chapterById } from "src/composables/journey";
import ChallengeCard from "components/ui/ChallengeCard.vue";
import CrystalReward from "components/ui/CrystalReward.vue";
import { sfx } from "src/composables/sound";

const props = defineProps({ worldId: String, chapterId: String });
const { t, tm, rt, te, locale } = useI18n();
const i18nGlobal = useI18n({ useScope: "global" });
const router = useRouter();
const progress = useProgress();

const chapter = computed(() => getChapter(props.worldId, props.chapterId));
const world = computed(() => chapter.value?.world);
// мисиите на деня са „пропуск“ отварят се и когато главата още е заключена
if (
    !chapter.value ||
    progress.isGradeLocked(props.worldId, chapter.value.index) ||
    !(
        progress.isUnlocked(props.worldId, chapter.value.index) ||
        usePlay().isDaily(props.chapterId)
    )
)
    router.replace({ name: "world", params: { worldId: props.worldId } });
else useProfile().visit(props.worldId, props.chapterId);

const STEPS = [
    { id: "story", icon: "auto_stories" },
    { id: "explore", icon: "science" },
    { id: "challenge", icon: "casino" },
    { id: "done", icon: "diamond" },
];
const stage = ref("story");
const maxStep = ref(0);
const choice = ref(null);
// „Ти как мислиш?“ (избор А/Б преди лабораторията) е скрит засега; true го връща
const SHOW_THINK = false;
const showOther = ref(false);
const pathRef = ref(null);
function pick(opt) {
    if (choice.value !== opt) {
        choice.value = opt;
        showOther.value = false;
        sfx("pop");
    }
}
// Ако отговорът на героя започва с „Точно!“, „Браво“… значи си познал. Проверяваме българския текст
// (той е един и същ по смисъл на двата езика); когато не е ясно, не показваме нищо, никога „грешно“.
const PRAISE =
    /^[„"“]?\s*(Точно|Правилно|Браво|Именно|Позна|Вярно|Чудесно|Отлично|Абсолютно|Прав си|Права си)/;
// какво се чете на глас: историята и въпросът с двата отговора
const storyToRead = computed(() =>
    SHOW_THINK
        ? [
              ...paras.value,
              t("chapter.think"),
              `${t("chapter.letterA")}: ${t(`chapters.${props.chapterId}.choice.a`)}`,
              `${t("chapter.letterB")}: ${t(`chapters.${props.chapterId}.choice.b`)}`,
          ]
        : paras.value,
);
const speechSettings = useSettings();
const speechProfile = useProfileForSpeech();
// автоматично четене: ако е включено в настройките, или по подразбиране за 1.–2. клас
const autoRead = computed(
    () =>
        speechSettings.readAloud ??
        (speechProfile.grade >= 1 && speechProfile.grade <= 2),
);
watch(
    () => [stage.value, props.chapterId],
    ([st]) => {
        stopSpeaking();
        if (st === "story" && autoRead.value)
            setTimeout(
                () =>
                    speak(storyToRead.value, locale.value, {
                        id: `story-${props.chapterId}`,
                    }),
                700,
            );
    },
    { immediate: true },
);
onUnmounted(stopSpeaking);
const praised = computed(() => {
    if (!choice.value) return false;
    const bg =
        i18nGlobal.getLocaleMessage("bg")?.chapters?.[props.chapterId]
            ?.choice?.["r" + choice.value];
    return typeof bg === "string" && PRAISE.test(bg.trim());
});
const earned = ref(0);
const stepIndex = computed(() => STEPS.findIndex((x) => x.id === stage.value));
watch(stage, (s) => {
    sfx("whoosh");
    maxStep.value = Math.max(
        maxStep.value,
        STEPS.findIndex((x) => x.id === s),
    );
    window.scrollTo({ top: 0, behavior: "smooth" });
});
// пътеводителят горе показва стъпката, в която си
watch(
    stepIndex,
    (i) => {
        live.chapterId = props.chapterId;
        live.stage = stage.value;
        live.step = i;
    },
    { immediate: true },
);
onUnmounted(() => {
    if (live.chapterId === props.chapterId) {
        live.chapterId = null;
        live.stage = null;
        live.step = 0;
    }
});

const paras = computed(() =>
    tm(`chapters.${props.chapterId}.story`).map((p) => rt(p)),
);
const idea = computed(() => {
    const k = `chapters.${props.chapterId}.idea`;
    return {
        title: t(`${k}.title`),
        text: t(`${k}.text`),
        formula: t(`${k}.formula`),
        chem: props.worldId === "chemistry",
        why: te(`${k}.why`) ? t(`${k}.why`) : "",
        derive: props.chapterId,
        essence: te(`essence.chapters.${props.chapterId}`)
            ? t(`essence.chapters.${props.chapterId}`)
            : "",
    };
});
const journey = useJourney();
const afterStep = computed(
    () => journey.after(chapterById(props.chapterId)) || { kind: "end" },
);
const afterLabel = computed(() => {
    const s = afterStep.value;
    if (s.kind === "chapter" && s.chapter)
        return t("chapter.next", {
            title: t(`chapters.${s.chapter.id}.title`),
        });
    if (s.kind === "boss")
        return t("chapter.next", { title: t("journey.boss") });
    return t("chapter.next", { title: t(`worlds.${s.worldId}.name`) });
});

function next(s) {
    stage.value = s;
}
// плаващият бутон към изпитанието изчезва, щом обикновеният бутон долу е на екрана
const inlineCta = ref(null);
const ctaVisible = ref(false);
let ctaObs = null;
watch(inlineCta, (b) => {
    ctaObs?.disconnect();
    ctaVisible.value = false;
    const el = b?.$el;
    if (!el || typeof IntersectionObserver === "undefined") return;
    ctaObs = new IntersectionObserver((es) => { ctaVisible.value = es.some((e) => e.isIntersecting); });
    ctaObs.observe(el);
});
onUnmounted(() => ctaObs?.disconnect());
// режим „Урок“
const lessonSecs = ref(0);
const lessonRunning = ref(true);
const lessonClock = computed(() => `${Math.floor(lessonSecs.value / 60)}:${String(lessonSecs.value % 60).padStart(2, "0")}`);
const lessonTimer = setInterval(() => { if (speechSettings.lesson && lessonRunning.value) lessonSecs.value++; }, 1000);
onUnmounted(() => clearInterval(lessonTimer));
function lessonNext() {
    const order = ["story", "explore", "challenge"];
    const i = order.indexOf(stage.value);
    if (i >= 0 && i < order.length - 1) next(order[i + 1]);
}
// „Любопитно“ се показва най-накрая: след решената задача и след анимацията на кристала
const curiousOpen = ref(false);
const curiousWaiting = ref(false);
const playCur = usePlay();
let curiousTimer = 0;
function toLab() {
    next("explore");
}
// изчакваме и прозорците с нови карти, за да не се застъпват
watch(
    () => [curiousWaiting.value, playCur.pendingCards.length],
    ([w, cards]) => {
        clearTimeout(curiousTimer);
        if (!w || cards) return;
        curiousTimer = setTimeout(() => {
            if (stage.value !== "done") return;
            curiousWaiting.value = false;
            curiousOpen.value = true;
        }, 1800);
    },
);
onUnmounted(() => clearTimeout(curiousTimer));
const solvedDice = ref(null);
function onSolved({ stars, dice }) {
    solvedDice.value = dice || null;
    const prevAt = progress.done[props.chapterId]?.at;
    earned.value = stars;
    progress.complete(props.chapterId, stars);
    stage.value = "done";
    usePlay().onChapterSolved(props.chapterId, stars, prevAt);
    if (te(`curious.chapters.${props.chapterId}`)) curiousWaiting.value = true;
}
function replay() {
    curiousWaiting.value = false;
    choice.value = null;
    showOther.value = false;
    stage.value = "story";
}
</script>

<style scoped>
.lesson-bar {
    padding: 6px 10px 6px 14px;
    border-radius: 14px;
    background: rgba(61, 214, 198, 0.1);
    border: 1px solid rgba(61, 214, 198, 0.35);
    color: #bff4ec;
}
.lesson-bar .clock {
    font-variant-numeric: tabular-nums;
    font-weight: 900;
}
.steps {
    gap: 8px;
    overflow-x: auto;
}
.step {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 10px 12px;
    border-radius: 999px;
    font: inherit;
    font-weight: 800;
    font-size: 0.9rem;
    border: 1px solid rgba(255, 255, 255, 0.08);
    background: rgba(255, 255, 255, 0.03);
    color: var(--ink-faint);
    cursor: pointer;
    transition: all 0.3s;
}
.step.visited {
    color: var(--ink-soft);
}
.step.done {
    color: var(--wc);
    border-color: color-mix(in srgb, var(--wc) 40%, transparent);
}
.step.active {
    background: var(--wc);
    color: #141731;
    border-color: transparent;
    box-shadow: 0 6px 20px color-mix(in srgb, var(--wc) 40%, transparent);
}
.step:disabled {
    cursor: not-allowed;
}
.step .num {
    width: 20px;
    height: 20px;
    border-radius: 50%;
    display: inline-grid;
    place-items: center;
    font-size: 0.75rem;
    background: rgba(255, 255, 255, 0.1);
}
.step.active .num {
    background: rgba(20, 23, 49, 0.25);
}
.step-sep {
    align-self: center;
    color: var(--ink-faint);
    flex: none;
}
.goal {
    color: var(--ink-soft);
    font-size: 0.95rem;
    padding: 6px 14px;
    border-radius: 12px;
    background: color-mix(in srgb, var(--wc) 8%, transparent);
    border-left: 3px solid var(--wc);
}
.goal .q-icon {
    color: var(--wc);
}
.sticky-cta {
    /* коралово-червен градиент, за да се отличава от златните бутони на страницата */
    background: linear-gradient(135deg, #ff7a6b 0%, #ff4d6d 55%, #e0245e 100%) !important;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.5), 0 0 0 0 rgba(255, 77, 109, 0.55);
    font-weight: 800;
    text-shadow: 0 1px 2px rgba(120, 0, 30, 0.35);
    animation: ctaPulse 2.4s infinite;
}
@keyframes ctaPulse {
    50% { box-shadow: 0 8px 24px rgba(0, 0, 0, 0.5), 0 0 0 10px rgba(255, 77, 109, 0); }
}

@media (max-width: 599px) {
    .ch-head { margin-bottom: 8px !important; }
    .ch-head > .q-btn:first-child { margin-left: -8px; margin-right: 2px !important; }
    .ch-head .text-overline { font-size: 0.6rem; line-height: 1.3; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; letter-spacing: 0.08em; }
    .ch-head h2 { font-size: 1.45rem; line-height: 1.15; }
    .steps { gap: 6px; }
    .step { padding: 6px 8px; gap: 6px; }
    .goal { font-size: 0.84rem; padding: 5px 10px; margin-bottom: 12px !important; line-height: 1.35; }
    .explore .lead { font-size: 0.95rem; margin-bottom: 10px !important; }
}

.stage-nav {
    border-top: 1px solid var(--line);
    padding-top: 10px;
}
.curious-dialog {
    width: min(560px, 94vw);
    max-width: 94vw;
    background: #1b1f48;
}
.story-card {
    max-width: 820px;
    margin: 0 auto;
}
.para {
    font-size: 1.12rem;
    opacity: 0;
    animation: fadeUp 0.7s var(--ease-out) forwards;
}

.speak-row {
    margin: -4px 0 8px;
}
.think {
    padding: 16px 18px;
    border-radius: 18px;
    background: rgba(98, 182, 255, 0.06);
    border: 1px dashed rgba(98, 182, 255, 0.35);
}
.think-ico {
    font-size: 1.7rem;
    line-height: 1;
}
.think-sub {
    font-size: 0.95rem;
}
.opts {
    display: grid;
    gap: 10px;
}
.opt {
    display: flex;
    align-items: center;
    width: 100%;
    min-height: 56px;
    padding: 10px 14px;
    text-align: left;
    font: inherit;
    font-size: 1.05rem;
    color: inherit;
    background: rgba(255, 255, 255, 0.04);
    border: 2px solid var(--line);
    border-radius: 16px;
    cursor: pointer;
    transition:
        transform 0.15s,
        border-color 0.2s,
        background 0.2s,
        opacity 0.2s;
}
.opt:hover {
    transform: translateY(-2px);
    border-color: rgba(245, 196, 81, 0.6);
}
.opt:focus-visible {
    outline: 3px solid var(--gold);
    outline-offset: 2px;
}
.opt.on {
    border-color: var(--gold);
    background: rgba(245, 196, 81, 0.12);
    color: var(--gold-hi, #ffe7a3);
}
.opt.dim {
    opacity: 0.55;
}
.letter {
    flex: none;
    width: 34px;
    height: 34px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    margin-right: 12px;
    font-weight: 800;
    background: rgba(98, 182, 255, 0.18);
    color: #cfe6ff;
}
.opt.on .letter {
    background: var(--gold);
    color: #141731;
}
.opt-text {
    flex: 1;
}
.praise {
    font-weight: 800;
    color: #7fe0a8;
    margin-bottom: 2px;
}
.other {
    padding: 8px 12px;
    border-radius: 12px;
    background: rgba(255, 255, 255, 0.04);
    font-size: 0.95rem;
}
.response {
    padding: 12px 16px;
    border-radius: 14px;
    background: rgba(245, 196, 81, 0.07);
    border-left: 3px solid var(--gold);
}
.lead {
    font-size: 1.1rem;
    color: var(--ink-soft);
}
.done-card {
    max-width: 820px;
    margin: 0 auto;
}
@keyframes fadeUp {
    from {
        opacity: 0;
        transform: translateY(10px);
    }
    to {
        opacity: 1;
        transform: none;
    }
}
/* телефон: по-сбит надпис над заглавието; място под съдържанието за плаващия бутон */
@media (max-width: 1439px) {
    .explore {
        padding-bottom: 72px;
    }
}
@media (max-width: 599px) {
    .text-overline {
        font-size: 0.62rem;
        letter-spacing: 0.06em;
        line-height: 1.4;
    }
    .opt {
        font-size: 1rem;
        min-height: 50px;
    }
}
</style>