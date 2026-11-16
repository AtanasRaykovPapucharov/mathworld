<template>
  <q-layout view="hHh Lpr fFf">
    <StarField />
    <q-header class="topbar">
      <q-toolbar class="q-px-md">
        <q-btn flat round dense :icon="drawer ? 'menu_open' : 'menu'" class="q-mr-sm" :aria-label="$t('nav.menu')" @click="drawer = !drawer">
          <q-tooltip>{{ $t('nav.menu') }}</q-tooltip>
        </q-btn>
        <router-link :to="{ name: progress.prologueSeen ? 'atlas' : 'cover' }" class="brand row items-center no-wrap">
          <img src="favicon.svg" class="logo" width="34" height="34" alt="" />
          <span class="font-title q-ml-sm gt-xs">{{ $t('app.title') }}</span>
        </router-link>
        <q-space />

        <q-btn flat round dense icon="search" class="q-mr-xs" @click="searchOpen = true"><q-tooltip>{{ $t('search.title') }} (Ctrl+K)</q-tooltip></q-btn>
        <router-link :to="{ name: 'atlas' }" class="streak row items-center no-wrap q-mr-sm" :class="{ cold: !play.streakAlive }">
          <span class="fire">🔥</span><span class="q-ml-xs text-weight-bold">{{ play.streakAlive ? play.streak.count : 0 }}</span>
          <q-tooltip>{{ $t('play.streakTip', { n: play.streak.best }) }}</q-tooltip>
        </router-link>
        <router-link :to="{ name: 'shop' }" class="crystals row items-center no-wrap q-mr-sm">
          <q-icon name="diamond" color="accent" size="20px" />
          <span class="q-ml-xs text-weight-bold">{{ profile.diamonds }}</span>
          <q-tooltip>{{ $t('nav.diamonds') }} · {{ $t('nav.crystals') }}: {{ progress.crystals }}/{{ progress.totalCrystals }}</q-tooltip>
        </router-link>
        <q-btn flat round dense :to="{ name: 'profile' }" class="q-mr-sm">
          <UserAvatar :size="32" :alt="$t('nav.profile')" />
          <span class="lvl">{{ play.level }}</span>
          <q-tooltip>{{ $t('nav.profile') }} · {{ $t('play.titles.' + play.title) }} ({{ $t('play.level', { n: play.level }) }})</q-tooltip>
        </q-btn>

        <q-btn-toggle :model-value="locale" @update:model-value="setLocale" dense rounded unelevated no-caps
          toggle-color="primary" toggle-text-color="dark" color="dark" text-color="grey-4" class="lang"
          :options="[{ label: 'БГ', value: 'bg' }, { label: 'EN', value: 'en' }]" />

        <q-btn flat round dense :icon="settings.volume > 0 ? 'volume_up' : 'volume_off'" class="q-ml-sm" @click="toggleMute">
          <q-tooltip>{{ $t('settings.mute') }}</q-tooltip>
        </q-btn>
        <q-btn flat round dense icon="settings" class="q-ml-xs">
          <q-tooltip>{{ $t('settings.title') }}</q-tooltip>
          <q-menu anchor="bottom right" self="top right" class="bg-dark">
            <q-list style="min-width: 300px">
              <q-item-label header class="text-gold">{{ $t('settings.title') }}</q-item-label>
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
      </q-toolbar>
    </q-header>

    <q-drawer v-model="drawer" side="left" show-if-above :width="248" :breakpoint="1024" class="side-nav">
      <nav class="column no-wrap full-height q-py-md">
        <q-list class="q-px-sm">
          <q-item v-for="l in links.filter(x => !x.owned || profile.has(x.owned))" :key="l.name" clickable v-ripple :to="{ name: l.name }" exact active-class="nav-active" class="nav-item">
            <q-item-section avatar><q-icon :name="l.icon" /></q-item-section>
            <q-item-section>{{ $t(l.label) }}</q-item-section>
          </q-item>
        </q-list>
        <q-separator dark class="q-my-md q-mx-md" />
        <div class="text-overline text-faint q-px-lg">{{ $t('nav.worlds') }}</div>
        <q-list dense class="q-px-sm">
          <q-item v-for="w in PLAYABLE_WORLDS" :key="w.id" clickable v-ripple :to="{ name: 'world', params: { worldId: w.id } }" active-class="nav-active" class="nav-item">
            <q-item-section avatar><q-icon :name="w.icon" :style="{ color: w.color }" size="20px" /></q-item-section>
            <q-item-section>{{ $t(`worlds.${w.id}.name`) }}</q-item-section>
            <q-item-section side class="text-faint" style="font-size:.75rem">{{ progress.worldProgress(w.id).done }}/{{ w.chapters.length }}</q-item-section>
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
      </nav>
    </q-drawer>

    <SearchDialog v-model="searchOpen" />
    <CardDropDialog />
    <q-page-container>
      <router-view v-slot="{ Component, route }">
        <transition name="page" mode="out-in">
          <component :is="Component" :key="route.fullPath" />
        </transition>
      </router-view>
    </q-page-container>
  </q-layout>
</template>

<script setup>
import { useI18n } from 'vue-i18n'
import { useQuasar } from 'quasar'
import { useRouter } from 'vue-router'
import { setLocale } from 'boot/i18n'
import { useProgress } from 'stores/progress'
import { useSettings } from 'stores/settings'
import { useProfile } from 'stores/profile'
import { initSound, sfx } from 'src/composables/sound'
import { onMounted, ref, computed } from 'vue'
import StarField from 'components/ui/StarField.vue'
import UserAvatar from 'components/avatar/UserAvatar.vue'
import SearchDialog from 'components/ui/SearchDialog.vue'
import CardDropDialog from 'components/play/CardDropDialog.vue'
import { usePlay } from 'stores/play'
import { PLAYABLE_WORLDS, ALL_CHAPTERS } from 'src/data/worlds'

const { locale, t } = useI18n()
const $q = useQuasar()
const router = useRouter()
const progress = useProgress()
const settings = useSettings()
const profile = useProfile()
const searchOpen = ref(false)
const drawer = ref(false)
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
const links = [
  { name: 'cover', icon: 'home', label: 'nav.home' },
  { name: 'atlas', icon: 'map', label: 'nav.atlas' },
  { name: 'path', icon: 'route', label: 'nav.path' },
  { name: 'lab', icon: 'science', label: 'nav.lab' },
  { name: 'arcade', icon: 'sports_esports', label: 'play.arcade.title' },
  { name: 'album', icon: 'collections_bookmark', label: 'play.album.title' },
  { name: 'scientists', icon: 'school', label: 'sci.nav' },
  { name: 'shop', icon: 'storefront', label: 'nav.shop' },
  { name: 'formulas', icon: 'menu_book', label: 'nav.formulas', owned: 'formulas' },
  { name: 'profile', icon: 'person', label: 'nav.profile' }
]
let lastVol = 0.6
function toggleMute () { if (settings.volume > 0) { lastVol = settings.volume; settings.volume = 0 } else settings.volume = lastVol || 0.6 }
onMounted(() => initSound(settings))

function confirmReset () {
  $q.dialog({ title: t('nav.reset'), message: t('nav.resetConfirm'), cancel: { flat: true, label: t('ui.cancel') }, ok: { color: 'negative', label: t('ui.yes') }, dark: true })
    .onOk(() => { progress.reset(); profile.reset(); play.reset(); router.push({ name: 'cover' }) })
}
</script>

<style scoped>
.topbar { background: rgba(11, 13, 34, .72); backdrop-filter: blur(10px); border-bottom: 1px solid var(--line); }
.brand { color: var(--gold-hi); text-decoration: none; font-size: 1.2rem; }
.crystals { text-decoration: none; color: inherit; padding: 4px 12px; border-radius: 999px; background: rgba(245,196,81,.08); border: 1px solid rgba(245,196,81,.2); }
.lang { border: 1px solid rgba(255,255,255,.12); }
.logo { display: block; border-radius: 9px; filter: drop-shadow(0 0 8px rgba(245, 196, 81, .35)); transition: transform .4s var(--ease-spring, ease); }
.brand:hover .logo { transform: rotate(-12deg) scale(1.06); }
.streak { padding: 4px 10px; border-radius: 999px; background: rgba(255,138,61,.12); border: 1px solid rgba(255,138,61,.35); color: #ffd0a8; text-decoration: none; }
.streak.cold { filter: grayscale(1); opacity: .6; }
.fire { display: inline-block; animation: fire 1.2s ease-in-out infinite alternate; }
@keyframes fire { from { transform: scale(1) rotate(-4deg); } to { transform: scale(1.15) rotate(4deg); } }
.lvl { position: absolute; right: -4px; bottom: -4px; min-width: 16px; height: 16px; padding: 0 3px; border-radius: 8px; background: var(--gold); color: #141731; font-size: 10px; font-weight: 900; line-height: 16px; text-align: center; }
.side-nav { background: rgba(11, 13, 34, .82); backdrop-filter: blur(12px); border-right: 1px solid var(--line); }
.nav-item { border-radius: 12px; margin-bottom: 2px; color: var(--ink-soft); font-weight: 700; }
.q-list--dense .nav-item { font-size: .9rem; line-height: 1.2; }
.nav-item :deep(.q-item__section--avatar) { min-width: 40px; }
.nav-active { color: var(--gold-hi); background: rgba(245,196,81,.1); box-shadow: inset 3px 0 0 var(--gold); }
:deep(.q-page-container) { position: relative; z-index: 1; }
.page-enter-active, .page-leave-active { transition: opacity .35s, transform .35s var(--ease-out); }
.page-enter-from { opacity: 0; transform: translateY(14px); }
.page-leave-to { opacity: 0; transform: translateY(-8px); }
</style>
