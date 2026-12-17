import * as T from 'three'
import { lobe } from './forms.js'
import { mesh } from './shapes.js'
export const V = (...v) => new T.Vector3(...v),
  { sin, cos, PI } = Math,
  TAU = 2 * PI
export const clamp = (n, a = 0, b = 1) => Math.min(b, Math.max(a, n)),
  mix = (x, y, u) => x + (y - x) * u
export function ease(t, a, b) {
  let u = clamp((t - a) / (b - a))
  return u * u * (3 - 2 * u)
}
export const span = (t, a, b, c, d) => ease(t, a, b) * (1 - ease(t, c, d))
export function group(parent, ...xyz) {
  let g = new T.Group()
  parent.add(g)
  if (xyz.length) g.position.set(...xyz)
  return g
}
export function seed(n) {
  return () => (n = (n * 16807) % 2147483647) / 2147483647
}
export function part(p, c, x, y, z, a, b, d, geo = lobe) {
  const m = mesh(p, geo, c)
  m.position.set(x, y, z)
  m.scale.set(a, b, d)
  return m
}
