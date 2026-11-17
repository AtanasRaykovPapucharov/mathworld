<template>
  <section class="series" :class="{ compact }">
    <div class="text-overline text-gold q-mb-sm"><q-icon name="auto_stories" class="q-mr-xs" />{{ $t('series.kicker') }}</div>
    <a v-for="b in SERIES" :key="b.id" :href="b.url" target="_blank" rel="noopener" class="book glass" :style="{ '--bc': b.color }"
      :aria-label="`${$t(`series.items.${b.id}.title`)}: ${$t('series.open')}`">
      <!-- корица: китара под звездите (оригинална рисунка) -->
      <svg viewBox="0 0 120 120" class="cover" aria-hidden="true">
        <defs>
          <radialGradient :id="`sky-${b.id}`" cx="50%" cy="30%" r="80%"><stop offset="0" stop-color="#2b2f6e" /><stop offset="1" stop-color="#11143a" /></radialGradient>
          <linearGradient :id="`wood-${b.id}`" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#ffc48a" /><stop offset="1" stop-color="#d9762f" /></linearGradient>
        </defs>
        <rect width="120" height="120" rx="18" :fill="`url(#sky-${b.id})`" />
        <g fill="#fff6d5">
          <circle cx="18" cy="20" r="1.6" /><circle cx="40" cy="12" r="1" /><circle cx="98" cy="18" r="1.8" /><circle cx="84" cy="34" r="1" />
          <circle cx="24" cy="48" r="1" /><circle cx="104" cy="58" r="1.2" /><path d="M70 14 l2 5 l5 2 l-5 2 l-2 5 l-2 -5 l-5 -2 l5 -2 z" class="twinkle" />
        </g>
        <g transform="rotate(-28 60 70)">
          <rect x="56" y="14" width="8" height="52" rx="2" fill="#6b3f1f" />
          <rect x="54" y="8" width="12" height="12" rx="3" fill="#4a2a14" />
          <circle cx="60" cy="74" r="16" :fill="`url(#wood-${b.id})`" />
          <circle cx="60" cy="94" r="20" :fill="`url(#wood-${b.id})`" />
          <circle cx="60" cy="82" r="6" fill="#3a1f0d" />
          <rect x="52" y="98" width="16" height="4" rx="1.5" fill="#4a2a14" />
          <g stroke="#fff3df" stroke-width=".6" opacity=".85"><line x1="58" y1="10" x2="58" y2="100" /><line x1="60" y1="10" x2="60" y2="100" /><line x1="62" y1="10" x2="62" y2="100" /></g>
        </g>
      </svg>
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
import { SERIES } from 'src/data/series'
defineProps({ compact: Boolean })
const { locale } = useI18n()
</script>

<style scoped>
.series { width: 100%; max-width: 720px; margin-inline: auto; text-align: left; }
.book { display: flex; gap: 16px; align-items: center; padding: 14px; text-decoration: none; color: inherit; border: 1px solid color-mix(in srgb, var(--bc) 45%, transparent);
  background: radial-gradient(500px 140px at 0% 50%, color-mix(in srgb, var(--bc) 14%, transparent), transparent); transition: transform .2s, box-shadow .2s; }
.book:hover { transform: translateY(-2px); box-shadow: 0 10px 30px color-mix(in srgb, var(--bc) 25%, transparent); }
.book:focus-visible { outline: 2px solid var(--bc); outline-offset: 3px; }
.cover { width: 104px; height: 104px; flex: none; border-radius: 18px; box-shadow: 0 6px 18px rgba(0,0,0,.4); }
.txt { min-width: 0; }
.t { font-size: 1.45rem; line-height: 1.15; color: #ffe2c6; }
.sub { font-style: italic; color: var(--bc); font-weight: 700; margin-top: 2px; }
.d { font-size: .95rem; line-height: 1.5; color: var(--ink-soft); margin-top: 6px; }
.go { display: inline-flex; align-items: center; gap: 4px; padding: 4px 14px; border-radius: 999px; background: var(--bc); color: #141731; font-weight: 800; font-size: .9rem; }
.lang { font-size: .8rem; color: var(--ink-faint); }
.compact .cover { width: 80px; height: 80px; }
.compact .t { font-size: 1.2rem; }
.twinkle { animation: tw 2.4s ease-in-out infinite; transform-origin: 70px 21px; }
@keyframes tw { 50% { opacity: .35; transform: scale(.7); } }
@media (max-width: 599px) {
  .book { align-items: flex-start; gap: 12px; }
  .cover { width: 72px; height: 72px; border-radius: 14px; }
  .t { font-size: 1.2rem; }
}
</style>
