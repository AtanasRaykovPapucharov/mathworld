import { watch } from 'vue'
import { usePlay } from 'stores/play'

/** Симулацията докладва състоянието си → проверяват се мисиите ѝ. */
export function useReport (sim, getter) {
  const play = usePlay()
  watch(getter, v => play.report(sim, v), { deep: true, immediate: true })
}
