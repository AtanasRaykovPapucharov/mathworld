<template>
  <q-layout view="hHh LpR fFf">
    <a href="#main" class="skip-link" @click.prevent="skipToMain">{{ $t('a11y.skip') }}</a>
    <StarField />
    <q-header class="topbar">
      <q-toolbar class="q-px-md">
        <q-btn flat round dense :icon="drawer ? 'menu_open' : 'menu'" class="q-mr-sm" :aria-label="$t('nav.menu')" @click="drawer = !drawer">
          <q-tooltip>{{ $t('nav.menu') }}</q-tooltip>
        </q-btn>
        <router-link :to="{ name: 'cover' }" class="brand row items-center no-wrap">
          <img src="favicon.svg" class="logo" width="34" height="34" alt="" />
          <span class="font-title q-ml-sm gt-xs">{{ $t('app.title') }}</span>
        </router-link>
        <q-space />

        <q-btn flat round dense icon="search" class="q-mr-xs" @click="searchOpen = true"><q-tooltip>{{ $t('search.title') }} (Ctrl+K)</q-tooltip></q-btn>
        <q-btn flat round dense class="q-mr-xs daily-btn" :icon="play.dailyAllDone ? 'task_alt' : 'today'" :aria-label="$t('play.daily.kicker')">
          <q-badge v-if="dailyLeft" floating rounded color="primary" text-color="dark" class="daily-badge">{{ dailyLeft }}</q-badge>
          <q-tooltip>{{ $t('play.daily.kicker') }}</q-tooltip>
          <q-menu anchor="bottom middle" self="top middle" :offset="[0, 8]" class="daily-menu" max-width="96vw">
            <div class="daily-pop"><DailyMissions flat /></div>
          </q-menu>
        </q-btn>
        <router-link :to="{ name: 'profile', hash: '#daily' }" class="streak row items-center no-wrap q-mr-sm gt-xs" :class="{ cold: !play.streakAlive }">
          <span class="fire">🔥</span><span class="q-ml-xs text-weight-bold">{{ play.streakAlive ? play.streak.count : 0 }}</span>
          <q-tooltip>{{ $t('play.streakTip', { n: play.streak.best }) }}</q-tooltip>
        </router-link>
        <router-link :to="{ name: 'shop' }" class="crystals row items-center no-wrap q-mr-sm">
          <q-icon name="diamond" color="accent" size="20px" />
          <span class="q-ml-xs text-weight-bold">{{ profile.diamonds }}</span>
          <q-tooltip>{{ $t('nav.diamonds') }} · {{ $t('nav.crystals') }}: {{ progress.crystals }}/{{ progress.totalCrystals }}</q-tooltip>
        </router-link>
        <q-btn flat round dense :to="{ name: 'profile' }" class="q-mr-sm gt-xs">
          <UserAvatar :size="32" :alt="$t('nav.profile')" />
          <q-tooltip>{{ $t('nav.profile') }}</q-tooltip>
        </q-btn>

        <q-btn-toggle :model-value="locale" @update:model-value="setLocale" dense rounded unelevated no-caps
          toggle-color="primary" toggle-text-color="dark" color="dark" text-color="grey-4" class="lang gt-xs"
          :options="[{ label: 'БГ', value: 'bg' }, { label: 'EN', value: 'en' }]" />

        <q-btn flat round dense :icon="settings.volume > 0 ? 'volume_up' : 'volume_off'" class="q-ml-sm gt-xs" :aria-label="$t('settings.mute')" @click="toggleMute">
          <q-tooltip>{{ $t('settings.mute') }}</q-tooltip>
        </q-btn>
        <q-btn flat round dense icon="settings" class="q-ml-xs" :aria-label="$t('settings.title')">
          <q-tooltip>{{ $t('settings.title') }}</q-tooltip>
          <q-menu anchor="bottom right" self="top right" class="bg-dark">
            <q-list style="min-width: 300px">
              <q-item-label header class="text-gold">{{ $t('settings.title') }}</q-item-label>
              <q-item>
                <q-item-section avatar><q-icon name="translate" color="primary" /></q-item-section>
                <q-item-section>{{ $t('ux.language') }}</q-item-section>
                <q-item-section side>
                  <q-btn-toggle :model-value="locale" @update:model-value="setLocale" dense rounded unelevated no-caps toggle-color="primary" toggle-text-color="dark" color="dark" text-color="grey-4"
                    :options="[{ label: 'БГ', value: 'bg' }, { label: 'EN', value: 'en' }]" />
                </q-item-section>
              </q-item>
              <q-item tag="label">
                <q-item-section avatar><q-icon name="format_size" /></q-item-section>
                <q-item-section><q-item-label>{{ $t('ux.bigText') }}</q-item-label><q-item-label caption>{{ $t('ux.bigTextHint') }}</q-item-label></q-item-section>
                <q-item-section side><q-toggle v-model="settings.bigText" color="primary" /></q-item-section>
              </q-item>
              <q-item tag="label">
                <q-item-section avatar><q-icon name="format_line_spacing" /></q-item-section>
                <q-item-section><q-item-label>{{ $t('a11y.readable') }}</q-item-label><q-item-label caption>{{ $t('a11y.readableHint') }}</q-item-label></q-item-section>
                <q-item-section side><q-toggle v-model="settings.readable" color="primary" /></q-item-section>
              </q-item>
              <q-item tag="label">
                <q-item-section avatar><q-icon name="contrast" /></q-item-section>
                <q-item-section><q-item-label>{{ $t('a11y.contrast') }}</q-item-label><q-item-label caption>{{ $t('a11y.contrastHint') }}</q-item-label></q-item-section>
                <q-item-section side><q-toggle v-model="settings.contrast" color="primary" /></q-item-section>
              </q-item>
              <q-item tag="label">
                <q-item-section avatar><q-icon name="cast_for_education" color="accent" /></q-item-section>
                <q-item-section><q-item-label>{{ $t('lesson.mode') }}</q-item-label><q-item-label caption>{{ $t('lesson.modeHint') }}</q-item-label></q-item-section>
                <q-item-section side><q-toggle v-model="settings.lesson" color="accent" /></q-item-section>
              </q-item>
              <q-item tag="label">
                <q-item-section avatar><q-icon name="motion_photos_paused" /></q-item-section>
                <q-item-section><q-item-label>{{ $t('ux.calm') }}</q-item-label><q-item-label caption>{{ $t('ux.calmHint') }}</q-item-label></q-item-section>
                <q-item-section side><q-toggle :model-value="calm" color="primary" @update:model-value="v => (settings.calm = v)" /></q-item-section>
              </q-item>
              <q-separator dark />
              <q-item>
                <q-item-section avatar><q-icon :name="settings.volume > 0 ? 'volume_up' : 'volume_off'" color="primary" /></q-item-section>
                <q-item-section>
                  <q-item-label caption>{{ $t('settings.volume') }} · {{ Math.round(settings.volume * 100) }}%</q-item-label>
                  <q-slider v-model="settings.volume" :min="0" :max="1" :step="0.05" color="primary" @change="sfx('pop')" />
                </q-item-section>
              </q-item>
              <q-item tag="label">
                <q-item-section avatar><q-icon name="graphic_eq" /></q-item-section>
                <q-item-section>{{ $t('settings.sfx') }}</q-item-section>
                <q-item-section side><q-toggle v-model="settings.sfx" color="primary" /></q-item-section>
              </q-item>
              <q-item tag="label">
                <q-item-section avatar><q-icon name="touch_app" /></q-item-section>
                <q-item-section>{{ $t('settings.clicks') }}</q-item-section>
                <q-item-section side><q-toggle v-model="settings.clicks" color="primary" /></q-item-section>
              </q-item>
              <q-item v-if="installPrompt" clickable @click="promptInstall">
                <q-item-section avatar><q-icon name="install_mobile" color="accent" /></q-item-section>
                <q-item-section>{{ $t('pwa.install') }}<q-item-label caption>{{ $t('pwa.installHint') }}</q-item-label></q-item-section>
              </q-item>
              <q-item clickable v-close-popup @click="voiceOpen = true">
                <q-item-section avatar><q-icon name="record_voice_over" color="accent" /></q-item-section>
                <q-item-section>{{ $t('speech.settings') }}<q-item-label caption>{{ $t('speech.settingsHint') }}</q-item-label></q-item-section>
                <q-item-section side><q-icon name="chevron_right" /></q-item-section>
              </q-item>
              <q-item tag="label">
                <q-item-section avatar><q-icon name="music_note" /></q-item-section>
                <q-item-section>{{ $t('settings.music') }}</q-item-section>
                <q-item-section side><q-toggle v-model="settings.music" color="primary" /></q-item-section>
              </q-item>
              <q-separator dark />
              <q-item tag="label">
                <q-item-section>
                  <q-item-label>{{ $t('nav.freeMode') }}</q-item-label>
                  <q-item-label caption>{{ $t('nav.freeModeHint') }}</q-item-label>
                </q-item-section>
                <q-item-section side><q-toggle v-model="progress.freeMode" color="primary" /></q-item-section>
              </q-item>
              <q-separator dark />
              <q-item clickable v-close-popup @click="confirmReset">
                <q-item-section avatar><q-icon name="restart_alt" color="negative" /></q-item-section>
                <q-item-section>{{ $t('nav.reset') }}</q-item-section>
              </q-item>
            </q-list>
          </q-menu>
        </q-btn>
        <q-btn flat round dense :icon="drawerR ? 'menu_open' : 'menu'" class="q-ml-sm flip-x" :aria-label="$t('ux.sections.me')" @click="drawerR = !drawerR">
          <q-tooltip>{{ $t('ux.sections.me') }} · {{ $t('series.kicker') }}</q-tooltip>
        </q-btn>
      </q-toolbar>
      <JourneyBar />
    </q-header>

    <q-drawer v-model="drawer" side="left" show-if-above :width="248" :breakpoint="1024" class="side-nav">
      <nav class="column no-wrap full-height q-py-md">
        <template v-for="(sec, si) in SECTIONS" :key="sec">
          <div class="nav-sec text-overline text-faint q-px-lg" :class="{ 'q-mt-sm': si }">{{ $t('ux.sections.' + sec) }}</div>
          <q-list class="q-px-sm">
            <q-item v-for="l in links.filter(x => x.sec === sec && (!x.owned || profile.has(x.owned)))" :key="l.name" clickable v-ripple dense :to="{ name: l.name }" exact active-class="nav-active" class="nav-item">
              <q-item-section avatar><q-icon :name="l.icon" size="20px" /></q-item-section>
              <q-item-section>{{ $t(l.label) }}</q-item-section>
              <q-item-section v-if="l.lock && !un.isOpen(...l.lock)" side><q-icon name="lock" size="16px" class="text-faint" /></q-item-section>
            </q-item>
          </q-list>
        </template>
        <q-separator dark class="q-my-md q-mx-md" />
        <div class="nav-sec text-overline text-faint q-px-lg">{{ $t('nav.worlds') }}</div>
        <q-list dense class="q-px-sm">
          <q-item v-for="w in PLAYABLE_WORLDS" :key="w.id" clickable v-ripple :to="{ name: 'world', params: { worldId: w.id } }" active-class="nav-active" class="nav-item world-item" :style="{ '--wc': w.color }">
            <q-item-section avatar><q-icon :name="w.icon" :style="{ color: w.color }" size="20px" /></q-item-section>
            <q-item-section style="min-width: 0">
              <div class="row no-wrap items-center"><span class="col ellipsis">{{ shortWorld(w.id) }}</span><span class="cnt">{{ progress.worldProgress(w.id).done }}/{{ w.chapters.length }}</span></div>
              <div class="wbar"><i :style="{ width: progress.worldProgress(w.id).ratio * 100 + '%' }" /></div>
              <q-tooltip anchor="center right" self="center left">{{ $t(`worlds.${w.id}.name`) }}</q-tooltip>
            </q-item-section>
          </q-item>
        </q-list>
        <!-- помагала от Магазина: компас, глобус, раница -->
        <template v-if="profile.has('compass') || profile.has('globe') || (profile.has('backpack') && recentChapters.length)">
          <q-separator dark class="q-my-md q-mx-md" />
          <div class="text-overline text-faint q-px-lg">{{ $t('shop.tools') }}</div>
          <q-list dense class="q-px-sm">
            <q-item v-if="profile.has('compass') && nextChapter" clickable v-ripple class="nav-item" @click="goChapter(nextChapter)">
              <q-item-section avatar><q-icon name="edit_location_alt" color="deep-purple-2" size="20px" /></q-item-section>
              <q-item-section><q-item-label>{{ $t('shop.next') }}</q-item-label><q-item-label caption class="text-faint ellipsis">{{ $t(`chapters.${nextChapter.id}.title`) }}</q-item-label></q-item-section>
            </q-item>
            <q-item v-if="profile.has('globe')" clickable v-ripple class="nav-item" @click="randomChapter">
              <q-item-section avatar><q-icon name="public" color="light-blue-3" size="20px" /></q-item-section>
              <q-item-section>{{ $t('shop.random') }}</q-item-section>
            </q-item>
            <template v-if="profile.has('backpack') && recentChapters.length">
              <q-item-label header class="q-px-md q-py-xs text-faint"><q-icon name="backpack" class="q-mr-xs" />{{ $t('shop.recent') }}</q-item-label>
              <q-item v-for="c in recentChapters" :key="c.id" clickable v-ripple class="nav-item" @click="goChapter(c)">
                <q-item-section avatar><q-icon :name="c.icon" :style="{ color: c.color }" size="18px" /></q-item-section>
                <q-item-section class="ellipsis">{{ $t(`chapters.${c.id}.title`) }}</q-item-section>
              </q-item>
            </template>
          </q-list>
        </template>
        <!-- връзка към Game Book Hub: най-отдолу в менюто -->
        <div class="hub-slot q-px-md q-pt-md">
          <gbh-hub-link full :lang="locale"></gbh-hub-link>
        </div>
      </nav>
    </q-drawer>

    <!-- десен панел, огледален на левия: „Личен“ и „Други от поредицата“ -->
    <q-drawer v-model="drawerR" side="right" :width="248" :breakpoint="1024" class="side-nav side-nav-r">
      <nav class="column no-wrap full-height q-py-md">
        <template v-for="(sec, si) in SECTIONS_R" :key="sec">
          <div class="nav-sec text-overline text-faint q-px-lg" :class="{ 'q-mt-sm': si }">{{ $t('ux.sections.' + sec) }}</div>
          <q-list class="q-px-sm">
            <q-item v-for="l in links.filter(x => x.sec === sec && (!x.owned || profile.has(x.owned)))" :key="l.name" clickable v-ripple dense :to="{ name: l.name }" exact active-class="nav-active" class="nav-item">
              <q-item-section avatar><q-icon :name="l.icon" size="20px" /></q-item-section>
              <q-item-section>{{ $t(l.label) }}</q-item-section>
            </q-item>
          </q-list>
        </template>
        <!-- други: книгите от поредицата, за учителите, за родителите -->
        <q-separator dark class="q-my-md q-mx-md" />
        <div class="nav-sec text-overline text-faint q-px-lg">{{ $t('ux.sections.other') }}</div>
        <q-list dense class="q-px-sm">
          <q-item v-for="l in links.filter(x => x.sec === 'other')" :key="l.name" clickable v-ripple :to="{ name: l.name }" exact active-class="nav-active" class="nav-item">
            <q-item-section avatar><q-icon :name="l.icon" size="20px" /></q-item-section>
            <q-item-section>{{ $t(l.label) }}</q-item-section>
          </q-item>
          <!-- още книги-игри: в Game Book Hub -->
          <q-item clickable v-ripple tag="a" href="https://gamebookhub.com" target="_blank" rel="noopener" class="nav-item">
            <q-item-section avatar><q-icon name="auto_stories" size="20px" /></q-item-section>
            <q-item-section>{{ $t('series.title') }}</q-item-section>
            <q-item-section side><q-icon name="open_in_new" size="14px" class="text-faint" /></q-item-section>
          </q-item>
        </q-list>
        <!-- връзка към Game Book Hub: най-отдолу в менюто -->
        <div class="hub-slot q-px-md q-pt-md">
          <gbh-hub-link full :lang="locale"></gbh-hub-link>
        </div>
      </nav>
    </q-drawer>

    <SearchDialog v-model="searchOpen" />
    <VoiceSettings v-model="voiceOpen" />
    <CardDropDialog v-if="!settings.lesson && profile.onboarded" />
    <WelcomeDialog />
    <ScrollNudge />
    <q-page-container id="main" tabindex="-1">
      <router-view v-slot="{ Component, route: r }">
        <transition name="page" mode="out-in">
          <component :is="Component" :key="r.fullPath" />
        </transition>
      </router-view>
      <q-page-scroller v-if="route.name !== 'chapter'" position="bottom-right" :scroll-offset="900" :offset="[18, 18]">
        <q-btn round color="primary" text-color="dark" icon="keyboard_arrow_up" class="to-top" :aria-label="$t('ux.toTop')"><q-tooltip>{{ $t('ux.toTop') }}</q-tooltip></q-btn>
      </q-page-scroller>
    </q-page-container>

    <!-- долна навигация на телефон -->
    <q-footer v-if="$q.screen.lt.sm && route.name !== 'cover'" class="bottom-nav">
      <nav class="row no-wrap">
        <router-link v-for="tb in TABS" :key="tb.name" :to="{ name: tb.name }" class="tab col" :class="{ on: tb.match.includes(route.name) }">
          <q-icon :name="tb.icon" size="22px" /><span>{{ $t(tb.label) }}</span>
        </router-link>
      </nav>
    </q-footer>
  </q-layout>
</template>

<script setup>
import { useUnlocks } from 'src/composables/unlocks'
import { UNLOCKS } from 'src/data/shop'
import { useI18n } from 'vue-i18n'
import { useQuasar } from 'quasar'
import { useRouter, useRoute } from 'vue-router'
import { setLocale } from 'boot/i18n'
import { useProgress } from 'stores/progress'
import { useSettings } from 'stores/settings'
import { useProfile } from 'stores/profile'
import { installPrompt, promptInstall } from 'boot/pwa'
import { initSound, sfx } from 'src/composables/sound'
import { onMounted, ref, computed, watch, watchEffect } from 'vue'
import StarField from 'components/ui/StarField.vue'
import UserAvatar from 'components/avatar/UserAvatar.vue'
import SearchDialog from 'components/ui/SearchDialog.vue'
import JourneyBar from 'components/ui/JourneyBar.vue'
import CardDropDialog from 'components/play/CardDropDialog.vue'
import WelcomeDialog from 'components/ui/WelcomeDialog.vue'
import ScrollNudge from 'components/ui/ScrollNudge.vue'
import DailyMissions from 'components/play/DailyMissions.vue'
import VoiceSettings from 'components/ui/VoiceSettings.vue'
import { stopSpeaking } from 'src/composables/speech'
import { usePlay } from 'stores/play'
import { useUnits } from 'stores/units'
import { PLAYABLE_WORLDS, ALL_CHAPTERS } from 'src/data/worlds'

const { locale, t } = useI18n()
const $q = useQuasar()
const router = useRouter()
const progress = useProgress()
const settings = useSettings()
const profile = useProfile()
const playD = usePlay(); playD.ensureDaily()
const dailyLeft = computed(() => playD.dailyChapters.filter(c => !playD.isDailyDone(c.id)).length)
const searchOpen = ref(false)
const voiceOpen = ref(false)
const drawer = ref(false)
const drawerR = ref(false)
const play = usePlay()
// компас: следващата незавършена (и отключена) глава по Учебния път
const PATH = [...ALL_CHAPTERS].sort((a, b) => a.grade - b.grade)
const colorOf = w => PLAYABLE_WORLDS.find(x => x.id === w)?.color
const nextChapter = computed(() => PATH.find(c => !progress.isDone(c.id) && progress.isUnlocked(c.worldId, c.index)))
const recentChapters = computed(() => profile.recent.map(r => ALL_CHAPTERS.find(c => c.id === r.c)).filter(Boolean).map(c => ({ ...c, color: colorOf(c.worldId) })))
function goChapter (c) { sfx('whoosh'); router.push({ name: 'chapter', params: { worldId: c.worldId, chapterId: c.id } }) }
// глобус: случайна отключена глава
function randomChapter () {
  const open = ALL_CHAPTERS.filter(c => progress.isUnlocked(c.worldId, c.index))
  goChapter(open[Math.floor(Math.random() * open.length)])
}
const SECTIONS = ['journey', 'games', 'collections']
// известие, когато помагало се отключи само (събрани кристали)
const un = useUnlocks()
let seenOpen = null
try { seenOpen = JSON.parse(localStorage.getItem('atlas.unlocks.seen') || 'null') } catch { seenOpen = null }
watch(un.openIds, ids => {
  if (seenOpen) for (const id of ids) if (!seenOpen.includes(id)) { const it = UNLOCKS.find(u => u.id === id); if (it && !settings.lesson) $q.notify({ message: t('shop.unlock.new', { name: un.nameOf(it) }), icon: 'lock_open', color: 'positive', textColor: 'dark', timeout: 3500 }) }
  seenOpen = ids; try { localStorage.setItem('atlas.unlocks.seen', JSON.stringify(ids)) } catch {}
}, { immediate: true })
const SECTIONS_R = ['me']
// в менюто „Светът на Числата“ → „Числата“ (заглавието „Светове“ стои отгоре)
const shortWorld = id => t(`worlds.${id}.name`).replace(/^(Светът на|The World of|World of)\s+/, '').replace(/^./, c => c.toUpperCase())
const links = [
  { sec: 'journey', name: 'cover', icon: 'home', label: 'nav.home' },
  { sec: 'journey', name: 'atlas', icon: 'map', label: 'nav.atlas' },
  { sec: 'journey', name: 'path', icon: 'route', label: 'nav.path' },
  { sec: 'journey', name: 'finale', icon: 'auto_awesome', label: 'fin.nav' },
  { sec: 'games', name: 'units', icon: 'straighten', label: 'un.nav' },
  { sec: 'games', name: 'lab', icon: 'science', label: 'nav.lab' },
  { sec: 'games', name: 'notebook', icon: 'edit_note', label: 'nb.nav', lock: ['page', 'notebook'] },
  { sec: 'games', name: 'sensors', icon: 'sensors', label: 'sens.nav' },
  { sec: 'games', name: 'experiments', icon: 'home_work', label: 'home.nav' },
  { sec: 'games', name: 'arcade', icon: 'sports_esports', label: 'play.arcade.title' },
  { sec: 'collections', name: 'album', icon: 'collections_bookmark', label: 'play.album.title' },
  { sec: 'collections', name: 'scientists', icon: 'school', label: 'sci.nav' },
  { sec: 'collections', name: 'nobel', icon: 'military_tech', label: 'nobel.nav' },
  { sec: 'collections', name: 'map', icon: 'travel_explore', label: 'map.nav' },
  { sec: 'collections', name: 'films', icon: 'movie', label: 'films.nav' },
  { sec: 'me', name: 'profile', icon: 'person', label: 'nav.profile' },
  { sec: 'me', name: 'shop', icon: 'storefront', label: 'nav.shop' },
  { sec: 'other', name: 'teachers', icon: 'cast_for_education', label: 'ux.forTeachers' },
  { sec: 'other', name: 'report', icon: 'summarize', label: 'ux.forParents' }
]
// долна лента на телефон: най-честите места
const TABS = [
  { name: 'atlas', icon: 'map', label: 'ux.short.atlas', match: ['atlas', 'world', 'chapter', 'boss', 'finale'] },
  { name: 'path', icon: 'route', label: 'ux.short.path', match: ['path'] },
  { name: 'lab', icon: 'science', label: 'ux.short.lab', match: ['lab', 'sensors', 'experiments', 'notebook', 'units'] },
  { name: 'arcade', icon: 'sports_esports', label: 'ux.short.arcade', match: ['arcade', 'quick', 'album', 'scientists', 'nobel', 'films'] },
  { name: 'profile', icon: 'person', label: 'ux.short.profile', match: ['profile', 'shop', 'formulas', 'report', 'teachers'] }
]
const route = useRoute()
// изглед: по-едър текст и по-малко движение (по подразбиране, според устройството)
const prefersCalm = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : false
const calm = computed(() => settings.calm ?? prefersCalm)
watchEffect(() => {
  const el = document.documentElement
  el.classList.toggle('big-text', !!settings.bigText || !!settings.lesson)
  el.classList.toggle('readable', !!settings.readable)
  el.classList.toggle('contrast', !!settings.contrast)
  el.classList.toggle('lesson', !!settings.lesson)
  el.classList.toggle('calm', !!calm.value)
})
function skipToMain () { const m = document.getElementById('main'); m?.focus(); m?.scrollIntoView() }
let lastVol = 0.6
function toggleMute () { if (settings.volume > 0) { lastVol = settings.volume; settings.volume = 0; stopSpeaking() } else settings.volume = lastVol || 0.6 }
onMounted(() => initSound(settings))

function confirmReset () {
  $q.dialog({ title: t('nav.reset'), message: t('nav.resetConfirm'), cancel: { flat: true, label: t('ui.cancel') }, ok: { color: 'negative', label: t('ui.yes') }, dark: true })
    .onOk(() => { progress.reset(); profile.reset(); play.reset(); useUnits().reset(); router.push({ name: 'cover' }) })
}
</script>

<style scoped>
@media (max-width: 599px) { .topbar > .q-toolbar { padding-left: 8px !important; } }
.topbar { background: rgba(11, 13, 34, .72); backdrop-filter: blur(10px); border-bottom: 1px solid var(--line); }
.brand { color: var(--gold-hi); text-decoration: none; font-size: 1.2rem; }
.crystals { text-decoration: none; color: inherit; padding: 4px 12px; border-radius: 999px; background: rgba(245,196,81,.08); border: 1px solid rgba(245,196,81,.2); }
.lang { border: 1px solid rgba(255,255,255,.12); }
.logo { display: block; border-radius: 9px; filter: drop-shadow(0 0 8px rgba(245, 196, 81, .35)); transition: transform .4s var(--ease-spring, ease); }
.brand:hover .logo { transform: rotate(-12deg) scale(1.06); }
.daily-pop { width: 430px; max-width: 94vw; }
.daily-badge { top: -2px; right: -4px; font-size: .7rem; font-weight: 800; }
.streak { padding: 4px 10px; border-radius: 999px; background: rgba(255,138,61,.12); border: 1px solid rgba(255,138,61,.35); color: #ffd0a8; text-decoration: none; }
.streak.cold { filter: grayscale(1); opacity: .6; }
.fire { display: inline-block; animation: fire 1.2s ease-in-out infinite alternate; }
@keyframes fire { from { transform: scale(1) rotate(-4deg); } to { transform: scale(1.15) rotate(4deg); } }
.side-nav { background: rgba(11, 13, 34, .82); backdrop-filter: blur(12px); border-right: 1px solid var(--line); }
.side-nav-r { border-right: 0; border-left: 1px solid var(--line); }
.flip-x :deep(.q-icon) { transform: scaleX(-1); }
.nav-item { border-radius: 12px; margin-bottom: 2px; color: var(--ink-soft); font-weight: 700; }
.q-list--dense .nav-item { font-size: .9rem; line-height: 1.2; }
.nav-item :deep(.q-item__section--avatar) { min-width: 40px; }
.nav-active { color: var(--gold-hi); background: rgba(245,196,81,.1); box-shadow: inset 3px 0 0 var(--gold); }
.nav-sec { line-height: 1.6; margin-bottom: 2px; font-size: .68rem; }
.nav-item { min-height: 38px; }
.world-item :deep(.q-item__section--main) { min-width: 0; }
.world-item .row { min-width: 0; }
.world-item .cnt { font-size: .72rem; color: var(--ink-faint); margin-left: 6px; flex: none; }
.wbar { height: 3px; border-radius: 2px; background: rgba(255,255,255,.08); margin-top: 3px; overflow: hidden; }
.wbar i { display: block; height: 100%; background: var(--wc); border-radius: 2px; transition: width .6s var(--ease-out); }
.bottom-nav { background: rgba(11, 13, 34, .94); backdrop-filter: blur(10px); border-top: 1px solid var(--line); padding-bottom: env(safe-area-inset-bottom); }
.tab { display: flex; flex-direction: column; align-items: center; gap: 1px; padding: 7px 0 6px; color: var(--ink-faint); text-decoration: none; font-size: .7rem; font-weight: 800; transition: color .2s; }
.tab.on { color: var(--gold-hi); }
.tab.on .q-icon { filter: drop-shadow(0 0 6px rgba(245,196,81,.6)); }
:deep(.q-page-container) { position: relative; z-index: 1; }
.page-enter-active, .page-leave-active { transition: opacity .35s, transform .35s var(--ease-out); }
.page-enter-from { opacity: 0; transform: translateY(14px); }
.page-leave-to { opacity: 0; transform: translateY(-8px); }
/* бутонът „Нагоре“: по-малък и полупрозрачен на телефон, за да не закрива съдържание */
@media (max-width: 1023px) { .to-top { width: 40px; height: 40px; min-height: 40px; opacity: .72; } .to-top:hover, .to-top:focus { opacity: 1; } }
.hub-slot { margin-top: auto; display: flex; justify-content: center; padding-bottom: max(8px, env(safe-area-inset-bottom)); }
.hub-slot gbh-hub-link { max-width: 100%; }
/* докато скриптът на хъба не е зареден (или е недостъпен), мястото не заема нищо */
.hub-slot:has(gbh-hub-link:not(:defined)) { display: none; }
</style>
