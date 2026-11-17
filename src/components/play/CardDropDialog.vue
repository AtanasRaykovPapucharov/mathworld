<template>
  <q-dialog :model-value="!!current" @update:model-value="v => { if (!v) close(false) }">
    <div v-if="current" class="drop column items-center q-pa-lg" :class="{ sci: current.sci }">
      <!-- нов учен в галерията -->
      <template v-if="current.sci">
        <div class="text-overline text-gold q-mb-sm"><q-icon name="workspace_premium" class="q-mr-xs" />{{ $t('sci.newOne') }}</div>
        <div class="flip"><ScientistPortrait :s="sci" :size="150" :alt="$t(`sci.people.${sci.id}.name`)" /></div>
        <div class="text-h6 text-weight-bold q-mt-md text-center">{{ $t(`sci.people.${sci.id}.name`) }}</div>
        <div class="text-accent text-center">{{ $t(`sci.people.${sci.id}.known`) }}</div>
        <p class="text-soft text-center q-mt-sm q-mb-none ess">{{ $t(`sci.people.${sci.id}.essence`) }}</p>
      </template>
      <!-- карта с елемент -->
      <template v-else>
        <div class="text-overline text-gold q-mb-sm">{{ current.dup ? $t('play.dupCard') : $t('play.newCard') }}</div>
        <div class="flip"><ElementCard :z="current.Z" :count="1" style="width: 200px" /></div>
        <div v-if="current.dup" class="text-soft q-mt-sm">+2 💎</div>
      </template>
      <q-btn unelevated rounded color="primary" text-color="dark" no-caps class="q-mt-lg" :icon="more ? 'arrow_forward' : current.sci ? 'school' : 'collections_bookmark'"
        :label="more ? $t('play.nextCard') : current.sci ? $t('sci.toGallery') : $t('play.toAlbum')" @click="close(true)" />
      <q-btn v-if="!more" flat rounded no-caps color="grey-4" class="q-mt-xs" :label="$t('ui.close')" @click="close(false)" />
    </div>
  </q-dialog>
</template>

<script setup>
import { computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { usePlay } from 'stores/play'
import { sfx } from 'src/composables/sound'
import { SCIENTISTS } from 'src/data/scientists'
import ElementCard from './ElementCard.vue'
import ScientistPortrait from './ScientistPortrait.vue'

/* Показва наградите една по една: нови учени и карти с елементи. */
const play = usePlay(); const router = useRouter()
const current = computed(() => play.pendingCards[0])
const sci = computed(() => current.value?.sci && SCIENTISTS.find(x => x.id === current.value.sci))
const more = computed(() => play.pendingCards.length > 1)
watch(current, c => { if (c) sfx(c.sci ? 'win' : c.dup ? 'pop' : 'crystal') })
function close (go = true) {
  const c = current.value
  const last = play.pendingCards.length <= 1
  play.pendingCards = play.pendingCards.slice(1)
  if (last && go === true) router.push(c?.sci ? { name: 'scientists', query: { id: c.sci } } : { name: 'album' })
}
</script>

<style scoped>
.drop { background: radial-gradient(circle at 50% 30%, rgba(245,196,81,.18), transparent 60%), #141731; border-radius: 24px; border: 1px solid var(--line); min-width: 280px; max-width: 380px; }
.drop.sci { background: radial-gradient(circle at 50% 25%, rgba(98,182,255,.2), transparent 60%), #141731; }
.ess { font-size: .92rem; line-height: 1.45; }
.flip { animation: cardIn .7s var(--ease-spring) both; }
@keyframes cardIn { from { transform: scale(.3) rotate(-14deg); opacity: 0; } 60% { transform: scale(1.08) rotate(3deg); opacity: 1; } to { transform: none; opacity: 1; } }
</style>
