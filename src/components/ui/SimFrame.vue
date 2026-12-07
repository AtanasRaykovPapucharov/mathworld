<template>
  <section class="sim-frame glass">
    <header class="row items-center no-wrap q-px-lg q-pt-md q-pb-sm">
      <q-icon name="science" color="accent" size="22px" class="q-mr-sm" />
      <div class="col">
        <div class="text-overline text-accent" style="line-height:1">{{ $t('ui.simulation') }}</div>
        <h3>{{ title }}</h3>
      </div>
      <q-btn v-if="s3d && s3d.has.value" unelevated rounded dense no-caps class="btn3d q-mr-xs" :class="{ on: s3d.mode.value === '3d' }"
        :icon="s3d.mode.value === '3d' ? 'crop_square' : 'view_in_ar'" :label="s3d.mode.value === '3d' ? '2D' : '3D'" @click="s3d.toggle()">
        <q-tooltip>{{ s3d.mode.value === '3d' ? $t('s3d.to2d') : $t('s3d.to3d') }}</q-tooltip>
      </q-btn>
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
import { inject } from 'vue'
const s3d = inject('sim3d', null)
defineProps({ title: String, hint: String, resettable: { type: Boolean, default: true } })
defineEmits(['reset'])
</script>

<style scoped>
.sim-frame { overflow: hidden; }
.btn3d { padding: 2px 12px; font-weight: 900; letter-spacing: .04em; color: #141731; background: linear-gradient(135deg, #3dd6c6, #62b6ff); box-shadow: 0 4px 14px rgba(61,214,198,.35); }
.btn3d.on { background: rgba(255,255,255,.1); color: #fff; box-shadow: none; border: 1px solid rgba(255,255,255,.2); }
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
