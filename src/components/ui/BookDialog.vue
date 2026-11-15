<template>
  <q-dialog v-model="open">
    <q-card v-if="id" class="book glass" :style="{ '--bc': item.color }">
      <q-card-section class="row no-wrap items-center">
        <div class="cover"><q-icon :name="item.icon" size="40px" /></div>
        <div class="q-ml-md">
          <div class="text-overline text-faint">{{ $t(`shop.items.${id}.author`) }} · {{ $t(`shop.items.${id}.year`) }}</div>
          <h3>{{ $t(`shop.items.${id}.name`) }}</h3>
        </div>
      </q-card-section>
      <q-card-section class="q-pt-none">
        <p v-for="(p, i) in pages" :key="i" class="para">{{ p }}</p>
        <div class="fact"><q-icon name="lightbulb" color="primary" class="q-mr-sm" />{{ $t(`shop.items.${id}.fact`) }}</div>
      </q-card-section>
      <q-card-actions align="right"><q-btn flat rounded no-caps color="primary" :label="$t('ui.close')" v-close-popup /></q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { getItem } from 'src/data/shop'
const open = defineModel({ type: Boolean, default: false })
const props = defineProps({ id: String })
const { tm, rt } = useI18n()
const item = computed(() => getItem(props.id) || {})
const pages = computed(() => (props.id ? (tm(`shop.items.${props.id}.read`) || []).map(p => rt(p)) : []))
</script>

<style scoped>
.book { width: min(640px, 94vw); background: rgba(20, 23, 49, .98); }
.cover { width: 76px; height: 96px; border-radius: 6px 12px 12px 6px; display: grid; place-items: center; color: #141731; flex: none;
  background: linear-gradient(135deg, var(--bc), color-mix(in srgb, var(--bc) 60%, #141731)); box-shadow: inset 6px 0 0 rgba(0,0,0,.25), 0 8px 20px rgba(0,0,0,.4); }
.para { font-size: 1.02rem; }
.fact { padding: 12px 14px; border-radius: 12px; background: rgba(245,196,81,.08); border-left: 3px solid var(--gold); color: var(--ink-soft); }
</style>
