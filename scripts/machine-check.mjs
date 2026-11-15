// Проверка, че подсказките (hint) на всяко ниво наистина решават нивото.
// Пускане: node scripts/machine-check.mjs
import { LEVELS } from '../src/data/machineLevels.js'
import { overlapping } from '../src/data/machineWorld.js'
import { simulate } from './machine-check-lib.mjs'

for (const L of LEVELS) {
  const h = L.hint
  const tools = [{ ...L.tools[0], x: h.x, y: h.y, a: (h.deg * Math.PI) / 180 }, ...L.tools.slice(1)]
  const ov = overlapping(L, tools)
  const none = simulate(L, L.tools)
  const r = simulate(L, tools, 1200)
  console.log(`level ${L.id}: start-layout solves=${none > 0}  hint overlaps=${ov.length > 0}  hint solves=${r > 0} (step ${r})`)
}
