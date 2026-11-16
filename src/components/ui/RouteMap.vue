<template>
  <div class="route-map" :class="{ finished }" :style="{ '--wc': color }">
    <!-- откъде -->
    <component :is="prev ? 'router-link' : 'div'" :to="prev ? toChapter(prev) : undefined" class="tile from">
      <div class="k"><q-icon name="history" size="16px" />{{ $t('journey.from') }}</div>
      <template v-if="prev">
        <div class="row no-wrap items-center">
          <q-icon :name="progress.isDone(prev.id) ? 'diamond' : prev.icon" size="22px" class="q-mr-sm ic" />
          <div class="ttl">{{ prev.index + 1 }}. {{ $t(`chapters.${prev.id}.title`) }}</div>
        </div>
        <div class="sub">{{ $t('journey.learned', { idea: $t(`chapters.${prev.id}.idea.title`) }) }}</div>
      </template>
      <template v-else>
        <div class="row no-wrap items-center"><q-icon name="map" size="22px" class="q-mr-sm ic" /><div class="ttl">{{ $t('journey.worldStart') }}</div></div>
        <div class="sub">{{ $t('journey.worldStartText') }}</div>
      </template>
    </component>

    <q-icon name="arrow_forward" class="arrow" />

    <!-- къде си -->
    <div class="tile now">
      <div class="k"><q-icon name="my_location" size="16px" />{{ $t('journey.now') }}</div>
      <div class="row no-wrap items-center">
        <q-icon :name="finished ? 'diamond' : chapter.icon" size="22px" class="q-mr-sm ic" />
        <div class="ttl">{{ chapter.index + 1 }}. {{ $t(`chapters.${chapter.id}.title`) }}</div>
      </div>
      <div class="sub">{{ $t('journey.discover', { idea: $t(`chapters.${chapter.id}.idea.title`) }) }}</div>
    </div>

    <q-icon name="arrow_forward" class="arrow" />

    <!-- накъде -->
    <router-link v-if="next.kind !== 'end'" :to="j.routeOf(next)" class="tile to" :style="{ '--nc': nextColor }">
      <div class="k"><q-icon name="flag" size="16px" />{{ $t('journey.to') }}</div>
      <template v-if="next.kind === 'chapter' && next.chapter">
        <div class="row no-wrap items-center">
          <q-icon :name="next.chapter.icon" size="22px" class="q-mr-sm ic" />
          <div class="ttl">{{ next.chapter.worldId !== chapter.worldId ? $t(`worlds.${next.chapter.worldId}.name`) + ' · ' : '' }}{{ next.chapter.index + 1 }}. {{ $t(`chapters.${next.chapter.id}.title`) }}</div>
        </div>
        <div class="sub">{{ $t('journey.upcoming', { idea: $t(`chapters.${next.chapter.id}.idea.title`) }) }}</div>
      </template>
      <template v-else-if="next.kind === 'boss'">
        <div class="row no-wrap items-center"><q-icon name="whatshot" size="22px" class="q-mr-sm ic" /><div class="ttl">{{ $t('journey.boss') }}</div></div>
        <div class="sub">{{ $t('journey.bossText') }}</div>
      </template>
      <template v-else>
        <div class="row no-wrap items-center"><q-icon :name="nextWorldIcon" size="22px" class="q-mr-sm ic" /><div class="ttl">{{ $t('journey.worldNext') }}: {{ $t(`worlds.${next.worldId}.name`) }}</div></div>
        <div class="sub">{{ $t(`worlds.${next.worldId}.tagline`) }}</div>
      </template>
    </router-link>
    <div v-else class="tile to">
      <div class="k"><q-icon name="flag" size="16px" />{{ $t('journey.to') }}</div>
      <div class="ttl">{{ $t('journey.end') }}</div>
      <div class="sub">{{ $t('journey.endText') }}</div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { getWorld } from 'src/data/worlds'
import { useProgress } from 'stores/progress'
import { useJourney, chapterById, prevChapter } from 'src/composables/journey'

const props = defineProps({ chapterId: { type: String, required: true }, finished: Boolean })
const progress = useProgress()
const j = useJourney()
const chapter = computed(() => chapterById(props.chapterId))
const color = computed(() => getWorld(chapter.value.worldId).color)
const prev = computed(() => prevChapter(chapter.value))
const next = computed(() => j.after(chapter.value) || { kind: 'end' })
const nextColor = computed(() => getWorld(next.value.chapter?.worldId || next.value.worldId)?.color || color.value)
const nextWorldIcon = computed(() => getWorld(next.value.worldId)?.icon || 'public')
const toChapter = c => ({ name: 'chapter', params: { worldId: c.worldId, chapterId: c.id } })
</script>

<style scoped>
.route-map { display: grid; grid-template-columns: 1fr auto 1.15fr auto 1fr; align-items: stretch; gap: 8px; }
.tile { display: flex; flex-direction: column; gap: 4px; padding: 10px 14px; border-radius: 16px; border: 1px solid var(--line); background: rgba(255,255,255,.03); color: inherit; text-decoration: none; min-width: 0; transition: border-color .15s, transform .15s; }
a.tile:hover { border-color: rgba(255,255,255,.3); transform: translateY(-2px); }
.k { display: flex; align-items: center; gap: 6px; font-size: .7rem; text-transform: uppercase; letter-spacing: .08em; color: var(--ink-faint); font-weight: 700; }
.ttl { font-weight: 800; line-height: 1.2; }
.sub { font-size: .82rem; color: var(--ink-soft); line-height: 1.3; }
.from .ic { color: var(--ink-soft); }
.now { border-color: var(--wc); background: color-mix(in srgb, var(--wc) 12%, transparent); box-shadow: 0 0 0 1px color-mix(in srgb, var(--wc) 30%, transparent); }
.now .k, .now .ic { color: var(--wc); }
.to .ic, .to .k { color: var(--nc, var(--wc)); }
.finished .to { border-color: var(--nc, var(--wc)); animation: beckon 1.8s ease-in-out infinite; }
.arrow { align-self: center; color: var(--ink-faint); font-size: 22px; }
@keyframes beckon { 50% { box-shadow: 0 0 0 4px color-mix(in srgb, var(--nc, var(--wc)) 25%, transparent); } }
@media (max-width: 760px) {
  .route-map { grid-template-columns: 1fr; }
  .arrow { transform: rotate(90deg); justify-self: center; }
}
</style>
