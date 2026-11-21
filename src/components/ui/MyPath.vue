<template>
  <!-- „Моят път“: бутон горе вдясно, който отваря диалог „Откъде идваш / Къде си / Накъде отиваш“ -->
  <q-btn v-if="!noButton" v-bind="$attrs" outline rounded no-caps icon="route" class="my-path-btn" :style="{ color }" :aria-label="$t('chapter.route')" @click="open">
    <span class="gt-xs q-ml-xs">{{ $t('chapter.route') }}</span>
    <q-tooltip class="lt-sm">{{ $t('chapter.route') }}</q-tooltip>
  </q-btn>
  <q-dialog v-model="shown" transition-show="scale" transition-hide="scale">
    <q-card class="glass my-path-dialog" :style="{ '--wc': color }">
      <q-card-section class="row items-center no-wrap q-pb-none">
        <q-icon name="route" size="22px" class="q-mr-sm" :style="{ color }" />
        <div class="text-h6 text-weight-bold col">{{ $t('chapter.route') }}</div>
        <q-btn flat round dense icon="close" :aria-label="$t('chapter.close')" v-close-popup />
      </q-card-section>
      <q-card-section><slot /></q-card-section>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { ref } from 'vue'
defineOptions({ inheritAttrs: false })
defineProps({ color: { type: String, default: '#f5c451' }, noButton: Boolean })
const shown = ref(false)
function open () { shown.value = true }
function close () { shown.value = false }
defineExpose({ open, close })
</script>

<style scoped>
.my-path-btn { flex: none; }
.my-path-dialog { width: min(760px, 94vw); max-width: 94vw; background: #1b1f48; }
</style>
