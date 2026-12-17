import { player, cinemaMode, factIcon } from '../shared/player.ts'
import { blood as timeline } from '../shared/timeline.ts'
let position = timeline.sample(0)
import { offset, routeAt } from './route.js'
import { locate, overview } from './locator.js'
import { creditNotice } from './torso.js'
import { journeyState } from './circuit.js'
import { stage } from './stage.js'
import { chapters, terms, beats, duration, mechanism, refs } from './story.js'
import { clamp, ease, occupancy, cyan, gold, mint, violet, red } from './geometry.js'
import { exploration } from '../shared/explore.js'
import { connect } from '../shared/connect.js'
import { curve } from './atlas.json'
const $ = (id) => document.getElementById(id),
  film = $('film'),
  canvas = $('world'),
  scene = $('scene'),
  drawer = $('drawer'),
  info = $('info'),
  lab = $('experiment')
const icon = (d) => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>'
function button(id, title, d, fn, caption = '') {
  const b = $(id)
  b.title = title
  b.setAttribute('aria-label', title)
  b.innerHTML = icon(d) + (caption ? '<span>' + caption + '</span>' : '')
  b.onclick = fn
}
let view
try {
  view = stage(canvas)
} catch (e) {
  $('error').hidden = false
  throw e
}
let sec = 0,
  index = -1,
  mode = 0,
  playing = false,
  dirty = true,
  selected = null,
  zoom = 1,
  yaw = 0,
  pitch = 0,
  settle,
  last = 0
let reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
let sickle = null,
  returnTime = null,
  choice = null,
  w,
  h,
  narrow
const actors = (i) => view.actors[i]
const access = [12, 68, 108, 155, 192, 236, 298, 366, 410, 463, 516].map((t, i) =>
  i ? t + offset : t,
)
const poses = {
  Kidneys: 12,
  Signal: 19,
  Macrophage: 69,
  'Red cell': 231,
  Femur: 36,
  Marrow: 44,
  Precursor: 57,
  Daughter: 81,
  Ribosomes: 112,
  Hemoglobin: 308,
  Nucleus: 151,
  Reticulocyte: 187,
  Remnants: 192,
  Rim: 230,
  Center: 235,
  'Air sac': 270,
  Oxygen: 274,
  Heme: 306,
  Throat: 362,
  Tissue: 397,
  Spleen: 449,
  Slit: 462,
  Iron: 494,
  Transferrin: 515,
}
const stamps = chapters.map((x) => x[0])
const fmt = (t) => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0')
$('duration').textContent = fmt(timeline.length)
$('scrub').max = timeline.length
const colors = {
  Kidneys: red,
  Signal: gold,
  Femur: gold,
  Marrow: gold,
  Macrophage: violet,
  Nucleus: violet,
  Ribosomes: violet,
  Hemoglobin: red,
  Oxygen: mint,
  Heme: gold,
  'Air sac': cyan,
  Tissue: cyan,
  Throat: cyan,
  Remnants: violet,
  Slit: cyan,
  Spleen: violet,
  Iron: gold,
  Transferrin: cyan,
}
for (let [i, c] of chapters.entries()) {
  const b = document.createElement('button')
  b.innerHTML = '<b>' + String(i + 1).padStart(2, '0') + '</b>' + c[1]
  b.onclick = () => jump(i)
  $('chapters').append(b)
}
for (let [i, items] of view.actors.entries())
  for (let a of items) {
    let b = document.createElement('button')
    b.className = 'tag'
    b.style.setProperty('--c', colors[a.name] || red)
    b.innerHTML = '<i></i>' + a.name
    b.onclick = () => inspect(a)
    let g = document.createElementNS('http://www.w3.org/2000/svg', 'g')
    g.innerHTML =
      '<path fill="none" stroke="' +
      (colors[a.name] || red) +
      '" opacity=".76"/><circle r="3.1" stroke="#061420" fill="' +
      (colors[a.name] || red) +
      '"/>'
    a.button = b
    a.leader = g
  }
const route = {
  get current() {
    if (!position.insert) return null
    const { cue, id } = journeyState(position)
    return {
      place: cue[3],
      short: cue[1],
      vocab: {
        right: 'vena atrium valves ventricle pulmonary',
        left: 'pulmonary atrium valves ventricle aorta',
        return: 'capillary vein vena pulmonary spleen',
      }[id],
      mechanism: [
        id === 'return' ? 'Returning red cell' : 'Moving walls and valves',
        id === 'left' ? 'Blood from the lungs' : 'Venous blood',
        id === 'left'
          ? 'Flow into the aorta'
          : id === 'right'
            ? 'Flow toward the lungs'
            : 'Another circuit',
      ],
    }
  },
  get closeUp() {
    return position.insert
      ? position.id === 'return'
        ? 'vena'
        : 'valves'
      : [
          sec < 31 ? 'kidney' : 'struts',
          'island',
          'ribosome',
          'pyreno',
          'retic',
          'disc',
          'heme',
          'capillary',
          'tissue',
          'slit',
          'transferrin',
        ][index]
  },
  get heartSection() {
    return ['right', 'left'].includes(position.id)
  },
  get canReveal() {
    return position.insert || [0, 3, 6, 8].includes(index)
  },
  get surface() {
    return !position.insert && [2, 6, 8].includes(index)
  },
  places: [
    'Kidneys',
    'Marrow',
    'Marrow',
    'Marrow',
    'Blood',
    'Blood',
    'Lungs',
    'Capillary',
    'Muscle',
    'Spleen',
    'Marrow',
  ],
  get heading() {
    const frame = routeAt(sec, position)
    if (position.insert) {
      const trip = journeyState(position)
      Object.assign(frame, { region: trip.cue[3], bodyPoint: trip.map, moving: false })
    }
    return (
      overview(frame) +
      '<div id=heartJumps><button data-leg=right>Right heart</button><button data-leg=left>Left heart</button><button data-leg=return>Return</button></div>'
    )
  },
  overlay: 'Process captions',
  locator: 'Body locator',
  details(panel, i) {
    const d = document.createElement('details')
    d.innerHTML =
      '<summary>What does the clock mean?</summary><p>' +
      chapters[i][4] +
      '. The film compresses development and repeats one example circulation. Measured times refer to the named event. The life stages are not dated predictions for a particular cell.</p>'
    panel.append(d)
  },
}
function inScene(o) {
  for (let node = o; node; node = node.parent) if (!node.visible) return false
  return true
}
function actorsNow() {
  const at = index === 0 ? sec : sec - offset
  if (position.insert) return []
  if (index === 6 || index === 8) {
    const detail = index === 6 ? at >= 284 && at < 333 : at >= 402 && at < 425
    return actors(index).filter((a, i) =>
      a.name === 'Oxygen'
        ? (i === 2) === detail
        : ['Heme', 'Hemoglobin'].includes(a.name) === detail,
    )
  }
  return actors(index).filter((a) => a.when(at))
}
function inspect(actor, term) {
  play(false)
  selected = actor
  choice = term
  if (!actor) {
    reset()
    return
  }
  const def = term || Object.values(terms).find((v) => v[3].split('|').includes(actor.name))
  $('heading').textContent = def?.[0] || actor.name
  $('eyebrow').textContent = 'Inspect  /  ' + chapters[index][2]
  $('copy').textContent = def?.[2] || chapters[index][3]
  $('back').hidden = false
  film.classList.add('detail')
  reset()
}
function clear() {
  selected = choice = null
  $('back').hidden = true
  film.classList.remove('detail')
  film.classList.remove('compare')
  $('variant').hidden = true
  sickle = null
  returnTime = null
  dirty = true
}
function seek(t) {
  seekFilm(timeline.at(t))
}
function seekFilm(seconds) {
  position = timeline.sample(seconds)
  const t = position.track
  sec = clamp(t, 0, duration)
  const i = stamps.findLastIndex((start) => start <= sec)
  if (i !== index) {
    clear()
    const old = $('chapters').children[index]
    if (old?.dataset.original) old.innerHTML = old.dataset.original
    index = i
    $('leaders').replaceChildren()
    document.querySelectorAll('#tags .tag').forEach((el) => el.remove())
    for (let a of actors(i)) {
      $('tags').append(a.button)
      $('leaders').append(a.leader)
    }
    Array.from($('chapters').children).forEach((b, k) =>
      b.setAttribute('aria-current', String(k === i)),
    )
    $('prev').disabled = i === 0
    $('next').disabled = i === 10
    $('compare').hidden = i !== 7
    $('oxygen').hidden = i !== 6 && i !== 8
    $('actions').hidden = $('compare').hidden && $('oxygen').hidden
  }
  if (sec >= duration) play(false)
  dirty = true
}
function jump(i) {
  if (!chapters[i]) return
  play(false)
  ui.close()
  ui.cancel()
  clear()
  reset()
  seek(access[i])
}
function reset() {
  yaw = pitch = 0
  zoom = 1
  dirty = true
}
function changeZoom(f) {
  play(false)
  zoom = clamp(zoom * f, 0.55, 3)
  dirty = true
}
function resize() {
  narrow = innerWidth <= 720
  w = scene.clientWidth
  h = scene.clientHeight
  view.resize(w, h)
  dirty = true
}
function play(on) {
  playing = on
  dirty = true
  if (on) {
    ui.close(false)
    ui.resume()
    if (returnTime !== null) seekFilm(returnTime)
    clear()
    if (sec >= duration) seekFilm(0)
    settle = { yaw, pitch, zoom, at: performance.now() }
    resize()
  }
  film.classList.toggle('running', on)
  button(
    'play',
    on ? 'Pause (Space)' : 'Play (Space)',
    on ? 'M7 4v16h3V4zM14 4v16h3V4z' : 'M6 4v16l14-8z',
    () => play(!playing),
  )
  $('play').querySelector('svg').style.fill = 'currentColor'
}
function cinema(n) {
  ui.close()
  ui.resume()
  leave()
  clear()
  mode = n
  cinemaMode(n)
  resize()
}
function back() {
  if (sickle !== null) leave()
  else {
    ui.back()
    clear()
    resize()
  }
}
function sources() {
  play(false)
  ui.close()
  const keys = chapters[index][7].split(' ')
  if (choice) keys.unshift(choice[4])
  if (position.insert) keys.unshift('heart', 'cardiac')
  if (index === 7) keys.unshift('sickle')
  const link = (k) => {
    const [name, url, note] = refs[k]
    return (
      '<p><a href="' +
      url +
      '" rel="noopener" target="_blank">' +
      name +
      ' ↗</a><br>' +
      note +
      '</p>'
    )
  }
  $('notes').innerHTML =
    '<small>' +
    chapters[index][2] +
    '</small><h2>Sources & limits</h2><p>Film seconds describe playback. The clock names a life stage or a measured example. Motion, cell counts and travel between scales are illustrative.</p>' +
    Array.from(new Set(keys)).map(link).join('') +
    '<details><summary>Geometry & credits</summary><p>The red cell profile adapts the med-assets blood-cell study. The opening uses a BodyParts3D body and skeleton with a separately fitted organ group. The gold trace follows a signal through circulation schematically. It does not trace an individual vessel. The cutaway, marrow cells, air sacs, vessels and splenic gaps are teaching illustrations.</p>' +
    ['anatomy', 'organs', 'cardiac'].map(link).join('') +
    '<p>Both anatomy sources use <a target="_blank" rel="noopener" href="https://creativecommons.org/licenses/by/4.0/">Creative Commons Attribution 4.0</a>. Surfaces have been cropped, simplified, fitted and recolored. No endorsement implied.</p>' +
    link('oxy') +
    link('deoxy') +
    '<p>Protein Data Bank coordinates are <a href="https://www.rcsb.org/pages/usage-policy" rel="noopener" target="_blank">public domain data</a>. Three.js license included in this file.</p></details><p>G for glossary · D for layers · M for camera · C for cinema or clean view · F for full screen · Escape to return.</p>'
  $('notes').querySelector('details').append(creditNotice())
  info.showModal()
  info.scrollTop = 0
}
$('panel').addEventListener('click', (e) => {
  const leg = e.target.dataset.leg
  if (!['left', 'right', 'return'].includes(leg)) return
  ui.close()
  ui.cancel()
  clear()
  reset()
  seekFilm(timeline.start(leg) + (leg === 'return' ? 10 : 18))
})
const ui = exploration({
  $,
  film,
  icon,
  button,
  beats,
  mechanism,
  terms,
  refs,
  route,
  get: () => ({
    index,
    sec: position.elapsed,
    actors: (i) => ([5, 6, 8].includes(i) ? [...actors(i), { name: 'Cardiac' }] : actors(i)),
    mode,
  }),
  openTerm: (dest, term, key) => {
    if (term[3] === 'Cardiac') {
      clear()
      const left = key === 'aorta' || (index === 6 && key !== 'vena')
      seekFilm(
        timeline.start(left ? 'left' : 'right') +
          ({ vena: 8, atrium: 12, ventricle: 25, valves: 18, pulmonary: 41, aorta: 32 }[key] || 15),
      )
      choice = term
      $('back').hidden = false
      return
    }
    leave()
    const match = (o) => term[3].split('|').includes(o.name)
    let a =
      (index === dest && actorsNow().find((o) => match(o) && inScene(o.o))) ||
      actors(dest).find(match)
    if (!a) return
    if (index !== dest || !actorsNow().includes(a) || !inScene(a.o)) {
      const gas = dest === 8 ? 428 : 274
      const t = (a.name === 'Oxygen' ? gas : poses[a.name]) + (dest ? offset : 0)
      seek(t >= stamps[dest] && t < (stamps[dest + 1] || duration) ? t : access[dest])
      if (!actorsNow().includes(a)) {
        const start = stamps[dest],
          end = stamps[dest + 1] || duration
        for (let time = start + 4; time < end; time += 3) {
          seek(time)
          if (actorsNow().includes(a)) break
        }
      }
    }
    inspect(a, term)
  },
  restore: seekFilm,
  inspect,
  pause: () => play(false),
  jump,
  sources,
  refresh: () => (dirty = true),
  cinema,
})
$('back').onclick = back
$('close').onclick = () => info.close()
$('rate').onclick = sources
function leave() {
  if (returnTime !== null) {
    const t = returnTime
    clear()
    reset()
    seekFilm(t)
    resize()
  }
}
$('compare').onclick = () => {
  play(false)
  ui.close()
  ui.cancel()
  clear()
  returnTime = position.elapsed
  reset()
  film.classList.add('compare')
  $('variant').hidden = false
  $('lowOxygen').oninput()
  resize()
}
$('lowOxygen').oninput = () => {
  sickle = +$('lowOxygen').value / 100
  $('variantText').textContent =
    sickle < 0.25
      ? 'With more oxygen, fiber formation is less favored.'
      : sickle < 0.72
        ? 'Deoxygenated sickle hemoglobin can assemble into fibers.'
        : 'Fibers can stiffen and distort the cell. This example shows a possible shape, not a threshold.'
  dirty = true
}
$('leaveVariant').onclick = leave
function plot() {
  const p = +$('pressure').value,
    percent = curve[p],
    x = 42 + p * 3.25,
    y = 194 - 1.69 * percent
  let html = ''
  for (let i = 0; i <= 100; i += 25)
    html +=
      '<path stroke="#334754" d="M42 ' +
      (194 - i * 1.69) +
      'h390"/><text x="1" y="' +
      (199 - i * 1.69) +
      '">' +
      i +
      '%</text>'
  for (let i = 0; i <= 120; i += 20)
    html += '<text text-anchor="middle" x="' + (42 + i * 3.25) + '" y="214">' + i + '</text>'
  html +=
    '<text x="42" y="5">Occupied sites</text><text x="434" y="234" text-anchor="end">Oxygen pressure (mmHg)</text>'
  html +=
    '<polyline fill="none" stroke="#82ebce" stroke-width="3" points="' +
    curve.map((v, i) => 42 + i * 3.25 + ',' + (194 - v * 1.69)).join(' ') +
    '"/><path d="M42 ' +
    y +
    'H' +
    x +
    'V194" fill="none" stroke="#ffce8b" stroke-dasharray="5 4"/><circle cx="' +
    x +
    '" cy="' +
    y +
    '" r="5.8" fill="#ffce8b"/>'
  $('chart').innerHTML = html
  $('pressureText').textContent = p + ' mmHg'
  $('sat').textContent = percent.toFixed(1) + '%'
  $('interpret').textContent =
    p > 75
      ? 'On the plateau, a pressure change has relatively little effect.'
      : p > 20
        ? 'In the steep region, a pressure change releases or loads more oxygen.'
        : 'At low pressure, fewer binding sites remain occupied.'
}
$('oxygen').onclick = () => {
  play(false)
  $('pressure').value = index === 6 ? 100 : 40
  plot()
  lab.showModal()
  lab.scrollTop = 0
}
$('endLab').onclick = () => lab.close()
$('pressure').oninput = plot
for (let b of document.querySelectorAll('[data-p]'))
  b.onclick = () => {
    $('pressure').value = b.dataset.p
    plot()
  }
$('scale').onclick = () => {
  play(false)
  $('notes').innerHTML =
    '<small>Reference lengths</small><h2>Across scales</h2><p>The opening ruler uses the left femur landmark in the BodyParts3D model. It measures the model at that depth. The organ group is fitted separately. One millimeter (mm) equals one million nanometers (nm). The ruler pauses during the transition into the cell illustration. One micrometer (µm) equals 1,000 nanometers.</p><div id=sizes><div class=axis><span>1</span><span>10</span><span>100</span><span>1k</span><span>10k</span><span>100k nm</span></div></div><p>Each step is tenfold. The 5 µm channel is an authored example. Select a row for its evidence.</p>'
  for (let [label, n, source] of [
    ['Developing cell', 15000, 'size'],
    ['Mature disc', 8000, 'shape'],
    ['Channel', 5000, 'pass'],
    ['Hemoglobin', 6, 'deoxy'],
  ]) {
    let a = document.createElement('a')
    a.href = refs[source][1]
    a.target = '_blank'
    a.rel = 'noopener'
    a.innerHTML =
      '<b>' +
      label +
      ' ↗</b><span>' +
      n.toLocaleString('en-US') +
      ' nm</span><small>' +
      refs[source][0] +
      '</small><i style="--pos:' +
      Math.log10(n) * 20 +
      '%"></i>'
    $('sizes').append(a)
  }
  info.showModal()
  info.scrollTop = 0
}
function dimensions(model, frame) {
  const sec = index === 0 ? frame.sec : frame.t
  let measure = null,
    value = 'Schematic',
    title = 'Anatomical view',
    caption = 'Independent scales'
  if (index === 0) {
    value = sec < 34 ? 'Torso' : sec < 46 ? 'Femur' : 'Marrow'
    title = sec < 34 ? 'Anatomical overview' : sec < 46 ? 'Illustrative section' : 'Magnified view'
    caption =
      sec < 34
        ? 'Fitted organ group'
        : sec < 46
          ? 'Upper thighbone'
          : 'Scale transition · schematic'
    if (sec < 46 && !selected) {
      const { g, pin } = model.body
      const mm = model.pixels(pin, g.scale.x)
      if (mm > 0) measure = mm / 1e6
    }
  } else if (model.micro > 0.96) {
    measure = model.pixels(model.hb.g, 0.98 * model.micro)
    value = '~6 nm'
    title = 'Hemoglobin'
    caption = 'Molecular view'
  } else if (index === 2 && sec >= 101 && sec < 115) {
    measure = model.pixels(model.early, (6.76 * model.early.scale.x) / 15000)
    value = '15,000 nm'
    title = 'Developing cell'
    caption = '15 micrometers (µm)'
  } else if (index === 7) {
    measure = model.pixels(model.throat.g, 2.5 / 5000)
    value = '5,000 nm'
    title = 'Channel diameter'
    caption = 'At narrowest point'
  } else if (index >= 5 && index <= 8 && model.inside < 0.02 && sec < 435) {
    measure = model.pixels(model.born, (2 * model.born.scale.x) / 8000)
    value = '~8,000 nm'
    title = 'Disc diameter'
    caption = '8 µm reference'
  } else if (index === 3 || index === 4 || index === 1) {
    title = 'Maturation'
    caption = 'Size changes compressed'
  } else if (model.micro > 0) {
    title = 'Changing scale'
    caption = 'From cell to protein'
  }
  const bar =
    measure &&
    [
      0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 1e6, 2e6, 5e6,
      1e7, 2e7, 5e7, 1e8, 2e8,
    ]
      .filter((n) => n * measure < Math.min(w * (narrow ? 0.34 : 0.19), 264))
      .pop()
  if (index === 0 && bar) {
    value = bar / 1e6 + ' mm'
    title = sec < 34 ? 'Model ruler' : 'At the left femur'
  }
  $('dimension').textContent = value
  $('subject').textContent = title
  $('ticks').hidden = !bar
  $('ticks').style.width = (bar ? bar * measure : 0) + 'px'
  $('scaleCaption').textContent = bar
    ? index === 0
      ? 'Reference at femur depth'
      : bar.toLocaleString('en-US') + ' nm ruler · ' + caption
    : caption
  // A projected bracket is useful only in the stable face-on disc view.
  const drawDisc =
    index === 5 && !frame.trip && !selected && frame.t < 227 && measure && ui.settings.scale
  const bracket = $('bracket')
  bracket.setAttribute('d', '')
  $('spanLabel').textContent = ''
  if (drawDisc) {
    const [cx, cy] = model.at(model.born, new model.born.position.constructor())
    const radius = measure * 4000
    const y = cy + radius + 15
    if (y < h * 0.76 && cx - radius > w * 0.31 && cx + radius < w * 0.95) {
      bracket.setAttribute('d', 'M' + (cx - radius) + ' ' + (y - 7) + 'v7h' + 2 * radius + 'v-7')
      $('spanLabel').setAttribute('x', cx)
      $('spanLabel').setAttribute('y', y + 17)
      $('spanLabel').textContent = '≈ 8 µm'
    }
  }
  locate(frame)
  if (index === 0 && !selected) $('eyebrow').textContent = frame.region
  $('life').querySelector('b').textContent = chapters[index][4]
}
const openingStrip = [
  [0, 'Kidney → blood → marrow'],
  [10, 'Kidney · hormone release'],
  [16, 'Circulation · schematic'],
  [29, 'Left femur'],
  [38, 'Bone · cutaway'],
  [46, 'Magnified marrow · schematic'],
  [53, 'Hormone signal → cell survival'],
]
const openingHeadings = [
  [0, chapters[0][3]],
  [10, 'A signal from the kidney'],
  [16, 'Into the blood'],
  [22, 'One signal, many destinations'],
  [29, 'Follow one branch'],
  [35, 'Inside the thighbone'],
  [41, 'Between the struts'],
  [49, 'Closer to the cells'],
  [53, 'Meet the responder'],
]
function overlay(model, frame) {
  const sec = index === 0 ? frame.sec : frame.t
  let content = ''
  if (sickle !== null)
    content = '<div class=pair><span>Typical disc</span><span>Sickle cell example</span></div>'
  else if (model.micro > 0.83 && index !== 2) {
    const amount = occupancy(sec),
      count = Math.floor(4 * amount + 0.08)
    content =
      '<div class=sites>' +
      [0, 1, 2, 3].map((i) => '<i class="' + (i < count ? 'filled' : '') + '"></i>').join('') +
      '</div><strong>' +
      count +
      ' / 4</strong> sites · one illustrated molecule'
  } else if (index === 2 && sec >= 96 && sec < 109)
    content = '1 micrometer (µm) = 1,000 nanometers (nm)'
  else if (index === 2 && sec > 116 && sec < 134)
    content = '2 alpha chains + 2 beta chains · 4 hemes'
  else if (index === 1 && sec > 68 && sec < 89) content = 'One precursor → two daughters'
  else if (index === 3 && sec > 157 && sec < 177) content = 'Reticulocyte + wrapped nucleus'
  else if (index === 7) content = '8 µm cell → 5 µm channel'
  else if (index === 10 && sec >= 534) content = 'Whole body · entry ≈ clearance'
  else if (index === 10 && sec > 509 && sec < 531) content = 'Macrophage → transferrin → marrow'
  else if (index === 0) content = openingStrip.findLast(([start]) => sec >= start)[1]
  else if (index === 5 && sec > 247) content = 'Right heart → lungs'
  else if (index === 6 && sec > 336) content = 'Lungs → left heart → body'
  else if (index === 8 && sec > 430) content = 'Tissues → right heart → lungs'
  $('strip').hidden = !content
  if ($('strip').dataset.last !== content) {
    $('strip').innerHTML = content
    $('strip').dataset.last = content
  }
}
function render() {
  const c = chapters[index],
    time = sec - c[0],
    cue = c[8].findLast((m) => m[0] <= time)
  const frame = routeAt(sec, position)
  frame.arriving = position.id === 'age' || (!position.insert && frame.t >= 442 && frame.t < 447)
  if (position.insert) {
    const trip = journeyState(position)
    Object.assign(frame, {
      trip,
      region: trip.cue[3],
      crumb: 'Circulation',
      bodyPoint: trip.map,
      localPoint: trip.map,
      local: 'body',
      zoom: 0,
      moving: false,
    })
  }
  const model = view.render(frame, {
    reduce,
    mode,
    yaw,
    pitch,
    zoom,
    selected,
    settings: ui.settings,
    sickle,
  })
  if (!selected) {
    $('heading').textContent =
      index === 0 ? openingHeadings.findLast(([start]) => start <= sec)[1] : c[3]
    $('eyebrow').textContent = c[2]
    if ($('copy').innerHTML !== ui.marked(cue[2])) $('copy').innerHTML = ui.marked(cue[2])
  }
  dimensions(model, frame)
  overlay(model, frame)
  const active =
    frame.trip || frame.arriving
      ? []
      : actorsNow().filter(
          (a) =>
            selected ||
            ((model.inside < 0.24 || !['Air sac', 'Tissue', 'Red cell'].includes(a.name)) &&
              (model.inside === 0 ||
                model.inside > 0.74 ||
                !['Heme', 'Hemoglobin'].includes(a.name))),
        )
  $('film').classList.toggle('inCircuit', !!frame.trip)
  if (frame.trip) {
    const { cue, id, heart } = frame.trip
    $('heading').textContent = choice?.[0] || cue[1]
    $('copy').textContent = choice?.[2] || cue[2]
    $('eyebrow').textContent = cue[3]
    $('strip').hidden = false
    $('strip').dataset.last = 'circuit'
    $('strip').textContent =
      id === 'right'
        ? 'Veins → right heart → lungs'
        : id === 'left'
          ? 'Lungs → left heart → body'
          : 'Tissue → veins → right heart'
    $('life').querySelector('b').textContent = 'One cell · enlarged for visibility'
    $('dimension').textContent = heart > 0.5 ? 'Heart' : 'Body'
    $('subject').textContent = heart > 0.5 ? 'Animated section' : 'Circulation'
    $('ticks').hidden = true
    $('scaleCaption').textContent = 'Schematic route · scale changes'
  }
  if (!frame.trip && !selected && !frame.arriving) {
    const key = {
      0: 'Erythropoietin (EPO)',
      2: 'Hemoglobin subunit beta (HBB)',
      6: 'Molecular oxygen (O₂)',
      8: 'Molecular oxygen (O₂)',
    }[index]
    $('termKey').textContent = key || ''
  } else $('termKey').textContent = ''
  const after = position.id === 'approach' || position.id === 'branch' || position.id === 'age'
  if (after && !selected) {
    $('heading').textContent = {
      approach: 'Approach an air sac',
      branch: 'Into a smaller branch',
      age: 'Many trips later',
    }[position.id]
    $('copy').textContent = {
      approach: 'The vessel wall lies beside the air you breathed in.',
      branch: 'The cell enters a branch narrower than its resting diameter.',
      age: 'Follow the same cell into the spleen after many rounds of circulation.',
    }[position.id]
    $('strip').hidden = true
    if (frame.arriving) {
      $('dimension').textContent = 'Spleen'
      $('subject').textContent = 'Organ view'
      $('ticks').hidden = true
      $('scaleCaption').textContent = 'Schematic transition'
    }
  }
  const activeChapter = $('chapters').children[index]
  if (activeChapter) {
    if (!activeChapter.dataset.original) activeChapter.dataset.original = activeChapter.innerHTML
    const text = frame.trip
      ? { right: 'Right heart', left: 'Left heart', return: 'Veins' }[frame.trip.id]
      : null
    if (text && activeChapter.textContent !== text) activeChapter.textContent = text
    if (!text && activeChapter.innerHTML !== activeChapter.dataset.original)
      activeChapter.innerHTML = activeChapter.dataset.original
  }
  const rate = frame.trip ? ['Slow motion', 'Illustrative transit'] : c.slice(5, 7)
  const fact = rate.join('|')
  if ($('rate').dataset.value !== fact) {
    $('rate').dataset.value = fact
    $('rate').innerHTML =
      icon(factIcon(rate[0])) + '<div>' + rate[0] + '<span>' + rate[1] + '</span></div>'
  }
  let placed = []
  for (let a of actors(index)) {
    const b = a.button,
      l = a.leader
    const visible =
      active.includes(a) &&
      (!playing || a.name === cue[1]) &&
      (!selected || a === selected) &&
      mode !== 2
    b.hidden = !visible
    l.style.display = visible ? '' : 'none'
    if (!visible) continue
    const [x, y, z] = model.at(a.o, a.pos)
    if (z > 1 || z < -1 || x < 0 || x > w || y < 0 || y > h) {
      b.hidden = true
      l.style.display = 'none'
      continue
    }
    if (!inScene(a.o) || (a.name === 'Oxygen' && a.o.scale.x < 0.45)) {
      b.hidden = true
      l.style.display = 'none'
      continue
    }
    let bx = (narrow ? (a.x < 0.55 ? 0.225 : 0.775) : a.x) * w,
      by = (narrow ? (a.y < 0.47 ? 0.08 : 0.91) : a.y) * h
    let rect = b.getBoundingClientRect()
    bx = clamp(bx, rect.width * 0.5 + 6, w - rect.width * 0.5 - 6)
    for (let p of placed)
      if (
        Math.abs(p.x - bx) < (p.width + rect.width) / 2 + 6 &&
        Math.abs(p.y - by) < rect.height + 4
      )
        by += by < h / 2 ? rect.height + 6 : -rect.height - 6
    placed.push({ x: bx, y: by, width: rect.width })
    b.style.left = bx - rect.width * 0.5 + 'px'
    b.style.top = by - rect.height * 0.5 + 'px'
    l.firstChild.setAttribute('d', 'M' + x + ' ' + y + 'L' + bx + ' ' + by)
    l.lastChild.setAttribute('cx', x)
    l.lastChild.setAttribute('cy', y)
  }
  const opacity =
    playing && !reduce
      ? Math.min(
          index ? ease(time, 0, 0.5) : 1,
          index < 10 ? ease(stamps[index + 1] - sec, 0, 0.5) : 1,
        )
      : 1
  for (let id of ['tags', 'story', 'facts', 'strip', 'life']) $(id).style.opacity = opacity
  $('copy').style.opacity = playing && !reduce && cue[0] ? ease(time - cue[0], 0, 0.42) : 1
  $('time').textContent = fmt(position.elapsed)
  $('scrub').value = position.elapsed
  $('scrub').setAttribute('aria-valuetext', c[1] + ' ' + fmt(position.elapsed))
  dirty = false
}
function tick(now) {
  if (playing) {
    if (settle) {
      const left = reduce ? 0 : 1 - ease(now - settle.at, 0, 680)
      yaw = settle.yaw * left
      pitch = settle.pitch * left
      zoom = 1 + (settle.zoom - 1) * left
      if (!left) settle = null
    }
    seekFilm(position.elapsed + Math.min(0.1, (now - last) / 1000) * parseFloat($('speed').value))
  }
  last = now
  if (dirty) render()
  requestAnimationFrame(tick)
}
function flightToggle() {
  ui.cancel()
  reduce = !reduce
  clear()
  resize()
  reset()
  seekFilm(position.elapsed)
  $('flight').setAttribute('aria-pressed', String(!reduce))
}
player({
  button,
  resize,
  reset,
  play,
  cinema,
  flight: flightToggle,
  sources: sources,
  zoom: changeZoom,
  state: () => ({ yaw, pitch, playing, mode }),
  step: (d) => {
    const leg = { 5: 'right', 6: 'left', 8: 'return' }[d > 0 ? index : index - 1]
    if (!position.insert && leg) {
      play(false)
      clear()
      reset()
      seekFilm(timeline.start(leg) + 4)
    } else if (position.insert && d < 0) jump(index)
    else jump(index + d)
  },
  exit: () => {
    if (selected || choice || sickle !== null) back()
    else cinema(0)
  },
  scrub: (t) => {
    ui.close()
    ui.cancel()
    play(false)
    clear()
    resize()
    seekFilm(t)
  },
  orbit: (y, p) => {
    yaw = y
    pitch = p
    dirty = true
  },
})
$('flight').setAttribute('aria-pressed', String(!reduce))
resize()
const linked = connect({
  id: 'rbc',
  duration: timeline.length,
  ui,
  play,
  seek: seekFilm,
  state: () => ({ sec: position.elapsed, zoom, yaw, pitch, reduce }),
  restore: (s) => {
    zoom = s.zoom
    pitch = s.pitch
    yaw = s.yaw
    reduce = s.reduce
    $('flight').setAttribute('aria-pressed', String(!reduce))
  },
})
play(!linked && !reduce && !document.hidden)
requestAnimationFrame(tick)
