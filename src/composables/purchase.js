// Покупки с диаманти: химичен елемент по избор, учен по избор, пакет със случайни елементи.
// Преди харчене винаги се пита за потвърждение.
import { Dialog, Notify } from 'quasar'
import { useI18n } from 'vue-i18n'
import { useProfile } from 'stores/profile'
import { usePlay, rarityOf } from 'stores/play'
import { PERIODIC } from 'src/data/periodic'
import { sfx } from 'src/composables/sound'

export const ELEMENT_PRICE = { common: 15, rare: 30, epic: 60, legendary: 120 }
export const SCIENTIST_PRICE = 40
export const PACK_PRICE = 35 // 3 случайни карти
export const PACK_SIZE = 3
export const elementPrice = Z => ELEMENT_PRICE[rarityOf(PERIODIC[Z - 1])]

export function usePurchase () {
  const { t, locale } = useI18n()
  const profile = useProfile()
  const play = usePlay()

  function confirmSpend (message, price, onOk) {
    if (profile.diamonds < price) {
      sfx('error')
      Notify.create({ message: t('buy.need', { n: price - profile.diamonds }), icon: 'diamond', color: 'dark' })
      return
    }
    Dialog.create({
      title: t('buy.confirmTitle'), message, dark: true,
      cancel: { flat: true, label: t('ui.cancel'), color: 'grey-4' },
      ok: { unelevated: true, rounded: true, color: 'accent', textColor: 'dark', icon: 'diamond', label: String(price) }
    }).onOk(() => { if (profile.spend(price)) { sfx('win'); onOk() } })
  }
  function buyElement (Z) {
    const e = PERIODIC[Z - 1]
    if (play.cards[Z]) return
    const price = elementPrice(Z)
    confirmSpend(t('buy.confirmEl', { name: e[locale.value === 'en' ? 'en' : 'bg'], n: price }), price, () => play.giveCard(Z))
  }
  function buyScientist (id) {
    if (play.sciUnlocked(id)) return
    confirmSpend(t('buy.confirmSci', { name: t(`sci.people.${id}.name`), n: SCIENTIST_PRICE }), SCIENTIST_PRICE, () => play.unlockScientists([id]))
  }
  function buyPack () {
    confirmSpend(t('buy.confirmPack', { k: PACK_SIZE, n: PACK_PRICE }), PACK_PRICE, () => play.dropCards(PACK_SIZE))
  }
  return { buyElement, buyScientist, buyPack, elementPrice, SCIENTIST_PRICE, PACK_PRICE, PACK_SIZE }
}
