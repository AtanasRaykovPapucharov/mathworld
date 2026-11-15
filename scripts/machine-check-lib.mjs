import Matter from 'matter-js'
import { buildWorld, inSensor } from '../src/data/machineWorld.js'

export function simulate (level, tools, steps = 900) {
  const { engine, sensor, goal, ball } = buildWorld(level, tools)
  let still = 0
  for (let i = 0; i < steps; i++) {
    Matter.Engine.update(engine, 1000 / 60)
    if (inSensor(sensor, goal) && goal.speed < 3) return i
    if (goal.position.y > 700) return -1
    still = ball.speed < 0.05 && goal.speed < 0.05 && i > 60 ? still + 1 : 0
    if (still > 40) return -1
  }
  return -1
}

