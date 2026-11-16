<template>
  <aside class="curio glass" :style="{ '--cc': color }">
    <div class="curio-icon"><q-icon :name="icon" size="26px" /></div>
    <div class="col">
      <div class="text-overline curio-kicker">{{ kicker }}</div>
      <p class="curio-text q-mb-none">{{ text }}</p>
    </div>
  </aside>
</template>

<script setup>
/* Кратка любопитна история от историята на математиката и физиката —
   в началото на всеки свят и всяка глава. */
defineProps({
  kicker: { type: String, required: true },
  text: { type: String, required: true },
  color: { type: String, default: '#f5c451' },
  icon: { type: String, default: 'auto_stories' }
})
</script>

<style scoped>
.curio {
  display: flex; gap: 16px; align-items: flex-start; padding: 16px 20px; border-radius: 18px;
  border-left: 4px solid var(--cc); position: relative; overflow: hidden;
  animation: curio-in .7s var(--ease-spring, ease-out) both;
}
.curio::after {
  content: ''; position: absolute; inset: 0; pointer-events: none;
  background: radial-gradient(420px 120px at 0% 0%, color-mix(in srgb, var(--cc) 16%, transparent), transparent 70%);
}
.curio-icon {
  flex: none; width: 46px; height: 46px; border-radius: 50%; display: grid; place-items: center;
  color: var(--cc); background: color-mix(in srgb, var(--cc) 14%, transparent); border: 1px solid color-mix(in srgb, var(--cc) 40%, transparent);
}
.curio-kicker { color: var(--cc); }
.curio-text { color: var(--ink); font-size: 1.02rem; line-height: 1.6; max-width: 820px; }
@keyframes curio-in { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
@media (prefers-reduced-motion: reduce) { .curio { animation: none; } }
</style>
