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
          <div class="text-weight-bold">{{ $t(`home.items.${chapterId}.t`) }} <span v-if="adult" :title="$t('home.adult')">🧑‍🔬</span></div>
        </div>
      </div>
      <div class="text-faint need"><b>{{ $t('home.need') }}:</b> {{ $t(`home.items.${chapterId}.need`) }}</div>
      <p class="q-mb-none q-mt-xs">{{ $t(`home.items.${chapterId}.d`) }}</p>
      <router-link :to="{ name: 'experiments' }" class="more">{{ $t('home.all') }} →</router-link>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { SENSOR_OF } from 'src/data/extras'

// Под основната идея: връзка към Сензорната лаборатория и опит, който детето може да направи вкъщи.
const props = defineProps({ chapterId: { type: String, required: true } })
const { te, tm } = useI18n()
const sensor = computed(() => SENSOR_OF[props.chapterId] || null)
const hasHome = computed(() => te(`home.items.${props.chapterId}.t`))
const adult = computed(() => hasHome.value && !!tm(`home.items.${props.chapterId}`).adult)
</script>

<style scoped>
.x-card { padding: 12px 16px; text-decoration: none; color: inherit; display: block; }
a.x-card { display: flex; transition: transform .15s; }
a.x-card:hover { transform: translateY(-2px); }
.ico { font-size: 1.6rem; line-height: 1; }
.need { font-size: .88rem; }
.more { font-size: .85rem; color: var(--gold-hi, #ffe7a3); text-decoration: none; display: inline-block; margin-top: 6px; }
</style>
