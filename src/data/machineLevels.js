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
    hint: { x: 340, y: 280, deg: 15 },
    bucket: { x: 560, y: 480, w: 150, h: 90 },
    tools: [
      { kind: 'plank', w: 260, x: 600, y: 60, a: 0 }
    ]
  },
  {
    id: 2,
    ball: { x: 60, y: 60, r: 14 },
    static: [
      { x: 110, y: 90, w: 160, h: 14, a: 0.25 },
      { x: 420, y: 420, w: 30, h: 160, a: 0 },
      { x: 400, y: 494, w: 800, h: 12, a: 0 }
    ],
    hint: { x: 280, y: 220, deg: 45 },
    bucket: { x: 660, y: 480, w: 150, h: 90 },
    tools: [
      { kind: 'plank', w: 240, x: 560, y: 40, a: 0 },
      { kind: 'bouncer', w: 120, x: 700, y: 120, a: 0 }
    ]
  },
  {
    id: 3,
    ball: { x: 40, y: 60, r: 14 },
    static: [
      { x: 90, y: 90, w: 120, h: 14, a: 0.3 },
      { x: 520, y: 260, w: 340, h: 14, a: 0.04 },
      { x: 687, y: 257, w: 6, h: 5, a: 0 },
      { x: 400, y: 494, w: 800, h: 12, a: 0 }
    ],
    dyn: [
      { kind: 'ball2', x: 672, y: 246, r: 12 }
    ],
    goalBody: 'ball2',
    hint: { x: 210, y: 180, deg: 15 },
    bucket: { x: 728, y: 480, w: 120, h: 90 },
    tools: [
      { kind: 'plank', w: 300, x: 300, y: 420, a: 0 }
    ]
  },
  {
    id: 4,
    // Верижна реакция: топчето удря редица от три топчета; само последното трябва да влезе в кофата.
    ball: { x: 40, y: 60, r: 14 },
    static: [
      { x: 90, y: 90, w: 120, h: 14, a: 0.3 },
      { x: 520, y: 260, w: 340, h: 14, a: 0.04 },
      { x: 687, y: 257, w: 6, h: 5, a: 0 },
      { x: 400, y: 494, w: 800, h: 12, a: 0 }
    ],
    dyn: [
      { kind: 'ball2', x: 624, y: 244, r: 12 },
      { kind: 'ball2', x: 648, y: 245, r: 12 },
      { kind: 'ball2', x: 672, y: 246, r: 12 }
    ],
    goalBody: 'ball2',
    onlyGoal: true,
    hint: { x: 180, y: 180, deg: 15 },
    bucket: { x: 728, y: 480, w: 120, h: 90 },
    tools: [
      { kind: 'plank', w: 300, x: 300, y: 420, a: 0 }
    ]
  }
]
