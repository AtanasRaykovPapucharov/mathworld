<template>
  <div v-if="list.length" class="missions glass q-pa-md">
    <div class="row items-center q-mb-sm">
      <q-icon name="flag" color="positive" size="22px" class="q-mr-sm" />
      <div class="text-overline text-positive">{{ $t('play.missionsTitle') }}</div>
      <q-space />
      <span class="text-faint">{{ doneCount }}/{{ list.length }}</span>
    </div>
    <div v-for="m in list" :key="m.id" class="m row no-wrap items-start" :class="{ done: !!play.missions[m.id] }">
      <q-icon :name="play.missions[m.id] ? 'check_circle' : 'radio_button_unchecked'" size="20px" :color="play.missions[m.id] ? 'positive' : 'grey-6'" class="q-mr-sm" />
      <span class="col">{{ $t('play.missions.' + m.id) }}</span>
      <span class="rw">+{{ MISSION_REWARD }} 💎</span>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { MISSIONS, MISSION_REWARD } from 'src/data/missions'
import { usePlay } from 'stores/play'

/* Мисиите на една симулация — изпълняват се, докато играеш с нея. */
const props = defineProps({ sim: { type: String, required: true } })
const play = usePlay()
const list = computed(() => MISSIONS[props.sim] || [])
const doneCount = computed(() => list.value.filter(m => play.missions[m.id]).length)
</script>

<style scoped>
.missions { border: 1px solid rgba(91,227,155,.3); }
.m { padding: 6px 4px; border-radius: 8px; line-height: 1.35; }
.m.done span.col { color: var(--ink-faint); text-decoration: line-through; }
.rw { font-size: .8rem; color: var(--ink-soft); white-space: nowrap; margin-left: 6px; }
</style>
