// Изграждане на физичния свят (matter-js) от описание на ниво — споделено между играта и теста.
import Matter from 'matter-js'

const { Engine, Bodies, Composite, Body } = Matter

export const STYLE = {
  static: '#4a4f8a', plank: '#f5c451', bouncer: '#ff6b81', bucket: '#3dd6c6', ball: '#ffe7a3', domino: '#9d8cff', ball2: '#62b6ff'
}

export function buildWorld (level, tools) {
  const engine = Engine.create()
  engine.gravity.y = 1
  const world = engine.world
  const all = []
  const add = (b, kind) => { b.plugin = { kind }; all.push(b); Composite.add(world, b) }

  level.static.forEach(s => add(Bodies.rectangle(s.x, s.y, s.w, s.h, { isStatic: true, angle: s.a, friction: 0.05 }), 'static'))
  tools.forEach(t => {
    const opts = { isStatic: true, angle: t.a, friction: 0.02, restitution: t.kind === 'bouncer' ? 1.15 : 0.1 }
    add(Bodies.rectangle(t.x, t.y, t.w, t.kind === 'bouncer' ? 18 : 14, opts), t.kind)
  })
  const k = level.bucket
  add(Bodies.rectangle(k.x - k.w / 2, k.y - k.h / 2, 8, k.h, { isStatic: true }), 'bucket')
  add(Bodies.rectangle(k.x + k.w / 2, k.y - k.h / 2, 8, k.h, { isStatic: true }), 'bucket')
  add(Bodies.rectangle(k.x, k.y - 4, k.w, 8, { isStatic: true }), 'bucket')
  const sensor = Bodies.rectangle(k.x, k.y - k.h / 2, k.w - 16, k.h - 16, { isStatic: true, isSensor: true })
  sensor.plugin = { kind: 'sensor' }; Composite.add(world, sensor)

  const ball = Bodies.circle(level.ball.x, level.ball.y, level.ball.r, { restitution: 0.35, friction: 0.005, frictionAir: 0.0005, density: 0.004 })
  add(ball, 'ball')
  let goal = ball
  const goals = [ball]
  ;(level.dyn || []).forEach(d => {
    if (d.kind === 'domino') add(Bodies.rectangle(d.x, d.y, d.w, d.h, { density: 0.0006, friction: 0.9, frictionStatic: 2 }), 'domino')
    else { const b = Bodies.circle(d.x, d.y, d.r, { restitution: 0.9, friction: 0.002, density: 0.004 }); add(b, 'ball2'); goals.push(b); if (level.goalBody === 'ball2') goal = b }
  })
  Body.setStatic(ball, false)
  return { engine, all, sensor, ball, goal, goals, onlyGoal: !!level.onlyGoal }
}

/** Успех: някое от топчетата е спряло в кофата. */
export function goalReached (w) { return (w.onlyGoal ? [w.goal] : w.goals).some(b => inSensor(w.sensor, b) && b.speed < 3) }

export function inSensor (sensor, body) {
  const b = sensor.bounds; const p = body.position
  return p.x > b.min.x && p.x < b.max.x && p.y > b.min.y && p.y < b.max.y
}

/** Проверка дали някоя от частите на играча се застъпва с друго тяло (тогава не се стартира). */
export function overlapping (level, tools) {
  const { all } = buildWorld(level, tools)
  const toolBodies = all.filter(b => b.plugin.kind === 'plank' || b.plugin.kind === 'bouncer')
  const bad = new Set()
  toolBodies.forEach((tb, i) => {
    const others = all.filter(b => b !== tb && b.plugin.kind !== 'static' ? true : b !== tb && b.plugin.kind === 'static')
    if (Matter.Query.collides(tb, others).length) bad.add(i)
    const bb = tb.bounds
    if (bb.min.x < 0 || bb.max.x > 800 || bb.min.y < 0 || bb.max.y > 500) bad.add(i)
  })
  return [...bad]
}
