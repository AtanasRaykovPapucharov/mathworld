<template>
  <!-- Заключено помагало: купи го или събери нужните кристали -->
  <div class="locked glass column items-center text-center q-pa-xl" :style="{ '--lc': item.color }">
    <div class="ic"><q-icon :name="item.icon" size="44px" /><q-icon name="lock" size="22px" class="lk" /></div>
    <div class="text-h6 text-weight-bold q-mt-md">{{ u.nameOf(item) }}</div>
    <p class="text-soft q-mt-xs q-mb-md" style="max-width:440px">{{ $t('shop.unlock.locked') }}</p>
    <q-btn unelevated rounded no-caps :color="profile.diamonds >= item.price ? 'accent' : 'grey-8'" :text-color="profile.diamonds >= item.price ? 'dark' : 'grey-5'" icon="diamond" :label="$t('shop.unlock.buy', { n: item.price })" @click="buy" />
    <div v-if="item.crystals !== null" class="q-mt-md text-faint" style="font-size:.9rem">
      {{ $t('shop.unlock.orEarn', { n: item.crystals, have: progress.crystals }) }}
      <q-linear-progress :value="Math.min(1, progress.crystals / item.crystals)" color="primary" track-color="grey-9" rounded size="6px" class="q-mt-xs" style="width:220px;margin-inline:auto" />
    </div>
    <q-btn flat rounded no-caps color="grey-5" icon="storefront" :label="$t('nav.shop')" :to="{ name: 'shop' }" class="q-mt-sm" />
  </div>
</template>

<script setup>
import { useQuasar } from 'quasar'
import { useI18n } from 'vue-i18n'
import { useProfile } from 'stores/profile'
import { useProgress } from 'stores/progress'
import { useUnlocks } from 'src/composables/unlocks'
import { sfx } from 'src/composables/sound'
const props = defineProps({ item: { type: Object, required: true } })
const $q = useQuasar(); const { t } = useI18n(); const profile = useProfile(); const progress = useProgress(); const u = useUnlocks()
function buy () {
  if (profile.diamonds < props.item.price) { sfx('error'); $q.notify({ message: t('shop.notEnough', { n: props.item.price - profile.diamonds }), color: 'dark', icon: 'diamond' }); return }
  if (profile.buy(props.item.id)) { sfx('win'); $q.notify({ message: t('shop.bought', { name: u.nameOf(props.item) }), color: 'positive', textColor: 'dark', icon: 'lock_open' }) }
}
</script>

<style scoped>
.locked { border: 1px dashed color-mix(in srgb, var(--lc) 50%, transparent); }
.ic { position: relative; width: 84px; height: 84px; border-radius: 50%; display: grid; place-items: center; color: var(--lc); background: radial-gradient(circle, color-mix(in srgb, var(--lc) 22%, transparent), transparent 70%); }
.lk { position: absolute; right: 4px; bottom: 4px; color: #e9e6ff; background: #262a55; border-radius: 50%; padding: 4px; }
</style>
