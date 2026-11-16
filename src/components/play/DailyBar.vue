<template>
  <div class="daily row q-col-gutter-md q-mb-lg">
    <!-- задача на деня -->
    <div class="col-12 col-md-6">
      <div class="glass card q-pa-md row no-wrap items-center" :class="{ done: doneToday }" :style="{ '--dc': color }" @click="go">
        <div class="ic"><q-icon :name="doneToday ? 'task_alt' : 'today'" size="28px" /></div>
        <div class="col q-ml-md">
          <div class="text-overline" :style="{ color }">{{ $t('play.daily.kicker') }} · {{ $t(`worlds.${ch.worldId}.name`) }}</div>
          <div class="text-weight-bold" style="font-size:1.1rem">{{ $t(`chapters.${ch.id}.title`) }}</div>
          <div class="text-faint">{{ doneToday ? $t('play.daily.done') : $t('play.daily.reward') }}</div>
        </div>
        <q-icon v-if="!doneToday" name="play_circle" size="34px" :style="{ color }" />
      </div>
    </div>
    <!-- серия и ниво -->
    <div class="col-12 col-md-6">
      <div class="glass card q-pa-md row no-wrap items-center">
        <div class="flame" :class="{ cold: !play.streakAlive }">🔥</div>
        <div class="col q-ml-md">
          <div class="text-overline text-orange-4">{{ $t('play.daily.streak') }}</div>
          <div class="text-weight-bold" style="font-size:1.1rem">{{ $t('play.daily.days', { n: play.streakAlive ? play.streak.count : 0 }) }}</div>
          <div class="text-faint">{{ $t('play.daily.chestIn', { n: 7 - ((play.streakAlive ? play.streak.count : 0) % 7) }) }}</div>
        </div>
        <div class="column items-end">
          <div class="text-weight-bold text-gold">{{ $t('play.titles.' + play.title) }}</div>
          <div class="text-faint" style="font-size:.85rem">{{ $t('play.level', { n: play.level }) }}</div>
          <q-linear-progress rounded size="8px" :value="play.levelProgress" color="primary" track-color="grey-9" style="width: 120px" class="q-mt-xs" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { usePlay, today } from 'stores/play'
import { PLAYABLE_WORLDS } from 'src/data/worlds'

const play = usePlay(); const router = useRouter()
const ch = computed(() => play.dailyChapter)
const color = computed(() => PLAYABLE_WORLDS.find(w => w.id === ch.value.worldId)?.color || '#f5c451')
const doneToday = computed(() => play.dailyDone === today())
play.ensureDaily()
function go () { router.push({ name: 'chapter', params: { worldId: ch.value.worldId, chapterId: ch.value.id } }) }
</script>

<style scoped>
.card { height: 100%; cursor: default; }
.daily .col-md-6:first-child .card { cursor: pointer; border: 1px solid color-mix(in srgb, var(--dc) 40%, transparent); transition: transform .2s; }
.daily .col-md-6:first-child .card:hover { transform: translateY(-2px); }
.card.done { opacity: .75; }
.ic { width: 52px; height: 52px; border-radius: 50%; display: grid; place-items: center; color: var(--dc); background: color-mix(in srgb, var(--dc) 15%, transparent); }
.flame { font-size: 2.4rem; animation: fl 1.2s ease-in-out infinite alternate; }
.flame.cold { filter: grayscale(1); opacity: .5; animation: none; }
@keyframes fl { from { transform: scale(1) rotate(-5deg); } to { transform: scale(1.12) rotate(5deg); } }
</style>
