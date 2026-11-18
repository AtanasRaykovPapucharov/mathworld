<template>
    <q-page v-if="world">
        <div class="page-wrap">
            <div class="row items-center q-mb-md no-wrap">
                <q-btn
                    flat
                    round
                    icon="arrow_back"
                    :to="{ name: 'atlas' }"
                    class="q-mr-sm"
                    ><q-tooltip>{{ $t("nav.atlas") }}</q-tooltip></q-btn
                >
                <div>
                    <div class="text-overline" :style="{ color: world.color }">
                        {{ $t("world.kicker") }} ·
                        {{
                            $t("journey.worldOf", {
                                n: worldNo(world.id),
                                m: WORLD_COUNT,
                            })
                        }}
                    </div>
                    <h2>{{ $t(`worlds.${world.id}.name`) }}</h2>
                </div>
            </div>
            <p class="text-soft q-mb-md" style="max-width: 720px">
                {{ $t(`worlds.${world.id}.desc`) }}
            </p>
            <CuriosityCard
                class="q-mb-md legend-card"
                :kicker="$t('legend.kicker')"
                :text="$t(`legend.worlds.${world.id}`)"
                :color="world.color"
                icon="auto_stories"
            />
            <CuriosityCard
                class="q-mb-md"
                :kicker="$t('curious.worldKicker')"
                :text="$t(`curious.worlds.${world.id}`)"
                :color="world.color"
                icon="history_edu"
            />

            <!-- Пътеводител: откъде идваш, къде си, накъде отиваш -->
            <div class="guide q-mb-lg" :style="{ '--wc': world.color }">
                <router-link
                    v-if="pWorld"
                    :to="{ name: 'world', params: { worldId: pWorld.id } }"
                    class="side prev"
                >
                    <q-icon name="arrow_back" size="18px" />
                    <div>
                        <div class="k">{{ $t("journey.worldPrev") }}</div>
                        <div class="v">
                            <q-icon
                                :name="pWorld.icon"
                                :style="{ color: pWorld.color }"
                                class="q-mr-xs"
                            />{{ $t(`worlds.${pWorld.id}.name`) }}
                        </div>
                    </div>
                </router-link>
                <router-link v-else :to="{ name: 'atlas' }" class="side prev">
                    <q-icon name="arrow_back" size="18px" />
                    <div>
                        <div class="k">{{ $t("journey.from") }}</div>
                        <div class="v">
                            <q-icon name="map" class="q-mr-xs text-gold" />{{
                                $t("journey.atlas")
                            }}
                        </div>
                    </div>
                </router-link>
                <div class="center">
                    <div class="k">
                        <q-icon
                            name="my_location"
                            size="15px"
                            class="q-mr-xs"
                        />{{
                            here ? $t("journey.here") : $t("journey.worldDone")
                        }}
                    </div>
                    <div class="row no-wrap items-center q-gutter-sm">
                        <div class="col v ellipsis">
                            {{
                                here
                                    ? `${here.index + 1}. ${$t(`chapters.${here.id}.title`)}`
                                    : $t("journey.bossOpen")
                            }}
                        </div>
                        <q-btn
                            unelevated
                            rounded
                            no-caps
                            dense
                            color="primary"
                            text-color="dark"
                            icon-right="arrow_forward"
                            class="q-px-md"
                            :label="$t('journey.continue')"
                            :to="
                                here
                                    ? {
                                          name: 'chapter',
                                          params: {
                                              worldId: world.id,
                                              chapterId: here.id,
                                          },
                                      }
                                    : {
                                          name: 'boss',
                                          params: { worldId: world.id },
                                      }
                            "
                        />
                    </div>
                    <q-linear-progress
                        rounded
                        size="6px"
                        class="q-mt-sm"
                        :value="progress.worldProgress(world.id).ratio"
                        :style="{ color: world.color }"
                        track-color="grey-9"
                    />
                    <div class="text-faint q-mt-xs" style="font-size: 0.78rem">
                        {{
                            $t("journey.progress", {
                                done: progress.worldProgress(world.id).done,
                                total: world.chapters.length,
                            })
                        }}
                    </div>
                </div>
                <router-link
                    v-if="nWorld"
                    :to="{ name: 'world', params: { worldId: nWorld.id } }"
                    class="side next"
                >
                    <div class="text-right">
                        <div class="k">{{ $t("journey.worldNext") }}</div>
                        <div class="v">
                            {{ $t(`worlds.${nWorld.id}.name`)
                            }}<q-icon
                                :name="nWorld.icon"
                                :style="{ color: nWorld.color }"
                                class="q-ml-xs"
                            />
                        </div>
                    </div>
                    <q-icon name="arrow_forward" size="18px" />
                </router-link>
                <div v-else class="side next disabled">
                    <div class="text-right">
                        <div class="k">{{ $t("journey.to") }}</div>
                        <div class="v">{{ $t("journey.end") }}</div>
                    </div>
                    <q-icon name="flag" size="18px" />
                </div>
            </div>

            <!-- Карта на света -->
            <div
                ref="mapEl"
                class="world-map glass"
                :style="{
                    '--wc': world.color,
                    '--wg': world.glow,
                    aspectRatio: `1000 / ${H}`,
                }"
            >
                <svg
                    :viewBox="`0 0 1000 ${H}`"
                    preserveAspectRatio="none"
                    class="scene"
                    aria-hidden="true"
                >
                    <defs>
                        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0" stop-color="#151a45" />
                            <stop
                                offset="1"
                                :stop-color="world.color"
                                stop-opacity=".18"
                            />
                        </linearGradient>
                    </defs>
                    <rect width="1000" :height="H" fill="url(#sky)" />
                    <g class="glyphs">
                        <text
                            v-for="(g, i) in glyphs"
                            :key="i"
                            :x="((i * 173) % 940) + 30"
                            :y="(((i * 97) % 100) / 100) * (H - 120) + 60"
                            :font-size="26 + (i % 3) * 10"
                            :fill="world.glow"
                            :style="{ animationDelay: i * 0.7 + 's' }"
                        >
                            {{ g }}
                        </text>
                    </g>
                    <path
                        v-for="h in hills"
                        :key="h.seed"
                        :d="h.d"
                        :fill="world.color"
                        :opacity="h.o"
                    />
                    <!-- пътека -->
                    <path
                        :d="trail"
                        fill="none"
                        stroke="rgba(255,255,255,.18)"
                        stroke-width="6"
                        stroke-dasharray="1 16"
                        stroke-linecap="round"
                    />
                    <path
                        :d="trail"
                        fill="none"
                        :stroke="world.glow"
                        stroke-width="5"
                        stroke-linecap="round"
                        class="trail-done"
                        :style="{
                            strokeDasharray: trailLen,
                            strokeDashoffset: trailLen * (1 - doneRatio),
                        }"
                        ref="trailEl"
                    />
                </svg>

                <button
                    v-for="(c, i) in world.chapters"
                    :key="c.id"
                    class="node"
                    :class="[
                        state(i),
                        {
                            peek: state(i) === 'locked' && canPeek,
                            frontier: frontierId === c.id,
                            here: here && here.id === c.id,
                        },
                    ]"
                    :style="{
                        left: c.node.x + '%',
                        top: c.node.y + '%',
                        animationDelay: Math.min(i, 14) * 0.08 + 's',
                    }"
                    :disabled="state(i) === 'locked' && !canPeek"
                    @click="go(c, i)"
                >
                    <span
                        v-if="here && here.id === c.id"
                        class="pin"
                        :class="{ below: pinBelow }"
                        :style="{ '--pin-dx': pinDx + 'px' }"
                        ><q-icon name="near_me" size="14px" />{{
                            $t("journey.here")
                        }}</span
                    >
                    <span class="disc"
                        ><q-icon
                            :name="state(i) === 'locked' ? 'lock' : c.icon"
                            size="30px"
                    /></span>
                    <span class="grade">{{
                        $t("ui.grade", { n: c.grade })
                    }}</span>
                    <span class="label"
                        >{{ i + 1 }}. {{ $t(`chapters.${c.id}.title`) }}</span
                    >
                    <span v-if="progress.done[c.id]" class="stars">
                        <q-icon
                            v-for="s in 3"
                            :key="s"
                            name="star"
                            size="14px"
                            :color="
                                s <= progress.done[c.id].stars
                                    ? 'primary'
                                    : 'grey-8'
                            "
                        />
                    </span>
                </button>
            </div>

            <!-- Списък с глави -->
            <div class="row q-col-gutter-md q-mt-md">
                <div
                    v-for="(c, i) in world.chapters"
                    :key="c.id"
                    class="col-12 col-md-6"
                >
                    <div
                        class="glass chapter-card q-pa-md row no-wrap items-center"
                        :class="[
                            state(i),
                            { peek: state(i) === 'locked' && canPeek },
                        ]"
                        @click="go(c, i)"
                    >
                        <div class="num font-title">{{ i + 1 }}</div>
                        <div class="col q-ml-md">
                            <div class="text-weight-bold">
                                {{ $t(`chapters.${c.id}.title`) }}
                                <q-badge
                                    v-if="here && here.id === c.id"
                                    rounded
                                    color="primary"
                                    text-color="dark"
                                    class="q-ml-xs"
                                    ><q-icon
                                        name="near_me"
                                        size="12px"
                                        class="q-mr-xs"
                                    />{{ $t("journey.here") }}</q-badge
                                >
                                <span v-if="foggy(c)" class="fog-badge q-ml-xs"
                                    ><q-icon name="cloud" />
                                    {{ $t("play.fog") }}</span
                                >
                            </div>
                            <div class="text-soft" style="font-size: 0.92rem">
                                <q-badge
                                    outline
                                    :style="{ color: world.color }"
                                    class="q-mr-xs"
                                    >{{
                                        $t("ui.grade", { n: c.grade })
                                    }}</q-badge
                                >
                                {{ $t(`chapters.${c.id}.idea.title`) }} ·
                                <span class="text-gold">{{
                                    $t(`chapters.${c.id}.idea.formula`)
                                }}</span>
                            </div>
                        </div>
                        <q-icon
                            v-if="state(i) === 'locked' && canPeek"
                            name="satellite_alt"
                            size="24px"
                            color="light-blue-2"
                            class="q-mr-sm"
                            ><q-tooltip>{{
                                $t("shop.peek")
                            }}</q-tooltip></q-icon
                        >
                        <q-icon
                            :name="
                                state(i) === 'done'
                                    ? 'diamond'
                                    : state(i) === 'locked'
                                      ? 'lock'
                                      : 'play_circle'
                            "
                            size="28px"
                            :style="{
                                color:
                                    state(i) === 'locked'
                                        ? '#555a8a'
                                        : world.color,
                            }"
                        />
                    </div>
                </div>
            </div>
            <!-- бос в края на света -->
            <div
                class="boss-card glass q-pa-lg q-mt-lg row no-wrap items-center"
                :class="{ locked: !bossOpen }"
                :style="{ '--wc': world.color }"
                @click="
                    bossOpen &&
                    router.push({ name: 'boss', params: { worldId: world.id } })
                "
            >
                <q-icon
                    :name="
                        play.bosses[world.id]
                            ? 'emoji_events'
                            : bossOpen
                              ? 'whatshot'
                              : 'lock'
                    "
                    size="44px"
                    :style="{ color: bossOpen ? world.color : '#555a8a' }"
                />
                <div class="col q-ml-md">
                    <div class="text-overline" :style="{ color: world.color }">
                        {{ $t("play.boss.kicker") }}
                    </div>
                    <div class="font-title" style="font-size: 1.4rem">
                        {{ $t(`play.boss.names.${world.id}`) }}
                    </div>
                    <div class="text-soft">
                        {{
                            play.bosses[world.id]
                                ? $t("play.boss.beaten")
                                : bossOpen
                                  ? $t("play.boss.ready")
                                  : $t("play.boss.locked")
                        }}
                    </div>
                </div>
                <q-icon
                    v-if="bossOpen"
                    name="arrow_forward"
                    size="28px"
                    :style="{ color: world.color }"
                />
            </div>
        </div>
    </q-page>
</template>

<script setup>
import {
    computed,
    ref,
    watch,
    onMounted,
    onBeforeUnmount,
    nextTick,
} from "vue";
import { useRouter } from "vue-router";
import { getWorld } from "src/data/worlds";
import { useProgress } from "stores/progress";
import { useProfile } from "stores/profile";
import { usePlay } from "stores/play";
import { blobPath } from "src/composables/svg";
import CuriosityCard from "components/ui/CuriosityCard.vue";
import {
    useJourney,
    worldNo,
    WORLD_COUNT,
    prevWorld,
    nextWorld,
} from "src/composables/journey";

const props = defineProps({ worldId: String });
const router = useRouter();
const progress = useProgress();
const world = computed(() => getWorld(props.worldId));
if (!world.value || world.value.locked) router.replace({ name: "atlas" });

const GLYPHS = {
    numbers: ["1", "½", "7", "0", "⅓", "13", "−2", "9", "%"],
    algebra: ["x", "=", "y", "+", "k", "²", "(a+b)", "b", "f(x)"],
    geometry: ["△", "○", "π", "∠", "90°", "□", "a²", "⊥", "r"],
    chance: ["⚄", "%", "½", "⚂", "P", "∑", "⚀", "n!", "≈"],
    physics: ["g", "F", "m·a", "v", "E", "Ω", "λ", "N", "J"],
    space: ["☉", "☾", "★", "AU", "ly", "pc", "λ", "H₀", "♃"],
    advanced: ["∫", "dx", "ħ", "ψ", "i", "e", "γ", "∞", "det"],
    chemistry: ["H₂O", "pH", "Na⁺", "O₂", "mol", "Cl⁻", "CO₂", "e⁻", "⚗"],
    cyber: ["0", "1", "🔒", "⊕", "mod", "bit", "#", "Σ", "🤖"],
};
const journey = useJourney();
const here = computed(() => journey.hereIn(props.worldId));
const frontierId = computed(() => journey.frontier(props.worldId)?.id);
const pWorld = computed(() => prevWorld(props.worldId));
const nWorld = computed(() => nextWorld(props.worldId));
const glyphs = computed(() => GLYPHS[props.worldId] || []);
const rows = computed(() => Math.ceil(world.value.chapters.length / 4));
const H = computed(() => Math.max(420, rows.value * 200));
const hills = computed(() => [
    { seed: 2, o: 0.22, d: blobPath(180, H.value + 40, 330, 2, 8, 0.2, 0.55) },
    { seed: 5, o: 0.16, d: blobPath(620, H.value + 80, 420, 5, 8, 0.2, 0.5) },
    { seed: 8, o: 0.28, d: blobPath(950, H.value + 60, 260, 8, 8, 0.2, 0.6) },
]);

const pts = computed(() =>
    world.value.chapters.map((c) => [
        c.node.x * 10,
        (c.node.y / 100) * H.value,
    ]),
);
const trail = computed(() => {
    const p = pts.value;
    if (p.length < 2) return "";
    let d = `M${p[0][0]},${p[0][1]}`;
    for (let i = 0; i < p.length - 1; i++) {
        const p0 = p[i - 1] || p[i];
        const p1 = p[i];
        const p2 = p[i + 1];
        const p3 = p[i + 2] || p2;
        const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
        const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
        d += ` C${c1} ${c2} ${p2}`;
    }
    return d;
});
const trailEl = ref(null);
const trailLen = ref(2000);
onMounted(async () => {
    await nextTick();
    if (trailEl.value) trailLen.value = trailEl.value.getTotalLength();
});

// „Ти си тук“: балончето е над главата, но картата е с overflow: hidden и на тесен екран
// първият ред е съвсем близо до горния ръб, затова там балончето се отрязваше.
// Измерваме: ако отгоре няма място, обръщаме го под главата; ако излиза встрани, го изместваме.
// Ползваме offsetLeft/offsetTop: те не зависят от translate и от анимацията popIn.
const mapEl = ref(null);
const pinBelow = ref(false);
const pinDx = ref(0);
const PIN_EDGE = 6; // минимално разстояние до ръба на картата
const PIN_EXTRA = 12; // стрелката (6px) + подскачането (5px) + малко въздух
function placePin() {
    const map = mapEl.value;
    const node = map?.querySelector(".node.here");
    const pin = node?.querySelector(".pin");
    if (!pin) return;
    const W = map.clientWidth;
    const Hpx = map.clientHeight;
    const cx = node.offsetLeft;
    const cy = node.offsetTop; // центърът на бутона (translate -50% -50%)
    const nh = node.offsetHeight;
    const pw = pin.offsetWidth;
    const ph = pin.offsetHeight;
    // вертикално: над главата, освен ако не се събира, а отдолу се събира
    const spaceAbove = cy - nh / 2 - PIN_EDGE;
    const spaceBelow = Hpx - (cy + nh / 2) - PIN_EDGE;
    const need = ph + PIN_EXTRA;
    pinBelow.value = spaceAbove < need && spaceBelow > spaceAbove;
    // хоризонтално: да не излиза вляво/вдясно; стрелката остава под балончето
    const left = cx - pw / 2;
    let dx = 0;
    if (left < PIN_EDGE) dx = PIN_EDGE - left;
    else if (left + pw > W - PIN_EDGE) dx = W - PIN_EDGE - (left + pw);
    const maxDx = Math.max(0, pw / 2 - 14);
    pinDx.value = Math.round(Math.max(-maxDx, Math.min(maxDx, dx)));
}
let ro = null;
onMounted(() => {
    nextTick(placePin);
    if (window.ResizeObserver && mapEl.value) {
        ro = new ResizeObserver(() => placePin());
        ro.observe(mapEl.value);
    }
    document.fonts?.ready?.then(placePin); // ширината на надписа зависи от шрифта
});
onBeforeUnmount(() => ro?.disconnect());
watch(
    () => [props.worldId, here.value?.id],
    () => nextTick(placePin),
);

// Колко от пътеката е „осветена“ (до последната завършена глава)
const doneRatio = computed(() => {
    const ch = world.value.chapters;
    let last = -1;
    ch.forEach((c, i) => {
        if (progress.isDone(c.id)) last = i;
    });
    return ch.length > 1 && last >= 0
        ? Math.min(1, (last + 1) / (ch.length - 1))
        : 0;
});

function state(i) {
    const c = world.value.chapters[i];
    if (progress.isDone(c.id)) return "done";
    return progress.isUnlocked(world.value.id, i) || play.isDaily(c.id)
        ? "open"
        : "locked";
}
// телескоп от Магазина: заключените глави могат да се разгледат в Лабораторията (без изпитание и кристал)
const profile = useProfile();
const canPeek = computed(() => profile.has("telescope"));
const play = usePlay();
const foggy = (c) => {
    const d = progress.done[c.id];
    return d && d.at && Date.now() - d.at > 7 * 86400000;
};
const bossOpen = computed(
    () =>
        progress.freeMode ||
        world.value.chapters.every((c) => progress.isDone(c.id)),
);
function go(c, i) {
    if (state(i) === "locked") {
        if (canPeek.value) router.push({ name: "lab", query: { sim: c.id } });
        return;
    }
    router.push({
        name: "chapter",
        params: { worldId: world.value.id, chapterId: c.id },
    });
}
</script>

<style scoped>
.world-map {
    position: relative;
    overflow: hidden;
    padding: 0;
}
.scene {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
}
.glyphs text {
    font-family: "Philosopher", serif;
    opacity: 0.12;
    animation: bob 7s ease-in-out infinite alternate;
}
.trail-done {
    transition: stroke-dashoffset 1.6s var(--ease-out);
    filter: drop-shadow(0 0 6px var(--wg));
}
.node {
    position: absolute;
    translate: -50% -50%;
    background: none;
    border: 0;
    color: var(--ink);
    cursor: pointer;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    animation: popIn 0.6s var(--ease-spring) both;
    font: inherit;
}
.node .disc {
    width: 72px;
    height: 72px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    transition:
        transform 0.35s var(--ease-spring),
        box-shadow 0.3s;
    background:
        radial-gradient(circle at 35% 30%, #fff8, transparent 60%), var(--wc);
    color: #141731;
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.4);
}
.node:hover .disc {
    transform: scale(1.12) translateY(-3px);
}
.node.frontier .disc {
    animation: ring 2s infinite;
}
.node.here .disc {
    outline: 3px solid #fff;
    outline-offset: 3px;
}
.pin {
    position: absolute;
    bottom: calc(100% - 2px);
    left: 50%;
    translate: -50% 0;
    white-space: nowrap;
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 3px 10px;
    border-radius: 999px;
    background: #fff;
    color: #141731;
    font-weight: 900;
    font-size: 0.75rem;
    box-shadow: 0 4px 14px rgba(0, 0, 0, 0.4);
    animation: pinBob 1.4s ease-in-out infinite alternate;
    z-index: 2;
}
.pin::after {
    content: "";
    position: absolute;
    top: 100%;
    left: 50%;
    translate: -50% 0;
    border: 6px solid transparent;
    border-top-color: #fff;
}
/* изместване встрани, когато главата е до левия/десния ръб; стрелката остава срещу главата */
.pin {
    translate: calc(-50% + var(--pin-dx, 0px)) 0;
}
.pin::after {
    left: calc(50% - var(--pin-dx, 0px));
}
/* обърнато под главата, когато отгоре няма място (първият ред на тесен екран) */
.pin.below {
    bottom: auto;
    top: calc(100% + 4px);
    animation-name: pinBobDown;
}
.pin.below::after {
    top: auto;
    bottom: 100%;
    border-top-color: transparent;
    border-bottom-color: #fff;
}
@keyframes pinBob {
    from {
        transform: translateY(0);
    }
    to {
        transform: translateY(-5px);
    }
}
@keyframes pinBobDown {
    from {
        transform: translateY(0);
    }
    to {
        transform: translateY(4px);
    }
}
.guide {
    display: grid;
    grid-template-columns: 1fr 1.6fr 1fr;
    gap: 10px;
    align-items: stretch;
}
.guide .side,
.guide .center {
    padding: 10px 14px;
    border-radius: 16px;
    border: 1px solid var(--line);
    background: rgba(255, 255, 255, 0.03);
    color: inherit;
    text-decoration: none;
    min-width: 0;
}
.guide .side {
    display: flex;
    align-items: center;
    gap: 10px;
    transition:
        border-color 0.15s,
        transform 0.15s;
    color: var(--ink-soft);
}
.guide .side.next {
    justify-content: flex-end;
}
.guide a.side:hover {
    border-color: rgba(255, 255, 255, 0.3);
    transform: translateY(-2px);
}
.guide .side.disabled {
    opacity: 0.55;
}
.guide .center {
    border-color: var(--wc);
    background: color-mix(in srgb, var(--wc) 10%, transparent);
}
.guide .k {
    font-size: 0.7rem;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--ink-faint);
    font-weight: 700;
    display: flex;
    align-items: center;
}
.guide .center .k {
    color: var(--wc);
}
.guide .v {
    font-weight: 800;
    color: var(--ink);
    display: flex;
    align-items: center;
}
.guide .side.next .v {
    justify-content: flex-end;
}
@media (max-width: 760px) {
    .guide {
        grid-template-columns: 1fr 1fr;
    }
    .guide .center {
        grid-column: 1 / -1;
        order: -1;
    }
}
.node.done .disc {
    background: radial-gradient(
        circle at 35% 30%,
        #fff,
        var(--wg) 50%,
        var(--wc)
    );
    box-shadow: 0 0 24px var(--wg);
}
.node.locked {
    cursor: not-allowed;
}
.node.locked .disc {
    background: #2a2e5c;
    color: #6f6ca3;
    box-shadow: none;
}
.node .label {
    font-weight: 800;
    font-size: 0.85rem;
    max-width: 180px;
    text-align: center;
    line-height: 1.25;
    padding: 2px 10px;
    border-radius: 999px;
    background: rgba(11, 13, 34, 0.75);
    border: 1px solid rgba(255, 255, 255, 0.1);
}
.node .stars {
    margin-top: -4px;
}
.node .grade {
    font-size: 0.7rem;
    font-weight: 800;
    letter-spacing: 0.06em;
    color: var(--wg);
    margin-bottom: -4px;
}
.chapter-card {
    cursor: pointer;
    transition:
        transform 0.3s var(--ease-spring),
        border-color 0.3s;
}
.chapter-card:hover {
    transform: translateY(-3px);
    border-color: rgba(245, 196, 81, 0.4);
}
.chapter-card.locked {
    opacity: 0.5;
    cursor: not-allowed;
}
.boss-card {
    cursor: pointer;
    border: 1px solid color-mix(in srgb, var(--wc) 45%, transparent);
    background: radial-gradient(
        500px 120px at 0% 50%,
        color-mix(in srgb, var(--wc) 16%, transparent),
        transparent
    );
    transition: transform 0.2s;
}
.boss-card:hover {
    transform: translateY(-2px);
}
.boss-card.locked {
    cursor: not-allowed;
    opacity: 0.6;
}
.chapter-card.fog {
    box-shadow: inset 0 0 0 1px rgba(169, 166, 214, 0.4);
}
.fog-badge {
    font-size: 0.75rem;
    color: #a9a6d6;
}
.chapter-card.locked.peek,
.node.locked.peek {
    cursor: zoom-in;
    opacity: 0.8;
}
.num {
    width: 42px;
    height: 42px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    font-size: 1.3rem;
    background: rgba(255, 255, 255, 0.06);
}
@keyframes ring {
    0% {
        box-shadow: 0 0 0 0 var(--wc);
    }
    70% {
        box-shadow: 0 0 0 18px transparent;
    }
    100% {
        box-shadow: 0 0 0 0 transparent;
    }
}
@keyframes bob {
    from {
        transform: translateY(0);
    }
    to {
        transform: translateY(-16px);
    }
}
@media (max-width: 640px) {
    .node .disc {
        width: 50px;
        height: 50px;
    }
    .node .label,
    .node .grade {
        display: none;
    }
}
</style>
