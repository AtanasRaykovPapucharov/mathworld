// Портрет, „изсечен“ на монета. Всичко се рисува в платно (canvas):
// 1) карта на височините: ръб, вдлъбнато поле, релеф от портрета (по яркостта му), надпис и зърнест кант;
// 2) от наклона на картата се смятат нормали и светлина (дифузна + отблясък), както при истински метал.
// Ползва се за истински снимки (public/nobel/, public/scientists/); може и с аватар (face), ако някъде потрябва.
// Готовите монети се пазят в паметта, за да не се рисуват отново.
import { svgDataUrl } from 'components/avatar/avatar'

export const METALS = {
  gold: { dark: [92, 62, 14], mid: [201, 151, 58], light: [255, 236, 170] },
  bronze: { dark: [78, 44, 26], mid: [184, 118, 72], light: [250, 208, 168] },
  silver: { dark: [62, 66, 82], mid: [168, 174, 192], light: [244, 246, 255] },
  iron: { dark: [26, 28, 46], mid: [72, 76, 108], light: [128, 134, 172] }
}

const cache = new Map()
let queue = Promise.resolve()

function loadImage (src) {
  return new Promise((resolve, reject) => { const img = new Image(); img.decoding = 'async'; img.onload = () => resolve(img); img.onerror = reject; img.src = src })
}

// надпис по дъга: горе по часовника, долу обратно, за да се чете отвън
function arcText (ctx, text, cx, cy, r, top) {
  const chars = [...text]; const widths = chars.map(c => ctx.measureText(c).width)
  const total = widths.reduce((a, b) => a + b, 0) + (chars.length - 1) * r * 0.012
  let a = (top ? -Math.PI / 2 : Math.PI / 2) + (top ? -1 : 1) * (total / r) / 2
  chars.forEach((c, i) => {
    const w = widths[i]; const step = (w + r * 0.012) / r
    const mid = a + (top ? 1 : -1) * (w / r) / 2
    ctx.save(); ctx.translate(cx + Math.cos(mid) * r, cy + Math.sin(mid) * r); ctx.rotate(mid + (top ? Math.PI / 2 : -Math.PI / 2)); ctx.fillText(c, -w / 2, 0); ctx.restore()
    a += (top ? 1 : -1) * step
  })
}

async function draw ({ face, photo, size, metal, top, bottom }) {
  const S = size; const R = S / 2 - 1; const cx = S / 2; const cy = S / 2
  const withText = !!(top || bottom)
  const rin = R * (withText ? 0.74 : 0.86)
  // ── портретът, изрязан в кръг ──
  const pc = document.createElement('canvas'); pc.width = pc.height = S; const p = pc.getContext('2d')
  const img = await loadImage(photo || svgDataUrl(face))
  p.save(); p.beginPath(); p.arc(cx, cy, rin * 0.97, 0, Math.PI * 2); p.clip()
  const iw = img.naturalWidth || 200; const ih = img.naturalHeight || 200; const k = Math.max((rin * 2) / iw, (rin * 2) / ih)
  p.drawImage(img, cx - (iw * k) / 2, cy - (ih * k) / 2 - (photo ? rin * 0.06 : 0), iw * k, ih * k); p.restore()
  const pd = p.getImageData(0, 0, S, S).data
  // ── карта на височините ──
  const hc = document.createElement('canvas'); hc.width = hc.height = S; const g = hc.getContext('2d')
  g.fillStyle = '#000'; g.fillRect(0, 0, S, S)
  g.fillStyle = 'rgb(190,190,190)'; g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.fill()
  g.fillStyle = 'rgb(150,150,150)'; g.beginPath(); g.arc(cx, cy, R * 0.93, 0, Math.PI * 2); g.fill()
  g.fillStyle = 'rgb(205,205,205)'
  const beads = Math.round(S * 0.42)
  for (let i = 0; i < beads; i++) { const a = (i / beads) * Math.PI * 2; g.beginPath(); g.arc(cx + Math.cos(a) * R * 0.965, cy + Math.sin(a) * R * 0.965, Math.max(0.8, S * 0.007), 0, Math.PI * 2); g.fill() }
  g.strokeStyle = 'rgb(215,215,215)'; g.lineWidth = Math.max(1, S * 0.012); g.beginPath(); g.arc(cx, cy, rin + g.lineWidth, 0, Math.PI * 2); g.stroke()
  if (withText) {
    g.fillStyle = 'rgb(240,240,240)'; g.font = `800 ${Math.round(S * 0.075)}px Nunito, system-ui, sans-serif`; g.textBaseline = 'middle'
    const rt = (R * 0.93 + rin) / 2
    if (top) arcText(g, top, cx, cy, rt, true)
    if (bottom) arcText(g, bottom, cx, cy, rt, false)
  }
  const hd = g.getImageData(0, 0, S, S).data
  const H = new Float32Array(S * S)
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const i = y * S + x; const o = i * 4; const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy)
      if (d < rin * 0.97) {
        // поле на монетата (ниско) + релеф: по-светлото в портрета е по-високо
        const L = (0.3 * pd[o] + 0.59 * pd[o + 1] + 0.11 * pd[o + 2]) / 255
        H[i] = 0.28 + 0.5 * Math.pow(L, 0.9)
      } else H[i] = hd[o] / 255
    }
  }
  // леко размиване: релефът е изсечен, не нарязан
  const B = new Float32Array(S * S)
  for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { let s = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) s += H[(y + dy) * S + x + dx]; B[y * S + x] = s / 9 }
  // ── светлина ──
  const M = METALS[metal] || METALS.gold
  const out = document.createElement('canvas'); out.width = out.height = S; const o2 = out.getContext('2d'); const od = o2.createImageData(S, S)
  const lx = -0.55; const ly = -0.62; const lz = 0.56; const ll = Math.hypot(lx, ly, lz)
  const hx = lx / ll; const hy = ly / ll; const hz = lz / ll + 1; const hl = Math.hypot(hx, hy, hz)
  const strength = S * 0.06
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x; const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy)
      if (d > R + 1) continue
      const nx = -(B[i + 1] - B[i - 1]) * strength; const ny = -(B[i + S] - B[i - S]) * strength; const nl = Math.hypot(nx, ny, 1)
      const dif = Math.max(0, (nx * lx + ny * ly + lz) / (nl * ll))
      const sp = Math.pow(Math.max(0, (nx * hx + ny * hy + hz) / (nl * hl)), 28)
      const t = Math.min(1, 0.2 + 0.95 * dif) * (0.82 + 0.18 * B[i])
      const o = i * 4
      for (let c = 0; c < 3; c++) {
        const base = t < 0.5 ? M.dark[c] + (M.mid[c] - M.dark[c]) * (t / 0.5) : M.mid[c] + (M.light[c] - M.mid[c]) * ((t - 0.5) / 0.5)
        od.data[o + c] = Math.min(255, base + sp * 120)
      }
      od.data[o + 3] = Math.round(255 * Math.max(0, Math.min(1, R + 0.5 - d))) // гладък ръб
    }
  }
  o2.putImageData(od, 0, 0)
  return out.toDataURL('image/png')
}

/** Връща data-URL на монета. Рисуването става едно по едно, за да не спира страницата. */
export function coinImage (opts) {
  const key = JSON.stringify([opts.photo || opts.face, opts.size, opts.metal, opts.top || '', opts.bottom || ''])
  if (cache.has(key)) return cache.get(key)
  const job = queue.then(() => new Promise(resolve => {
    const run = () => draw(opts).then(resolve, () => resolve(''))
    if ('requestIdleCallback' in window) window.requestIdleCallback(run, { timeout: 300 }); else setTimeout(run, 0)
  }))
  queue = job.catch(() => {})
  cache.set(key, job)
  return job
}
