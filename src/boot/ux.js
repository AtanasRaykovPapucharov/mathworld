// Удобства по подразбиране: известията показват лента с оставащото време
// и на телефон се появяват горе, за да не закриват долната навигация.
import { Notify, Screen } from 'quasar'

export default () => {
  Notify.setDefaults({ progress: true, position: Screen.lt.sm ? 'top' : 'bottom-right', timeout: 3200, multiLine: false })
}
