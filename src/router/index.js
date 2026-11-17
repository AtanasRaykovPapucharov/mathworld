import { createRouter, createMemoryHistory, createWebHistory, createWebHashHistory } from 'vue-router'
import routes from './routes'

export default function () {
  const createHistory = process.env.SERVER
    ? createMemoryHistory
    : (process.env.VUE_ROUTER_MODE === 'history' ? createWebHistory : createWebHashHistory)

  return createRouter({
    // котва (#grade): страниците се зареждат лениво — изчакваме елемента да се появи
    scrollBehavior: (to) => {
      if (!to.hash) return { left: 0, top: 0 }
      return new Promise(resolve => {
        let n = 0
        const tick = () => {
          const el = document.querySelector(to.hash)
          if (el || n++ > 30) resolve(el ? { el: to.hash, top: 90, behavior: 'smooth' } : { left: 0, top: 0 })
          else setTimeout(tick, 50)
        }
        tick()
      })
    },
    routes,
    history: createHistory(process.env.VUE_ROUTER_BASE)
  })
}
