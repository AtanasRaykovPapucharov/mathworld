// „Работилницата на изобретателя“ — физичен свят (matter-js), споделен между играта и проверката на нивата.
// Части: дъска (plank), пружина (bouncer), вентилатор (fan), конвейер (conveyor) — местят се и се въртят;
// в нивата има още домино (domino), люлка на ос (seesaw), тежест (weight) и топчета (ball2).
import Matter from 'matter-js'

const { Engine, Bodies, Composite, Body, Constraint, Query } = Matter
export const W = 800
export const H = 500
export const STYLE = {
  static: '#4a4f8a', plank: '#f5c451', bouncer: '#ff6b81', fan: '#62b6ff', conveyor: '#7fe0a8', bucket: '#3dd6c6',
  ball: '#ffe7a3', ball2: '#62b6ff', domino: '#b49cff', seesaw: '#e0a060', weight: '#9aa0c8'
}
export const TOOL_SIZE = { plank: [240, 14], bouncer: [110, 18], fan: [46, 46], conveyor: [240, 16] }
const FAN_LEN = 300 // докъде стига въздухът
const FAN_POWER = 0.0016 // сила върху единица маса (земното ускорение в matter-js е 0,001)
const BELT = 3.2 // скорост на лентата

export function buildWorld (level, tools) {
  const engine = Engine.create(); engine.gravity.y = 1
  const world = engine.world; const all = []
  const add = (b, kind, extra = {}) => { b.plugin = { kind, ...extra }; all.push(b); Composite.add(world, b); return b }
  // uid свързва тялото с частта в редактора (за избиране и влачене)
  ;(level.static || []).forEach(s => add(Bodies.rectangle(s.x, s.y, s.w, s.h, { isStatic: true, angle: s.a || 0, friction: 0.05 }), 'static'))
  const fans = []; const belts = []
  tools.forEach(t => {
    const [w, h] = t.kind === 'plank' || t.kind === 'conveyor' ? [t.w || TOOL_SIZE[t.kind][0], TOOL_SIZE[t.kind][1]] : TOOL_SIZE[t.kind]
    const b = add(Bodies.rectangle(t.x, t.y, w, h, { isStatic: true, angle: t.a || 0, friction: t.kind === 'conveyor' ? 0.9 : 0.02, restitution: t.kind === 'bouncer' ? 1.15 : 0.1 }), t.kind, { tool: true, uid: t.uid })
    if (t.kind === 'fan') fans.push(b)
    if (t.kind === 'conveyor') belts.push({ b, dir: t.dir || 1 })
  })
  const k = level.bucket
  if (k) {
    const ex = k.uid ? { uid: k.uid } : {}
    add(Bodies.rectangle(k.x - k.w / 2, k.y - k.h / 2, 8, k.h, { isStatic: true }), 'bucket', ex)
    add(Bodies.rectangle(k.x + k.w / 2, k.y - k.h / 2, 8, k.h, { isStatic: true }), 'bucket', ex)
    add(Bodies.rectangle(k.x, k.y - 4, k.w, 8, { isStatic: true }), 'bucket', ex)
  }
  // целта: кофа (топчето трябва да спре вътре) или звънец (достатъчно е топчето да мине през него)
  const tg = level.bell
  const sensor = k ? Bodies.rectangle(k.x, k.y - k.h / 2, k.w - 16, k.h - 16, { isStatic: true, isSensor: true })
    : tg ? Bodies.rectangle(tg.x, tg.y, tg.w, tg.h, { isStatic: true, isSensor: true }) : null
  if (sensor) { sensor.plugin = { kind: 'sensor', uid: k?.uid }; Composite.add(world, sensor) }
  const movers = []
  let ball = null
  let goal = null
  if (level.ball) { ball = add(Bodies.circle(level.ball.x, level.ball.y, level.ball.r || 14, { restitution: 0.35, friction: 0.005, frictionAir: 0.0005, density: 0.004 }), 'ball'); movers.push(ball) }
  goal = ball
  ;(level.dyn || []).forEach(d => {
    let b
    if (d.kind === 'domino') b = add(Bodies.rectangle(d.x, d.y, d.w || 12, d.h || 60, { density: 0.003, friction: 0.08, frictionStatic: 0.3, restitution: 0 }), 'domino')
    else if (d.kind === 'weight') b = add(Bodies.circle(d.x, d.y, d.r || 20, { density: 0.03, restitution: 0.05, friction: 0.05 }), 'weight')
    else if (d.kind === 'seesaw') {
      b = add(Bodies.rectangle(d.x, d.y, d.w || 240, 12, { density: 0.002, friction: 0.8, angle: d.a || 0 }), 'seesaw')
      Composite.add(world, Constraint.create({ pointA: { x: d.x, y: d.y }, bodyB: b, pointB: { x: 0, y: 0 }, stiffness: 1, length: 0 }))
      add(Bodies.polygon(d.x, d.y + 18, 3, 16, { isStatic: true, angle: Math.PI / 2, isSensor: true }), 'pivot')
    } else b = add(Bodies.circle(d.x, d.y, d.r || 12, { restitution: 0.5, friction: 0.005, frictionAir: 0.0005, density: 0.002 }), 'ball2')
    b.plugin.uid = d.uid
    movers.push(b)
    if (d.goal) goal = b
  })
  return { engine, all, sensor, ball, goal, movers, fans, belts, bell: !!tg }
}

// един стъпков цикъл: въздухът от вентилаторите и лентите на конвейерите, после физиката
export function step (w) {
  for (const f of w.fans) {
    const dx = Math.cos(f.angle); const dy = Math.sin(f.angle)
    for (const b of w.movers) {
      const rx = b.position.x - f.position.x; const ry = b.position.y - f.position.y
      const along = rx * dx + ry * dy; const side = Math.abs(-rx * dy + ry * dx)
      if (along > 20 && along < FAN_LEN && side < 34) {
        const k = FAN_POWER * b.mass * (1 - along / FAN_LEN)
        Body.applyForce(b, b.position, { x: dx * k, y: dy * k })
      }
    }
  }
  for (const { b: belt, dir } of w.belts) {
    const tx = Math.cos(belt.angle) * dir; const ty = Math.sin(belt.angle) * dir
    for (const b of Query.collides(belt, w.movers).map(c => (c.bodyA === belt ? c.bodyB : c.bodyA))) {
      const vt = b.velocity.x * tx + b.velocity.y * ty
      const dv = (BELT - vt) * 0.25
      Body.setVelocity(b, { x: b.velocity.x + tx * dv, y: b.velocity.y + ty * dv })
    }
  }
  Engine.update(w.engine, 1000 / 60)
}

export function inSensor (sensor, body) {
  const b = sensor.bounds; const p = body.position
  return p.x > b.min.x && p.x < b.max.x && p.y > b.min.y && p.y < b.max.y
}
export const goalReached = w => !!w.sensor && !!w.goal && inSensor(w.sensor, w.goal) && (w.bell || w.goal.speed < 3)

// частите на играча не бива да се застъпват с нищо и да излизат от полето
export function overlapping (level, tools) {
  const { all } = buildWorld(level, tools)
  const tb = all.filter(b => b.plugin.tool); const bad = new Set()
  tb.forEach((t, i) => {
    if (Query.collides(t, all.filter(b => b !== t && b.plugin.kind !== 'pivot')).length) bad.add(i)
    const bb = t.bounds
    if (bb.min.x < 0 || bb.max.x > W || bb.min.y < 0 || bb.max.y > H) bad.add(i)
  })
  return [...bad]
}

export function simulate (level, tools, steps = 1200) {
  const w = buildWorld(level, tools); let still = 0
  for (let i = 0; i < steps; i++) {
    step(w)
    if (goalReached(w)) return i
    if (w.goal.position.y > 700) return -1
    still = w.movers.every(b => b.speed < 0.05) && i > 60 ? still + 1 : 0
    if (still > 60) return -1
  }
  return -1
}
