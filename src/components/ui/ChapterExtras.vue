<template>
  <div v-if="sensor || hasHome" class="column q-gutter-md">
    <router-link v-if="sensor" :to="{ name: 'sensors', query: { tab: sensor } }" class="glass x-card row no-wrap items-center">
      <span class="ico">📱</span>
      <div class="col q-ml-sm">
        <div class="text-overline text-accent">{{ $t('sens.kicker') }}</div>
        <div class="text-weight-bold">{{ $t('sens.title') }} · {{ $t(`sens.${sensor}`) }}</div>
      </div>
      <q-icon name="arrow_forward" />
    </router-link>
    <div v-if="hasHome" class="glass x-card">
      <div class="row items-center no-wrap q-mb-xs">
        <span class="ico">🏠</span>
        <div class="col q-ml-sm">
          <div class="text-overline text-gold">{{ $t('home.kicker') }}</div>
          <div class="text-weight-bold">{{ $t(`home.items.${homeKey}.t`) }} <q-badge v-if="adult" rounded color="orange-3" text-color="dark" class="q-ml-xs"><q-icon name="supervisor_account" size="14px" class="q-mr-xs" />{{ $t('home.adult') }}</q-badge></div>
        </div>
      </div>
      <div class="text-faint need"><b>{{ $t('home.need') }}:</b> {{ $t(`home.items.${homeKey}.need`) }}</div>
      <p class="q-mb-none q-mt-xs">{{ $t(`home.items.${homeKey}.d`) }}</p>
      <router-link :to="{ name: 'experiments', query: { ch: chapterId } }" class="more">{{ moreCount ? $t(moreCount === 1 ? 'home.more1' : 'home.more', { n: moreCount }) : $t('home.all') }} →</router-link>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { SENSOR_OF } from 'src/data/extras'

// Под основната идея: връзка към Сензорната лаборатория и опит, който детето може да направи вкъщи.
const props = defineProps({ chapterId: { type: String, required: true } })
const { tm, rt } = useI18n()
const sensor = computed(() => SENSOR_OF[props.chapterId] || null)
// всички опити към главата: основният (ключ = главата) и допълнителните (x_…, с поле ch)
const keys = computed(() => {
  const items = tm('home.items') || {}
  return Object.keys(items).filter(k => k === props.chapterId || (items[k]?.ch && rt(items[k].ch) === props.chapterId))
})
const homeKey = computed(() => keys.value[0])
const hasHome = computed(() => !!homeKey.value)
const moreCount = computed(() => keys.value.length - 1)
const adult = computed(() => hasHome.value && !!tm(`home.items.${homeKey.value}`).adult)
</script>

<style scoped>
.x-card { padding: 12px 16px; text-decoration: none; color: inherit; display: block; }
a.x-card { display: flex; transition: transform .15s; }
a.x-card:hover { transform: translateY(-2px); }
.ico { font-size: 1.6rem; line-height: 1; }
.need { font-size: .88rem; }
.more { font-size: .85rem; color: var(--gold-hi, #ffe7a3); text-decoration: none; display: inline-block; margin-top: 6px; }
</style>
