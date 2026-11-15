<template>
  <q-page>
    <div class="page-wrap">
      <div class="q-mb-lg">
        <div class="text-overline text-accent">{{ $t('lab.kicker') }}</div>
        <h2>{{ $t('lab.title') }}</h2>
        <p class="text-soft q-mt-sm" style="max-width:680px">{{ $t('lab.intro') }}</p>
      </div>
      <div class="row q-col-gutter-lg">
        <div class="col-12 col-md-3">
          <div v-for="w in PLAYABLE_WORLDS" :key="w.id" class="q-mb-md">
            <div class="text-overline" :style="{ color: w.color }">{{ $t(`worlds.${w.id}.name`) }}</div>
            <q-list dense>
              <q-item v-for="c in w.chapters" :key="c.id" clickable v-ripple :active="current.id === c.id" active-class="active-sim" class="rounded-borders" @click="select(c, w)">
                <q-item-section avatar><q-icon :name="c.icon" :style="{ color: w.color }" /></q-item-section>
                <q-item-section>{{ $t(`chapters.${c.id}.idea.title`) }}</q-item-section>
                <q-item-section side class="text-faint" style="font-size:.75rem">{{ c.grade }}</q-item-section>
              </q-item>
            </q-list>
          </div>
        </div>
        <div class="col-12 col-md-9">
          <transition name="fade" mode="out-in">
            <div :key="current.id">
              <component :is="SIMS[current.sim]" />
              <KeyIdea class="q-mt-lg" :title="$t(`chapters.${current.id}.idea.title`)" :text="$t(`chapters.${current.id}.idea.text`)" :formula="$t(`chapters.${current.id}.idea.formula`)" />
            </div>
          </transition>
        </div>
      </div>
    </div>
  </q-page>
</template>

<script setup>
import { ref } from 'vue'
import { PLAYABLE_WORLDS } from 'src/data/worlds'
import { SIMS } from 'src/data/sims'
import KeyIdea from 'components/ui/KeyIdea.vue'

const current = ref(PLAYABLE_WORLDS.flatMap(w => w.chapters).find(c => c.id === 'goldberg'))
function select (c) { current.value = c; window.scrollTo({ top: 0, behavior: 'smooth' }) }
</script>

<style scoped>
.active-sim { background: rgba(245,196,81,.1); color: var(--gold-hi); }
</style>
