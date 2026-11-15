<template>
  <q-layout view="hHh lpR fFf">
    <StarField />
    <q-header class="topbar">
      <q-toolbar class="q-px-md">
        <router-link :to="{ name: progress.prologueSeen ? 'atlas' : 'cover' }" class="brand row items-center no-wrap">
          <NulaOrb :size="34" still />
          <span class="font-title q-ml-sm gt-xs">{{ $t('app.title') }}</span>
        </router-link>
        <q-space />

        <q-btn flat round dense icon="search" class="q-mr-xs" @click="searchOpen = true"><q-tooltip>{{ $t('search.title') }} (Ctrl+K)</q-tooltip></q-btn>
        <q-btn flat no-caps rounded class="q-mr-xs" :to="{ name: 'cover' }" icon="home" :label="$q.screen.gt.sm ? $t('nav.home') : ''" />
        <q-btn flat no-caps rounded class="q-mr-xs" :to="{ name: 'atlas' }" icon="map" :label="$q.screen.gt.sm ? $t('nav.atlas') : ''" />
        <q-btn flat no-caps rounded class="q-mr-xs" :to="{ name: 'path' }" icon="route" :label="$q.screen.gt.sm ? $t('nav.path') : ''" />
        <q-btn flat no-caps rounded class="q-mr-sm" :to="{ name: 'lab' }" icon="science" :label="$q.screen.gt.sm ? $t('nav.lab') : ''" />

        <q-btn flat no-caps rounded class="q-mr-xs" :to="{ name: 'shop' }" icon="storefront" :label="$q.screen.gt.md ? $t('nav.shop') : ''" />
        <router-link :to="{ name: 'shop' }" class="crystals row items-center no-wrap q-mr-sm">
          <q-icon name="diamond" color="accent" size="20px" />
          <span class="q-ml-xs text-weight-bold">{{ profile.diamonds }}</span>
          <q-tooltip>{{ $t('nav.diamonds') }} · {{ $t('nav.crystals') }}: {{ progress.crystals }}/{{ progress.totalCrystals }}</q-tooltip>
        </router-link>
        <q-btn flat round dense :to="{ name: 'profile' }" class="q-mr-sm">
          <NulaOrb :size="30" still />
          <q-tooltip>{{ $t('nav.profile') }}</q-tooltip>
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

    <SearchDialog v-model="searchOpen" />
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
import { onMounted, ref } from 'vue'
import StarField from 'components/ui/StarField.vue'
import NulaOrb from 'components/ui/NulaOrb.vue'
import SearchDialog from 'components/ui/SearchDialog.vue'

const { locale, t } = useI18n()
const $q = useQuasar()
const router = useRouter()
const progress = useProgress()
const settings = useSettings()
const profile = useProfile()
const searchOpen = ref(false)
let lastVol = 0.6
function toggleMute () { if (settings.volume > 0) { lastVol = settings.volume; settings.volume = 0 } else settings.volume = lastVol || 0.6 }
onMounted(() => initSound(settings))

function confirmReset () {
  $q.dialog({ title: t('nav.reset'), message: t('nav.resetConfirm'), cancel: { flat: true, label: t('ui.cancel') }, ok: { color: 'negative', label: t('ui.yes') }, dark: true })
    .onOk(() => { progress.reset(); profile.reset(); router.push({ name: 'cover' }) })
}
</script>

<style scoped>
.topbar { background: rgba(11, 13, 34, .72); backdrop-filter: blur(10px); border-bottom: 1px solid var(--line); }
.brand { color: var(--gold-hi); text-decoration: none; font-size: 1.2rem; }
.crystals { text-decoration: none; color: inherit; padding: 4px 12px; border-radius: 999px; background: rgba(245,196,81,.08); border: 1px solid rgba(245,196,81,.2); }
.lang { border: 1px solid rgba(255,255,255,.12); }
:deep(.q-page-container) { position: relative; z-index: 1; }
.page-enter-active, .page-leave-active { transition: opacity .35s, transform .35s var(--ease-out); }
.page-enter-from { opacity: 0; transform: translateY(14px); }
.page-leave-to { opacity: 0; transform: translateY(-8px); }
</style>
