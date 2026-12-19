type Orbit = { yaw: number; pitch: number; zoom: number; at: number }
export function guidedView(start: Orbit, now: number, duration: number, steady: boolean) {
  const t = steady ? 1 : Math.max(0, Math.min(1, (now - start.at) / duration))
  const rest = 1 - t * t * (3 - 2 * t)
  return {
    yaw: start.yaw * rest,
    pitch: start.pitch * rest,
    zoom: 1 + (start.zoom - 1) * rest,
    settle: rest ? start : null,
  }
}

// The renderer projects a landmark with its own camera. Convert normalized
// device coordinates to the local CSS viewport, never device pixels.
export function screenPoint(p: { x: number; y: number; z: number }, width: number, height: number) {
  return [((1 + p.x) * width) / 2, ((1 - p.y) * height) / 2, p.z] as const
}
