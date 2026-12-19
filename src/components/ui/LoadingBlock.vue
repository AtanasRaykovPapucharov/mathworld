<template>
  <!-- Място, докато се зарежда част от книгата (3D сцена, симулация…) -->
  <div class="loading-block" role="status" aria-live="polite">
    <span class="lb-orbit" aria-hidden="true"><i /><i /></span>
    <span class="lb-text">{{ text || $t('loading.default') }}</span>
  </div>
</template>

<script setup>
defineProps({ text: String })
</script>

<style scoped>
.loading-block { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; min-height: 260px; padding: 24px;
  color: var(--ink-faint); font-weight: 700; font-size: .95rem; text-align: center; }
.lb-orbit { position: relative; width: 54px; height: 54px; }
.lb-orbit i { position: absolute; inset: 0; border-radius: 50%; border: 3px solid transparent; border-top-color: var(--gold); animation: lb-spin 1s linear infinite; }
.lb-orbit i + i { inset: 9px; border-top-color: transparent; border-bottom-color: #3dd6c6; animation-duration: 1.4s; animation-direction: reverse; }
@keyframes lb-spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) { .lb-orbit i { animation-duration: 3s; } }
</style>
