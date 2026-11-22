import { ref, watch } from 'vue'

// Общ избор за всички симулации: показват ли се стрелките на силите и векторите.
const KEY = 'atlas.vectors'
let init = true
try { init = localStorage.getItem(KEY) !== '0' } catch (e) { /* ignore */ }
const show = ref(init)
watch(show, v => { try { localStorage.setItem(KEY, v ? '1' : '0') } catch (e) { /* ignore */ } })

export function useVectors () { return show }
