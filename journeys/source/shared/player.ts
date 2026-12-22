type Camera = { yaw: number; pitch: number; playing: boolean; mode: number }
type Translate = (label: string) => string
const original: Translate = (label) => label
type Controls = {
  text?: Translate
  state: () => Camera
  play: (value: boolean) => void
  scrub: (seconds: number) => void
  orbit: (yaw: number, pitch: number) => void
  refresh: () => void
  resize: () => void
  reset: () => void
  zoom: (factor: number) => void
  exit: () => void
  cinema: (mode: number) => void
  flight: () => void
  step: (delta: number) => void
  sources: () => void
  button: (id: string, title: string, icon: string, action: () => void, caption?: string) => void
}
const el = (id: string) => document.getElementById(id)!
let timer = 0
function hint(text: string, ms: number) {
  const node = el('hint')
  clearTimeout(timer)
  node.textContent = text
  node.hidden = false
  timer = window.setTimeout(() => (node.hidden = true), ms)
}
export function cinemaMode(mode: number, text = original) {
  const film = el('film')
  film.classList.toggle('cinema', !!mode)
  film.classList.toggle('clean', mode === 2)
  if (mode === 1) hint(text('Space to play · C for clean video · Esc or double-click to return'), 2600)
  else el('hint').hidden = true
}
export const clampPitch = (value: number) => Math.max(-1.5, Math.min(1.5, value))
export function updateTip(hasLabels: boolean, isolated = false, text = original) {
  const tip = el('tip')
  const message = isolated
    ? 'Drag to rotate · Scroll to zoom'
    : hasLabels && !el('film').classList.contains('nolabel')
      ? 'Drag to orbit · Select a label to inspect'
      : 'Drag to orbit · Open Layers to look closer'
  const label = text(message)
  if (tip.textContent !== label) tip.textContent = label
}
export function player(c: Controls) {
  const { button, state } = c,
    canvas = el('world'),
    scrub = el('scrub') as HTMLInputElement
  button('prev', 'Previous step', 'M6 5v14M18 5v14L8 12z', () => c.step(-1))
  button('next', 'Next step', 'M18 5v14M6 5v14l10-7z', () => c.step(1))
  button('out', 'Zoom out', 'M5 12h14', () => c.zoom(0.8))
  button('increase', 'Zoom in', 'M5 12h14M12 5v14', () => c.zoom(1.25))
  button(
    'flight',
    'Camera flight (M)',
    'M3 6h12v12H3zM15 10l6-4v12l-6-4z',
    c.flight,
    'Camera flight',
  )
  button('reset', 'Reset view', 'M3 10a9 9 0 1 1 1 7M3 4v6h6', c.reset)
  button(
    'sources',
    'Sources and controls',
    'M5 3h9l5 5v13H5zM14 3v5h5M9 12h6M9 16h5',
    c.sources,
    'Sources',
  )
  button(
    'labels',
    'Toggle labels (L)',
    'M2 12Q12-4 22 12Q12 28 2 12M9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0',
    () => {
      el('labels').setAttribute('aria-pressed', String(!el('film').classList.toggle('nolabel')))
      c.refresh()
    },
    'Labels',
  )
  el('labels').setAttribute('aria-pressed', 'true')
  button(
    'cinema',
    'Cinema (C) · press C again for clean video, Esc to exit',
    'M3 5h18v14H3zM4 9h16M4 15h16M8 5v4m8-4v4M8 15v4m8-4v4',
    () => c.cinema(1),
    'Cinema',
  )
  button('full', 'Full screen (F)', 'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6', async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      hint((c.text ?? original)('Full screen unavailable here. Use the browser’s View menu or C for Cinema.'), 3700)
    }
  })
  scrub.oninput = () => c.scrub(+scrub.value)
  let drag: number[] | undefined
  canvas.onpointerdown = (e) => {
    const s = state()
    if (!s.mode) c.play(false)
    canvas.setPointerCapture(e.pointerId)
    drag = [e.clientX, e.clientY, s.yaw, s.pitch]
  }
  canvas.onpointermove = (e) => {
    if (drag)
      c.orbit(
        drag[2] + (e.clientX - drag[0]) * 0.009,
        clampPitch(drag[3] + (e.clientY - drag[1]) * 0.009),
      )
  }
  canvas.onlostpointercapture = () => {
    drag = undefined
  }
  canvas.ondblclick = () => (state().mode ? c.cinema(0) : c.reset())
  canvas.onwheel = (e) => {
    e.preventDefault()
    c.zoom(Math.exp(-e.deltaY * 0.001))
  }
  document.addEventListener('keydown', (e) => {
    if (document.querySelector('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey) return
    const k = e.key.toLowerCase(),
      s = state(),
      target = e.target as HTMLElement
    if (k === 'escape') return c.exit()
    if (k === 'm') return c.flight()
    if (k === 'c') return c.cinema((s.mode + 1) % 3)
    if (k === 'l' || k === 'f') return el(k === 'l' ? 'labels' : 'full').click()
    if (target.matches('select,input') && !s.mode && k !== ' ') return
    if (k === ' ' && (!target.matches('button') || s.mode || target.matches('#play'))) {
      e.preventDefault()
      c.play(!s.playing)
    }
    if (k === 'home') {
      e.preventDefault()
      c.reset()
      c.scrub(0)
    }
    if (k === '+' || k === '-') c.zoom(k === '+' ? 1.2 : 1 / 1.2)
    if (k.startsWith('arrow') && target === canvas) {
      e.preventDefault()
      c.orbit(
        s.yaw + (k === 'arrowleft' ? -0.14 : k === 'arrowright' ? 0.14 : 0),
        clampPitch(s.pitch + (k === 'arrowup' ? -0.14 : k === 'arrowdown' ? 0.14 : 0)),
      )
    }
  })
  window.onresize = c.resize
  document.onvisibilitychange = () => {
    if (document.hidden) c.play(false)
  }
}
export function factIcon(value: string) {
  if (/Slow motion|second|minute|day|hour|years|ms\b|\/\s*(?:s|min)\b/.test(value))
    return 'M12 3a9 9 0 1 0 .01 0M12 7v5l4 2'
  if (/nm|µm|micromet|nanomet/.test(value)) return 'M3 7h18v10H3zM7 7v5m5-5v3m5-3v5'
  if (/\d|[Tt]wo|[Ff]our|[Oo]ne /.test(value)) return 'M5 6h14M5 12h14M5 18h14M8 3v6m8 0v6m-6 0v6'
  return 'M4 12h16m-6-6 6 6-6 6M4 6v12'
}
