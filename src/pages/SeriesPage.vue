<template>
  <q-page>
    <div class="page-wrap" style="max-width: 1100px">
      <div class="text-overline text-gold"><q-icon name="auto_stories" class="q-mr-xs" />{{ $t('series.kicker') }}</div>
      <h2>{{ $t('series.title') }}</h2>
      <p class="text-soft q-mt-sm" style="max-width: 680px">{{ $t('series.intro') }}</p>
      <div class="row q-col-gutter-lg q-mt-md">
        <div v-for="b in SERIES" :key="b.id" class="col-12 col-sm-6 col-md-4">
          <a :href="b.url" target="_blank" rel="noopener" class="book glass column" :style="{ '--bc': b.color }" :aria-label="`${$t(`series.items.${b.id}.title`)}: ${$t('series.open')}`">
            <div class="cover"><SeriesCover :book="b" /></div>
            <div class="t font-title q-mt-md">{{ $t(`series.items.${b.id}.title`) }}</div>
            <div class="sub">{{ $t(`series.items.${b.id}.tagline`) }}</div>
            <p class="d col">{{ $t(`series.items.${b.id}.desc`) }}</p>
            <div class="row items-center q-gutter-sm">
              <span class="go">{{ $t('series.open') }} <q-icon name="open_in_new" size="16px" /></span>
              <span v-if="b.lang !== locale" class="lang">{{ $t('series.langNote') }}</span>
            </div>
          </a>
        </div>
      </div>
    </div>
  </q-page>
</template>

<script setup>
import { useI18n } from 'vue-i18n'
import { SERIES } from 'src/data/series'
import SeriesCover from 'components/ui/SeriesCover.vue'
const { locale } = useI18n()
</script>

<style scoped>
.book { height: 100%; padding: 18px; text-decoration: none; color: inherit; border: 1px solid color-mix(in srgb, var(--bc) 45%, transparent);
  background: radial-gradient(420px 220px at 50% 0%, color-mix(in srgb, var(--bc) 16%, transparent), transparent); transition: transform .2s, box-shadow .2s; }
.book:hover { transform: translateY(-3px); box-shadow: 0 14px 34px color-mix(in srgb, var(--bc) 28%, transparent); }
.book:focus-visible { outline: 2px solid var(--bc); outline-offset: 3px; }
.cover { width: 100%; aspect-ratio: 1; max-width: 220px; align-self: center; border-radius: 18px; box-shadow: 0 10px 26px rgba(0,0,0,.45); }
.t { font-size: 1.55rem; line-height: 1.15; color: #fff2e0; text-align: center; }
.sub { font-style: italic; color: var(--bc); font-weight: 700; margin-top: 4px; text-align: center; }
.d { font-size: .95rem; line-height: 1.55; color: var(--ink-soft); margin: 10px 0 14px; }
.go { display: inline-flex; align-items: center; gap: 4px; padding: 6px 16px; border-radius: 999px; background: var(--bc); color: #141731; font-weight: 800; font-size: .92rem; }
.lang { font-size: .8rem; color: var(--ink-faint); }
</style>
