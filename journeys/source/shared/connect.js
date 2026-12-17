// Fixed sibling paths only. Navigation is explicit and neither movie fetches the other.
// A single detour carries a bounded, versioned view snapshot in the fragment.
import { links } from './timeline.ts'
const valid = (n, lo, hi, fallback) => (Number.isFinite(n) && n >= lo && n <= hi ? n : fallback)
export function connect({ id, duration, ui, seek, play, state, restore }) {
  const params = new URLSearchParams(location.hash.slice(1))
  const routes = links[id] || []
  const control = document.getElementById('companion')
  control.hidden = !routes.length
  for (const [i, route] of routes.entries()) {
    const link = i ? control.cloneNode(false) : control
    if (i) {
      link.removeAttribute('id')
      control.after(link)
    }
    const other = route.id
    setup(link, route, other)
  }
  function setup(link, route, other) {
    const linked = params.get('journey') === '1'
    const back = linked && params.get('from') === other
    const settings = ui.settings
    const read = (key, max, fallback) => valid(Number.parseFloat(params.get(key)), 0, max, fallback)
    const labels = document.getElementById('labels'),
      speed = document.getElementById('speed')
    if (linked && !back) {
      const flags = params.get('layers') || ''
      if (/^[01]{7}$/.test(flags)) {
        for (const [i, k] of ['anatomy', 'activity', 'map', 'scale', 'rate', 'code'].entries()) {
          settings[k] = flags[i] === '1'
          if (i >= 2)
            document
              .getElementById('film')
              .classList.toggle('no' + k[0].toUpperCase() + k.slice(1), !settings[k])
        }
        if ((flags[6] === '1') !== (labels.getAttribute('aria-pressed') === 'true')) labels.click()
      }
      for (const key of ['reveal', 'interior', 'timing']) settings[key] = params.get(key) !== '0'
      settings.surface = params.get('surface') !== '0'
      settings.opacity = read('opacity', 75, settings.opacity)
      speed.selectedIndex = Math.floor(read('speed', speed.options.length - 1, 2))
    }
    if (link === control) seek(linked ? read('at', duration, 0) : 0)
    if (linked && !back)
      restore({
        zoom: read('zoom', 4, 1) || 1,
        yaw: read('yaw', 2 * Math.PI, 0),
        pitch: read('pitch', 4, 2) - 2,
        reduce: params.get('steady') === '1',
      })
    const label = (back ? 'Return to ' : '') + route.title
    link.title = label + ' · opens the companion HTML file in this folder'
    link.setAttribute('aria-label', label)
    link.innerHTML =
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' +
      (back ? 'M9 5l-6 6 6 6M3 11h12q6 0 6 7' : 'M4 12h15m-6-6 6 6-6 6M4 6v12') +
      '"/></svg><span>' +
      label +
      '</span>'
    link.onclick = () => {
      play(false)
      ui.close(false)
      const s = state()
      const next = new URLSearchParams({ journey: 1 })
      if (back) {
        for (const k of [
          'at',
          'zoom',
          'yaw',
          'pitch',
          'steady',
          'speed',
          'opacity',
          'layers',
          'surface',
          'reveal',
          'interior',
          'timing',
        ])
          if (params.has('r' + k)) next.set(k, params.get('r' + k).slice(0, 24))
      } else {
        const layers =
          ['anatomy', 'activity', 'map', 'scale', 'rate', 'code']
            .map((k) => +settings[k])
            .join('') + Number(labels.getAttribute('aria-pressed') === 'true')
        const snapshot = {
          at: s.sec,
          zoom: s.zoom,
          yaw: ((s.yaw % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI),
          pitch: s.pitch + 2,
          steady: +s.reduce,
          speed: speed.selectedIndex,
          opacity: settings.opacity,
          layers,
          surface: +settings.surface,
          reveal: +settings.reveal,
          interior: +settings.interior,
          timing: +settings.timing,
        }
        next.set('from', id)
        next.set('at', route.at(s.sec))
        for (const [k, v] of Object.entries(snapshot)) next.set('r' + k, v)
      }
      location.assign('./' + route.file + '#' + next)
    }
  }
  return params.get('journey') === '1'
}
