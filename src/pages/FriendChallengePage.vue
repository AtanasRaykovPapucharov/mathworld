<template>
  <q-page>
    <div class="page-wrap" style="max-width: 820px">
      <div v-if="!chapter" class="glass q-pa-xl text-center">
        <q-icon name="link_off" size="40px" color="grey-5" />
        <p class="q-mt-md text-soft">{{ $t('friend.bad') }}</p>
        <q-btn unelevated rounded no-caps color="primary" text-color="dark" icon="map" :label="$t('nav.atlas')" :to="{ name: 'atlas' }" />
      </div>
      <template v-else>
        <div class="text-overline" :style="{ color: world.color }">{{ $t('friend.kicker') }} · {{ $t(`worlds.${world.id}.name`) }} · {{ $t('ui.grade', { n: chapter.grade }) }}</div>
        <h2>{{ from ? $t('friend.from', { name: from }) : $t('friend.anon') }}</h2>
        <p class="text-soft q-mt-sm">{{ $t('friend.sub', { title: $t(`chapters.${chapter.id}.title`) }) }}</p>
        <ChallengeCard v-if="!result" :key="chapter.id + dice.join()" :chapter-id="chapter.id" :fixed-dice="dice" no-share @solved="onSolved" />
        <div v-else class="glass q-pa-xl column items-center text-center">
          <div class="stars"><q-icon v-for="s in 3" :key="s" name="star" size="42px" :color="s <= result.stars ? 'primary' : 'grey-8'" /></div>
          <h3 class="q-mt-sm">{{ $t('friend.done') }}</h3>
          <p class="text-soft">{{ $t(result.stars === 3 ? 'friend.perfect' : 'friend.ok') }}</p>
          <div class="row q-gutter-sm justify-center q-mt-md">
            <ShareChallenge :chapter-id="chapter.id" :dice="dice" :label="$t('friend.back')" />
            <q-btn outline rounded no-caps color="grey-4" icon="auto_stories" :label="$t('friend.open')" :to="{ name: 'chapter', params: { worldId: world.id, chapterId: chapter.id } }" />
            <q-btn flat rounded no-caps color="grey-5" icon="map" :label="$t('nav.atlas')" :to="{ name: 'atlas' }" />
          </div>
        </div>
        <KeyIdea v-if="result" class="q-mt-lg" :derive="chapter.id" :title="$t(`chapters.${chapter.id}.idea.title`)" :text="$t(`chapters.${chapter.id}.idea.text`)" :formula="$t(`chapters.${chapter.id}.idea.formula`)" :chem="world.id === 'chemistry'" />
      </template>
    </div>
  </q-page>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import { ALL_CHAPTERS, getWorld } from 'src/data/worlds'
import { usePlay } from 'stores/play'
import ChallengeCard from 'components/ui/ChallengeCard.vue'
import ShareChallenge from 'components/ui/ShareChallenge.vue'
import KeyIdea from 'components/ui/KeyIdea.vue'

// Задача, изпратена от приятел: /c/<глава>?d=3,5&n=Име. Числата са същите, без хвърляне на зарове.
const route = useRoute(); const play = usePlay()
const chapter = computed(() => ALL_CHAPTERS.find(c => c.id === route.params.chapterId))
const world = computed(() => chapter.value && getWorld(chapter.value.worldId))
const dice = computed(() => {
  const d = String(route.query.d || '').split(',').map(Number)
  return d.length === 2 && d.every(x => Number.isInteger(x) && x >= 1 && x <= 6) ? d : [3, 4]
})
const from = computed(() => String(route.query.n || '').replace(/[<>]/g, '').slice(0, 24))
const result = ref(null)
function onSolved ({ stars }) { result.value = { stars }; play.gain(5 + stars, 10) }
</script>

<style scoped>
.stars { display: flex; gap: 4px; }
</style>
