<template>
  <q-page>
    <div class="page-wrap">
      <!-- Моят профил: лице, име, звание и ниво -->
      <div class="glass hero q-pa-lg q-mb-lg">
        <div class="hero-top">
          <button type="button" class="face-btn" :aria-label="$t('avatar.edit')" @click="editFace = true">
            <UserAvatar :size="faceSize" :alt="$t('avatar.preview')" />
            <span class="face-edit"><q-icon name="edit" size="18px" /></span>
            <q-tooltip>{{ $t('avatar.edit') }}</q-tooltip>
          </button>
          <AvatarBuilder v-model="editFace" />
          <div class="hero-id">
            <div class="text-overline text-gold">{{ $t('profile.kicker') }}</div>
            <q-input v-model="profile.name" dark borderless dense :placeholder="$t('profile.namePh')" class="name" maxlength="24" :aria-label="$t('profileX.editName')">
              <template #append><q-icon name="edit" size="18px" class="name-pen" /></template>
            </q-input>
            <!-- звание, ниво и XP -->
            <div class="rank">
              <q-icon name="military_tech" color="primary" size="22px" />
              <span class="rank-title font-title">{{ $t('play.titles.' + play.title) }}</span>
              <span class="rank-sep">·</span>
              <span>{{ $t('play.level', { n: play.level }) }}</span>
              <span class="rank-sep">·</span>
              <b class="text-gold">{{ play.xp }} XP</b>
            </div>
            <q-linear-progress rounded size="8px" :value="play.levelProgress" color="primary" track-color="grey-9" class="rank-bar"
              :aria-label="$t('profileX.toNext', { n: xpToNext })" />
            <div class="text-faint hero-sub">{{ $t('profileX.toNext', { n: xpToNext }) }} · {{ $t('profile.since', { d: new Date(profile.since).toLocaleDateString(locale === 'en' ? 'en-GB' : 'bg-BG') }) }}</div>
          </div>
        </div>
        <div class="hero-stats">
          <div class="stat"><q-icon name="workspace_premium" color="primary" size="26px" /><b>{{ progress.crystals }}/{{ progress.totalCrystals }}</b><span>{{ $t('profile.crystals') }}</span></div>
          <div class="stat"><q-icon name="star" color="primary" size="26px" /><b>{{ progress.stars }}</b><span>{{ $t('profile.stars') }}</span></div>
          <div class="stat"><q-icon name="diamond" color="accent" size="26px" /><b>{{ profile.diamonds }}</b><span>{{ $t('profile.diamonds', { e: profile.earned, s: profile.spent }) }}</span></div>
        </div>
      </div>

      <!-- Моят клас: отваря темите до един клас над него; мисиите на деня са от него и по-надолу -->
      <div id="grade" class="glass q-pa-lg q-mb-lg grade-box">
        <div class="row items-center q-mb-xs">
          <q-icon name="school" color="primary" size="28px" class="q-mr-sm" />
          <div class="text-h6 text-weight-bold">{{ $t('profile.gradeTitle') }}</div>
        </div>
        <p class="text-soft q-mb-md">{{ $t('profile.gradeIntro') }}</p>
        <div class="grades" role="radiogroup" :aria-label="$t('profile.gradeTitle')">
          <button v-for="g in 12" :key="g" type="button" role="radio" :aria-checked="profile.grade === g" class="gbtn" :class="{ on: profile.grade === g, jr: g <= 4 }"
            :aria-label="$t('profile.gradeN', { n: g })" @click="setGrade(g)">{{ g }}</button>
          <button type="button" role="radio" :aria-checked="profile.grade === 0" class="gbtn wide" :class="{ on: profile.grade === 0 }" @click="setGrade(0)">
            {{ $t('profile.gradeOther') }}<q-tooltip>{{ $t('profile.gradeOtherHint') }}</q-tooltip>
          </button>
          <q-btn v-if="profile.grade !== null" flat dense rounded no-caps size="sm" color="grey-5" icon="close" :label="$t('profile.gradeClear')" @click="setGrade(null)" />
        </div>
        <div v-if="profile.grade !== null" class="q-mt-md open-line">
          <q-icon name="lock_open" class="ol-ic" />
          <span>{{ profile.gradeLimit === null ? $t('profileX.openAll') : $t('profileX.openUpTo', { n: profile.gradeLimit }) }}</span>
        </div>
        <div class="q-mt-sm text-gold">
          <q-icon name="today" class="q-mr-xs" />
          {{ profile.grade === null ? $t('profile.gradeNone') : profile.grade === 0 ? $t('profile.gradeAll') : $t('profile.gradeNow', { n: profile.grade }) }}
        </div>
      </div>

      <!-- мисии на деня и серия -->
      <div id="daily" class="daily-wrap"><DailyBar /></div>

      <!-- теми за преговор (където е имало грешки) -->
      <div class="glass q-pa-lg q-mb-lg">
        <div class="row items-center q-mb-xs">
          <span class="q-mr-sm" style="font-size:1.5rem">🔁</span>
          <div class="text-h6 text-weight-bold">{{ $t('review.title') }}</div>
        </div>
        <p class="text-soft q-mb-md">{{ $t('review.intro') }}</p>
        <div v-if="!play.weakTopics.length" class="text-faint">{{ $t('review.none') }}</div>
        <div v-else class="row q-gutter-sm">
          <router-link v-for="w in play.weakTopics.slice(0, 12)" :key="w.id" :to="chapterTo(w.id)" class="wchip" :class="{ due: w.due <= todayStr }">
            {{ $t(`chapters.${w.id}.title`) }}
            <span class="text-faint q-ml-xs">· {{ w.due <= todayStr ? $t('review.dueNow') : $t('review.dueOn', { d: w.due.slice(5).split('-').reverse().join('.') }) }}</span>
            <span class="boxes q-ml-xs">{{ '●'.repeat(w.box) }}{{ '○'.repeat(4 - w.box) }}</span>
          </router-link>
        </div>
      </div>

      <!-- игрова статистика (званието и нивото са горе, в „Моят профил“) -->
      <div class="glass q-pa-lg q-mb-lg">
        <div class="row items-center q-mb-md">
          <q-icon name="emoji_events" color="primary" size="28px" class="q-mr-sm" />
          <div class="text-h6 text-weight-bold">{{ $t('profileX.statsTitle') }}</div>
        </div>
        <div class="stats-grid">
          <div class="stat"><span class="em">🔥</span><b>{{ play.streak.best }}</b><span>{{ $t('play.stats.streak') }}</span></div>
          <div class="stat"><q-icon name="flag" color="positive" size="24px" /><b>{{ play.missionCount }}/{{ allMissionIds().length }}</b><span>{{ $t('play.stats.missions') }}</span></div>
          <router-link :to="{ name: 'album' }" class="stat"><q-icon name="collections_bookmark" color="accent" size="24px" /><b>{{ play.cardCount }}/118</b><span>{{ $t('play.stats.cards') }}</span></router-link>
          <div class="stat"><q-icon name="whatshot" color="negative" size="24px" /><b>{{ PLAYABLE_WORLDS.filter(w => play.bosses[w.id]).length }}/{{ PLAYABLE_WORLDS.length }}</b><span>{{ $t('play.stats.bosses') }}</span></div>
          <div class="stat"><span class="em">⚡</span><b>×{{ play.bestCombo }}</b><span>{{ $t('play.stats.combo') }}</span></div>
          <router-link :to="{ name: 'arcade' }" class="stat"><q-icon name="sports_esports" color="info" size="24px" /><b>{{ play.arcade.est || 0 }} · {{ play.arcade.blitz || 0 }}</b><span>{{ $t('play.stats.arcade') }}</span></router-link>
        </div>
      </div>

      <div class="row q-col-gutter-lg">
        <div class="col-12 col-md-6">
          <h3 class="q-mb-md">{{ $t('profile.worlds') }}</h3>
          <div v-for="w in PLAYABLE_WORLDS" :key="w.id" class="q-mb-sm">
            <router-link :to="{ name: 'world', params: { worldId: w.id } }" class="wrow row items-center no-wrap">
              <q-icon :name="w.icon" :style="{ color: w.color }" size="22px" class="q-mr-sm" />
              <div class="col">
                <div class="row"><span>{{ $t(`worlds.${w.id}.name`) }}</span><q-space /><span class="text-faint">{{ progress.worldProgress(w.id).done }}/{{ w.chapters.length }}</span></div>
                <q-linear-progress rounded size="8px" :value="progress.worldProgress(w.id).ratio" :style="{ color: w.color }" track-color="grey-9" />
              </div>
            </router-link>
          </div>
          <h3 class="q-mt-lg q-mb-md">{{ $t('profile.achievements') }}</h3>
          <div class="row q-gutter-sm">
            <div v-for="a in achievements" :key="a.id" class="badge" :class="{ on: a.on }">
              <q-icon :name="a.icon" size="26px" />
              <div class="bt">{{ $t('profile.ach.' + a.id) }}</div>
              <q-tooltip>{{ $t('profile.achHint.' + a.id) }}</q-tooltip>
            </div>
          </div>
        </div>
        <div class="col-12 col-md-6">
          <div class="row items-center q-mb-md">
            <h3>{{ $t('profile.backpack') }}</h3><q-space />
            <q-btn flat rounded no-caps color="accent" icon="storefront" :label="$t('nav.shop')" :to="{ name: 'shop' }" />
          </div>
          <div v-if="!bag.length" class="glass q-pa-lg text-soft">{{ $t('profile.empty') }}</div>
          <div class="row q-col-gutter-sm">
            <div v-for="it in bag" :key="it.id" class="col-6 col-sm-4">
              <div class="bag glass column items-center text-center q-pa-sm" :style="{ '--ic': it.color === 'rainbow' ? '#ff8fa0' : it.color }" @click="useItem(it)">
                <NulaOrb v-if="it.effect === 'avatar'" :size="44" :color="it.color" still />
                <q-icon v-else :name="it.icon" size="38px" class="ic" />
                <div class="bn">{{ $t(`shop.items.${it.id}.name`) }}<span v-if="it.consumable"> × {{ profile.owned[it.id] }}</span></div>
                <div class="text-faint" style="font-size:.72rem">{{ actionLabel(it) }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="row q-col-gutter-lg q-mt-md">
        <div class="col-12 col-md-6"><TransferCard /></div>
        <div class="col-12 col-md-6">
          <div class="glass q-pa-lg">
            <div class="row items-center q-mb-xs">
              <q-icon name="bolt" color="primary" size="26px" class="q-mr-sm" />
              <div class="text-h6 text-weight-bold col">{{ $t('quick.title') }}</div>
            </div>
            <p class="text-soft">{{ $t('quick.intro') }}</p>
            <div class="row q-gutter-sm items-center">
              <q-btn unelevated rounded no-caps color="primary" text-color="dark" icon="bolt" :label="$t('quick.go')" :to="{ name: 'quick' }" />
              <q-btn outline rounded no-caps color="grey-4" icon="edit_note" :label="$t('nb.nav')" :to="{ name: 'notebook' }" />
              <span v-if="play.quick.runs" class="text-faint">{{ $t('quick.best', { n: play.quick.best }) }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
    <BookDialog v-model="bookOpen" :id="bookId" />
  </q-page>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { PLAYABLE_WORLDS } from 'src/data/worlds'
import { SHOP } from 'src/data/shop'
import { useProgress } from 'stores/progress'
import { useProfile } from 'stores/profile'
import NulaOrb from 'components/ui/NulaOrb.vue'
import BookDialog from 'components/ui/BookDialog.vue'
import UserAvatar from 'components/avatar/UserAvatar.vue'
import AvatarBuilder from 'components/avatar/AvatarBuilder.vue'
import DailyBar from 'components/play/DailyBar.vue'
import TransferCard from 'components/ui/TransferCard.vue'
import { usePlay } from 'stores/play'
import { sfx } from 'src/composables/sound'
import { today as todayFn } from 'stores/play'
import { ALL_CHAPTERS } from 'src/data/worlds'
import { allMissionIds } from 'src/data/missions'

const { t, locale } = useI18n(); const router = useRouter(); const $q = useQuasar()
const progress = useProgress(); const profile = useProfile(); const play = usePlay()
const bag = computed(() => SHOP.filter(i => profile.has(i.id)))
const bookOpen = ref(false); const bookId = ref(''); const editFace = ref(false)
const faceSize = computed(() => ($q.screen.lt.sm ? 88 : 110))
// XP до следващото ниво (ниво n започва от 60·(n−1)² XP)
const xpToNext = computed(() => Math.max(0, 60 * play.level ** 2 - play.xp))
function actionLabel (it) {
  if (it.effect === 'book') return t('shop.read')
  if (it.effect === 'avatar') return profile.avatar === it.id ? t('shop.wearing') : t('shop.wear')
  if (it.effect === 'formulas') return t('shop.open')
  if (['next', 'random', 'recent'].includes(it.effect)) return t('shop.inMenu')
  if (it.effect === 'peek') return t('shop.onMap')
  if (it.effect) return t('shop.inChallenges')
  return t('shop.collect')
}
function useItem (it) {
  if (it.effect === 'book') { bookId.value = it.id; bookOpen.value = true } else if (it.effect === 'avatar') profile.avatar = it.id
  else if (it.effect === 'formulas') router.push({ name: 'formulas' })
  else $q.notify({ message: t(`shop.items.${it.id}.fact`), color: 'dark', icon: it.icon, timeout: 6000 })
}
const count = cat => SHOP.filter(i => i.cat === cat && profile.has(i.id)).length
const perfect = computed(() => PLAYABLE_WORLDS.some(w => w.chapters.every(c => (progress.done[c.id]?.stars || 0) === 3)))
const achievements = computed(() => [
  { id: 'first', icon: 'flag', on: progress.crystals >= 1 },
  { id: 'ten', icon: 'looks_one', on: progress.crystals >= 10 },
  { id: 'half', icon: 'hourglass_bottom', on: progress.crystals >= progress.totalCrystals / 2 },
  { id: 'all', icon: 'emoji_events', on: progress.crystals === progress.totalCrystals },
  { id: 'world', icon: 'public', on: profile.worldsDone >= 1 },
  { id: 'perfect', icon: 'star', on: perfect.value },
  { id: 'shopper', icon: 'shopping_bag', on: profile.spent > 0 },
  { id: 'bookworm', icon: 'auto_stories', on: count('books') >= 3 },
  { id: 'collector', icon: 'backpack', on: count('tools') >= 5 }
])
const todayStr = todayFn()
const chapterTo = id => { const c = ALL_CHAPTERS.find(x => x.id === id); return c ? { name: 'chapter', params: { worldId: c.worldId, chapterId: id } } : { name: 'atlas' } }
function setGrade (g) { profile.grade = g; play.ensureDaily(); sfx('click') }
</script>

<style scoped>
.hero { display: flex; flex-direction: column; gap: 18px; }
.hero-top { display: flex; align-items: center; gap: 22px; min-width: 0; }
.hero-id { flex: 1 1 auto; min-width: 0; }
.hero-stats { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
.rank { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 8px; margin-top: 2px; font-weight: 700; }
.rank-title { font-size: 1.25rem; color: var(--ink); }
.rank-sep { color: var(--ink-faint); }
.rank-bar { margin: 8px 0 6px; max-width: 420px; }
.hero-sub { font-size: .85rem; }
.name-pen { color: var(--ink-faint); }
.name:focus-within .name-pen { color: var(--gold); }
.open-line { display: inline-flex; align-items: flex-start; gap: 6px; padding: 6px 12px; border-radius: 12px; background: rgba(91,227,155,.1); color: #bff3d4; font-weight: 700; }
.ol-ic { flex: none; margin-top: 4px; }
.name { max-width: 520px; }
.stats-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(110px, 1fr)); gap: 10px; }
.face-btn { position: relative; padding: 0; border: 0; background: none; cursor: pointer; border-radius: 50%; transition: transform .3s var(--ease-spring, ease); }
.face-btn:hover, .face-btn:focus-visible { transform: scale(1.04); outline: none; }
.face-btn:focus-visible :deep(.user-avatar) { box-shadow: 0 0 0 3px var(--gold); }
.face-edit { position: absolute; right: 2px; bottom: 2px; width: 32px; height: 32px; border-radius: 50%; display: grid; place-items: center;
  background: var(--gold); color: #141731; box-shadow: 0 2px 8px rgba(0,0,0,.4); }
.name :deep(input) { font-family: 'Philosopher', serif; font-size: 2rem; font-weight: 700; color: var(--gold-hi); }
.name :deep(.q-field__control) { height: auto; min-height: 44px; }
.stat .em { font-size: 1.3rem; line-height: 1; }
a.stat { text-decoration: none; color: inherit; }
.stat { display: flex; flex-direction: column; align-items: center; min-width: 90px; padding: 8px 12px; border-radius: 14px; background: rgba(255,255,255,.04); }
.stat b { font-size: 1.3rem; } .stat span { font-size: .72rem; color: var(--ink-faint); text-align: center; }
.wrow { text-decoration: none; color: var(--ink); padding: 6px 10px; border-radius: 12px; transition: background .2s; }
.wrow:hover { background: rgba(255,255,255,.04); }
.badge { width: 104px; padding: 10px 6px; border-radius: 14px; text-align: center; background: rgba(255,255,255,.03); color: #8f8cc4; border: 1px dashed rgba(255,255,255,.1); }
.badge.on { color: var(--gold); border: 1px solid rgba(245,196,81,.45); background: rgba(245,196,81,.08); animation: popIn .5s var(--ease-spring); }
.bt { font-size: .75rem; font-weight: 800; margin-top: 4px; }
.bag { cursor: pointer; height: 100%; transition: transform .2s var(--ease-spring); }
.bag:hover { transform: translateY(-3px); }
.bag .ic { color: var(--ic); }
.bn { font-size: .85rem; font-weight: 800; margin-top: 4px; }
.grades { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
.gbtn { min-width: 44px; height: 44px; border-radius: 12px; border: 1px solid var(--line); background: rgba(255,255,255,.04); color: inherit; font: inherit; font-weight: 700; font-size: 1.05rem; cursor: pointer; transition: transform .15s, background .2s; }
.gbtn.wide { padding: 0 16px; font-size: .95rem; }
.gbtn.jr { border-color: rgba(127,224,168,.35); }
.gbtn:hover { transform: translateY(-2px); background: rgba(245,196,81,.12); }
.gbtn.on { background: var(--gold, #f5c451); color: #141731; border-color: transparent; box-shadow: 0 4px 14px rgba(245,196,81,.35); }
.gbtn:focus-visible { outline: 2px solid var(--gold, #f5c451); outline-offset: 2px; }
.wchip { display: inline-flex; align-items: center; padding: 5px 12px; border-radius: 999px; background: rgba(255,255,255,.05); color: inherit; text-decoration: none; font-size: .9rem; }
.wchip.due { background: rgba(255,184,107,.14); }
.boxes { color: #7fe0a8; letter-spacing: 1px; font-size: .7rem; }
@media (max-width: 599px) {
  .hero-top { flex-direction: column; text-align: center; gap: 12px; }
  .hero-id { width: 100%; }
  .name { margin: 0 auto; }
  .name :deep(input) { text-align: center; font-size: 1.6rem !important; }
  .rank { justify-content: center; }
  .rank-bar { margin-left: auto; margin-right: auto; }
  .stat { min-width: 0; padding: 8px 6px; }
  .stats-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
  .grades { display: grid; grid-template-columns: repeat(6, 1fr); }
  .gbtn { min-width: 0; }
  .gbtn.wide, .grades > .q-btn { grid-column: span 3; }
}
</style>
