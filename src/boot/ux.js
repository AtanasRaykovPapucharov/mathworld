// Удобства по подразбиране: известията показват лента с оставащото време
// и се появяват горе в средата (и на телефон, и на компютър).
// При смяна на страница, ако новата още се сваля, горе се показва тънка лента за зареждане.
import { Notify, LoadingBar } from 'quasar'

// Основният изглед (менюта, лента) се сваля успоредно с проверката на Game Book Hub, а не след нея
import('layouts/MainLayout.vue').catch(() => null)

export default ({ router }) => {
  // всички известия горе в средата, под горната лента
  Notify.setDefaults({ progress: true, position: 'top', timeout: 3200, multiLine: false })

  // лента за зареждане при преход: появява се само ако страницата не е готова до 150 ms (без мигане)
  LoadingBar.setDefaults({ color: 'primary', size: '3px', position: 'top', skipHijack: true })
  let t = 0; let on = false
  const stop = () => { clearTimeout(t); if (on) { LoadingBar.stop(); on = false } }
  router?.beforeEach((to, from) => {
    if (from.matched.length) { clearTimeout(t); t = setTimeout(() => { on = true; LoadingBar.start() }, 150) }
  })
  router?.afterEach(stop)
  router?.onError(stop)
}
