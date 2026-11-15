// Проверка на нивата: подсказката решава нивото, а и съседните позиции (±10 px, ±15°) — т.е. решението не е „на косъм“.
// Пускане: node scripts/machine-check.mjs
import { LEVELS } from '../src/data/machineLevels.js'
import { overlapping } from '../src/data/machineWorld.js'
import { simulate } from './machine-check-lib.mjs'

for (const L of LEVELS) {
  const h = L.hint; let ok = 0; let tot = 0
  for (const dx of [-10, 0, 10]) for (const dy of [-10, 0, 10]) for (const dd of [-15, 0, 15]) {
    const tools = [{ ...L.tools[0], x: h.x + dx, y: h.y + dy, a: ((h.deg + dd) * Math.PI) / 180 }, ...L.tools.slice(1)]
    if (overlapping(L, tools).length) continue
    tot++; if (simulate(L, tools, 1500) > 0) ok++
  }
  const exact = simulate(L, [{ ...L.tools[0], x: h.x, y: h.y, a: (h.deg * Math.PI) / 180 }, ...L.tools.slice(1)], 1500) > 0
  console.log(`level ${L.id}: hint solves=${exact}, neighbourhood ${ok}/${tot}, empty solves=${simulate(L, L.tools) > 0}`)
}
