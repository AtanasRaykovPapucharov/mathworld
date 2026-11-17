<template>
  <q-page>
    <div class="page-wrap report">
      <div class="row items-center no-print q-mb-sm">
        <div class="text-overline text-accent col">{{ $t('rep.kicker') }}</div>
        <q-btn-toggle v-model="days" dense rounded unelevated no-caps toggle-color="primary" toggle-text-color="dark" color="grey-10" text-color="grey-4" class="q-mr-sm"
          :options="[{ label: $t('rep.week'), value: 7 }, { label: $t('rep.month'), value: 30 }]" />
        <q-btn unelevated rounded no-caps color="primary" text-color="dark" icon="print" :label="$t('rep.print')" @click="print" />
      </div>
      <h2>{{ $t('rep.title', { name: profile.name || $t('rep.child') }) }}</h2>
      <p class="text-soft">{{ $t('rep.period', { from: fmtDate(since), to: fmtDate(Date.now()) }) }}<span v-if="profile.grade"> · {{ $t('profile.gradeN', { n: profile.grade }) }}</span></p>

      <!-- накратко -->
      <div class="row q-col-gutter-md q-mb-lg">
        <div v-for="s in summary" :key="s.k" class="col-6 col-sm-3">
          <div class="glass stat"><div class="big">{{ s.v }}</div><div class="text-faint">{{ $t(`rep.s.${s.k}`) }}</div></div>
        </div>
      </div>

      <!-- решено през периода -->
      <div class="glass q-pa-lg q-mb-lg">
        <h4 class="q-mb-sm">{{ $t('rep.solved') }}</h4>
        <p v-if="!recent.length" class="text-faint">{{ $t('rep.noneSolved') }}</p>
        <div v-for="c in recent" :key="c.id" class="row items-center no-wrap item">
          <span class="dot" :style="{ background: c.color }" />
          <div class="col">{{ $t(`chapters.${c.id}.title`) }} <span class="text-faint">· {{ $t(`chapters.${c.id}.idea.title`) }}</span></div>
          <span class="stars">{{ '★'.repeat(c.stars) }}{{ '☆'.repeat(3 - c.stars) }}</span>
          <span class="text-faint q-ml-sm date">{{ fmtDate(c.at) }}</span>
        </div>
      </div>

      <!-- напредък по светове -->
      <div class="glass q-pa-lg q-mb-lg">
        <h4 class="q-mb-sm">{{ $t('rep.worlds') }}</h4>
        <div v-for="w in worlds" :key="w.id" class="row items-center no-wrap q-mb-xs">
          <div class="wname">{{ $t(`worlds.${w.id}.name`) }}</div>
          <div class="col bar"><i :style="{ width: (w.done / w.total) * 100 + '%', background: w.color }" /></div>
          <div class="q-ml-sm text-faint wnum">{{ w.done }}/{{ w.total }}</div>
        </div>
      </div>

      <!-- за преговор -->
      <div class="glass q-pa-lg q-mb-lg">
        <h4 class="q-mb-sm">{{ $t('rep.weak') }}</h4>
        <p v-if="!play.weakTopics.length" class="text-faint">{{ $t('rep.noWeak') }}</p>
        <div v-for="w in play.weakTopics.slice(0, 8)" :key="w.id" class="row items-center no-wrap item">
          <div class="col">{{ $t(`chapters.${w.id}.title`) }} <span class="text-faint">· {{ $t(`chapters.${w.id}.idea.title`) }}</span></div>
          <span class="text-faint">{{ w.miss === 1 ? $t('rep.mistake1') : $t('rep.mistakes', { n: w.miss }) }}</span>
        </div>
      </div>

      <!-- съвет за следващата седмица -->
      <div class="glass q-pa-lg">
        <h4 class="q-mb-sm">{{ $t('rep.next') }}</h4>
        <ul class="q-my-none">
          <li v-for="(tip, i) in tips" :key="i">{{ tip }}</li>
        </ul>
      </div>
      <p class="text-faint q-mt-md small">{{ $t('rep.privacy') }}</p>
    </div>
  </q-page>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { ALL_CHAPTERS, PLAYABLE_WORLDS } from 'src/data/worlds'
import { useProgress } from 'stores/progress'
import { usePlay } from 'stores/play'
import { useProfile } from 'stores/profile'
import { useJourney } from 'src/composables/journey'

// Отчет за родители: какво е решено за последните 7/30 дни, напредък по светове, теми за преговор и съвет.
// Всичко се смята от данните на това устройство; нищо не се изпраща.
const { t, locale } = useI18n(); const progress = useProgress(); const play = usePlay(); const profile = useProfile(); const journey = useJourney()
const days = ref(7)
const since = computed(() => Date.now() - days.value * 86400000)
const fmtDate = ms => new Date(ms).toLocaleDateString(locale.value === 'en' ? 'en-GB' : 'bg-BG', { day: 'numeric', month: 'short' })
const colorOf = id => PLAYABLE_WORLDS.find(w => w.id === id)?.color
const recent = computed(() => ALL_CHAPTERS.map(c => ({ ...c, ...(progress.done[c.id] || {}), color: colorOf(c.worldId) }))
  .filter(c => c.at && c.at >= since.value).sort((a, b) => b.at - a.at))
const activeDays = computed(() => new Set(recent.value.map(c => new Date(c.at).toDateString())).size)
const summary = computed(() => [
  { k: 'chapters', v: recent.value.length },
  { k: 'stars', v: recent.value.reduce((s, c) => s + (c.stars || 0), 0) },
  { k: 'days', v: activeDays.value },
  { k: 'streak', v: play.streak.count || 0 }
])
const worlds = computed(() => PLAYABLE_WORLDS.map(w => ({ id: w.id, color: w.color, total: w.chapters.length, done: w.chapters.filter(c => progress.isDone(c.id)).length })))
const tips = computed(() => {
  const out = []
  const nxt = journey.resume.value
  if (nxt?.chapter) out.push(t('rep.tipNext', { c: t(`chapters.${nxt.chapter.id}.title`) }))
  const weak = play.weakTopics[0]
  if (weak) out.push(t('rep.tipWeak', { c: t(`chapters.${weak.id}.title`) }))
  if (activeDays.value < 3) out.push(t('rep.tipRhythm'))
  out.push(t('rep.tipHome'))
  return out
})
const print = () => window.print()
</script>

<style scoped>
.stat { padding: 14px; text-align: center; }
.big { font-size: 1.8rem; font-weight: 800; }
.item { padding: 6px 0; border-bottom: 1px solid var(--line); }
.item:last-child { border-bottom: 0; }
.dot { width: 10px; height: 10px; border-radius: 50%; margin-right: 10px; flex: none; }
.stars { color: #f5c451; letter-spacing: 1px; }
.date { min-width: 64px; text-align: right; font-size: .85rem; }
.wname { width: 140px; flex: none; font-size: .92rem; }
.wnum { width: 54px; text-align: right; }
.bar { height: 10px; border-radius: 999px; background: rgba(255,255,255,.07); overflow: hidden; }
.bar i { display: block; height: 100%; border-radius: 999px; }
.small { font-size: .82rem; }
</style>
