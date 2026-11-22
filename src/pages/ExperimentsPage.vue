<template>
  <q-page>
    <div class="page-wrap">
      <div class="text-overline text-gold">{{ $t('home.kicker') }}</div>
      <h2>{{ $t('home.title') }}</h2>
      <p class="text-soft q-mt-sm" style="max-width:720px">{{ $t('home.intro') }}</p>
      <div v-if="onlyCh" class="row items-center q-gutter-sm q-mb-sm">
        <q-chip removable color="primary" text-color="dark" icon="filter_alt" @remove="onlyCh = ''">{{ $t(`chapters.${onlyCh}.title`) }}</q-chip>
      </div>
      <div v-else class="wfilter row q-gutter-xs q-mb-md">
        <q-chip clickable :outline="world !== 'all'" color="primary" :text-color="world === 'all' ? 'dark' : 'primary'" icon="apps" @click="world = 'all'">{{ $t('home.filterAll') }} · {{ list.length }}</q-chip>
        <q-chip v-for="w in worlds" :key="w" clickable :outline="world !== w" :style="world === w ? { background: wcolor(w), color: '#141731' } : { color: wcolor(w), borderColor: wcolor(w) }" :icon="wicon(w)" @click="world = w">{{ $t(`worlds.${w}.name`) }} · {{ list.filter(e => e.worldId === w).length }}</q-chip>
      </div>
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
            <div class="row items-center no-wrap q-gutter-x-sm">
              <router-link :to="{ name: 'chapter', params: { worldId: e.worldId, chapterId: e.id } }" class="ch col">
                <q-icon name="arrow_forward" size="14px" /> {{ $t('home.toChapter') }}: {{ $t(`chapters.${e.id}.title`) }}
              </router-link>
              <q-icon v-if="doneKeys.has(e.key)" name="task_alt" color="positive" size="20px"><q-tooltip>{{ $t('nb.didIt') }}</q-tooltip></q-icon>
              <NoteButton v-if="un.isOpen('page', 'notebook')" kind="home" :src="e.key" flat dense :label="$t('nb.did')" class="did" />
            </div>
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
import { useNotebook } from 'stores/notebook'
import NoteButton from 'components/ui/NoteButton.vue'
import { useUnlocks } from 'src/composables/unlocks'
const un = useUnlocks()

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
const nb = useNotebook()
const doneKeys = computed(() => new Set(nb.entries.filter(e => e.kind === 'home').map(e => e.src)))
const worlds = computed(() => [...new Set(list.value.map(e => e.worldId))])
const wcolor = id => PLAYABLE_WORLDS.find(x => x.id === id)?.color || '#f5c451'
const wicon = id => PLAYABLE_WORLDS.find(x => x.id === id)?.icon || 'public'
const shown = computed(() => {
  if (onlyCh.value) return list.value.filter(e => e.id === onlyCh.value)
  return world.value === 'all' ? list.value : list.value.filter(e => e.worldId === world.value)
})
</script>

<style scoped>
.exp { height: 100%; padding: 16px; border-top: 3px solid var(--wc); }
.need { font-size: .88rem; }
.wfilter .q-chip { font-weight: 700; }
@media (max-width: 599px) { .wfilter { flex-wrap: nowrap; overflow-x: auto; scrollbar-width: none; overscroll-behavior-x: contain; padding-bottom: 2px; } .wfilter::-webkit-scrollbar { display: none; } .wfilter .q-chip { flex: none; } }
.did { font-size: .85rem; flex: none; }
.ch { font-size: .88rem; color: var(--gold-hi, #ffe7a3); text-decoration: none; }
</style>
