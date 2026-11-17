// Нива за „Работилницата на изобретателя“ (800 × 500). Всяко ниво има решение с една част —
// намерено с изчерпателно търсене (x, y през 20 px, ъгъл през 15°); подсказката е едно от тези решения.
// Без частта нито едно ниво не се решава.
const floor = { x: 400, y: 494, w: 800, h: 12 }
export const LEVELS = [
  { id: 1, name: 'domino', hint: { x: 240, y: 180, deg: 15 },
    ball: { x: 50, y: 60, r: 14 },
    static: [{ x: 110, y: 95, w: 160, h: 14, a: 0.3 }, { x: 540, y: 300, w: 320, h: 14 }, floor],
    dyn: [...[0, 1, 2, 3, 4, 5].map(i => ({ kind: 'domino', x: 420 + i * 34, y: 263, w: 12, h: 60 })), { kind: 'ball2', x: 636, y: 281, r: 12, goal: true }],
    bucket: { x: 745, y: 480, w: 100, h: 90 },
    tools: [{ kind: 'plank', w: 240, x: 600, y: 60 }] },
  { id: 2, name: 'fan', hint: { x: 240, y: 220, deg: -60 },
    ball: { x: 50, y: 60, r: 14 },
    static: [{ x: 110, y: 95, w: 160, h: 14, a: 0.3 }, { x: 430, y: 360, w: 24, h: 260 }, floor],
    bucket: { x: 640, y: 480, w: 180, h: 90 },
    tools: [{ kind: 'fan', x: 720, y: 60 }] },
  { id: 3, name: 'conveyor', hint: { x: 160, y: 120, deg: -45 },
    ball: { x: 150, y: 60, r: 14 },
    static: [{ x: 50, y: 370, w: 20, h: 260 }, { x: 330, y: 370, w: 20, h: 260 }, { x: 470, y: 300, w: 280, h: 14, a: 0.25 }, floor],
    bucket: { x: 690, y: 480, w: 160, h: 90 },
    tools: [{ kind: 'conveyor', w: 240, x: 600, y: 60 }] },
  { id: 4, name: 'seesaw', hint: { x: 540, y: 320, deg: -75 },
    static: [{ x: 690, y: 100, w: 200, h: 14, a: -0.22 }, floor],
    dyn: [{ kind: 'weight', x: 760, y: 50, r: 20 }, { kind: 'seesaw', x: 400, y: 440, w: 260, a: 0.18 }, { kind: 'ball2', x: 285, y: 400, r: 12, goal: true }],
    bell: { x: 340, y: 185, w: 90, h: 60 },
    tools: [{ kind: 'plank', w: 240, x: 150, y: 60 }] }
]
