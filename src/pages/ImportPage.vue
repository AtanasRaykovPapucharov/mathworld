<template>
  <q-page>
    <div class="page-wrap" style="max-width: 640px">
      <div class="glass q-pa-xl text-center">
        <q-icon name="sync_alt" size="48px" color="accent" />
        <h3 class="q-mt-md">{{ $t('xfer.importTitle') }}</h3>
        <q-spinner v-if="state === 'load'" color="accent" size="32px" class="q-mt-md" />
        <template v-else-if="state === 'ready'">
          <p class="text-soft q-mt-sm">{{ $t('xfer.confirm', { n: info.crystals, xp: info.xp, name: info.name || '-' }) }}</p>
          <div class="row q-gutter-sm justify-center q-mt-md">
            <q-btn unelevated rounded no-caps color="accent" text-color="dark" icon="download_done" :label="$t('xfer.apply')" @click="doApply" />
            <q-btn flat rounded no-caps color="grey-5" :label="$t('ui.cancel')" :to="{ name: 'cover' }" />
          </div>
        </template>
        <p v-else class="text-soft q-mt-sm">{{ $t('xfer.bad') }}</p>
      </div>
    </div>
  </q-page>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { decode, apply, summary } from 'src/composables/transfer'
const route = useRoute()
const state = ref('load'); const info = ref({}); let pack = null
onMounted(async () => {
  try { pack = await decode(String(route.query.d || '')); info.value = summary(pack); state.value = 'ready' } catch { state.value = 'bad' }
})
function doApply () { try { apply(pack); location.hash = '#/profile'; location.reload() } catch { state.value = 'bad' } }
</script>
