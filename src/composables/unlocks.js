// Кои помагала са отворени: купени в Магазина или спечелени с кристали.
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { UNLOCKS, unlockOf } from 'src/data/shop'
import { useProfile } from 'stores/profile'
import { useProgress } from 'stores/progress'

const GAME_KEY = { geo: 'map.quiz', est: 'play.arcade.est', blitz: 'play.arcade.blitz', duel: 'play.arcade.duel' }
export function useUnlocks () {
  const profile = useProfile(); const progress = useProgress(); const { t } = useI18n()
  const earned = u => u.crystals !== null && progress.crystals >= u.crystals
  const isOpenItem = u => !u || profile.has(u.id) || earned(u)
  const isOpen = (kind, ref) => isOpenItem(unlockOf(kind, ref))
  const nameOf = u => (u.unlock.kind === 'sensor' ? `${t('sens.nav')}: ${t('sens.' + u.unlock.ref)}` : u.unlock.kind === 'game' ? `${t('play.arcade.title')}: ${t(GAME_KEY[u.unlock.ref] + '.name')}` : t('nb.nav'))
  const descOf = u => t(`shop.unlock.${u.unlock.kind}`) + (u.crystals !== null ? ' ' + t('shop.unlock.earn', { n: u.crystals }) : '')
  const openIds = computed(() => UNLOCKS.filter(isOpenItem).map(u => u.id))
  return { isOpen, isOpenItem, earned, nameOf, descOf, openIds, unlockOf }
}
