<template>
  <q-page>
    <div class="page-wrap">
      <div class="text-overline text-gold">{{ $t('home.kicker') }}</div>
      <h2>{{ $t('home.title') }}</h2>
      <p class="text-soft q-mt-sm" style="max-width:720px">{{ $t('home.intro') }}</p>
      <div v-if="onlyCh" class="row items-center q-gutter-sm q-mb-sm">
        <q-chip removable color="primary" text-color="dark" icon="filter_alt" @remove="onlyCh = ''">{{ $t(`chapters.${onlyCh}.title`) }}</q-chip>
      </div>
      <q-btn-toggle v-else v-model="world" rounded unelevated no-caps toggle-color="primary" toggle-text-color="dark" color="grey-10" text-color="grey-4" class="q-mb-md"
        :options="[{ label: $t('home.filterAll') + ` (${list.length})`, value: 'all' }, ...worlds.map(w => ({ label: `${$t(`worlds.${w}.name`)} (${list.filter(e => e.worldId === w).length})`, value: w }))]" />
      <div class="row q-col-gutter-md">
        <div v-for="e in shown" :key="e.key" class="col-12 col-sm-6 col-lg-4">
          <div class="glass exp column" :style="{ '--wc': e.color }">
            <div class="row items-center no-wrap q-mb-xs">
              <q-icon :name="e.icon" size="22px" :style="{ color: e.color }" class="q-mr-sm" />
              <div class="text-weight-bold col">{{ $t(`home.items.${e.key}.t`) }}</div>
              <q-badge v-if="e.adult" rounded color="orange-3" text-color="dark" class="adult-badge"><q-icon name="supervisor_account" size="15px" class="q-mr-xs" />{{ $t('home.adult') }}</q-badge>
            </div>
            <div class="text-faint need"><b>{{ $t('home.need') }}:</b> {{ $t(`home.items.${e.key}.need`) }}</div>
            <p class="q-mt-sm col">{{ $t(`home.items.${e.key}.d`) }}</p>
            <router-link :to="{ name: 'chapter', params: { worldId: e.worldId, chapterId: e.id } }" class="ch">
              <q-icon name="arrow_forward" size="14px" /> {{ $t('home.toChapter') }}: {{ $t(`chapters.${e.id}.title`) }}
            </router-link>
          </div>
        </div>
      </div>
    </div>
  </q-page>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'
import { ALL_CHAPTERS, PLAYABLE_WORLDS } from 'src/data/worlds'

// Всички опити „Опитай вкъщи“, подредени по светове. Текстовете са в i18n (home.items.<глава>).
const { tm, rt } = useI18n(); const route = useRoute()
const world = ref('all')
// опитите: основният на главата (ключ = главата) и допълнителните (x_…, главата е в полето ch)
const list = computed(() => {
  const items = tm('home.items')
  const order = Object.fromEntries(ALL_CHAPTERS.map((c, i) => [c.id, i]))
  return Object.keys(items).map(k => {
    const chId = items[k].ch ? rt(items[k].ch) : k
    const c = ALL_CHAPTERS.find(x => x.id === chId); if (!c) return null
    const w = PLAYABLE_WORLDS.find(x => x.id === c.worldId)
    return { key: k, id: c.id, worldId: c.worldId, icon: c.icon, color: w?.color || '#f5c451', adult: !!items[k].adult, o: order[c.id] + (k === c.id ? 0 : 0.5) }
  }).filter(Boolean).sort((a, b) => a.o - b.o)
})
const onlyCh = ref(route.query.ch || '')
const worlds = computed(() => [...new Set(list.value.map(e => e.worldId))])
const shown = computed(() => {
  if (onlyCh.value) return list.value.filter(e => e.id === onlyCh.value)
  return world.value === 'all' ? list.value : list.value.filter(e => e.worldId === world.value)
})
</script>

<style scoped>
.exp { height: 100%; padding: 16px; border-top: 3px solid var(--wc); }
.need { font-size: .88rem; }
.ch { font-size: .88rem; color: var(--gold-hi, #ffe7a3); text-decoration: none; }
</style>
