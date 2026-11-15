<template>
  <div class="key-idea glass q-pa-lg">
    <div class="row items-center no-wrap q-gutter-sm q-mb-sm">
      <q-icon name="lightbulb" color="primary" size="26px" />
      <div class="text-overline text-gold">{{ $t('ui.keyIdea') }}</div>
    </div>
    <h3 class="q-mb-sm">{{ title }}</h3>
    <p class="text-soft q-mb-md">{{ text }}</p>
    <div class="formula-box"><span class="formula">{{ formula }}</span></div>
    <p v-if="why" class="why q-mt-md q-mb-none"><q-icon name="psychology" class="q-mr-xs" />{{ why }}</p>
  </div>
</template>

<script setup>
defineProps({ title: String, text: String, formula: String, why: String })
</script>

<style scoped>
.formula-box { display: flex; justify-content: center; padding: 14px; border-radius: 12px; background: rgba(245,196,81,.07); border: 1px dashed rgba(245,196,81,.35); overflow-x: auto; }
.why { font-size: .95rem; color: var(--ink-soft); border-left: 3px solid var(--violet); padding-left: 12px; }
</style>
