<template>
  <div v-if="people.length" class="sci-strip row items-center no-wrap q-mb-md">
    <span class="lbl">{{ $t('sci.behind') }}</span>
    <div class="row no-wrap items-center q-gutter-sm list thin-scroll">
      <router-link v-for="s in people" :key="s.id" :to="{ name: 'scientists', query: { id: s.id } }" class="who" :class="{ locked: !play.sciUnlocked(s.id) }">
        <ScientistPortrait :s="s" :size="34" :alt="$t(`sci.people.${s.id}.name`)" :locked="!play.sciUnlocked(s.id)" />
        <span>{{ $t(`sci.people.${s.id}.name`) }}</span>
        <q-tooltip max-width="260px">{{ $t(`sci.people.${s.id}.known`) }}</q-tooltip>
      </router-link>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { SCIENTISTS } from 'src/data/scientists'
import ScientistPortrait from './ScientistPortrait.vue'
import { usePlay } from 'stores/play'
const play = usePlay()
const props = defineProps({ chapterId: { type: String, required: true } })
const people = computed(() => SCIENTISTS.filter(s => s.chapters.includes(props.chapterId)).slice(0, 4))
</script>

<style scoped>
.lbl { font-size: .78rem; text-transform: uppercase; letter-spacing: .08em; color: var(--ink-soft); margin-right: 10px; white-space: nowrap; }
.list { overflow-x: auto; padding: 2px; }
.who { display: inline-flex; align-items: center; gap: 6px; padding: 3px 12px 3px 3px; border-radius: 999px; border: 1px solid var(--line); background: rgba(255,255,255,.03); color: inherit; text-decoration: none; font-size: .88rem; white-space: nowrap; transition: border-color .15s; }
.who.locked { color: var(--ink-faint); border-style: dashed; }
.who:hover { border-color: var(--gold); }
</style>
