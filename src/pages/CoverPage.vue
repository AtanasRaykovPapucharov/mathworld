<template>
    <q-page class="cover">
        <div class="page-wrap column items-center text-center">
            <div class="book q-mt-lg">
                <svg viewBox="0 0 360 240" class="book-svg" aria-hidden="true">
                    <defs>
                        <linearGradient id="pg" x1="0" x2="1">
                            <stop offset="0" stop-color="#2a2f66" />
                            <stop offset="1" stop-color="#1b1f48" />
                        </linearGradient>
                        <radialGradient id="glowc">
                            <stop
                                offset="0"
                                stop-color="#ffe7a3"
                                stop-opacity=".8"
                            />
                            <stop
                                offset="1"
                                stop-color="#ffe7a3"
                                stop-opacity="0"
                            />
                        </radialGradient>
                    </defs>
                    <ellipse
                        cx="180"
                        cy="120"
                        rx="170"
                        ry="100"
                        fill="url(#glowc)"
                        opacity=".35"
                        class="glow"
                    />
                    <path
                        d="M180 60 Q120 40 40 52 L40 200 Q120 188 180 208 Z"
                        fill="url(#pg)"
                        stroke="#f5c451"
                        stroke-opacity=".4"
                    />
                    <path
                        d="M180 60 Q240 40 320 52 L320 200 Q240 188 180 208 Z"
                        fill="url(#pg)"
                        stroke="#f5c451"
                        stroke-opacity=".4"
                    />
                    <!-- лява страница: числова права и дроб -->
                    <g
                        class="ink"
                        stroke="#f5c451"
                        fill="none"
                        stroke-width="2"
                    >
                        <path d="M62 150 H160" />
                        <path
                            d="M70 145v10M90 145v10M110 145v10M130 145v10M150 145v10"
                        />
                        <path d="M90 140 Q110 112 130 140" stroke="#3dd6c6" />
                        <circle cx="110" cy="95" r="24" />
                        <path d="M110 95 V71 M110 95 L131 107" />
                    </g>
                    <!-- дясна страница: Талес -->
                    <g
                        class="ink d2"
                        stroke="#9d8cff"
                        fill="none"
                        stroke-width="2"
                    >
                        <circle cx="250" cy="125" r="46" />
                        <path d="M204 125 H296" stroke="#3dd6c6" />
                        <path
                            d="M204 125 L267.2 82.3 L296 125"
                            stroke="#3dd6c6"
                        />
                        <path
                            d="M259.8 87.4 L264.8 94.8 L272.3 89.8"
                            stroke="#f5c451"
                            stroke-linejoin="round"
                            class="mark"
                        />
                    </g>
                </svg>
                <NulaOrb class="nula-on-book" :size="70" mood="happy" />
            </div>

            <div class="text-overline text-gold q-mt-md">
                {{ $t("app.kicker") }}
            </div>
            <h1 class="title">{{ $t("app.title") }}</h1>
            <p class="subtitle text-soft">{{ $t("app.subtitle") }}</p>

            <div class="prologue glass q-pa-lg q-mt-xl text-left">
                <div class="text-overline text-gold q-mb-sm">
                    <q-icon name="history_edu" class="q-mr-xs" />{{
                        $t("ux.prologue")
                    }}
                </div>
                <p
                    v-for="(p, i) in prologue"
                    :key="i"
                    class="para"
                    :style="{ animationDelay: 0.25 + i * 0.35 + 's' }"
                >
                    {{ p }}
                </p>
            </div>

            <!-- главното действие е веднага под заглавието, без да се превърта -->
            <div class="row q-gutter-md justify-center q-mt-lg">
                <q-btn
                    unelevated
                    rounded
                    size="lg"
                    color="primary"
                    text-color="dark"
                    no-caps
                    icon="auto_stories"
                    class="btn-glow"
                    :label="
                        progress.crystals
                            ? $t('cover.continue')
                            : $t('cover.start')
                    "
                    @click="start"
                />
                <q-btn
                    outline
                    rounded
                    size="lg"
                    color="grey-4"
                    no-caps
                    icon="science"
                    :label="$t('cover.lab')"
                    :to="{ name: 'lab' }"
                />
            </div>
            <p
                v-if="progress.crystals && resumeTitle"
                class="text-soft q-mt-sm q-mb-none"
                style="font-size: 0.95rem"
            >
                <q-icon name="near_me" color="primary" class="q-mr-xs" />{{
                    $t("ux.resumeAt", { title: resumeTitle })
                }}
            </p>

            <p class="text-faint q-mt-lg" style="font-size: 0.9rem">
                {{ $t("cover.howto") }}
            </p>
            <!-- видео урок: как се играе (най-отдолу на главната страница) -->
            <section class="howto glass q-mt-lg q-mb-xl">
                <div class="text-overline text-accent">
                    <q-icon name="smart_display" class="q-mr-xs" />{{
                        $t("cover.video.kicker")
                    }}
                </div>
                <h3 class="q-mb-xs">{{ $t("cover.video.title") }}</h3>
                <p class="text-soft q-mb-md" style="font-size: 0.95rem">
                    {{ $t("cover.video.desc") }}
                </p>
                <video
                    class="howto-video"
                    controls
                    playsinline
                    preload="none"
                    poster="media/kak-se-igrae.jpg"
                    :aria-label="$t('cover.video.title')"
                >
                    <source src="media/kak-se-igrae.mp4" type="video/mp4" />
                </video>
            </section>

            <!-- <SeriesCard class="q-mt-lg q-mb-lg" /> -->
        </div>
    </q-page>
</template>

<script setup>
// import SeriesCard from "components/ui/SeriesCard.vue";
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import { useRouter } from "vue-router";
import { useProgress } from "stores/progress";
import NulaOrb from "components/ui/NulaOrb.vue";
import { useJourney } from "src/composables/journey";

const { t, tm, rt } = useI18n();
const router = useRouter();
const progress = useProgress();
const prologue = computed(() => tm("cover.prologue").map((p) => rt(p)));
const journey = useJourney();
const resumeTitle = computed(() => {
    const r = journey.resume.value;
    if (r.kind === "chapter" && r.chapter)
        return `${t(`worlds.${r.chapter.worldId}.name`)} › ${t(`chapters.${r.chapter.id}.title`)}`;
    if (r.kind === "boss") return t("journey.boss");
    if (r.kind === "world") return t(`worlds.${r.worldId}.name`);
    return "";
});

// „Продължи“ води направо там, където си спрял; първият път, към Атласа
function start() {
    const first = !progress.prologueSeen || !progress.crystals;
    progress.prologueSeen = true;
    router.push(
        first ? { name: "atlas" } : journey.routeOf(journey.resume.value),
    );
}
</script>

<style scoped>
.book {
    position: relative;
    width: min(420px, 90vw);
}
.book-svg {
    width: 100%;
    animation: popIn 0.9s var(--ease-spring) both;
}
.glow {
    animation: aura 3s ease-in-out infinite;
    transform-origin: center;
}
.ink path,
.ink circle {
    stroke-dasharray: 400;
    stroke-dashoffset: 400;
    animation: draw 2.4s 0.5s var(--ease-out) forwards;
}
.ink.d2 path,
.ink.d2 circle {
    animation-delay: 1.1s;
}
.ink.d2 .mark {
    stroke-dasharray: 40;
    stroke-dashoffset: 40;
    animation-delay: 2.2s;
}
.nula-on-book {
    position: absolute;
    top: -18px;
    right: 14%;
}
.title {
    color: var(--gold-hi);
    text-shadow: 0 0 30px rgba(245, 196, 81, 0.35);
    margin-top: 4px;
}
.subtitle {
    font-size: 1.2rem;
    max-width: 620px;
    margin-top: 10px;
}
.prologue {
    max-width: 720px;
}
.howto {
    width: 100%;
    max-width: 860px;
    padding: 18px;
    text-align: left;
}
.howto-video {
    display: block;
    width: 100%;
    aspect-ratio: 16 / 9;
    border-radius: 14px;
    background: #0b0d22;
    border: 1px solid rgba(245, 196, 81, 0.25);
    box-shadow: 0 14px 40px rgba(0, 0, 0, 0.45);
}
.para {
    font-size: 1.08rem;
    opacity: 0;
    animation: fadeUp 0.8s var(--ease-out) forwards;
}
.para:last-child {
    margin-bottom: 0;
    font-style: italic;
    color: var(--gold-hi);
}
@keyframes draw {
    to {
        stroke-dashoffset: 0;
    }
}
@keyframes fadeUp {
    from {
        opacity: 0;
        transform: translateY(12px);
    }
    to {
        opacity: 1;
        transform: none;
    }
}
@keyframes aura {
    0%,
    100% {
        opacity: 0.25;
    }
    50% {
        opacity: 0.45;
    }
}
</style>
