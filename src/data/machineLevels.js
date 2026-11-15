// Нива за „Машината на Голдбърг“ (Incredible Machine). Координати в логически пиксели 800×500.
// static: неподвижни препятствия; tools: части, които играчът мести и върти; dyn: подвижни тела.
// Всички нива са проверени със симулация (scripts/machine-check.mjs) — имат решение.

export const W = 800
export const H = 500

export const LEVELS = [
  {
    id: 1,
    ball: { x: 50, y: 78, r: 14 },
    static: [
      { x: 120, y: 120, w: 180, h: 14, a: 0.35 },
      { x: 400, y: 494, w: 800, h: 12, a: 0 }
    ],
    hint: { x: 260, y: 220, deg: 15 },
    bucket: { x: 560, y: 480, w: 110, h: 90 },
    tools: [
      { kind: 'plank', w: 230, x: 600, y: 60, a: 0 }
    ]
  },
  {
    id: 2,
    ball: { x: 60, y: 60, r: 14 },
    static: [
      { x: 110, y: 90, w: 160, h: 14, a: 0.25 },
      { x: 420, y: 380, w: 30, h: 240, a: 0 },
      { x: 400, y: 494, w: 800, h: 12, a: 0 }
    ],
    hint: { x: 280, y: 200, deg: 30 },
    bucket: { x: 660, y: 480, w: 110, h: 90 },
    tools: [
      { kind: 'plank', w: 200, x: 560, y: 40, a: 0 },
      { kind: 'bouncer', w: 120, x: 700, y: 120, a: 0 }
    ]
  },
  {
    id: 3,
    ball: { x: 40, y: 60, r: 14 },
    static: [
      { x: 90, y: 90, w: 120, h: 14, a: 0.3 },
      { x: 560, y: 260, w: 260, h: 14, a: 0 },
      { x: 400, y: 494, w: 800, h: 12, a: 0 }
    ],
    dyn: [
      { kind: 'ball2', x: 615, y: 240, r: 12 },
      { kind: 'ball2', x: 640, y: 240, r: 12 },
      { kind: 'ball2', x: 665, y: 240, r: 12 }
    ],
    goalBody: 'ball2',
    hint: { x: 270, y: 200, deg: 15 },
    bucket: { x: 730, y: 480, w: 100, h: 90 },
    tools: [
      { kind: 'plank', w: 300, x: 300, y: 420, a: 0 }
    ]
  }
]
