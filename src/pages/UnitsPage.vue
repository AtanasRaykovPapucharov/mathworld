<template>
  <q-page>
    <div class="page-wrap">
      <div class="q-mb-md">
        <div class="text-overline text-gold">{{ $t('un.overline') }}</div>
        <h2>{{ $t('un.title') }}</h2>
        <p class="text-soft q-mt-sm">{{ $t('un.intro') }}</p>
        <div class="row q-gutter-sm">
          <q-chip dense icon="style" outline color="primary">{{ $t('un.stats.learned', { n: units.learnedCount, m: CARD_TOTAL }) }}</q-chip>
          <q-chip dense icon="task_alt" outline color="positive">{{ $t('un.stats.solved', { n: units.solved }) }}</q-chip>
          <q-chip v-if="units.todayD" dense icon="diamond" outline color="accent">{{ $t('un.stats.today', { n: units.todayD }) }} / {{ DAY_CAP }}</q-chip>
        </div>
      </div>
      <q-tabs v-model="tab" dense no-caps align="left" active-color="primary" indicator-color="primary" class="q-mb-md text-grey-5" outside-arrows mobile-arrows>
        <q-tab name="ref" icon="menu_book" :label="$t('un.tabs.ref')" />
        <q-tab name="learn" icon="style" :label="$t('un.tabs.learn')" />
        <q-tab name="sims" icon="science" :label="$t('un.tabs.sims')" />
        <q-tab name="tasks" icon="calculate" :label="$t('un.tabs.tasks')" />
      </q-tabs>
      <UnitsRef v-if="tab === 'ref'" :focus="focus" />
      <UnitsLearn v-else-if="tab === 'learn'" />
      <div v-else-if="tab === 'sims'" class="sims-col">
        <PrefixLadderSim />
        <ChainSim />
        <ThermoScalesSim />
      </div>
      <UnitsTasks v-else />
    </div>
  </q-page>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import UnitsRef from 'components/units/UnitsRef.vue'
import UnitsLearn from 'components/units/UnitsLearn.vue'
import UnitsTasks from 'components/units/UnitsTasks.vue'
import PrefixLadderSim from 'components/units/PrefixLadderSim.vue'
import ChainSim from 'components/units/ChainSim.vue'
import ThermoScalesSim from 'components/units/ThermoScalesSim.vue'
import { useUnits, DAY_CAP } from 'stores/units'
import { CARD_TOTAL } from 'src/data/unitCards'

const route = useRoute(); const router = useRouter()
const units = useUnits()
const TABS = ['ref', 'learn', 'sims', 'tasks']
const tab = ref(TABS.includes(route.query.tab) ? route.query.tab : 'ref')
const focus = computed(() => String(route.query.q || ''))
watch(tab, v => { if (route.query.tab !== v) router.replace({ query: { ...route.query, tab: v, q: v === 'ref' ? route.query.q : undefined } }) })
watch(() => route.query.tab, v => { if (TABS.includes(v)) tab.value = v })
</script>

<style scoped>
.sims-col { display: flex; flex-direction: column; gap: 24px; min-width: 0; }
.sims-col > * { min-width: 0; }
</style>
