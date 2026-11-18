<template>
    <q-page>
        <div class="page-wrap">
            <div class="q-mb-lg">
                <div class="text-overline text-accent">
                    {{ $t("lab.kicker") }}
                </div>
                <h2>{{ $t("lab.title") }}</h2>
                <p class="text-soft q-mt-sm" style="max-width: 680px">
                    {{ $t("lab.intro") }}
                </p>
            </div>
            <div class="lab-grid">
                <aside ref="listEl" class="lab-list thin-scroll">
                    <div
                        v-for="w in PLAYABLE_WORLDS"
                        :key="w.id"
                        class="q-mb-md"
                    >
                        <div class="text-overline" :style="{ color: w.color }">
                            {{ $t(`worlds.${w.id}.name`) }}
                        </div>
                        <q-list dense>
                            <q-item
                                v-for="c in w.chapters"
                                :key="c.id"
                                :data-id="c.id"
                                clickable
                                v-ripple
                                :active="current.id === c.id"
                                active-class="active-sim"
                                class="rounded-borders"
                                @click="select(c, w)"
                            >
                                <q-item-section avatar
                                    ><q-icon
                                        :name="c.icon"
                                        :style="{ color: w.color }"
                                /></q-item-section>
                                <q-item-section>{{
                                    $t(`chapters.${c.id}.idea.title`)
                                }}</q-item-section>
                                <q-item-section
                                    side
                                    class="text-faint"
                                    style="font-size: 0.75rem"
                                    >{{ c.grade }}</q-item-section
                                >
                            </q-item>
                        </q-list>
                    </div>
                </aside>
                <div class="lab-sim">
                    <transition name="fade" mode="out-in">
                        <div :key="current.id">
                            <component :is="SIMS[current.sim]" />
                            <MissionPanel :sim="current.sim" class="q-mt-lg" />
                            <KeyIdea
                                class="q-mt-lg"
                                :title="$t(`chapters.${current.id}.idea.title`)"
                                :text="$t(`chapters.${current.id}.idea.text`)"
                                :formula="
                                    $t(`chapters.${current.id}.idea.formula`)
                                "
                                :essence="
                                    $te(`essence.chapters.${current.id}`)
                                        ? $t(`essence.chapters.${current.id}`)
                                        : ''
                                "
                            />
                        </div>
                    </transition>
                </div>
            </div>
        </div>
    </q-page>
</template>

<script setup>
import { ref, onMounted, nextTick } from "vue";
import { PLAYABLE_WORLDS } from "src/data/worlds";
import { SIMS } from "src/data/sims";
import KeyIdea from "components/ui/KeyIdea.vue";
import MissionPanel from "components/play/MissionPanel.vue";
import { useRoute } from "vue-router";

const route = useRoute();
const ALL = PLAYABLE_WORLDS.flatMap((w) => w.chapters);
// ?sim=<глава>, напр. от телескопа на картата на света
const current = ref(
    ALL.find((c) => c.id === route.query.sim) ||
        ALL.find((c) => c.id === "goldberg"),
);
const listEl = ref(null);
function select(c) {
    current.value = c;
    // Списъкът се скролва сам; страницата отива до началото на симулацията само ако тя не се вижда.
    const sim = document.querySelector(".lab-sim");
    if (sim && sim.getBoundingClientRect().top < 56)
        window.scrollTo({
            top: window.scrollY + sim.getBoundingClientRect().top - 70,
            behavior: "smooth",
        });
}
onMounted(async () => {
    await nextTick();
    const el = listEl.value?.querySelector(`[data-id="${current.value.id}"]`);
    if (el)
        listEl.value.scrollTop = el.offsetTop - listEl.value.clientHeight / 3;
});
</script>

<style scoped>
.active-sim {
    background: rgba(245, 196, 81, 0.1);
    color: var(--gold-hi);
}
.lab-grid {
    display: grid;
    grid-template-columns: 290px minmax(0, 1fr);
    gap: 24px;
    align-items: start;
}
.lab-list {
    position: sticky;
    top: 66px;
    max-height: calc(100vh - 82px);
    overflow-y: auto;
    overscroll-behavior: contain;
    padding: 10px 6px 10px 10px;
    border-radius: 18px;
    background: rgba(255, 255, 255, 0.025);
    border: 1px solid var(--line);
}
@media (max-width: 1023px) {
    .lab-grid {
        grid-template-columns: minmax(0, 1fr);
    }
    .lab-list {
        position: static;
        max-height: 46vh;
    }
    /* на телефон симулацията е първа, а списъкът, под нея */
    .lab-sim {
        order: -1;
    }
}
</style>
