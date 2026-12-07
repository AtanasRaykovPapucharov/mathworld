<template>
  <div v-if="!ok" class="no3d"><q-icon name="error_outline" class="q-mr-sm" />{{ $t('s3d.noWebgl') }}</div>
  <div v-else class="help3d"><q-icon :name="touch ? 'pinch' : 'threed_rotation'" size="16px" class="q-mr-xs" />{{ touch ? $t('s3d.touch') : $t('s3d.mouse') }}</div>
</template>
<script setup>
defineProps({ ok: Boolean, touch: Boolean })
</script>
<style scoped>
.help3d { font-size: .8rem; color: var(--ink-faint); text-align: center; padding: 4px 0 0; }
.no3d { padding: 24px; text-align: center; color: #ffb3c0; }
</style>
