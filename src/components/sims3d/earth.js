// Опростена карта на Земята (равноъгълна проекция) за 3D сцените: океан, груби контури на континентите.
// Контурите са приблизителни (дължина, ширина в градуси), само за ориентация.
const LAND = [
  [[-17, 21], [-5, 36], [10, 37], [32, 31], [43, 12], [51, 11], [40, -15], [35, -25], [20, -35], [12, -17], [9, 4], [-8, 5], [-17, 14]],
  [[-10, 36], [-9, 43], [-1, 46], [-5, 48], [5, 52], [8, 57], [5, 61], [15, 69], [30, 70], [40, 66], [50, 47], [40, 41], [27, 40], [23, 36], [12, 38], [3, 43]],
  [[40, 41], [50, 47], [40, 66], [70, 73], [110, 77], [140, 72], [180, 68], [160, 60], [135, 43], [122, 30], [110, 20], [105, 10], [100, 1], [80, 8], [72, 20], [60, 25], [50, 30], [35, 33]],
  [[-168, 66], [-140, 70], [-95, 72], [-80, 63], [-60, 55], [-53, 47], [-70, 42], [-81, 30], [-80, 25], [-97, 26], [-97, 18], [-87, 15], [-80, 8], [-105, 20], [-117, 32], [-125, 48], [-135, 58], [-150, 60]],
  [[-80, 8], [-60, 10], [-35, -6], [-40, -22], [-58, -38], [-68, -55], [-75, -45], [-71, -18], [-81, -4]],
  [[114, -22], [130, -12], [142, -11], [153, -25], [146, -39], [135, -35], [115, -34]],
  [[-50, 60], [-20, 70], [-25, 83], [-60, 82], [-73, 77]]
]
export function earthTexture (THREE) {
  const W = 1024; const H = 512; const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d')
  const grd = g.createLinearGradient(0, 0, 0, H); grd.addColorStop(0, '#1f5fb0'); grd.addColorStop(0.5, '#2f7de0'); grd.addColorStop(1, '#1f5fb0')
  g.fillStyle = grd; g.fillRect(0, 0, W, H)
  const X = lon => ((lon + 180) / 360) * W; const Y = lat => ((90 - lat) / 180) * H
  g.fillStyle = '#4f9a4a'; g.strokeStyle = '#3d7d3a'; g.lineWidth = 3; g.lineJoin = 'round'
  for (const poly of LAND) { g.beginPath(); poly.forEach(([lo, la], i) => (i ? g.lineTo(X(lo), Y(la)) : g.moveTo(X(lo), Y(la)))); g.closePath(); g.fill(); g.stroke() }
  g.fillStyle = '#eef4ff'; g.fillRect(0, Y(-70), W, H - Y(-70)); g.fillRect(0, 0, W, Y(80))
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace
  return tex
}
