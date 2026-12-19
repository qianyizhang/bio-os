// Playback time is editorial. Do not derive scientific time from frame deltas.
export function advance(time: number, deltaMs: number, speed: number, maxStep = 0.1) {
  return time + Math.max(0, Math.min(maxStep, deltaMs / 1000)) * speed
}

export function clocks(film: number, stage = film, ambient = film) {
  return { film, stage, ambient }
}
