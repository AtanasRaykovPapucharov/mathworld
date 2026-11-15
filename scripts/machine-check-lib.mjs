import Matter from 'matter-js'
import { buildWorld, goalReached } from '../src/data/machineWorld.js'

export function simulate (level, tools, steps = 900) {
  const w = buildWorld(level, tools); const { engine, goal, ball } = w
  let still = 0
  for (let i = 0; i < steps; i++) {
    Matter.Engine.update(engine, 1000 / 60)
    if (goalReached(w)) return i
    if (goal.position.y > 700) return -1
    still = ball.speed < 0.05 && goal.speed < 0.05 && i > 60 ? still + 1 : 0
    if (still > 40) return -1
  }
  return -1
}

