<template>
  <q-page>
    <div class="page-wrap">
      <div class="text-overline text-accent">{{ $t('play.album.kicker') }}</div>
      <h2>{{ $t('play.album.title') }}</h2>
      <p class="text-soft" style="max-width:720px">{{ $t('play.album.intro') }} <span class="text-accent"><q-icon name="touch_app" /> {{ $t('play.album.tapHint') }}</span></p>
      <div class="row items-center q-gutter-md q-mb-md">
        <div class="readout"><q-icon name="collections_bookmark" color="primary" class="q-mr-xs" /><b>{{ play.cardCount }}</b> / 118</div>
        <q-linear-progress rounded size="10px" :value="play.cardCount / 118" color="primary" track-color="grey-9" class="col" style="max-width: 360px" />
        <span v-for="r in ['common', 'rare', 'epic', 'legendary']" :key="r" class="lg"><span class="sw" :style="{ background: RARITY_COLOR[r] }" />{{ $t('play.rarity.' + r) }} ({{ countBy(r) }}/{{ totalBy(r) }})</span>
      </div>
      <div class="ptable-wrap thin-scroll">
        <div class="album">
          <button v-for="e in PERIODIC" :key="e.Z" type="button" class="slot" :style="{ gridRow: e.row, gridColumn: e.col }" @click="sel = e.Z">
            <ElementCard :z="e.Z" :count="play.cards[e.Z] || 0" small />
          </button>
          <div class="gap" />
        </div>
      </div>
      <q-dialog v-model="open">
        <ElementInfo v-if="play.cards[sel]" :z="sel" :count="play.cards[sel]" :owned="ownedList" @go="z => (sel = z)" />
        <div v-else class="big-card column items-center q-pa-lg">
          <ElementCard :z="sel" :count="0" style="width: 220px" />
          <div class="text-overline text-soft q-mt-md"><q-icon name="lock" class="q-mr-xs" />{{ $t('sims.atom.cats.' + PERIODIC[sel - 1].cat) }} · {{ $t('play.rarity.' + rarityOf(PERIODIC[sel - 1])) }}</div>
          <p class="text-soft q-mt-xs q-mb-none text-center" style="max-width: 280px">{{ $t('play.album.missing') }}</p>
          <div class="text-faint q-mt-md" style="font-size:.85rem">{{ $t('buy.orBuy') }}</div>
          <q-btn unelevated rounded no-caps class="q-mt-xs" icon="diamond" :color="profile.diamonds >= elementPrice(sel) ? 'accent' : 'grey-8'" :text-color="profile.diamonds >= elementPrice(sel) ? 'dark' : 'grey-5'"
            :label="`${$t('buy.buyFor')} · ${elementPrice(sel)}`" @click="buyElement(sel)" />
        </div>
      </q-dialog>
    </div>
  </q-page>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import { PERIODIC } from 'src/data/periodic'
import { usePlay, rarityOf, RARITY_COLOR } from 'stores/play'
import ElementCard from 'components/play/ElementCard.vue'
import ElementInfo from 'components/play/ElementInfo.vue'
import { useProfile } from 'stores/profile'
import { usePurchase } from 'src/composables/purchase'

const play = usePlay()
const profile = useProfile()
const { buyElement, elementPrice } = usePurchase()
const route = useRoute()
const sel = ref(+route.query.z || 0)
watch(() => route.query.z, v => { if (+v) sel.value = +v })
const open = computed({ get: () => sel.value > 0, set: v => { if (!v) sel.value = 0 } })
const ownedList = computed(() => PERIODIC.filter(e => play.cards[e.Z]).map(e => e.Z))
const totalBy = r => PERIODIC.filter(e => rarityOf(e) === r).length
const countBy = r => PERIODIC.filter(e => rarityOf(e) === r && play.cards[e.Z]).length
</script>

<style scoped>
.ptable-wrap { overflow-x: auto; padding: 4px; }
.album { display: grid; grid-template-columns: repeat(18, minmax(38px, 1fr)); grid-template-rows: repeat(7, auto) 12px repeat(2, auto); gap: 4px; min-width: 720px; }
.gap { grid-row: 8; grid-column: 1 / -1; }
.slot { padding: 0; border: 0; background: none; cursor: pointer; transition: transform .15s; }
.slot:hover { transform: scale(1.12); z-index: 2; }
.lg { display: inline-flex; align-items: center; gap: 4px; font-size: .85rem; color: var(--ink-soft); }
.sw { width: 11px; height: 11px; border-radius: 3px; display: inline-block; }
.big-card { background: #141731; border-radius: 22px; border: 1px solid var(--line); }
</style>
