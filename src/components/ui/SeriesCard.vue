<template>
  <section class="series" :class="{ compact }">
    <div class="text-overline text-gold q-mb-sm"><q-icon name="auto_stories" class="q-mr-xs" />{{ $t('series.kicker') }}</div>
    <a v-for="b in books" :key="b.id" :href="b.url" target="_blank" rel="noopener" class="book glass" :style="{ '--bc': b.color }"
      :aria-label="`${$t(`series.items.${b.id}.title`)}: ${$t('series.open')}`">
      <div class="cover"><SeriesCover :book="b" /></div>
      <div class="col txt">
        <div class="t font-title">{{ $t(`series.items.${b.id}.title`) }}</div>
        <div class="sub">{{ $t(`series.items.${b.id}.tagline`) }}</div>
        <p class="d q-mb-xs">{{ $t(`series.items.${b.id}.desc`) }}</p>
        <div class="row items-center q-gutter-sm">
          <span class="go">{{ $t('series.open') }} <q-icon name="open_in_new" size="16px" /></span>
          <span v-if="b.lang !== locale" class="lang">{{ $t('series.langNote') }}</span>
        </div>
      </div>
    </a>
  </section>
</template>

<script setup>
import { useI18n } from 'vue-i18n'
import { computed } from 'vue'
import { SERIES } from 'src/data/series'
import SeriesCover from './SeriesCover.vue'
// ids: кои книги да се покажат (по подразбиране всички)
const props = defineProps({ compact: Boolean, ids: { type: Array, default: null } })
const books = computed(() => (props.ids ? SERIES.filter(b => props.ids.includes(b.id)) : SERIES))
const { locale } = useI18n()
</script>

<style scoped>
.series { width: 100%; max-width: 720px; margin-inline: auto; text-align: left; }
.book { display: flex; gap: 16px; align-items: center; padding: 14px; text-decoration: none; color: inherit; border: 1px solid color-mix(in srgb, var(--bc) 45%, transparent);
  background: radial-gradient(500px 140px at 0% 50%, color-mix(in srgb, var(--bc) 14%, transparent), transparent); transition: transform .2s, box-shadow .2s; }
.book:hover { transform: translateY(-2px); box-shadow: 0 10px 30px color-mix(in srgb, var(--bc) 25%, transparent); }
.book:focus-visible { outline: 2px solid var(--bc); outline-offset: 3px; }
.cover { width: 104px; height: 104px; flex: none; border-radius: 18px; box-shadow: 0 6px 18px rgba(0,0,0,.4); }
.book + .book { margin-top: 12px; }
.txt { min-width: 0; }
.t { font-size: 1.45rem; line-height: 1.15; color: #ffe2c6; }
.sub { font-style: italic; color: var(--bc); font-weight: 700; margin-top: 2px; }
.d { font-size: .95rem; line-height: 1.5; color: var(--ink-soft); margin-top: 6px; }
.go { display: inline-flex; align-items: center; gap: 4px; padding: 4px 14px; border-radius: 999px; background: var(--bc); color: #141731; font-weight: 800; font-size: .9rem; }
.lang { font-size: .8rem; color: var(--ink-faint); }
.compact .cover { width: 80px; height: 80px; }
.compact .t { font-size: 1.2rem; }
@media (max-width: 599px) {
  .book { align-items: flex-start; gap: 12px; }
  .cover { width: 72px; height: 72px; border-radius: 14px; }
  .t { font-size: 1.2rem; }
}
</style>
