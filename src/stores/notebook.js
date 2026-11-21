import { defineStore } from 'pinia'
import { ref, watch } from 'vue'
import { usePlay } from 'stores/play'

// Лабораторен дневник: измервания от сензорите и опити вкъщи. Всичко остава на устройството.
const KEY = 'atlas.notebook.v1'
export const NOTE_EVERY = 5
export const useNotebook = defineStore('notebook', () => {
  let s = {}
  try { s = JSON.parse(localStorage.getItem(KEY) || '{}') } catch { s = {} }
  const entries = ref(Array.isArray(s.entries) ? s.entries : [])
  const rewarded = ref(s.rewarded || 0)
  watch([entries, rewarded], () => { try { localStorage.setItem(KEY, JSON.stringify({ entries: entries.value, rewarded: rewarded.value })) } catch {} }, { deep: true })
  // връща колко диаманта е донесъл записът (на всеки 5 записа има награда)
  function add ({ kind, src, data = null, note = '' }) {
    entries.value = [{ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), at: Date.now(), kind, src, data, note }, ...entries.value].slice(0, 500)
    const due = Math.floor(entries.value.length / NOTE_EVERY)
    if (due > rewarded.value) { rewarded.value = due; usePlay().gain(10, 25); return 10 }
    return 0
  }
  function update (id, note) { entries.value = entries.value.map(e => (e.id === id ? { ...e, note } : e)) }
  function remove (id) { entries.value = entries.value.filter(e => e.id !== id) }
  function reset () { entries.value = []; rewarded.value = 0 }
  return { entries, rewarded, add, update, remove, reset }
})
