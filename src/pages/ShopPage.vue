<template>
  <q-page>
    <div class="page-wrap">
      <div class="row items-end q-mb-lg q-col-gutter-sm">
        <div class="col-12 col-sm">
          <div class="text-overline text-accent">{{ $t('shop.kicker') }}</div>
          <h2>{{ $t('shop.title') }}</h2>
          <p class="text-soft q-mt-sm q-mb-none" style="max-width:640px">{{ $t('shop.intro', { star: PER_STAR, world: PER_WORLD }) }}</p>
        </div>
        <div class="col-auto"><div class="wallet glass row items-center no-wrap">
          <q-icon name="diamond" color="accent" size="34px" />
          <div class="q-ml-sm"><div class="big">{{ profile.diamonds }}</div><div class="text-faint" style="font-size:.8rem">{{ $t('shop.balance') }}</div></div>
        </div></div>
      </div>
      <q-tabs v-model="cat" dense no-caps align="left" active-color="primary" indicator-color="primary" class="q-mb-md text-grey-5">
        <q-tab name="tools" :label="$t('shop.cats.tools')" />
        <q-tab name="collect" :label="$t('buy.cat')" />
        <q-tab name="avatars" :label="$t('shop.cats.avatars')" />
      </q-tabs>
      <!-- Колекции: елемент по избор, учен по избор, пакет карти -->
      <div v-if="cat === 'collect'" class="row q-col-gutter-md">
        <div v-for="c in COLLECT" :key="c.id" class="col-12 col-sm-6 col-md-4">
          <div class="item glass column" :style="{ '--ic': c.color }">
            <div class="pic"><q-icon :name="c.icon" size="54px" /></div>
            <div class="q-pa-md col column">
              <div class="text-weight-bold">{{ $t(`buy.pick.${c.id}.name`, { k: PACK_SIZE }) }}</div>
              <div class="text-soft q-mt-xs col" style="font-size:.88rem">{{ $t(`buy.pick.${c.id}.desc`) }}</div>
              <div class="text-faint q-mt-sm" style="font-size:.8rem">{{ c.meta() }}</div>
              <div class="row items-center q-mt-md">
                <q-space />
                <q-btn v-if="c.id === 'pack'" unelevated rounded no-caps :color="profile.diamonds >= PACK_PRICE ? 'accent' : 'grey-8'" :text-color="profile.diamonds >= PACK_PRICE ? 'dark' : 'grey-5'" icon="diamond" :label="String(PACK_PRICE)" @click="buyPack" />
                <q-btn v-else unelevated rounded no-caps color="primary" text-color="dark" icon-right="arrow_forward" :label="$t(`buy.pick.${c.id}.go`)" :to="{ name: c.to }" />
              </div>
            </div>
          </div>
        </div>
      </div>
      <transition-group v-else name="fade-up" tag="div" class="row q-col-gutter-md">
        <div v-for="it in items" :key="it.id" class="col-12 col-sm-6 col-md-4 col-lg-3">
          <div class="item glass column" :class="{ owned: owned(it) }" :style="{ '--ic': it.color === 'rainbow' ? '#ff8fa0' : it.color }">
            <div class="pic" :class="{ rainbow: it.color === 'rainbow' }">
              <NulaOrb v-if="it.effect === 'avatar'" :size="72" :color="it.color" still />
              <q-icon v-else :name="it.icon" size="54px" />
              <q-icon v-if="it.effect === 'unlock' && !owned(it)" name="lock" size="20px" class="fx lockfx" />
            </div>
            <div class="q-pa-md col column">
              <div class="text-weight-bold">{{ it.effect === 'unlock' ? un.nameOf(it) : $t(`shop.items.${it.id}.name`) }}</div>
              <div v-if="it.cat === 'books'" class="text-faint" style="font-size:.8rem">{{ $t(`shop.items.${it.id}.author`) }} · {{ $t(`shop.items.${it.id}.year`) }}</div>
              <div class="text-soft q-mt-xs col" style="font-size:.88rem">{{ it.effect === 'unlock' ? un.descOf(it) : $t(`shop.items.${it.id}.desc`) }}</div>
              <div class="row items-center q-mt-md">
                <span v-if="it.consumable && profile.owned[it.id]" class="text-faint" style="font-size:.85rem">{{ $t('shop.have', { n: profile.owned[it.id] }) }}</span>
                <q-space />
                <q-btn v-if="owned(it) && it.effect === 'book'" unelevated rounded no-caps color="primary" text-color="dark" icon="auto_stories" :label="$t('shop.read')" @click="openBook(it.id)" />
                <q-btn v-else-if="owned(it) && it.effect === 'avatar'" :disable="profile.avatar === it.id" unelevated rounded no-caps color="secondary" :label="profile.avatar === it.id ? $t('shop.wearing') : $t('shop.wear')" @click="profile.avatar = it.id" />
                <q-btn v-else-if="owned(it) && it.effect === 'formulas'" unelevated rounded no-caps color="primary" text-color="dark" icon="menu_book" :label="$t('shop.open')" :to="{ name: 'formulas' }" />
                <q-chip v-else-if="owned(it) && it.effect === 'unlock' && !profile.has(it.id)" dense color="primary" text-color="dark" icon="emoji_events">{{ $t('shop.unlock.earned') }}</q-chip>
                <q-chip v-else-if="owned(it)" dense color="positive" text-color="dark" icon="check">{{ $t('shop.owned') }}</q-chip>
                <q-btn v-else unelevated rounded no-caps :color="profile.diamonds >= it.price ? 'accent' : 'grey-8'" :text-color="profile.diamonds >= it.price ? 'dark' : 'grey-5'" icon="diamond" :label="String(it.price)" @click="buy(it)" />
              </div>
            </div>
          </div>
        </div>
      </transition-group>
    </div>
    <BookDialog v-model="bookOpen" :id="bookId" />
  </q-page>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useQuasar } from 'quasar'
import { useI18n } from 'vue-i18n'
import { SHOP } from 'src/data/shop'
import { useUnlocks } from 'src/composables/unlocks'
import { useProfile, PER_STAR, PER_WORLD } from 'stores/profile'
import { sfx } from 'src/composables/sound'
import NulaOrb from 'components/ui/NulaOrb.vue'
import BookDialog from 'components/ui/BookDialog.vue'
import { usePlay } from 'stores/play'
import { usePurchase, ELEMENT_PRICE } from 'src/composables/purchase'
import { SCIENTISTS } from 'src/data/scientists'

const $q = useQuasar(); const { t } = useI18n()
const profile = useProfile()
const cat = ref('tools')
const play = usePlay()
const { buyPack, PACK_PRICE, PACK_SIZE, SCIENTIST_PRICE } = usePurchase()
const P = ELEMENT_PRICE
const COLLECT = [
  { id: 'el', icon: 'science', color: '#ffb86b', to: 'album', meta: () => `${t('buy.priceList', { c: P.common, r: P.rare, e: P.epic, l: P.legendary })} · ${t('buy.progress', { n: play.cardCount, m: 118 })}` },
  { id: 'sci', icon: 'school', color: '#62b6ff', to: 'scientists', meta: () => `${SCIENTIST_PRICE} 💎 · ${t('buy.progress', { n: play.sciCount, m: SCIENTISTS.length })}` },
  { id: 'pack', icon: 'style', color: '#f5c451', meta: () => t('buy.progress', { n: play.cardCount, m: 118 }) }
]
const items = computed(() => SHOP.filter(i => i.cat === cat.value))
const un = useUnlocks()
const owned = it => !it.consumable && (profile.has(it.id) || (it.effect === 'unlock' && un.isOpenItem(it)))
const bookOpen = ref(false); const bookId = ref('')
function openBook (id) { bookId.value = id; bookOpen.value = true }
function buy (it) {
  if (profile.diamonds < it.price) { sfx('error'); $q.notify({ message: t('shop.notEnough', { n: it.price - profile.diamonds }), color: 'dark', icon: 'diamond' }); return }
  if (profile.buy(it.id)) {
    sfx('win')
    $q.notify({ message: t('shop.bought', { name: it.effect === 'unlock' ? un.nameOf(it) : t(`shop.items.${it.id}.name`) }), color: 'positive', textColor: 'dark', icon: 'shopping_bag' })
    if (it.effect === 'book') openBook(it.id)
  }
}
</script>

<style scoped>
.wallet { padding: 10px 18px; }
.big { font-family: 'Philosopher', serif; font-size: 1.8rem; font-weight: 700; line-height: 1; color: #b5fff6; }
.item { height: 100%; overflow: hidden; transition: transform .25s var(--ease-spring), border-color .25s; }
.item:hover { transform: translateY(-3px); border-color: color-mix(in srgb, var(--ic) 60%, transparent); }
.item.owned { border-color: color-mix(in srgb, var(--ic) 45%, transparent); }
.pic { position: relative; height: 110px; display: grid; place-items: center; color: var(--ic);
  background: radial-gradient(circle at 50% 60%, color-mix(in srgb, var(--ic) 25%, transparent), transparent 70%); }
.pic.rainbow { animation: hue 6s linear infinite; }
.fx { position: absolute; top: 10px; right: 10px; }
.lockfx { color: #e9e6ff; background: #262a55; border-radius: 50%; padding: 5px; }
@keyframes hue { to { filter: hue-rotate(360deg) } }
</style>
