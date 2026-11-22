<template>
  <div v-if="show" class="journey-bar row no-wrap items-center q-px-md" :style="{ '--wc': wColor }">
    <!-- откъде: трохи -->
    <nav class="crumbs row no-wrap items-center col" :aria-label="$t('journey.trail')">
      <template v-for="(c, i) in crumbs" :key="i">
        <q-icon v-if="i" name="chevron_right" size="16px" class="sep" :class="{ early: i <= crumbs.length - 2 }" />
        <router-link v-if="c.to && i < crumbs.length - 1" :to="c.to" class="crumb" :class="[c.cls, { early: i < crumbs.length - 2 }]">
          <q-icon v-if="c.icon" :name="c.icon" size="16px" :style="{ color: c.color }" class="q-mr-xs" />
          <span class="txt">{{ c.label }}</span><span v-if="c.meta" class="meta gt-sm">{{ c.meta }}</span>
        </router-link>
        <span v-else class="crumb current" :class="c.cls">
          <q-icon v-if="c.icon" :name="c.icon" size="16px" :style="{ color: c.color }" class="q-mr-xs" />
          <span class="txt">{{ c.label }}</span><span v-if="c.meta" class="meta gt-xs">{{ c.meta }}</span>
        </span>
      </template>
    </nav>

    <!-- накъде: стъпките на главата или „продължи“ -->
    <div v-if="route.name === 'chapter' && live.stage" class="steps-mini row no-wrap items-center gt-xs">
      <span v-for="(s, i) in STEP_IDS" :key="s" class="pip" :class="{ on: i === live.step, past: i < live.step }"><q-tooltip>{{ $t('chapter.steps.' + s) }}</q-tooltip></span>
      <span v-if="nextLabel" class="next q-ml-sm">{{ $t('journey.next') }}: <b>{{ nextLabel }}</b></span>
    </div>
    <router-link v-else-if="resumeTo" :to="resumeTo" class="resume row no-wrap items-center" :style="{ '--rc': resumeColor }">
      <q-icon name="near_me" size="16px" class="q-mr-xs" />
      <span class="gt-xs q-mr-xs">{{ route.name === 'world' ? $t('journey.here') : $t('journey.continue') }}:</span>
      <b class="ellipsis">{{ resumeLabel }}</b>
      <q-icon name="arrow_forward" size="16px" class="q-ml-xs" />
    </router-link>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { getWorld } from 'src/data/worlds'
import { useJourney, live, STEP_IDS, chapterById, worldNo, WORLD_COUNT } from 'src/composables/journey'

const route = useRoute()
const { t } = useI18n()
const j = useJourney()

const PAGES = { lab: ['nav.lab', 'science'], shop: ['nav.shop', 'storefront'], profile: ['nav.profile', 'person'], path: ['nav.path', 'route'], arcade: ['play.arcade.title', 'sports_esports'], album: ['play.album.title', 'collections_bookmark'], scientists: ['sci.nav', 'school'], map: ['map.nav', 'travel_explore'], nobel: ['nobel.nav', 'military_tech'], films: ['films.nav', 'movie'], sensors: ['sens.nav', 'sensors'], finale: ['fin.nav', 'auto_awesome'], teachers: ['teach.nav', 'cast_for_education'], report: ['rep.nav', 'summarize'], experiments: ['home.nav', 'home_work'], formulas: ['nav.formulas', 'menu_book'], series: ['series.title', 'auto_stories'], quick: ['quick.title', 'timer'], notebook: ['nb.nav', 'edit_note'], units: ['un.nav', 'straighten'], friend: ['friend.kicker', 'group'], import: ['xfer.importTitle', 'sync_alt'] }
const show = computed(() => route.name && route.name !== 'cover')
const world = computed(() => getWorld(route.params.worldId))
const wColor = computed(() => world.value?.color || '#f5c451')
const atlasCrumb = () => ({ label: t('journey.atlas'), icon: 'map', to: { name: 'atlas' }, color: '#f5c451' })
const worldCrumb = w => ({ label: t(`worlds.${w.id}.name`), icon: w.icon, color: w.color, to: { name: 'world', params: { worldId: w.id } }, meta: t('journey.worldOf', { n: worldNo(w.id), m: WORLD_COUNT }) })

const crumbs = computed(() => {
  const n = route.name; const w = world.value
  if (n === 'atlas') return [atlasCrumb()]
  if (n === 'world' && w) return [atlasCrumb(), worldCrumb(w)]
  if (n === 'boss' && w) return [atlasCrumb(), worldCrumb(w), { label: t('journey.boss'), icon: 'whatshot', color: w.color }]
  if (n === 'chapter' && w) {
    const c = chapterById(route.params.chapterId)
    const out = [atlasCrumb(), worldCrumb(w), { label: t(`chapters.${route.params.chapterId}.title`), icon: c?.icon, color: w.color, meta: c ? t('journey.chapterOf', { n: c.index + 1, m: w.chapters.length }) : '', to: route.fullPath }]
    if (live.stage && live.chapterId === route.params.chapterId) out.push({ label: t('chapter.steps.' + live.stage), cls: 'stage', meta: t('journey.stepOf', { n: live.step + 1, m: STEP_IDS.length }) })
    return out
  }
  const p = PAGES[n]
  return p ? [atlasCrumb(), { label: t(p[0]), icon: p[1] }] : [atlasCrumb()]
})

// следващата стъпка/глава, докато си в глава
const nextLabel = computed(() => {
  if (live.step < STEP_IDS.length - 1) return t('chapter.steps.' + STEP_IDS[live.step + 1])
  const s = j.after(chapterById(route.params.chapterId))
  return describe(s)
})
function describe (s) {
  if (!s) return ''
  if (s.kind === 'chapter' && s.chapter) return t(`chapters.${s.chapter.id}.title`)
  if (s.kind === 'boss') return t('journey.boss')
  if (s.kind === 'world') return t(`worlds.${s.worldId}.name`)
  return t('journey.end')
}

// „продължи“: в света, твоето място в него; другаде, следващата крачка в пътешествието
const resumeStep = computed(() => {
  if (route.name === 'world' && world.value) {
    const here = j.hereIn(world.value.id)
    return here ? { kind: 'chapter', chapter: here } : { kind: 'boss', worldId: world.value.id }
  }
  if (route.name === 'boss' && world.value) return j.afterBoss(world.value.id)
  return j.resume.value
})
const resumeTo = computed(() => resumeStep.value && resumeStep.value.kind !== 'end' ? j.routeOf(resumeStep.value) : null)
const resumeLabel = computed(() => describe(resumeStep.value))
const resumeColor = computed(() => {
  const s = resumeStep.value
  const wid = s?.chapter?.worldId || s?.worldId
  return getWorld(wid)?.color || '#f5c451'
})
</script>

<style scoped>
.journey-bar { min-height: 34px; gap: 12px; border-top: 1px solid rgba(255,255,255,.05); background: linear-gradient(90deg, color-mix(in srgb, var(--wc) 10%, transparent), transparent 60%); font-size: .85rem; }
.crumbs { min-width: 0; overflow: hidden; gap: 2px; }
.sep { color: var(--ink-faint); flex: none; }
.crumb { display: inline-flex; align-items: center; min-width: 0; color: var(--ink-soft); text-decoration: none; padding: 2px 8px; border-radius: 999px; white-space: nowrap; transition: background .15s, color .15s; }
.crumb .txt { overflow: hidden; text-overflow: ellipsis; }
a.crumb:hover { background: rgba(255,255,255,.06); color: var(--ink); }
.crumb.current { color: var(--ink); font-weight: 800; }
.crumb.stage { flex: none; color: #141731; background: var(--wc); font-weight: 800; }
.crumb.stage .meta { color: rgba(20,23,49,.7); }
.meta { margin-left: 6px; font-size: .74rem; color: var(--ink-faint); font-weight: 600; flex: none; }
.steps-mini { flex: none; gap: 5px; }
.pip { width: 18px; height: 6px; border-radius: 3px; background: rgba(255,255,255,.14); }
.pip.past { background: color-mix(in srgb, var(--wc) 55%, transparent); }
.pip.on { background: var(--wc); box-shadow: 0 0 8px var(--wc); width: 26px; }
.next { color: var(--ink-soft); white-space: nowrap; max-width: 260px; overflow: hidden; text-overflow: ellipsis; }
.next b { color: var(--ink); }
.resume { flex: none; max-width: 46%; color: var(--rc); text-decoration: none; padding: 3px 12px; border-radius: 999px; border: 1px solid color-mix(in srgb, var(--rc) 45%, transparent); background: color-mix(in srgb, var(--rc) 10%, transparent); transition: background .15s; }
.resume:hover { background: color-mix(in srgb, var(--rc) 20%, transparent); }
.resume b { color: var(--ink); min-width: 0; }
@media (max-width: 599px) {
  .early { display: none !important; }
  .crumb .q-icon + .txt { max-width: 46vw; }
}
</style>
