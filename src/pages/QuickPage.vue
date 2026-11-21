<template>
  <q-page>
    <div class="page-wrap" style="max-width: 860px">
      <div class="row items-center no-wrap q-mb-md">
        <q-btn flat round icon="arrow_back" :to="{ name: 'arcade' }" class="q-mr-sm"><q-tooltip>{{ $t('play.arcade.title') }}</q-tooltip></q-btn>
        <div class="col">
          <div class="text-overline text-accent">{{ $t('quick.kicker') }}</div>
          <h2>{{ $t('quick.title') }}</h2>
        </div>
        <div class="clock" :class="{ low: left < 60 && !finished }"><q-icon name="timer" class="q-mr-xs" />{{ mmss }}</div>
      </div>

      <div v-if="!started" class="glass q-pa-xl text-center">
        <p class="text-soft" style="max-width:520px;margin-inline:auto">{{ $t('quick.intro') }}</p>
        <div class="row justify-center q-gutter-sm q-my-md">
          <q-chip v-for="c in tasks" :key="c.id" :style="{ background: color(c), color: '#141731' }" :icon="c.review ? 'replay' : c.icon">{{ $t(`chapters.${c.id}.title`) }}</q-chip>
        </div>
        <q-btn unelevated rounded size="lg" no-caps color="primary" text-color="dark" icon="bolt" class="btn-glow" :label="$t('quick.go')" @click="start" />
        <div class="text-faint q-mt-md" style="font-size:.85rem">{{ $t('quick.best', { n: play.quick.best }) }}</div>
      </div>

      <template v-else-if="!finished">
        <div class="pips row q-gutter-xs q-mb-md">
          <span v-for="(c, i) in tasks" :key="c.id" class="pip" :class="{ on: i === idx, done: i < idx }" :style="{ '--c': color(c) }" />
        </div>
        <div class="text-overline q-mb-xs" :style="{ color: color(cur) }">
          <q-icon v-if="cur.review" name="replay" /> {{ cur.review ? $t('quick.review') + ' · ' : '' }}{{ $t(`chapters.${cur.id}.title`) }} · {{ $t('ui.grade', { n: cur.grade }) }}
        </div>
        <ChallengeCard :key="cur.id + idx" :chapter-id="cur.id" :fixed-dice="cur.dice" no-share @solved="onSolved" />
        <div class="row justify-end q-mt-md">
          <q-btn flat rounded no-caps color="grey-5" icon-right="skip_next" :label="$t('quick.skip')" @click="nextTask(0)" />
        </div>
      </template>

      <div v-else class="glass q-pa-xl text-center">
        <q-icon name="emoji_events" size="56px" color="primary" />
        <h3 class="q-mt-sm">{{ $t('quick.done') }}</h3>
        <p class="text-soft">{{ $t('quick.score', { n: solved, m: tasks.length, s: stars, t: mmssUsed }) }}</p>
        <div class="text-gold text-weight-bold q-mb-md">+{{ reward }} 💎</div>
        <div class="row q-gutter-sm justify-center">
          <q-btn unelevated rounded no-caps color="primary" text-color="dark" icon="replay" :label="$t('quick.again')" @click="reset" />
          <q-btn outline rounded no-caps color="grey-4" icon="sports_esports" :label="$t('play.arcade.title')" :to="{ name: 'arcade' }" />
        </div>
      </div>
    </div>
  </q-page>
</template>

<script setup>
import { ref, computed, onBeforeUnmount } from 'vue'
import { ALL_CHAPTERS, getWorld } from 'src/data/worlds'
import { usePlay } from 'stores/play'
import { useProfile } from 'stores/profile'
import { useProgress } from 'stores/progress'
import ChallengeCard from 'components/ui/ChallengeCard.vue'
import { sfx } from 'src/composables/sound'

// „Пет минути“: 3 бързи задачи според класа и една тема за преговор (ако има). Часовникът само показва времето.
const play = usePlay(); const profile = useProfile(); const progress = useProgress()
const LIMIT = 300
const color = c => getWorld(c.worldId)?.color || '#f5c451'
function pick () {
  const g = profile.grade
  let pool = g === null || g === undefined ? ALL_CHAPTERS.filter(c => progress.isUnlocked(c.worldId, c.index)) : ALL_CHAPTERS.filter(c => g === 0 || c.grade <= g)
  if (!pool.length) pool = ALL_CHAPTERS.slice(0, 6)
  const shuffled = pool.map(c => ({ c, r: Math.random() })).sort((a, b) => a.r - b.r).map(x => x.c)
  const out = []; const worlds = new Set()
  for (const c of shuffled) { if (out.length >= 3) break; if (!worlds.has(c.worldId) || shuffled.length < 6) { out.push({ ...c, review: false }); worlds.add(c.worldId) } }
  const rev = play.dueReviews.map(id => ALL_CHAPTERS.find(c => c.id === id)).find(c => c && !out.some(x => x.id === c.id))
  if (rev) out.push({ ...rev, review: true })
  // заровете са вече хвърлени, за да не губиш от петте минути
  const d6 = () => 1 + Math.floor(Math.random() * 6)
  return out.map(c => ({ ...c, dice: [d6(), d6()] }))
}
const tasks = ref(pick())
const started = ref(false); const finished = ref(false); const idx = ref(0); const solved = ref(0); const stars = ref(0); const reward = ref(0)
const left = ref(LIMIT); let t0 = 0; let timer = 0
const cur = computed(() => tasks.value[idx.value])
const fmt = s => `${Math.floor(s / 60)}:${String(Math.max(0, Math.floor(s % 60))).padStart(2, '0')}`
const mmss = computed(() => fmt(Math.max(0, left.value)))
const used = ref(0); const mmssUsed = computed(() => fmt(used.value))
function start () { started.value = true; t0 = performance.now(); timer = setInterval(() => { left.value = LIMIT - (performance.now() - t0) / 1000; if (left.value <= 0) finish() }, 250); sfx('whoosh') }
function onSolved ({ stars: s }) { solved.value++; stars.value += s; nextTask() }
function nextTask () { if (idx.value + 1 >= tasks.value.length) finish(); else idx.value++ }
function finish () {
  if (finished.value) return
  clearInterval(timer); finished.value = true; used.value = Math.min(LIMIT, (performance.now() - t0) / 1000)
  reward.value = solved.value * 5 + stars.value + (solved.value === tasks.value.length && used.value < LIMIT ? 10 : 0)
  play.gain(reward.value, solved.value * 15)
  play.quick = { best: Math.max(play.quick.best, stars.value), runs: play.quick.runs + 1 }
  sfx(solved.value ? 'win' : 'pop')
}
function reset () { clearInterval(timer); tasks.value = pick(); started.value = false; finished.value = false; idx.value = 0; solved.value = 0; stars.value = 0; left.value = LIMIT }
onBeforeUnmount(() => clearInterval(timer))
</script>

<style scoped>
.clock { font-size: 1.6rem; font-weight: 900; font-variant-numeric: tabular-nums; padding: 6px 16px; border-radius: 999px; background: rgba(61,214,198,.12); color: var(--teal); display: inline-flex; align-items: center; }
.clock.low { background: rgba(255,107,129,.16); color: #ff9fae; animation: pulse 1s ease-in-out infinite; }
@keyframes pulse { 50% { opacity: .6; } }
.pip { width: 40px; height: 8px; border-radius: 4px; background: rgba(255,255,255,.12); }
.pip.on { background: var(--c); box-shadow: 0 0 10px var(--c); }
.pip.done { background: color-mix(in srgb, var(--c) 55%, transparent); }
</style>
