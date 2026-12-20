// Fixed sibling paths only. Navigation is explicit and neither movie fetches the other.
// A single detour carries a bounded, versioned view snapshot in the fragment.
import { films, releases, destinations } from './films.ts'
const valid = (n, lo, hi, fallback) => (Number.isFinite(n) && n >= lo && n <= hi ? n : fallback)
export function connect({ id, duration, ui, seek, play, state, restore }) {
  const params = new URLSearchParams(location.hash.slice(1))
  const routes = destinations(id)
  const linked = params.get('journey') === '1'
  const returning = linked && !params.has('from')
  const settings = ui.settings
  const read = (key, max, fallback) => valid(Number.parseFloat(params.get(key)), 0, max, fallback)
  const labels = document.getElementById('labels'),
    speed = document.getElementById('speed')
  if (returning) {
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
    if ('isolate' in settings) settings.isolate = params.get('isolate') === '1'
    if ('detail' in settings) settings.detail = params.get('detail') !== '0'
    settings.opacity = read('opacity', 75, settings.opacity)
    speed.selectedIndex = Math.floor(read('speed', speed.options.length - 1, 2))
  }
  seek(linked ? read('at', duration, 0) : 0)
  if (returning) {
    // Only a saved camera choice may override the player's initial
    // motion preference. A direct link supplies a time without a view.
    const steady = params.get('steady')
    restore({
      zoom: read('zoom', 4, 1) || 1,
      yaw: read('yaw', 2 * Math.PI, 0),
      pitch: read('pitch', 4, 2) - 2,
      reduce: steady === '1' || (steady !== '0' && state().reduce),
    })
  }
  const control = document.getElementById('companion')
  control.hidden = !routes.length
  if (!routes.length) return linked
  const directory = document.createElement('dialog')
  directory.id = 'journeys'
  directory.setAttribute('aria-labelledby', 'journeyHeading')
  directory.innerHTML =
    '<button class="closeJourney" aria-label="Close journeys">Close</button><small>Human biology</small><h2 id="journeyHeading">Journeys</h2><p>Open a related scene or play a film from the start.</p>'
  document.body.append(directory)
  directory.querySelector('button').onclick = () => directory.close()
  control.innerHTML =
    '<svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="5" cy="12" r="3"/><circle cx="18" cy="5" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8 11L15 6M8 13l7 5"/></svg><span>Journeys</span>'
  control.setAttribute('aria-label', 'Journeys')
  control.setAttribute('aria-haspopup', 'dialog')
  const rows = []
  const groups = new Set([films[id].series, ...releases.map((f) => f.series)])
  for (const series of groups) {
    const region = document.createElement('section')
    const title = document.createElement('h3')
    title.textContent = series
    region.append(title)
    for (const item of releases) {
      if (item.series !== series) continue
      const row = document.createElement('div')
      row.className = 'journeyRow'
      row.innerHTML =
        '<b>' +
        item.number +
        '</b><div><strong>' +
        item.label +
        '</strong><small>' +
        item.description +
        '</small></div>'
      if (item.id === id) {
        row.classList.add('here')
        row.innerHTML += '<span>Here</span>'
      } else {
        const route = routes.find((r) => r.id === item.id)
        if (route) {
          const link = document.createElement('button')
          link.dataset.to = item.id
          row.append(link)
          setup(link, route, item.id)
          rows.push({ link, route })
        }
        const start = document.createElement('a')
        start.href = './' + item.name + '.html'
        start.textContent = 'From start'
        start.setAttribute('aria-label', 'Play ' + item.label + ' from the start')
        row.append(start)
      }
      region.append(row)
    }
    directory.append(region)
  }
  control.onclick = () => {
    play(false)
    ui.close(false)
    for (const { link, route } of rows) {
      const back = linked && params.get('from') === route.id
      const at = back ? read('rat', 86400, 0) : route.at(state().sec)
      link.textContent =
        (back ? 'Return ' : 'Go to ') +
        Math.floor(at / 60) +
        ':' +
        String(Math.floor(at) % 60).padStart(2, '0') +
        ' →'
    }
    directory.showModal()
    directory.scrollTop = 0
    const returningTo = rows.find(({ route }) => route.id === params.get('from'))
    if (linked && returningTo) returningTo.link.focus()
  }
  function setup(link, route, other) {
    const back = linked && params.get('from') === other
    const label = (back ? 'Return to ' : '') + route.title
    link.title = label + ' · opens the companion HTML file in this folder'
    link.setAttribute('aria-label', label)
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
          'isolate',
          'detail',
        ])
          if (params.has('r' + k)) next.set(k, params.get('r' + k).slice(0, 24))
      } else {
        const layers =
          ['anatomy', 'activity', 'map', 'scale', 'rate', 'code'].map((k) => +settings[k]).join('') +
          Number(labels.getAttribute('aria-pressed') === 'true')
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
        if ('isolate' in settings) snapshot.isolate = +settings.isolate
        if ('detail' in settings) snapshot.detail = +settings.detail
        next.set('from', id)
        next.set('at', route.at(s.sec))
        for (const [k, v] of Object.entries(snapshot)) next.set('r' + k, v)
      }
      location.assign('./' + route.file + '#' + next)
    }
  }
  return linked
}
