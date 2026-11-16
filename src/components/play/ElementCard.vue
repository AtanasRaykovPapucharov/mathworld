<template>
  <div class="ecard" :class="[owned ? rarity : '', { empty: !owned, small }]" :style="{ '--c': CAT_COLOR[el.cat], '--r': RARITY_COLOR[rarity] }">
    <template v-if="owned">
      <div class="row items-start justify-between"><span class="z">{{ el.Z }}</span><span v-if="count > 1" class="cnt">×{{ count }}</span></div>
      <div class="sym">{{ el.sym }}</div>
      <div v-if="!small" class="nm">{{ el[locale === 'en' ? 'en' : 'bg'] }}</div>
      <div v-if="!small" class="rar">{{ $t('play.rarity.' + rarity) }}</div>
    </template>
    <!-- още неспечелена: вижда се, но е сива и неактивна -->
    <template v-else>
      <div class="row items-start justify-between"><span class="z">{{ el.Z }}</span><q-icon v-if="!small" name="lock" size="14px" class="lk" /></div>
      <div class="sym q">{{ el.sym }}</div>
      <div v-if="!small" class="nm">{{ el[locale === 'en' ? 'en' : 'bg'] }}</div>
      <div v-if="!small" class="rar">{{ $t('play.rarity.' + rarity) }}</div>
    </template>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { PERIODIC, CAT_COLOR } from 'src/data/periodic'
import { rarityOf, RARITY_COLOR } from 'stores/play'

const props = defineProps({ z: { type: Number, required: true }, count: { type: Number, default: 1 }, small: Boolean })
const { locale } = useI18n()
const el = computed(() => PERIODIC[props.z - 1])
const owned = computed(() => props.count > 0)
const rarity = computed(() => rarityOf(el.value))
</script>

<style scoped>
.ecard { position: relative; border-radius: 12px; padding: 8px 10px; aspect-ratio: 3 / 4; display: flex; flex-direction: column;
  background: linear-gradient(160deg, color-mix(in srgb, var(--c) 35%, #141731), #141731 75%); border: 2px solid var(--r); color: #e6e9ff; overflow: hidden; }
.ecard.small { padding: 3px 5px; border-width: 1.5px; border-radius: 7px; }
.ecard.empty { background: rgba(255,255,255,.03); border: 1px dashed rgba(255,255,255,.15); }
.ecard.epic { box-shadow: 0 0 12px rgba(197,140,255,.45); }
.ecard.legendary { box-shadow: 0 0 18px rgba(245,196,81,.6); }
.ecard.legendary::after { content: ''; position: absolute; inset: -50%; background: linear-gradient(115deg, transparent 40%, rgba(255,255,255,.35) 50%, transparent 60%); animation: shine 3s linear infinite; }
@keyframes shine { from { transform: translateX(-40%); } to { transform: translateX(40%); } }
.z { font-size: .8rem; font-weight: 800; opacity: .8; }
.small .z { font-size: .55rem; }
.cnt { font-size: .7rem; font-weight: 800; color: var(--gold-hi); }
.sym { font-family: 'Philosopher', serif; font-size: 2.6rem; font-weight: 700; text-align: center; margin: auto 0; line-height: 1; color: var(--c); }
.small .sym { font-size: 1rem; }
.sym.q { color: rgba(200,200,220,.32); }
.empty .z { opacity: .45; }
.empty .nm { color: rgba(200,200,220,.4); }
.empty .rar { color: rgba(200,200,220,.35); }
.empty .lk { color: rgba(200,200,220,.35); }
.nm { text-align: center; font-weight: 800; font-size: .95rem; }
.rar { text-align: center; font-size: .7rem; letter-spacing: .1em; text-transform: uppercase; color: var(--r); margin-top: 2px; }
</style>
