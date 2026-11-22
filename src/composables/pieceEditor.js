// Редактор на части върху платно (машината на Голдбърг, работилницата на изобретателя).
// По-лесно хващане (с толеранс, по-голям за пръст), дръжка за въртене, въртене с два пръста,
// двоен клик/допир за +15°, клавиши (стрелки, Q/E, Delete, Esc) и подсветка при посочване.
import { ref } from 'vue'
import Matter from 'matter-js'

const segDist = (p, a, b) => {
  const dx = b.x - a.x; const dy = b.y - a.y; const L = dx * dx + dy * dy || 1
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / L))
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy))
}
/** Разстояние от точка до тяло (0, ако е вътре). */
export function distToBody (b, p) {
  if (b.circleRadius) return Math.max(0, Math.hypot(b.position.x - p.x, b.position.y - p.y) - b.circleRadius)
  if (Matter.Vertices.contains(b.vertices, p)) return 0
  const v = b.vertices; let m = Infinity
  for (let i = 0; i < v.length; i++) m = Math.min(m, segDist(p, v[i], v[(i + 1) % v.length]))
  return m
}
/** Половината дължина по посоката на ъгъла. */
function halfLen (b) {
  const c = Math.cos(b.angle); const s = Math.sin(b.angle)
  return Math.max(...b.vertices.map(v => (v.x - b.position.x) * c + (v.y - b.position.y) * s))
}
const norm = d => ((Math.round(d) % 360) + 360) % 360

/**
 * cv: ref към <canvas>. o: {
 *   W, H, editing(): bool, pieces(): [{ id, body, bodies?, rotatable }], item(id): { x, y, deg, a },
 *   selected: ref(id | null | -1), none: стойността за „нищо“, changed(): след всяка промяна,
 *   remove?(id), rotSnap: 5 | 15
 * }
 */
export function usePieceEditor (cv, o) {
  const hover = ref(null); const mode = ref('') // '' | 'move' | 'rot' | 'pinch'
  const pointers = new Map()
  let off = null; let startP = null; let moved = false; let base = null; let lastTap = null; let downId = null
  const snap = o.rotSnap || 15
  const isNone = id => id === o.none || id === undefined
  const scale = () => cv.value.getBoundingClientRect().width / o.W
  const pt = e => { const r = cv.value.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width) * o.W, y: ((e.clientY - r.top) / r.height) * o.H } }
  const tol = e => ((e.pointerType === 'touch' || e.pointerType === 'pen') ? 26 : 10) / scale()
  const pieceOf = id => o.pieces().find(p => p.id === id)

  /** Дръжката за въртене на избраната част (или null). */
  function handle () {
    const id = o.selected.value; if (isNone(id)) return null
    const p = pieceOf(id); if (!p || !p.rotatable) return null
    const b = p.body; const L = halfLen(b) + 26 / Math.max(0.6, scale())
    return { x: b.position.x + Math.cos(b.angle) * L, y: b.position.y + Math.sin(b.angle) * L, cx: b.position.x, cy: b.position.y, r: 12 }
  }
  function pick (p, t) {
    let best = null; let bd = Infinity
    const list = o.pieces()
    for (let i = list.length - 1; i >= 0; i--) { const d = Math.min(...(list[i].bodies || [list[i].body]).map(b => distToBody(b, p))); if (d < bd - 0.01) { bd = d; best = list[i] } }
    return best && bd <= t ? best.id : o.none
  }
  function setDeg (it, deg) { it.deg = Math.round(deg / snap) * snap; it.a = (it.deg * Math.PI) / 180 }
  function rotate (dir) {
    const id = o.selected.value; if (isNone(id) || !pieceOf(id)?.rotatable) return
    const it = o.item(id); setDeg(it, (it.deg || 0) + dir * 15); o.changed()
  }
  function moveTo (it, x, y) {
    it.x = Math.max(20, Math.min(o.W - 20, Math.round(x / 10) * 10))
    it.y = Math.max(20, Math.min(o.H - 20, Math.round(y / 10) * 10))
  }

  function down (e) {
    if (!o.editing()) return
    const p = pt(e); pointers.set(e.pointerId, p)
    try { cv.value.setPointerCapture(e.pointerId) } catch (err) { /* noop */ }
    cv.value.focus?.({ preventScroll: true })
    // втори пръст: въртене на избраната част
    if (pointers.size === 2) {
      const id = o.selected.value
      if (!isNone(id) && pieceOf(id)?.rotatable) {
        const [a, b] = [...pointers.values()]
        base = { ang: Math.atan2(b.y - a.y, b.x - a.x), deg: o.item(id).deg || 0 }; mode.value = 'pinch'
      }
      return
    }
    startP = p; moved = false
    const h = handle()
    if (h && Math.hypot(p.x - h.x, p.y - h.y) <= h.r + tol(e)) { mode.value = 'rot'; downId = o.selected.value; return }
    const id = pick(p, tol(e))
    o.selected.value = id; downId = id
    if (!isNone(id)) { const it = o.item(id); off = { x: p.x - it.x, y: p.y - it.y }; mode.value = 'move' } else mode.value = ''
  }
  function move (e) {
    const p = pt(e)
    if (!pointers.has(e.pointerId)) { // само посочване с мишката
      if (o.editing() && e.pointerType === 'mouse') {
        const h = handle()
        hover.value = h && Math.hypot(p.x - h.x, p.y - h.y) <= h.r + tol(e) ? 'rot' : pick(p, tol(e))
      }
      return
    }
    pointers.set(e.pointerId, p)
    const id = o.selected.value; if (isNone(id)) return
    const it = o.item(id)
    if (mode.value === 'pinch' && pointers.size >= 2 && base) {
      const [a, b] = [...pointers.values()]
      const ang = Math.atan2(b.y - a.y, b.x - a.x)
      setDeg(it, base.deg + ((ang - base.ang) * 180) / Math.PI); o.changed(); return
    }
    if (startP && Math.hypot(p.x - startP.x, p.y - startP.y) > 4 / scale()) moved = true
    if (mode.value === 'rot') {
      const h = handle(); if (!h) return
      setDeg(it, (Math.atan2(p.y - h.cy, p.x - h.cx) * 180) / Math.PI); o.changed()
    } else if (mode.value === 'move' && off && moved) { moveTo(it, p.x - off.x, p.y - off.y); o.changed() }
  }
  function up (e) {
    pointers.delete(e.pointerId)
    if (pointers.size) { if (mode.value === 'pinch') mode.value = ''; return }
    // двоен допир/клик върху същата част, без местене: +15°
    if (mode.value === 'move' && !moved && !isNone(downId)) {
      const now = performance.now()
      if (lastTap && lastTap.id === downId && now - lastTap.t < 380) { rotate(1); lastTap = null } else lastTap = { id: downId, t: now }
    }
    mode.value = ''; off = null; base = null
  }
  function leave () { if (!pointers.size) hover.value = null }
  function key (e) {
    if (!o.editing()) return
    const id = o.selected.value
    if (e.key === 'Escape') { o.selected.value = o.none; return }
    if (isNone(id)) return
    const it = o.item(id); const st = e.shiftKey ? 50 : 10
    const mv = { ArrowLeft: [-st, 0], ArrowRight: [st, 0], ArrowUp: [0, -st], ArrowDown: [0, st] }[e.key]
    if (mv) { e.preventDefault(); moveTo(it, it.x + mv[0], it.y + mv[1]); o.changed(); return }
    if (e.key === 'q' || e.key === 'Q' || e.key === '[') { e.preventDefault(); rotate(-1); return }
    if (e.key === 'e' || e.key === 'E' || e.key === ']') { e.preventDefault(); rotate(1); return }
    if ((e.key === 'Delete' || e.key === 'Backspace') && o.remove) { e.preventDefault(); o.remove(id) }
  }
  /** Курсорът според мястото под мишката. */
  const cursor = () => (!o.editing() ? 'default' : mode.value === 'move' ? 'grabbing' : mode.value === 'rot' || mode.value === 'pinch' || hover.value === 'rot' ? 'crosshair' : !isNone(hover.value) && hover.value !== null ? 'grab' : 'default')

  /** Рисува дръжката за въртене и ъгъла; извиква се в края на draw(). */
  function drawOverlay (c) {
    if (!o.editing()) return
    const id = o.selected.value
    // подсветка на частта под мишката
    if (!isNone(hover.value) && hover.value !== null && hover.value !== 'rot' && hover.value !== id && !mode.value) {
      const p = pieceOf(hover.value)
      if (p) { c.save(); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2; c.setLineDash([5, 4]); (p.bodies || [p.body]).forEach(b => outline(c, b)); c.restore() }
    }
    const h = handle(); if (!h) return
    const s = 1 / Math.max(0.6, scale())
    c.save()
    c.strokeStyle = 'rgba(61,214,198,.7)'; c.lineWidth = 2; c.setLineDash([4, 4])
    c.beginPath(); c.moveTo(h.cx, h.cy); c.lineTo(h.x, h.y); c.stroke(); c.setLineDash([])
    const r = h.r * Math.min(1.6, s)
    c.fillStyle = mode.value === 'rot' || hover.value === 'rot' ? '#5be39b' : '#3dd6c6'
    c.beginPath(); c.arc(h.x, h.y, r, 0, Math.PI * 2); c.fill()
    c.fillStyle = '#141731'; c.font = `900 ${Math.round(r * 1.3)}px Nunito, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'
    c.fillText('↻', h.x, h.y + 1)
    if (mode.value === 'rot' || mode.value === 'pinch') {
      const it = o.item(id); const txt = norm(it.deg || 0) + '°'
      c.font = `800 ${Math.round(14 * Math.min(1.6, s))}px Nunito, sans-serif`
      const tw = c.measureText(txt).width + 12
      c.fillStyle = 'rgba(11,13,34,.85)'; c.fillRect(h.x - tw / 2, h.y - r - 26 * Math.min(1.6, s), tw, 20 * Math.min(1.6, s))
      c.fillStyle = '#fff'; c.fillText(txt, h.x, h.y - r - 16 * Math.min(1.6, s))
    }
    c.restore()
  }
  function outline (c, b) {
    c.beginPath()
    if (b.circleRadius) c.arc(b.position.x, b.position.y, b.circleRadius + 4, 0, Math.PI * 2)
    else b.vertices.forEach((v, i) => (i ? c.lineTo(v.x, v.y) : c.moveTo(v.x, v.y)))
    c.closePath(); c.stroke()
  }

  return { hover, mode, rotate, cursor, drawOverlay, events: { onPointerdown: down, onPointermove: move, onPointerup: up, onPointercancel: up, onPointerleave: leave, onKeydown: key } }
}
