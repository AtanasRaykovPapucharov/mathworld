<template>
  <q-toggle v-model="show" color="accent" icon="north_east" :label="$t(forces ? 'ux.vectors.forces' : 'ux.vectors.all')">
    <q-tooltip>{{ $t('ux.vectors.tip') }}</q-tooltip>
  </q-toggle>
</template>

<script setup>
import { useVectors } from 'src/composables/vectors'
defineProps({ forces: { type: Boolean, default: false } })
const show = useVectors()
</script>
