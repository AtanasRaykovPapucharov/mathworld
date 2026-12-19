// Общо за 3D симулациите: рендерер, камера, светлини, OrbitControls, преоразмеряване,
// пауза извън екрана и почистване. Импортира се само от components/sims3d, затова three.js
// е в отделен файл, който се зарежда едва при натискане на „3D“.
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { onMounted, onBeforeUnmount, ref } from 'vue'

export { THREE }

export function hasWebGL () {
  try { const c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))) } catch (e) { return false }
}

/**
 * host: ref към <div>, в който се слага платното.
 * o: { cam: [x, y, z], target: [x, y, z], fov, near, far, autoRotate, minDist, maxDist, step(dt, t), aspect (височина/ширина) }
 */
export function useThree (host, o = {}) {
  const ok = ref(true); const touch = ref(false)
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(o.fov || 45, 1.6, o.near || 0.1, o.far || 2000)
  camera.position.set(...(o.cam || [0, 6, 12]))
  let renderer = null; let controls = null; let raf = 0; let ro = null; let io = null; let visible = true; let last = 0; let t = 0
  // светлини: мека околна + слънце отгоре
  scene.add(new THREE.HemisphereLight(0xcfd8ff, 0x1a1c3a, 0.9))
  const sun = new THREE.DirectionalLight(0xffffff, 1.6); sun.position.set(6, 12, 8); scene.add(sun)

  function size () {
    if (!renderer || !host.value) return
    const w = host.value.clientWidth || 600
    // на цял екран (SimFrame) картината взима цялата свободна височина
    const full = host.value.closest('.sim-frame.is-full')
    const h = full ? Math.round(Math.max(220, window.innerHeight * 0.72)) : Math.round(Math.min(window.innerHeight * 0.62, w * (o.aspect || 0.62)))
    renderer.setSize(w, h, false); renderer.domElement.style.width = '100%'; renderer.domElement.style.height = h + 'px'
    camera.aspect = w / h; camera.updateProjectionMatrix()
  }
  function frame (now) {
    raf = requestAnimationFrame(frame)
    if (!visible || document.hidden) { last = now; return }
    const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now; t += dt
    o.step?.(dt, t)
    if (controls?.enabled) controls.update()
    renderer.render(scene, camera)
  }
  onMounted(() => {
    if (!hasWebGL()) { ok.value = false; return }
    // телефон: по-малко пиксели (DPR ≤ 1.5) и без изглаждане при плътен екран, за да не загрява и да не накъсва
    const coarse = matchMedia('(pointer: coarse)').matches
    const dpr = window.devicePixelRatio || 1
    renderer = new THREE.WebGLRenderer({ antialias: !coarse || dpr < 2, alpha: true, powerPreference: coarse ? 'default' : 'high-performance' })
    renderer.setPixelRatio(Math.min(coarse ? 1.5 : 2, dpr))
    renderer.outputColorSpace = THREE.SRGBColorSpace
    host.value.appendChild(renderer.domElement)
    controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true; controls.dampingFactor = 0.08
    controls.target.set(...(o.target || [0, 0, 0]))
    controls.minDistance = o.minDist || 2; controls.maxDistance = o.maxDist || 80
    controls.autoRotate = !!o.autoRotate; controls.autoRotateSpeed = 0.8
    // телефон: един пръст превърта страницата, два пръста въртят и приближават
    touch.value = matchMedia('(pointer: coarse)').matches
    if (touch.value) {
      controls.touches = { ONE: null, TWO: THREE.TOUCH.DOLLY_ROTATE }
      // OrbitControls слага touch-action: none; връщаме вертикалното превъртане (и на обвивката)
      renderer.domElement.style.touchAction = 'pan-y'; host.value.style.touchAction = 'pan-y'
    }
    controls.addEventListener('start', () => { controls.autoRotate = false })
    // приближаваме от мястото, където сцената вече е сложила камерата (някои я местят при създаване)
    if (narrow()) { const tg = new THREE.Vector3(...(o.target || [0, 0, 0])); camera.position.sub(tg).multiplyScalar(o.narrowZoom ?? 0.85).add(tg) }
    size()
    ro = new ResizeObserver(size); ro.observe(host.value)
    window.addEventListener('resize', size) // завъртане на телефона, цял екран
    io = new IntersectionObserver(es => { visible = es[0].isIntersecting }); io.observe(host.value)
    raf = requestAnimationFrame(frame)
  })
  onBeforeUnmount(() => {
    cancelAnimationFrame(raf); ro?.disconnect(); window.removeEventListener('resize', size); io?.disconnect(); controls?.dispose()
    scene.traverse(x => {
      x.geometry?.dispose?.()
      const m = x.material; (Array.isArray(m) ? m : m ? [m] : []).forEach(mm => { mm.map?.dispose?.(); mm.dispose?.() })
    })
    renderer?.dispose(); renderer?.domElement?.remove()
  })
  // телефон (тясна сцена): камерата е с ~15 % по-близо до центъра, за да не изглежда всичко далечно и дребно
  const narrow = () => (host.value?.clientWidth || 999) < 600
  const startCam = () => {
    const c = new THREE.Vector3(...(o.cam || [0, 6, 12]))
    if (!narrow()) return c
    const tg = new THREE.Vector3(...(o.target || [0, 0, 0]))
    return c.sub(tg).multiplyScalar(o.narrowZoom ?? 0.85).add(tg)
  }
  const reset = () => { camera.position.copy(startCam()); controls?.target.set(...(o.target || [0, 0, 0])) }
  return { scene, camera, ok, touch, reset, get controls () { return controls }, get renderer () { return renderer } }
}

/** Надпис, който винаги гледа към камерата. */
export function label (text, { color = '#ffffff', size = 0.5, bg = 'rgba(11,13,34,.72)', bold = 800 } = {}) {
  // телефон: надписите са по-едри, иначе на малкия екран не се четат
  if (typeof matchMedia !== 'undefined' && matchMedia('(max-width: 599px)').matches) size *= 1.35
  const c = document.createElement('canvas'); const g = c.getContext('2d'); const fs = 64
  g.font = `${bold} ${fs}px Nunito, sans-serif`
  const w = Math.ceil(g.measureText(text).width) + 36; c.width = w; c.height = fs + 28
  g.font = `${bold} ${fs}px Nunito, sans-serif`
  if (bg) { g.fillStyle = bg; const r = 22; g.beginPath(); g.roundRect(0, 0, w, c.height, r); g.fill() }
  g.fillStyle = color; g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillText(text, w / 2, c.height / 2 + 2)
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true }))
  s.scale.set(size * (w / c.height), size, 1); s.renderOrder = 10
  return s
}
/** Сменя текста на надпис от label(). */
export function relabel (sprite, text, opts) {
  const n = label(text, opts); sprite.material.map.dispose(); sprite.material.map = n.material.map; sprite.scale.copy(n.scale); n.material.dispose()
}
/** Стрелка от точка в посока (THREE.Vector3), с дължина. */
export function arrow (color = 0xf5c451, head = 0.28) {
  const a = new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), new THREE.Vector3(), 1, color, head, head * 0.6)
  a.line.material.linewidth = 2
  return a
}
export const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.45, metalness: 0.05, ...o })
