import { ref, watch, onBeforeUnmount } from 'vue'

/** Координати на събитие в системата на SVG елемента (отчита viewBox и мащаб). */
export function toSvgPoint (svg, evt) {
  const pt = svg.createSVGPoint()
  pt.x = evt.clientX; pt.y = evt.clientY
  return pt.matrixTransform(svg.getScreenCTM().inverse())
}

/**
 * Влачене в SVG с Pointer Events (мишка + докосване).
 * В шаблона: <svg ref="svg" v-bind="drag.svgEvents"> и на дръжката @pointerdown="drag.begin($event, p => ...)".
 */
export function useSvgDrag (svgRef) {
  const active = ref(false)
  let cb = null
  function begin (evt, onMove) {
    evt.preventDefault()
    cb = onMove; active.value = true
    try { svgRef.value.setPointerCapture(evt.pointerId) } catch (e) { /* noop */ }
    onMove(toSvgPoint(svgRef.value, evt))
  }
  function move (evt) { if (active.value && cb) cb(toSvgPoint(svgRef.value, evt)) }
  function end () { active.value = false; cb = null }
  return { active, begin, svgEvents: { onPointermove: move, onPointerup: end, onPointercancel: end, onPointerleave: end } }
}

const easeInOut = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

/** Плавно „догонване“ на числова стойност — за анимирани преходи при плъзгачи. */
export function useTween (source, ms = 450) {
  const out = ref(source())
  let raf = 0
  watch(source, to => {
    cancelAnimationFrame(raf)
    const from = out.value; const t0 = performance.now()
    const step = now => {
      const t = Math.min(1, (now - t0) / ms)
      out.value = from + (to - from) * easeInOut(t)
      if (t < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
  })
  onBeforeUnmount(() => cancelAnimationFrame(raf))
  return out
}

/** Анимация с requestAnimationFrame; връща Promise, който се изпълнява накрая. */
export function animate (ms, onFrame, ease = easeInOut) {
  return new Promise(resolve => {
    const t0 = performance.now()
    const step = now => {
      const t = Math.min(1, (now - t0) / ms)
      onFrame(ease(t), t)
      if (t < 1) requestAnimationFrame(step); else resolve()
    }
    requestAnimationFrame(step)
  })
}

export const sleep = ms => new Promise(r => setTimeout(r, ms))

/** Гладка затворена „клякса“ — за острови и хълмове на картите (детерминирана по seed). */
export function blobPath (cx, cy, r, seed = 1, n = 9, jitter = 0.22, squash = 0.72) {
  let s = seed * 9301 + 49297
  const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280 }
  const pts = []
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2
    const rr = r * (1 - jitter + rnd() * jitter * 2)
    pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * squash])
  }
  let d = ''
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n]; const p1 = pts[i]; const p2 = pts[(i + 1) % n]; const p3 = pts[(i + 2) % n]
    if (i === 0) d += `M${p1[0].toFixed(1)},${p1[1].toFixed(1)}`
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]
    d += `C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`
  }
  return d + 'Z'
}

export const deg = rad => (rad * 180) / Math.PI
export const rad = d => (d * Math.PI) / 180
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v))

/** Вътрешен ъгъл при V (между лъчите към U и W): дъга с радиус rr, стойност в градуси, ъгъл на ъглополовящата. */
export function angleArc (V, U, W, rr = 30) {
  const a1 = Math.atan2(U.y - V.y, U.x - V.x); const a2 = Math.atan2(W.y - V.y, W.x - V.x)
  let d = a2 - a1
  while (d > Math.PI) d -= 2 * Math.PI
  while (d <= -Math.PI) d += 2 * Math.PI
  const s = d > 0 ? a1 : a2; const sw = Math.abs(d)
  const p0 = [V.x + rr * Math.cos(s), V.y + rr * Math.sin(s)]
  const p1 = [V.x + rr * Math.cos(s + sw), V.y + rr * Math.sin(s + sw)]
  return {
    d: `M${V.x},${V.y} L${p0[0].toFixed(2)},${p0[1].toFixed(2)} A${rr},${rr} 0 0,1 ${p1[0].toFixed(2)},${p1[1].toFixed(2)} Z`,
    deg: (sw * 180) / Math.PI,
    mid: s + sw / 2
  }
}
