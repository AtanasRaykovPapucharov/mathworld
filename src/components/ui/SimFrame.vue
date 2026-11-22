<template>
  <section class="sim-frame glass">
    <header class="row items-center no-wrap q-px-lg q-pt-md q-pb-sm">
      <q-icon name="science" color="accent" size="22px" class="q-mr-sm" />
      <div class="col">
        <div class="text-overline text-accent" style="line-height:1">{{ $t('ui.simulation') }}</div>
        <h3>{{ title }}</h3>
      </div>
      <q-btn v-if="resettable" flat round dense icon="restart_alt" color="grey-5" @click="$emit('reset')">
        <q-tooltip>{{ $t('ui.reset') }}</q-tooltip>
      </q-btn>
    </header>
    <p v-if="hint" class="q-px-lg text-soft q-mb-sm hint"><q-icon name="touch_app" class="q-mr-xs" />{{ hint }}</p>
    <!-- бутоните и плъзгачите са най-горе, веднага под заглавието; картината е под тях -->
    <div v-if="$slots.controls" class="controls-wrap"><slot name="controls" /></div>
    <div class="stage"><slot /></div>
  </section>
</template>

<script setup>
defineProps({ title: String, hint: String, resettable: { type: Boolean, default: true } })
defineEmits(['reset'])
</script>

<style scoped>
.sim-frame { overflow: hidden; }
.hint { font-size: .95rem; }
.stage {
  margin: 0 12px; border-radius: 14px; overflow: hidden;
  background:
    linear-gradient(rgba(255,255,255,.025) 1px, transparent 1px) 0 0 / 28px 28px,
    linear-gradient(90deg, rgba(255,255,255,.025) 1px, transparent 1px) 0 0 / 28px 28px,
    radial-gradient(ellipse at 50% 0%, #1d2150, #10132b 75%);
  border: 1px solid rgba(255,255,255,.06);
}
.stage :deep(.sim-svg) { max-height: 68vh; }
.sim-frame { padding-bottom: 12px; }
.controls-wrap { padding: 4px 20px 14px; }
.hint { margin-bottom: 6px; }
@media (max-width: 599px) {
  .sim-frame header { padding: 10px 12px 4px !important; }
  .sim-frame header h3 { font-size: 1.15rem; }
  .hint { padding-left: 12px !important; padding-right: 12px !important; font-size: .85rem; }
  .controls-wrap { padding: 2px 12px 10px; }
  .stage { margin: 0 6px; border-radius: 12px; }
}
</style>
