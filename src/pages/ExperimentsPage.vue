<template>
  <q-page>
    <div class="page-wrap">
      <div class="text-overline text-gold">{{ $t('home.kicker') }}</div>
      <h2>{{ $t('home.title') }}</h2>
      <p class="text-soft q-mt-sm" style="max-width:720px">{{ $t('home.intro') }}</p>
      <q-btn-toggle v-model="world" rounded unelevated no-caps toggle-color="primary" toggle-text-color="dark" color="grey-10" text-color="grey-4" class="q-mb-md"
        :options="[{ label: $t('home.filterAll'), value: 'all' }, ...worlds.map(w => ({ label: $t(`worlds.${w}.name`), value: w }))]" />
      <div class="row q-col-gutter-md">
        <div v-for="e in shown" :key="e.id" class="col-12 col-sm-6 col-lg-4">
          <div class="glass exp column" :style="{ '--wc': e.color }">
            <div class="row items-center no-wrap q-mb-xs">
              <q-icon :name="e.icon" size="22px" :style="{ color: e.color }" class="q-mr-sm" />
              <div class="text-weight-bold col">{{ $t(`home.items.${e.id}.t`) }}</div>
              <q-badge v-if="e.adult" rounded color="orange-3" text-color="dark" :label="'🧑‍🔬 ' + $t('home.adult')" />
            </div>
            <div class="text-faint need"><b>{{ $t('home.need') }}:</b> {{ $t(`home.items.${e.id}.need`) }}</div>
            <p class="q-mt-sm col">{{ $t(`home.items.${e.id}.d`) }}</p>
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
import { ALL_CHAPTERS, PLAYABLE_WORLDS } from 'src/data/worlds'

// Всички опити „Опитай вкъщи“, подредени по светове. Текстовете са в i18n (home.items.<глава>).
const { tm } = useI18n()
const world = ref('all')
const list = computed(() => {
  const items = tm('home.items')
  return ALL_CHAPTERS.filter(c => items[c.id]).map(c => {
    const w = PLAYABLE_WORLDS.find(x => x.id === c.worldId)
    return { id: c.id, worldId: c.worldId, icon: c.icon, color: w?.color || '#f5c451', adult: !!items[c.id].adult }
  })
})
const worlds = computed(() => [...new Set(list.value.map(e => e.worldId))])
const shown = computed(() => (world.value === 'all' ? list.value : list.value.filter(e => e.worldId === world.value)))
</script>

<style scoped>
.exp { height: 100%; padding: 16px; border-top: 3px solid var(--wc); }
.need { font-size: .88rem; }
.ch { font-size: .88rem; color: var(--gold-hi, #ffe7a3); text-decoration: none; }
</style>
