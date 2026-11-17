<template>
  <div class="daily row q-col-gutter-md q-mb-lg">
    <!-- мисии на деня -->
    <div class="col-12 col-md-6">
      <div class="glass card q-pa-md daily-card" :class="{ done: play.dailyAllDone }">
        <div class="row items-center no-wrap q-mb-xs">
          <q-icon :name="play.dailyAllDone ? 'task_alt' : 'today'" size="22px" color="primary" class="q-mr-sm" />
          <div class="text-overline text-gold col">{{ $t('play.daily.kicker') }}</div>
          <router-link :to="{ name: 'profile', hash: '#grade' }" class="grade-link">
            <q-icon name="school" size="16px" class="q-mr-xs" />{{ gradeLabel }}
            <q-tooltip>{{ $t('play.daily.gradeTip') }}</q-tooltip>
          </router-link>
        </div>
        <button v-for="c in play.dailyChapters" :key="c.id" type="button" class="task row no-wrap items-center" :class="{ ok: play.isDailyDone(c.id) }"
          :style="{ '--dc': colorOf(c) }" @click="go(c)">
          <span class="dot"><q-icon :name="play.isDailyDone(c.id) ? 'check' : c.icon" size="18px" /></span>
          <span class="col ellipsis q-ml-sm text-left">
            <b>{{ $t(`chapters.${c.id}.title`) }}</b>
            <span class="text-faint sub"><span v-if="play.isReview(c.id)" class="rev">🔁 {{ $t('review.badge') }}</span>{{ $t(`worlds.${c.worldId}.name`) }} · {{ $t('play.daily.grade', { n: c.grade }) }}</span>
          </span>
          <span class="rew">{{ play.isDailyDone(c.id) ? '✓' : `+${DAILY_EACH} 💎` }}</span>
        </button>
        <div class="text-faint q-mt-xs foot">
          {{ play.dailyAllDone ? $t('play.daily.done') : $t('play.daily.reward', { n: DAILY_ALL }) }}
        </div>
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
import { useI18n } from 'vue-i18n'
import { usePlay, DAILY_EACH, DAILY_ALL } from 'stores/play'
import { useProfile } from 'stores/profile'
import { PLAYABLE_WORLDS } from 'src/data/worlds'

const play = usePlay(); const profile = useProfile(); const router = useRouter(); const { t } = useI18n()
const colorOf = c => PLAYABLE_WORLDS.find(w => w.id === c.worldId)?.color || '#f5c451'
const gradeLabel = computed(() => profile.grade === null ? t('play.daily.pickGrade') : profile.grade === 0 ? t('profile.gradeOther') : t('play.daily.upTo', { n: profile.grade }))
play.ensureDaily()
function go (c) { router.push({ name: 'chapter', params: { worldId: c.worldId, chapterId: c.id } }) }
</script>

<style scoped>
.card { height: 100%; cursor: default; }
.daily-card { border: 1px solid rgba(245,196,81,.3); }
.daily-card.done { opacity: .8; }
.grade-link { display: inline-flex; align-items: center; font-size: .8rem; padding: 2px 10px; border-radius: 999px; color: var(--gold-hi, #ffe7a3); background: rgba(245,196,81,.12); text-decoration: none; white-space: nowrap; }
.grade-link:hover { background: rgba(245,196,81,.22); }
.task { width: 100%; background: transparent; border: 0; color: inherit; font: inherit; padding: 6px 6px; border-radius: 12px; cursor: pointer; transition: background .2s; }
.task:hover { background: color-mix(in srgb, var(--dc) 12%, transparent); }
.task:focus-visible { outline: 2px solid var(--dc); }
.task .sub { display: block; font-size: .8rem; }
.task.ok b { text-decoration: line-through; opacity: .7; }
.dot { width: 34px; height: 34px; flex: none; border-radius: 50%; display: grid; place-items: center; color: var(--dc); background: color-mix(in srgb, var(--dc) 16%, transparent); }
.task.ok .dot { background: var(--dc); color: #141731; }
.rew { font-size: .85rem; color: var(--dc); white-space: nowrap; margin-left: 8px; }
.foot { font-size: .82rem; }
.rev { color: #ffb86b; font-weight: 700; margin-right: 6px; }
.flame { font-size: 2.4rem; animation: fl 1.2s ease-in-out infinite alternate; }
.flame.cold { filter: grayscale(1); opacity: .5; animation: none; }
@keyframes fl { from { transform: scale(1) rotate(-5deg); } to { transform: scale(1.12) rotate(5deg); } }
</style>
