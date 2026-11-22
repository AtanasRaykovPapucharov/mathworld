// Удобства по подразбиране: известията показват лента с оставащото време
// и се появяват горе в средата (и на телефон, и на компютър).
import { Notify } from 'quasar'

export default () => {
  // всички известия горе в средата, под горната лента
  Notify.setDefaults({ progress: true, position: 'top', timeout: 3200, multiLine: false })
}
