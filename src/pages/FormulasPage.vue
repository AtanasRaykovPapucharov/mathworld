<template>
  <q-page>
    <div class="page-wrap">
      <div class="q-mb-lg">
        <div class="text-overline text-gold">{{ $t('shop.items.formulas.name') }}</div>
        <h2>{{ $t('formulas.title') }}</h2>
        <p class="text-soft q-mt-sm">{{ $t('formulas.intro') }}</p>
      </div>
      <div v-if="!profile.has('formulas')" class="glass q-pa-xl text-center">
        <q-icon name="lock" size="40px" color="grey-6" />
        <p class="q-mt-md text-soft">{{ $t('formulas.locked') }}</p>
        <q-btn unelevated rounded no-caps color="accent" text-color="dark" icon="storefront" :label="$t('nav.shop')" :to="{ name: 'shop' }" />
      </div>
      <template v-else>
        <section v-for="w in PLAYABLE_WORLDS" :key="w.id" class="q-mb-lg">
          <h3 class="q-mb-sm" :style="{ color: w.color }">{{ $t(`worlds.${w.id}.name`) }}</h3>
          <div class="row q-col-gutter-sm">
            <div v-for="c in w.chapters" :key="c.id" class="col-12 col-sm-6 col-md-4">
              <router-link :to="{ name: 'chapter', params: { worldId: w.id, chapterId: c.id } }" class="fcard glass column" :style="{ '--wc': w.color }">
                <span class="ft">{{ $t(`chapters.${c.id}.idea.title`) }} <span class="text-faint">· {{ $t('ui.grade', { n: c.grade }) }}</span></span>
                <MathFormula class="fx" :text="$t(`chapters.${c.id}.idea.formula`)" :chem="w.id === 'chemistry' || undefined" />
              </router-link>
            </div>
          </div>
        </section>
      </template>
    </div>
  </q-page>
</template>

<script setup>
import MathFormula from 'components/ui/MathFormula.vue'
import { PLAYABLE_WORLDS } from 'src/data/worlds'
import { useProfile } from 'stores/profile'
const profile = useProfile()
</script>

<style scoped>
.fcard { padding: 12px 14px; text-decoration: none; color: var(--ink); height: 100%; border-left: 3px solid var(--wc); transition: transform .2s; }
.fcard:hover { transform: translateY(-2px); }
.ft { font-size: .85rem; font-weight: 800; }
.fx { font-size: 1.15rem; white-space: normal; margin-top: 4px; }
</style>
