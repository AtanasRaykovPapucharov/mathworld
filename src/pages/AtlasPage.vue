<template>
    <q-page>
        <div class="page-wrap">
            <div class="text-center q-mb-md">
                <div class="text-overline text-gold">
                    {{ $t("atlas.kicker") }}
                </div>
                <h2>{{ $t("atlas.title") }}</h2>
                <p
                    class="text-soft q-mt-sm"
                    style="max-width: 640px; margin-inline: auto"
                >
                    {{ $t("atlas.intro") }}
                </p>
            </div>
            <div class="map glass">
                <svg
                    viewBox="0 0 1000 940"
                    class="sim-svg atlas-svg"
                    role="img"
                    :aria-label="$t('atlas.title')"
                >
                    <defs>
                        <radialGradient id="sea" cx="50%" cy="45%" r="75%">
                            <stop offset="0" stop-color="#1b2a63" />
                            <stop offset="1" stop-color="#0d1233" />
                        </radialGradient>
                        <filter
                            id="soft"
                            x="-30%"
                            y="-30%"
                            width="160%"
                            height="160%"
                        >
                            <feGaussianBlur stdDeviation="18" />
                        </filter>
                        <filter
                            id="fog"
                            x="-50%"
                            y="-50%"
                            width="200%"
                            height="200%"
                        >
                            <feGaussianBlur stdDeviation="22" />
                        </filter>
                    </defs>
                    <rect width="1000" height="940" fill="url(#sea)" />
                    <!-- роза на ветровете в долната среда, между Шифрите и Звездите -->
                    <g
                        class="rose"
                        transform="translate(500 842) scale(.8)"
                        opacity=".6"
                    >
                        <circle
                            r="58"
                            fill="none"
                            stroke="#f5c451"
                            stroke-opacity=".35"
                            stroke-width="2"
                        />
                        <circle
                            r="44"
                            fill="none"
                            stroke="#f5c451"
                            stroke-opacity=".2"
                            stroke-dasharray="3 6"
                        />
                        <path
                            d="M0 -70 L10 -10 L0 0 L-10 -10 Z M0 70 L10 10 L0 0 L-10 10 Z"
                            fill="#f5c451"
                            fill-opacity=".55"
                        />
                        <path
                            d="M-70 0 L-10 -10 L0 0 L-10 10 Z M70 0 L10 -10 L0 0 L10 10 Z"
                            fill="#f5c451"
                            fill-opacity=".3"
                        />
                        <text y="-77" text-anchor="middle" class="rose-l main">
                            {{ $t("ux.rose.n") }}
                        </text>
                        <text y="93" text-anchor="middle" class="rose-l">
                            {{ $t("ux.rose.s") }}
                        </text>
                        <text x="86" y="6" text-anchor="middle" class="rose-l">
                            {{ $t("ux.rose.e") }}
                        </text>
                        <text x="-86" y="6" text-anchor="middle" class="rose-l">
                            {{ $t("ux.rose.w") }}
                        </text>
                    </g>

                    <!-- вълни -->
                    <g
                        class="waves"
                        stroke="#62b6ff"
                        stroke-opacity=".18"
                        fill="none"
                        stroke-width="2"
                        stroke-linecap="round"
                    >
                        <path
                            v-for="i in 9"
                            :key="i"
                            :d="`M${((i * 137) % 900) + 20} ${((i * 71) % 600) + 40} q 14 -8 28 0 t 28 0`"
                            :style="{ animationDelay: i * 0.4 + 's' }"
                        />
                    </g>

                    <!-- връзки: Върхът на Знанието е в центъра и е свързан с всички светове -->
                    <g class="links">
                        <path
                            v-for="l in links"
                            :key="l.id"
                            :id="'link-' + l.id"
                            :d="l.d"
                            :stroke="l.color"
                            stroke-opacity=".55"
                            stroke-width="3"
                            fill="none"
                            stroke-dasharray="2 12"
                            stroke-linecap="round"
                            class="route"
                        />
                        <!-- искри в двете посоки: към центъра и обратно към света -->
                        <circle
                            v-for="l in links"
                            :key="'in' + l.id"
                            r="5"
                            :fill="l.color"
                            class="spark"
                        >
                            <animateMotion
                                :dur="l.dur + 's'"
                                repeatCount="indefinite"
                                :path="l.d"
                                keyPoints="1;0"
                                keyTimes="0;1"
                                calcMode="linear"
                            />
                        </circle>
                        <circle
                            v-for="l in links"
                            :key="'out' + l.id"
                            r="4.5"
                            :fill="l.glow"
                            class="spark"
                        >
                            <animateMotion
                                :dur="l.dur + 's'"
                                :begin="-(l.dur / 2) + 's'"
                                repeatCount="indefinite"
                                :path="l.d"
                                keyPoints="0;1"
                                keyTimes="0;1"
                                calcMode="linear"
                            />
                        </circle>
                    </g>
                    <!-- острови -->
                    <g
                        v-for="w in WORLDS"
                        :key="w.id"
                        class="island"
                        :class="{ locked: w.locked }"
                        tabindex="0"
                        role="button"
                        :aria-label="$t(`worlds.${w.id}.name`)"
                        @click="open(w)"
                        @keyup.enter="open(w)"
                    >
                        <path
                            :d="
                                blobPath(
                                    w.island.x,
                                    w.island.y + 14,
                                    w.island.r * 1.08,
                                    w.island.seed,
                                )
                            "
                            fill="#000"
                            opacity=".35"
                            filter="url(#soft)"
                        />
                        <path
                            :d="
                                blobPath(
                                    w.island.x,
                                    w.island.y,
                                    w.island.r * 1.06,
                                    w.island.seed,
                                )
                            "
                            fill="#e8d7a8"
                            opacity=".85"
                        />
                        <path
                            :d="
                                blobPath(
                                    w.island.x,
                                    w.island.y,
                                    w.island.r,
                                    w.island.seed,
                                )
                            "
                            :fill="w.color"
                            opacity=".9"
                        />
                        <path
                            :d="
                                blobPath(
                                    w.island.x - 8,
                                    w.island.y - 8,
                                    w.island.r * 0.62,
                                    w.island.seed + 3,
                                )
                            "
                            fill="#fff"
                            opacity=".16"
                        />
                        <!-- прогрес: колко кристала -->
                        <g v-if="!w.locked">
                            <circle
                                v-for="(c, i) in w.chapters"
                                :key="c.id"
                                v-bind="dot(w, i)"
                                :fill="
                                    progress.isDone(c.id)
                                        ? '#fff'
                                        : 'rgba(0,0,0,.25)'
                                "
                                :stroke="
                                    progress.isDone(c.id)
                                        ? w.glow
                                        : 'rgba(255,255,255,.3)'
                                "
                                stroke-width="2"
                            />
                        </g>
                        <!-- символи -->
                        <g
                            class="glyphs"
                            :transform="`translate(0 ${-w.island.r * 0.17})`"
                            fill="#141731"
                            fill-opacity=".55"
                            font-family="Philosopher"
                            font-weight="700"
                        >
                            <template v-if="w.id === 'numbers'">
                                <text
                                    :x="w.island.x - 55"
                                    :y="w.island.y - 5"
                                    font-size="40"
                                >
                                    1
                                </text>
                                <text
                                    :x="w.island.x - 10"
                                    :y="w.island.y - 25"
                                    font-size="34"
                                >
                                    ½
                                </text>
                                <text
                                    :x="w.island.x + 35"
                                    :y="w.island.y + 5"
                                    font-size="38"
                                >
                                    7
                                </text>
                            </template>
                            <template v-else-if="w.id === 'algebra'">
                                <text
                                    :x="w.island.x - 50"
                                    :y="w.island.y"
                                    font-size="44"
                                    font-style="italic"
                                >
                                    x
                                </text>
                                <text
                                    :x="w.island.x - 5"
                                    :y="w.island.y - 18"
                                    font-size="30"
                                >
                                    =
                                </text>
                                <text
                                    :x="w.island.x + 28"
                                    :y="w.island.y + 6"
                                    font-size="40"
                                    font-style="italic"
                                >
                                    y
                                </text>
                            </template>
                            <template v-else-if="w.id === 'geometry'">
                                <polygon
                                    :points="`${w.island.x - 60},${w.island.y + 10} ${w.island.x - 25},${w.island.y - 45} ${w.island.x + 5},${w.island.y + 10}`"
                                    fill="none"
                                    stroke="#141731"
                                    stroke-opacity=".55"
                                    stroke-width="5"
                                />
                                <circle
                                    :cx="w.island.x + 42"
                                    :cy="w.island.y - 12"
                                    r="24"
                                    fill="none"
                                    stroke="#141731"
                                    stroke-opacity=".55"
                                    stroke-width="5"
                                />
                            </template>
                            <template v-else-if="w.id === 'chance'">
                                <rect
                                    :x="w.island.x - 26"
                                    :y="w.island.y - 30"
                                    width="44"
                                    height="44"
                                    rx="9"
                                    fill="none"
                                    stroke="#141731"
                                    stroke-opacity=".55"
                                    stroke-width="4"
                                />
                                <circle
                                    v-for="(d, k) in [
                                        [-14, -18],
                                        [6, 2],
                                        [-4, -8],
                                    ]"
                                    :key="k"
                                    :cx="w.island.x + d[0]"
                                    :cy="w.island.y + d[1]"
                                    r="4"
                                />
                                <text
                                    :x="w.island.x + 24"
                                    :y="w.island.y + 14"
                                    font-size="30"
                                >
                                    %
                                </text>
                            </template>
                            <template v-else-if="w.id === 'chemistry'">
                                <path
                                    :d="`M${w.island.x - 30} ${w.island.y - 36} h20 v18 l18 30 a6 6 0 0 1 -5 9 h-46 a6 6 0 0 1 -5 -9 l18 -30 z`"
                                    fill="none"
                                    stroke="#141731"
                                    stroke-opacity=".55"
                                    stroke-width="4"
                                />
                                <text
                                    :x="w.island.x + 14"
                                    :y="w.island.y + 16"
                                    font-size="26"
                                >
                                    H₂O
                                </text>
                            </template>
                            <template v-else-if="w.id === 'space'">
                                <circle
                                    :cx="w.island.x - 18"
                                    :cy="w.island.y - 8"
                                    r="24"
                                />
                                <ellipse
                                    :cx="w.island.x - 18"
                                    :cy="w.island.y - 8"
                                    rx="44"
                                    ry="11"
                                    fill="none"
                                    stroke="#141731"
                                    stroke-opacity=".55"
                                    stroke-width="4"
                                    transform-origin="center"
                                    :transform="`rotate(-18 ${w.island.x - 18} ${w.island.y - 8})`"
                                />
                                <path
                                    :d="`M${w.island.x + 40} ${w.island.y - 40} l5 12 l12 5 l-12 5 l-5 12 l-5 -12 l-12 -5 l12 -5 z`"
                                />
                            </template>
                            <template v-else-if="w.id === 'cyber'">
                                <rect
                                    :x="w.island.x - 52"
                                    :y="w.island.y - 22"
                                    width="36"
                                    height="30"
                                    rx="5"
                                    fill="none"
                                    stroke="#141731"
                                    stroke-opacity=".55"
                                    stroke-width="4"
                                />
                                <path
                                    :d="`M${w.island.x - 46} ${w.island.y - 22} v-10 a12 12 0 0 1 24 0 v10`"
                                    fill="none"
                                    stroke="#141731"
                                    stroke-opacity=".55"
                                    stroke-width="4"
                                />
                                <text
                                    :x="w.island.x + 2"
                                    :y="w.island.y + 4"
                                    font-size="30"
                                    font-family="monospace"
                                >
                                    01
                                </text>
                            </template>
                            <template v-else-if="w.id === 'advanced'">
                                <text
                                    :x="w.island.x - 38"
                                    :y="w.island.y + 8"
                                    font-size="50"
                                    font-style="italic"
                                >
                                    ∫
                                </text>
                                <text
                                    :x="w.island.x - 6"
                                    :y="w.island.y - 4"
                                    font-size="30"
                                    font-style="italic"
                                >
                                    ħ
                                </text>
                                <text
                                    :x="w.island.x + 20"
                                    :y="w.island.y + 14"
                                    font-size="30"
                                    font-style="italic"
                                >
                                    ψ
                                </text>
                            </template>
                            <template v-else>
                                <path
                                    :d="`M${w.island.x + 4} ${w.island.y - 40} l-26 40 h20 l-10 34 l30 -44 h-20 z`"
                                />
                                <text
                                    :x="w.island.x + 22"
                                    :y="w.island.y + 12"
                                    font-size="34"
                                    font-style="italic"
                                >
                                    g
                                </text>
                            </template>
                        </g>
                        <!-- мъгла над заключения остров -->
                        <g v-if="w.locked" class="fogs" filter="url(#fog)">
                            <ellipse
                                :cx="w.island.x - 30"
                                :cy="w.island.y"
                                rx="90"
                                ry="40"
                                fill="#cfd8ff"
                                opacity=".35"
                            />
                            <ellipse
                                :cx="w.island.x + 40"
                                :cy="w.island.y - 20"
                                rx="80"
                                ry="36"
                                fill="#cfd8ff"
                                opacity=".3"
                                class="fog2"
                            />
                        </g>
                        <text
                            :x="w.island.x"
                            :y="w.island.y + w.island.r * 0.72 + 42"
                            text-anchor="middle"
                            class="island-name"
                        >
                            {{ $t(`worlds.${w.id}.name`) }}
                        </text>
                        <!-- препоръчан ред на световете -->
                        <g
                            class="order"
                            :class="{
                                done: progress.worldProgress(w.id).ratio === 1,
                            }"
                        >
                            <circle
                                :cx="w.island.x - w.island.r * 0.82"
                                :cy="w.island.y - w.island.r * 0.62"
                                r="15"
                                :fill="
                                    progress.worldProgress(w.id).ratio === 1
                                        ? w.glow
                                        : '#0d1233'
                                "
                                :stroke="w.glow"
                                stroke-width="2.5"
                            />
                            <text
                                :x="w.island.x - w.island.r * 0.82"
                                :y="w.island.y - w.island.r * 0.62 + 6"
                                text-anchor="middle"
                                :fill="
                                    progress.worldProgress(w.id).ratio === 1
                                        ? '#141731'
                                        : '#fff'
                                "
                            >
                                {{ worldNo(w.id) }}
                            </text>
                        </g>
                        <!-- ти си тук -->
                        <g
                            v-if="w.id === journey.focusWorldId.value"
                            class="here-pin"
                        >
                            <rect
                                :x="w.island.x - 52"
                                :y="w.island.y - w.island.r * 0.72 - 26"
                                width="104"
                                height="26"
                                rx="13"
                                fill="#fff"
                            />
                            <path
                                :d="`M${w.island.x - 7} ${w.island.y - w.island.r * 0.72 - 1} l7 9 l7 -9 z`"
                                fill="#fff"
                            />
                            <text
                                :x="w.island.x"
                                :y="w.island.y - w.island.r * 0.72 - 8"
                                text-anchor="middle"
                            >
                                {{ $t("journey.here") }}
                            </text>
                        </g>
                        <text
                            v-if="w.locked"
                            :x="w.island.x"
                            :y="w.island.y + w.island.r * 0.72 + 64"
                            text-anchor="middle"
                            class="island-sub"
                        >
                            {{ $t("atlas.soon") }}
                        </text>
                    </g>
                </svg>
            </div>

            <div class="row q-col-gutter-md q-mt-md">
                <div
                    v-for="w in WORLDS"
                    :key="w.id"
                    class="col-12 col-sm-6 col-md-4"
                >
                    <q-card
                        flat
                        class="glass world-card cursor-pointer"
                        :class="{ locked: w.locked }"
                        @click="open(w)"
                    >
                        <q-card-section>
                            <div class="row items-center no-wrap q-mb-xs">
                                <q-icon
                                    :name="w.locked ? 'lock' : w.icon"
                                    :style="{ color: w.color }"
                                    size="24px"
                                    class="q-mr-sm"
                                />
                                <div class="font-title text-h6">
                                    {{ worldNo(w.id) }}.
                                    {{ $t(`worlds.${w.id}.name`) }}
                                </div>
                                <q-badge
                                    v-if="w.id === journey.focusWorldId.value"
                                    rounded
                                    color="white"
                                    text-color="dark"
                                    class="q-ml-sm"
                                    ><q-icon
                                        name="near_me"
                                        size="12px"
                                        class="q-mr-xs"
                                    />{{ $t("journey.here") }}</q-badge
                                >
                            </div>
                            <div class="text-soft" style="font-size: 0.95rem">
                                {{ $t(`worlds.${w.id}.tagline`) }}
                            </div>
                            <q-linear-progress
                                v-if="!w.locked"
                                rounded
                                size="8px"
                                class="q-mt-md"
                                :value="progress.worldProgress(w.id).ratio"
                                :style="{ color: w.color }"
                                track-color="grey-9"
                            />
                            <div
                                v-if="!w.locked"
                                class="text-faint q-mt-xs"
                                style="font-size: 0.85rem"
                            >
                                {{
                                    $t("atlas.progress", {
                                        done: progress.worldProgress(w.id).done,
                                        total: w.chapters.length,
                                    })
                                }}
                            </div>
                        </q-card-section>
                    </q-card>
                </div>
            </div>

            <!-- Пътеводител и финал, най-отдолу: къде си и накъде продължаваш -->
            <div class="q-mt-lg">
                <router-link
                    v-if="resume.kind !== 'end'"
                    :to="journey.routeOf(resume)"
                    class="continue glass row no-wrap items-center q-pa-md q-mb-md"
                    :style="{ '--rc': resumeWorld.color }"
                >
                    <div class="ic">
                        <q-icon :name="resumeWorld.icon" size="28px" />
                    </div>
                    <div class="col q-ml-md" style="min-width: 0">
                        <div
                            class="text-overline"
                            :style="{ color: resumeWorld.color }"
                        >
                            <q-icon name="near_me" class="q-mr-xs" />{{
                                $t("journey.continueJourney")
                            }}
                            ·
                            {{
                                $t("journey.worldOf", {
                                    n: worldNo(resumeWorld.id),
                                    m: WORLD_COUNT,
                                })
                            }}
                        </div>
                        <div
                            class="text-weight-bold ellipsis"
                            style="font-size: 1.1rem"
                        >
                            {{ $t(`worlds.${resumeWorld.id}.name`) }} ›
                            {{ resumeTitle }}
                        </div>
                        <div v-if="resume.chapter" class="text-faint ellipsis">
                            {{
                                $t("journey.discover", {
                                    idea: $t(
                                        `chapters.${resume.chapter.id}.idea.title`,
                                    ),
                                })
                            }}
                        </div>
                    </div>
                    <q-icon
                        name="play_circle"
                        size="38px"
                        :style="{ color: resumeWorld.color }"
                    />
                </router-link>
                <!-- финалът: показва се, щом е победен поне един пазител -->
                <router-link
                    v-if="bossCount > 0 || progressStore.freeMode"
                    :to="{ name: 'finale' }"
                    class="glass finale-card row items-center no-wrap q-mt-md"
                >
                    <span class="fin-ico">✦</span>
                    <div class="col q-ml-md">
                        <div class="text-overline text-accent">
                            {{ $t("fin.kicker") }}
                        </div>
                        <div class="text-weight-bold">
                            {{ $t("fin.title") }}
                        </div>
                        <div class="text-faint" style="font-size: 0.88rem">
                            {{
                                playStore.bosses.finale
                                    ? "🏅 " + $t("fin.titleBadge")
                                    : bossCount >= 3 || progressStore.freeMode
                                      ? $t("fin.go")
                                      : $t("fin.locked", { n: 3, k: bossCount })
                            }}
                        </div>
                    </div>
                    <q-icon name="arrow_forward" />
                </router-link>
            </div>
            <!-- <SeriesCard class="q-mt-xl" style="max-width:none" /> -->
        </div>
    </q-page>
</template>

<script setup>
// import SeriesCard from "components/ui/SeriesCard.vue";
import { useRouter } from "vue-router";
import { useQuasar } from "quasar";
import { useI18n } from "vue-i18n";
import { WORLDS, getWorld } from "src/data/worlds";
import { useProgress } from "stores/progress";
import { usePlay as usePlayFin } from "stores/play";
import { useProgress as useProgressFin } from "stores/progress";
import { PLAYABLE_WORLDS as PW_FIN } from "src/data/worlds";
import { computed, onMounted, watch } from "vue";
import { useProfile } from "stores/profile";
import { useSettings } from "stores/settings";
import { WELCOME } from "stores/profile";
import { sfx } from "src/composables/sound";
import { useJourney, worldNo, WORLD_COUNT } from "src/composables/journey";
import { blobPath, blobPoints, insideWithMargin } from "src/composables/svg";

const router = useRouter();
const $q = useQuasar();
const { t } = useI18n();
const progress = useProgress();
const profile = useProfile();
// подарък при първото отваряне на Атласа: 100 💎 и покана към Магазина
// подаръкът идва след приветствието (име, клас, аватар), за да не се застъпват два прозореца
function giveGift() {
    if (!profile.welcome()) return;
    sfx("win");
    $q.dialog({
        title: t("welcome.title"),
        message: t("welcome.msg", { n: WELCOME }),
        cancel: { flat: true, label: t("welcome.later") },
        ok: { color: "accent", textColor: "dark", icon: "storefront", label: t("welcome.shop") },
        persistent: true,
        dark: true,
    }).onOk(() => router.push({ name: "shop" }));
}
onMounted(() => {
    // в режим „Урок“ приветствието не се показва, затова подаръкът не го чака
    if (profile.onboarded || useSettings().lesson) giveGift();
});
// при първото отваряне подаръкът чака приветствието да се затвори
watch(
    () => profile.onboarded,
    (v) => {
        if (v) setTimeout(giveGift, 700);
    },
);
const journey = useJourney();
const resume = computed(() => journey.resume.value);
const resumeWorld = computed(
    () =>
        getWorld(resume.value.chapter?.worldId || resume.value.worldId) ||
        getWorld(journey.focusWorldId.value),
);
const resumeTitle = computed(() => {
    const r = resume.value;
    if (r.kind === "boss") return t("journey.boss");
    if (r.chapter)
        return `${t("journey.chapterOf", { n: r.chapter.index + 1, m: resumeWorld.value.chapters.length })}: ${t(`chapters.${r.chapter.id}.title`)}`;
    return t(`worlds.${r.worldId}.tagline`);
});

// Точките-задачи: подреждат се на два реда в долната част на острова и се проверява,
// че всяка точка (с поле около нея) е изцяло вътре в контура. Ако не се събират, точките се смаляват.
const DOT_LAYOUT = Object.fromEntries(
    WORLDS.map((w) => {
        const { x, y, r, seed } = w.island;
        const poly = blobPoints(x, y, r, seed);
        const n = w.chapters.length;
        const half = Math.ceil(n / 2);
        for (let dr = 6; dr >= 2.5; dr -= 0.25) {
            const gap = dr * 2 + 3.5;
            for (let off = 0.16; off <= 0.34; off += 0.02) {
                const pos = [];
                for (let i = 0; i < n; i++) {
                    const row = i < half ? 0 : 1;
                    const inRow = row ? n - half : half;
                    const k = row ? i - half : i;
                    pos.push({
                        cx: x + (k - (inRow - 1) / 2) * gap,
                        cy: y + r * off + row * (dr * 2 + 4),
                        r: dr,
                    });
                }
                if (
                    pos.every((p) =>
                        insideWithMargin(poly, p.cx, p.cy, p.r + 4),
                    )
                )
                    return [w.id, pos];
            }
        }
        return [
            w.id,
            Array.from({ length: n }, (_, i) => ({
                cx: x + (i - (n - 1) / 2) * 6,
                cy: y + r * 0.2,
                r: 2.5,
            })),
        ];
    }),
);
const dot = (w, i) => DOT_LAYOUT[w.id][i];

// Връзки от центъра (Върхът на Знанието) към всеки друг свят, леко извити.
const hub = WORLDS.find((w) => w.id === "advanced");
const links = WORLDS.filter((w) => w !== hub).map((w, i) => {
    const x0 = hub.island.x;
    const y0 = hub.island.y;
    const x1 = w.island.x;
    const y1 = w.island.y;
    const mx = (x0 + x1) / 2;
    const my = (y0 + y1) / 2;
    const nx = -(y1 - y0);
    const ny = x1 - x0;
    const L = Math.hypot(nx, ny) || 1;
    const k = (i % 2 ? 1 : -1) * 40;
    return {
        id: w.id,
        color: w.color,
        glow: w.glow,
        dur: 3 + i * 0.6,
        d: `M${x0},${y0} Q${mx + (nx / L) * k},${my + (ny / L) * k} ${x1},${y1}`,
    };
});

function open(w) {
    if (w.locked) {
        $q.notify({
            message: t("worlds.physics.soonMsg"),
            icon: "bolt",
            color: "info",
            textColor: "dark",
        });
        return;
    }
    router.push({ name: "world", params: { worldId: w.id } });
}
const playStore = usePlayFin();
const progressStore = useProgressFin();
const bossCount = computed(
    () => PW_FIN.filter((w) => playStore.bosses[w.id]).length,
);
</script>

<style scoped>
.map {
    overflow: hidden;
    padding: 0;
}
.continue .text-overline {
    line-height: 1.5;
}
@media (max-width: 599px) {
    .continue .text-overline {
        font-size: 0.62rem;
        letter-spacing: 0.06em;
    }
}
.continue {
    text-decoration: none;
    color: inherit;
    border: 1px solid color-mix(in srgb, var(--rc) 45%, transparent);
    background: radial-gradient(
        600px 120px at 0% 50%,
        color-mix(in srgb, var(--rc) 16%, transparent),
        transparent
    );
    transition: transform 0.2s;
}
.continue:hover {
    transform: translateY(-2px);
}
.continue .ic {
    width: 52px;
    height: 52px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    background: var(--rc);
    color: #141731;
    flex: none;
}
.order text {
    font-family: "Philosopher", serif;
    font-weight: 700;
    font-size: 17px;
    pointer-events: none;
}
.here-pin {
    animation: pinBob 1.4s ease-in-out infinite alternate;
    pointer-events: none;
}
.here-pin text {
    font-size: 14px;
    font-weight: 900;
    fill: #141731;
}
@keyframes pinBob {
    from {
        transform: translateY(0);
    }
    to {
        transform: translateY(-6px);
    }
}
.atlas-svg {
    aspect-ratio: 1000 / 940;
}
.rose-l {
    fill: #f5c451;
    font-family: "Philosopher", serif;
    font-weight: 700;
    font-size: 17px;
}
.rose-l.main {
    font-size: 20px;
}
.spark {
    filter: drop-shadow(0 0 6px currentColor);
    opacity: 0.9;
}
.island {
    cursor: pointer;
    transition:
        transform 0.45s var(--ease-spring),
        filter 0.3s;
    transform-box: fill-box;
    transform-origin: center;
    outline: none;
}
.island:hover,
.island:focus-visible {
    transform: translateY(-8px) scale(1.03);
    filter: drop-shadow(0 0 18px rgba(255, 231, 163, 0.35));
}
.island.locked {
    cursor: help;
}
.island.locked > path {
    filter: saturate(0.3) brightness(0.7);
}
.island-name {
    font-family: "Philosopher", serif;
    font-size: 26px;
    font-weight: 700;
    fill: #fff;
    paint-order: stroke;
    stroke: #0d1233;
    stroke-width: 5px;
}
.island-sub {
    font-size: 15px;
    fill: var(--ink-soft);
}
.route {
    animation: sail 30s linear infinite;
}
.waves path {
    animation: wave 6s ease-in-out infinite alternate;
}
.fogs ellipse {
    animation: drift 9s ease-in-out infinite alternate;
}
.fogs .fog2 {
    animation-duration: 12s;
    animation-direction: alternate-reverse;
}
.world-card {
    transition:
        transform 0.3s var(--ease-spring),
        border-color 0.3s;
    height: 100%;
}
.world-card:hover {
    transform: translateY(-4px);
    border-color: rgba(245, 196, 81, 0.45);
}
.world-card.locked {
    opacity: 0.65;
}
@keyframes sail {
    to {
        stroke-dashoffset: -280;
    }
}
@keyframes wave {
    from {
        transform: translateX(0);
    }
    to {
        transform: translateX(26px);
    }
}
@keyframes drift {
    from {
        transform: translateX(-14px);
    }
    to {
        transform: translateX(18px);
    }
}
.finale-card {
    padding: 14px 18px;
    text-decoration: none;
    color: inherit;
    border: 1px solid rgba(255, 122, 217, 0.35);
    transition: transform 0.15s;
}
.finale-card:hover {
    transform: translateY(-2px);
}
.fin-ico {
    font-size: 2rem;
    color: #ff7ad9;
    text-shadow: 0 0 14px rgba(255, 122, 217, 0.6);
}
</style>
