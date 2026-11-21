// Пренасяне на прогреса между устройства без сървър: всички ключове atlas.* от localStorage
// във файл или в линк (компресиран с deflate и кодиран base64url, за QR код).
const PREFIX = 'atlas.'
// lite: без запомнените симулации и дневника, за да стане QR кодът по-малък
const LITE_SKIP = ['atlas.sims.v1', 'atlas.notebook.v1']
export function collect (lite = false) {
  const data = {}
  for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith(PREFIX) && !(lite && LITE_SKIP.includes(k))) data[k] = localStorage.getItem(k) }
  return { app: 'atlas', v: 1, at: new Date().toISOString(), data }
}
export function apply (pack) {
  if (!pack || pack.app !== 'atlas' || typeof pack.data !== 'object') throw new Error('bad')
  const keys = Object.keys(pack.data).filter(k => k.startsWith(PREFIX) && typeof pack.data[k] === 'string')
  if (!keys.length) throw new Error('empty')
  for (let i = localStorage.length - 1; i >= 0; i--) { const k = localStorage.key(i); if (k && k.startsWith(PREFIX) && !(pack.lite && LITE_SKIP.includes(k))) localStorage.removeItem(k) }
  for (const k of keys) localStorage.setItem(k, pack.data[k])
  return keys.length
}
// кратко резюме за преглед преди внасяне
export function summary (pack) {
  const get = k => { try { return JSON.parse(pack.data[k] || 'null') } catch { return null } }
  const pr = get('atlas.progress.v1') || {}; const pf = get('atlas.profile.v1') || {}; const pl = get('atlas.play.v1') || {}
  return { crystals: Object.keys(pr.done || {}).length, name: pf.name || '', xp: pl.xp || 0, at: pack.at }
}
const b64u = bytes => { let s = ''; for (const b of bytes) s += String.fromCharCode(b); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') }
const unb64u = s => { const t = atob(s.replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(t, c => c.charCodeAt(0)) }
async function pipe (bytes, stream) { return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer()) }
export const canCompress = typeof CompressionStream !== 'undefined'
export async function encode (pack) {
  const raw = new TextEncoder().encode(JSON.stringify(pack))
  return b64u(await pipe(raw, new CompressionStream('deflate-raw')))
}
export async function decode (s) {
  const raw = await pipe(unb64u(s), new DecompressionStream('deflate-raw'))
  return JSON.parse(new TextDecoder().decode(raw))
}
export function download (pack) {
  const blob = new Blob([JSON.stringify(pack)], { type: 'application/json' })
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `atlas-progress-${pack.at.slice(0, 10)}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000)
}
// QR кодът побира около 2900 байта; оставяме малко резерв
export const QR_MAX = 2600
