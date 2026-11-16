<template>
  <q-dialog :model-value="!!current" @update:model-value="v => { if (!v) close(false) }">
    <div v-if="current" class="drop column items-center q-pa-lg">
      <div class="text-overline text-gold q-mb-sm">{{ current.dup ? $t('play.dupCard') : $t('play.newCard') }}</div>
      <div class="flip"><ElementCard :z="current.Z" :count="1" style="width: 200px" /></div>
      <div v-if="current.dup" class="text-soft q-mt-sm">+2 💎</div>
      <q-btn unelevated rounded color="primary" text-color="dark" no-caps class="q-mt-lg" icon="collections_bookmark" :label="play.pendingCards.length > 1 ? $t('play.nextCard') : $t('play.toAlbum')" @click="close" />
      <q-btn v-if="play.pendingCards.length <= 1" flat rounded no-caps color="grey-4" class="q-mt-xs" :label="$t('ui.close')" @click="close(false)" />
    </div>
  </q-dialog>
</template>

<script setup>
import { computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { usePlay } from 'stores/play'
import { sfx } from 'src/composables/sound'
import ElementCard from './ElementCard.vue'

/* Показва новите карти с елементи една по една. */
const play = usePlay(); const router = useRouter()
const current = computed(() => play.pendingCards[0])
watch(current, c => { if (c) sfx(c.dup ? 'pop' : 'crystal') })
function close (go = true) {
  const last = play.pendingCards.length <= 1
  play.pendingCards = play.pendingCards.slice(1)
  if (last && go === true) router.push({ name: 'album' })
}
</script>

<style scoped>
.drop { background: radial-gradient(circle at 50% 30%, rgba(245,196,81,.18), transparent 60%), #141731; border-radius: 24px; border: 1px solid var(--line); min-width: 280px; }
.flip { animation: cardIn .7s var(--ease-spring) both; }
@keyframes cardIn { from { transform: scale(.3) rotate(-14deg); opacity: 0; } 60% { transform: scale(1.08) rotate(3deg); opacity: 1; } to { transform: none; opacity: 1; } }
</style>
