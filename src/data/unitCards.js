// Картите за учене на мерните единици: id и приоритет (по-малкото идва по-рано).
import { QUANTITIES, Q_BY_ID, NAMED, SCHOOL_PREFIXES } from './units.js'
import { EXOTIC } from './unitTasks.js'

const PRI = { 1: 1, 2: 2, 3: 3, 0: 4 }
// единица → величините, които я използват
export const USERS = {}
for (const q of QUANTITIES) for (const u of [q.si, ...q.u]) (USERS[u] ||= []).push(q.id)
export const SI_UNITS = [...new Set(QUANTITIES.map(q => q.si))].filter(u => u !== 'one' && u !== 'dB')
export const FIRST_Q = {}
for (const q of QUANTITIES) FIRST_Q[q.si] ||= q.id
// равни по размерност единици, които не бива да са грешен отговор една за друга
export const EQUIV = { J: ['Nm'], Nm: ['J'], kgms: ['Ns'], Ns: ['kgms'] }
const lvOf = u => { const l = USERS[u].map(q => Q_BY_ID[q].lv).filter(x => x); return l.length ? Math.min(...l) : 0 }

export const CARDS = [
  ...SCHOOL_PREFIXES.map(p => ({ id: 'pre:' + p, pr: 1.5 })),
  ...QUANTITIES.filter(q => q.si !== 'one').map(q => ({ id: 'unit:' + q.id, pr: PRI[q.lv] })),
  ...Object.keys(NAMED).map(u => ({ id: 'named:' + u, pr: PRI[Q_BY_ID[FIRST_Q[u]]?.lv ?? 0] + 0.5 })),
  ...Object.keys(NAMED).filter(u => FIRST_Q[u]).map(u => ({ id: 'base:' + u, pr: PRI[Q_BY_ID[FIRST_Q[u]].lv] + 1 })),
  ...Object.keys(USERS).filter(u => u !== 'one' && u !== 'pct' && u !== 'dB').map(u => ({ id: 'qty:' + u, pr: PRI[lvOf(u)] + 0.3 + (EXOTIC.has(u) ? 2 : 0) }))
].sort((a, b) => a.pr - b.pr)
export const CARD_TOTAL = CARDS.length
