import { player, cinemaMode, factIcon, updateTip } from '../shared/player.ts'
import { exploration } from '../shared/explore.js'
import { connect } from '../shared/connect.js'
import { creditNotice } from '../shared/anatomy.js'
import { clamp, ease } from '../shared/geometry.js'
import { beats, terms, refs, mechanism, duration } from './story.ts'
import { stage } from './stage.js'
import { counts, inventory, outcomePanel, trials } from './lab.js'
const $ = (id) => document.getElementById(id),
  film = $('film')
let view
try {
  view = stage($('world'))
} catch (error) {
  $('error').hidden = false
  throw error
}
const icon = (d) => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>'
function button(id, label, d, fn, caption = '') {
  const el = $(id)
  el.title = label
  el.setAttribute('aria-label', label)
  el.innerHTML = icon(d) + (caption ? '<span>' + caption + '</span>' : '')
  el.onclick = fn
}
const fmt = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0')
const change = (el, value) => {
  if (el.textContent !== value) el.textContent = value
}
let sec = 0,
  index = 0,
  mode = 0,
  zoom = 1,
  yaw = 0,
  pitch = 0,
  playing = false,
  dirty = true,
  last = 0
let reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
let studyLabel = null,
  focusKey = null,
  termKey = null,
  experiment = '',
  origin = null,
  normal = false,
  settle = null
const refresh = () => (dirty = true)
const resize = () => {
  view.resize()
  refresh()
}
function reset() {
  zoom = 1
  yaw = pitch = 0
  settle = null
  refresh()
}
function seek(t) {
  sec = clamp(t, 0, duration)
  index = beats.findLastIndex((b) => b.start <= shownTime())
  if (sec === duration) play(false)
  refresh()
}
function leave() {
  ui.cancel()
  ui.settings.study = null
  studyLabel = null
  focusKey = termKey = null
  experiment = ''
  origin = null
  normal = false
  reset()
}
function play(on) {
  if (on) {
    ui.close(false)
    if (studyLabel || termKey) {
      const saved = origin
      leave()
      if (saved !== null) seek(saved)
    }
    if (experiment && sec >= trials[experiment].end) seek(trials[experiment].start)
    if (sec >= duration) seek(0)
    settle = { at: performance.now(), yaw, pitch, zoom }
  }
  playing = on
  film.classList.toggle('running', on)
  button(
    'play',
    on ? 'Pause (Space)' : 'Play (Space)',
    on ? 'M7 4v16h3V4zM14 4v16h3V4z' : 'M6 4v16l14-8z',
    () => play(!playing),
  )
  $('play').querySelector('svg').style.fill = 'currentColor'
  refresh()
}
function jump(i) {
  if (!beats[i]) return
  play(false)
  ui.close(false)
  leave()
  seek(beats[i].start)
}
// A new inspection replaces any slot or trial. Every route back to the
// main film uses the time before the first detour.
function beginDetour() {
  const saved = origin ?? sec
  leave()
  origin = saved
}
function inspect(key, time = shownTime()) {
  if (!key) return
  beginDetour()
  seek(time)
  termKey = key
  focusKey = terms[key].anchor
}
function back() {
  const saved = origin
  ui.back()
  leave()
  if (saved !== null) seek(saved)
  play(false)
}
function modal(html) {
  play(false)
  ui.close(false)
  $('notes').innerHTML = html
  if (!$('info').open) $('info').showModal()
  $('info').scrollTop = 0
}
function showSources(only) {
  const scene = beats[index]
  const ids = only
    ? [only]
    : [
        ...new Set([
          ...(termKey ? [terms[termKey].ref] : []),
          ...(experiment ? [trials[experiment].ref] : []),
          ...scene.sources.split(' '),
        ]),
      ]
  const source = (k) =>
    '<p><a href="' +
    refs[k].url +
    '" target="_blank" rel="noopener">' +
    refs[k].title +
    ' ↗</a><br>' +
    refs[k].note +
    '</p>'
  modal(
    '<small>' +
      (cue().place ?? scene.place) +
      '</small><h2>Sources & limits</h2><p>Playhead time is editorial. Local motion, distances between sites, chromosome shapes and protein contacts are illustrative. The stage clock uses a rapid human cell example. A marrow cell can follow a different schedule.</p>' +
      ids.map(source).join('') +
      '<details><summary>Geometry & credits</summary>' +
      ['anatomy', 'organs', 'core'].map(source).join('') +
      '<p>BodyParts3D and the fitted organ surfaces are adapted under Creative Commons Attribution 4.0. The coordinates for 2CV5 are <a href="https://www.rcsb.org/pages/usage-policy" target="_blank" rel="noopener">public domain structural data</a>. Three.js is bundled with its license. The molecular fork, motor, spindle and deforming membranes are original teaching models.</p></details><p>Space plays or pauses. G opens the glossary, D opens layers, M toggles flight and L toggles labels. C cycles the recording views. Press Escape to return.</p>',
  )
  $('notes').querySelector('details').append(creditNotice())
  const clock = document.createElement('details')
  clock.innerHTML =
    '<summary>How long does a cycle take?</summary><p>One textbook example totals 24 hours. The durations vary with cell type and conditions. The diagram shows biological time in that example.</p><div class="phaseClock">' +
    [
      ['First gap', 11],
      ['Copy', 8],
      ['Second gap', 4],
      ['Division', 1],
    ]
      .map(
        ([name, h]) =>
          '<div style="--hours:' +
          h +
          '"><span>' +
          name +
          '</span><strong>' +
          h +
          ' h</strong></div>',
      )
      .join('') +
    '</div>' +
    source('cycle')
  $('notes').append(clock)
}
$('sources').onclick = () => showSources()
$('close').onclick = () => $('info').close()
$('scale').onclick = () =>
  modal(
    '<small>Length · nanometers (nm)</small><h2>How far did we travel?</h2><p>At the focal plane, each small ruler interval is one tenth of the marked length. Changing zoom changes the bar. Schematic transitions and dividing shapes use a reference instead.</p>' +
      [
        [54, '15,000 nm', 'Early cell · example diameter'],
        [146, 'About 11 nm', 'Nucleosome · deposited structure'],
        [200, '2 nm', 'Double helix · reference width'],
        [515, '25 nm', 'Microtubule · reference width'],
      ]
        .map(
          ([time, size, title]) =>
            '<button class="experiment" data-sample="' +
            time +
            '"><b>' +
            size +
            '</b><span>' +
            title +
            ' →</span></button>',
        )
        .join('') +
      '<p>One micrometer equals 1,000 nanometers. The views are scaled separately. The other components in a diagram may be enlarged.</p>',
  )
$('rate').onclick = () => showSources()
$('compare').onclick = () => modal(outcomePanel())
$('normal').onclick = () => {
  normal = !normal
  seek(sec)
}
$('notes').onclick = (e) => {
  const el = e.target.closest('button')
  if (!el) return
  const { sample, trial, ref, slot } = el.dataset
  if (ref) return showSources(ref)
  $('info').close()
  if (slot !== undefined) {
    beginDetour()
    ui.settings.study = +slot === 20 ? 0 : +slot < 20 ? +slot + 1 : +slot
    studyLabel = +slot < 44 ? 'Chromosome ' + (1 + Math.floor(+slot / 2)) : 'Sex chromosome'
    focusKey = 'study'
    seek(580)
    return
  }
  if (sample) {
    leave()
    seek(+sample)
    return
  }
  if (trials[trial]) {
    beginDetour()
    experiment = trial
    seek(trials[trial].start)
    play(!reduce)
  }
}
const strip = document.createElement('button')
strip.id = 'strip'
strip.setAttribute('aria-label', 'Open chromosome inventory')
$('strip').replaceWith(strip)
strip.onclick = () => modal(inventory(shownTime(), experiment === 'unequal' && !normal))
for (const [i, b] of beats.entries()) {
  const el = document.createElement('button')
  el.innerHTML = '<b>' + String(i + 1).padStart(2, '0') + '</b>' + b.short
  el.onclick = () => jump(i)
  $('chapters').append(el)
}
function cinema(m) {
  ui.close(false)
  mode = m
  cinemaMode(m)
  resize()
}
const route = {
  heading: '<small>Marrow · One cell cycle</small><h2>Follow the division</h2>',
  places: beats.map((b) => b.short),
  locator: 'Cell locator',
  overlay: 'Inheritance counter',
  get closeUp() {
    return cue().key
  },
  termTarget(key) {
    const time = terms[key].time
    return { time, title: beats.findLast((b) => b.start <= time).short }
  },
  get canReveal() {
    return true
  },
  extraLayers: [
    ['isolate', 'Isolate the gold chromosome'],
    ['detail', 'Fine structural detail'],
  ],
  details(panel) {
    const el = document.createElement('details')
    el.innerHTML =
      '<summary>Which chromosome is gold?</summary><p>One of the two copies of chromosome 11 inherited from the parents. Both sister copies stay gold after synthesis. The other parental version remains among the violet chromosomes.</p>'
    panel.append(el)
  },
}
const ui = exploration({
  route,
  beats,
  terms,
  refs,
  mechanism,
  $,
  film,
  icon,
  button,
  get: () => ({ index, sec, actors: () => [], mode }),
  openTerm: ({ time }, _, key) => inspect(key, time),
  restore: seek,
  inspect,
  pause: () => play(false),
  jump,
  sources: () => showSources(),
  refresh,
  cinema,
})
Object.assign(ui.settings, { detail: true, isolate: false })
const tags = []
function makeTag() {
  const b = document.createElement('button')
  b.className = 'tag'
  const l = document.createElementNS('http://www.w3.org/2000/svg', 'g')
  l.innerHTML = '<path fill="none" opacity=".69"/><circle r="3.4" stroke="#06141e"/>'
  $('leaders').append(l)
  $('tags').append(b)
  b.onclick = () => {
    play(false)
    inspect(b.dataset.key)
  }
  return { b, l }
}
tags.push(makeTag(), makeTag())
const names = {
  gene: 'HBB gene',
  chromosome: 'Chromosome 11',
  marrow: 'Red marrow',
  dna: 'DNA',
  kinesin: 'Kinesin-5',
  sister: 'Sister copy',
  ring: 'Contractile ring',
  precursor: 'Erythroblast',
  daughter: 'Daughter',
  bridge: 'Bridge',
  lagging: 'Lagging strand',
  leading: 'Leading strand',
  checkpoint: 'Kinetochore',
  s: 'Copying sites',
  g1: 'Cell membrane',
  centromere: 'Centromere',
  g2: 'Nucleus',
  fate: 'Daughter',
  anaphase: 'Chromosome 11',
  prophase: 'Chromatin',
  mitosis: 'Chromatin',
  metaphase: 'Chromosome 11',
  telophase: 'New nucleus',
  prometaphase: 'Chromosome 11',
  cytokinesis: 'Ring',
  condensin: 'Folding loops',
}
function tagList() {
  if (studyLabel) return []
  if (experiment && !normal)
    return experiment === 'damage'
      ? ['gene']
      : experiment === 'unattached'
        ? ['kinetochore']
        : sec > 680
          ? ['daughter']
          : ['chromosome']
  if (termKey) return [termKey]
  if (sec < 15) return []
  if (sec < 27) return ['marrow']
  if (sec < 39) return []
  if (sec < 77) return ['nucleus', 'precursor']
  if (sec < 117) return sec < 99 ? ['chromosome', 'nucleus'] : ['gene']
  if (sec < 134) return []
  if (sec < 164) return ['histone', 'dna']
  if (sec < 184) return []
  if (sec < 225) return ['leading', 'helicase']
  if (sec < 249) return ['primer', 'lagging']
  if (sec < 269) return ['helicase', 'ligase']
  if (sec < 290) return []
  if (sec < 338) return ['nucleus', 'gene']
  if (sec < 370) return ['chromosome']
  if (sec < 399) return ['gene', 'cohesin']
  if (sec < 440) return ['centrosome', 'chromosome']
  if (sec < 487) return ['kinetochore', 'spindle']
  if (sec < 503) return []
  if (sec < 528) return ['kinesin', 'tubulin']
  if (sec < 542) return []
  if (sec < 563) return ['centriole']
  if (sec < 609) return ['gene', 'kinetochore']
  if (sec < 664) return ['anaphase', 'spindle']
  if (sec < 730) return ['ring', 'telophase']
  if (sec < 744) return ['bridge']
  return ['daughter']
}
function project({ anchors, width, height }) {
  let visible = 0
  const keys = tagList().filter(
    (key) =>
      anchors[terms[key].anchor] &&
      !(terms[key].anchor === 'gene' && sec < 100 && !termKey) &&
      !(key === 'ligase' && !ui.settings.detail),
  )
  const projected = (key) => anchors[terms[key].anchor]
  // Keep moving tags with their anchors. When both are on the lower
  // product, flank the fragment instead of spanning the entire fork.
  const flank =
    keys.length === 2 && keys.every((key) => projected(key)[1] > height * 0.47) && !termKey
  const axis = flank ? 0 : 1
  keys.sort((a, b) => projected(a)[axis] - projected(b)[axis])

  for (const [j, { b, l }] of tags.entries()) {
    const key = keys[j],
      entry = terms[key],
      a = entry && anchors[entry.anchor]
    b.hidden = true
    l.style.display = 'none'
    if (!a || mode === 2 || film.classList.contains('nolabel')) continue
    let [x, y] = a
    const small = innerWidth <= 720
    const color = {
      a: '#ffcd79',
      c: '#87e1f1',
      v: '#c8adff',
      b: '#94cdff',
      g: '#80f4ce',
      r: '#ff9b8e',
    }[entry.color]
    b.hidden = false
    b.dataset.key = key
    b.style.setProperty('--c', color)
    if (b.dataset.name !== key) {
      b.innerHTML = '<i></i>' + (names[key] || entry.name)
      b.dataset.name = key
    }
    const w = b.offsetWidth,
      h = b.offsetHeight
    const top = keys.length === 1 ? y < height * 0.49 : !flank && j === 0
    const direction =
      key === 'helicase' || key === 'kinesin'
        ? 1
        : key === 'ligase'
          ? -1
          : x > width * 0.64
            ? -1
            : 1
    const u = clamp(
      flank
        ? width * (small ? (j ? 0.76 : 0.24) : j ? 0.793 : 0.486)
        : x + direction * width * 0.11,
      small ? w * 0.5 + 5 : width * 0.38 + w * 0.5,
      width - w * 0.5 - 9,
    )
    const bottom = width <= 920 ? 0.645 : 0.706
    const v = small
      ? (top ? 0.095 : 0.895) * height
      : key === 'kinesin' && !termKey
        ? y + height * 0.016
        : top
          ? clamp(y - height * 0.18, height * 0.175, height * 0.37)
          : clamp(y + height * 0.19, height * 0.565, height * bottom)
    b.style.left = u - w * 0.5 + 'px'
    b.style.top = v - h * 0.5 + 'px'
    l.firstChild.setAttribute('d', 'M' + x + ' ' + y + ' L' + u + ' ' + v)
    l.firstChild.setAttribute('stroke', color)
    l.lastChild.setAttribute('cx', x)
    l.lastChild.setAttribute('cy', y)
    l.lastChild.setAttribute('fill', color)
    l.style.display = ''
    visible++
  }
  updateTip(visible > 0)
}
function cue() {
  return beats[index].cues.findLast((c) => c.at <= shownTime())
}
function counter(t) {
  const { scope, chromosomes, molecules } = counts(t, experiment === 'unequal' && !normal)
  const label = scope + chromosomes + molecules
  strip.setAttribute(
    'aria-label',
    'Open chromosome inventory · ' +
      scope +
      ' · ' +
      chromosomes +
      ' chromosomes · ' +
      molecules +
      ' DNA molecules',
  )
  strip.hidden = sec < 68
  if (strip.dataset.current === label) return
  strip.dataset.current = label
  strip.innerHTML =
    '<small>' +
    scope +
    '</small><strong>' +
    chromosomes +
    '</strong> chromosomes <i></i><strong>' +
    molecules +
    '</strong> DNA ' +
    (molecules === 'Copying' ? '' : 'molecules') +
    icon('M9 5l7 7-7 7')
}
function shownTime() {
  if (normal) return sec
  if (experiment === 'damage') return Math.min(sec, 330)
  if (experiment === 'unattached') return Math.min(sec, 600)
  return sec
}
function draw() {
  const b = beats[index],
    c = cue(),
    trial = trials[experiment],
    def = terms[termKey]
  const frame = view.render(shownTime(), {
    ambient: sec,
    mode,
    reduce,
    zoom,
    yaw,
    pitch,
    settings: ui.settings,
    experiment: normal ? '' : experiment,
    focusKey,
  })
  project(frame)
  film.classList.toggle('detail', !!(def || studyLabel))
  film.dataset.view = sec < 32 ? 'body' : sec >= 117 && sec < 282 ? 'copy' : 'cell'
  change(
    $('eyebrow'),
    trial ? 'Comparison  /  ' + trial.title : def ? 'Inspect  /  ' + b.short : (c.place ?? b.place),
  )
  change(
    $('heading'),
    studyLabel ||
      (def ? def.name : trial ? (normal ? 'Typical division' : trial.heading) : c.title),
  )
  const line = studyLabel
    ? 'The selected chromosome is ' +
      (ui.settings.study === 0 ? 'gold.' : 'cyan.') +
      ' This teaching model shows its location in the spindle. Shape and position are illustrative.'
    : def
      ? def.description
      : trial && !normal
        ? sec >= trial.end
          ? trial.outcome
          : trial.text
        : c.text
  if ($('copy').dataset.line !== line) {
    $('copy').innerHTML = ui.marked(line)
    $('copy').dataset.line = line
  }
  $('back').hidden = !def && !trial && !studyLabel
  $('compare').hidden = !!trial || !!def
  $('normal').hidden = !trial
  $('experiments').hidden = !!def || !!studyLabel
  change($('normal'), normal ? 'Show comparison' : 'Show normal')
  $('map').classList.toggle('body', sec < 19)
  $('map').classList.toggle('bone', sec >= 19 && sec < 39)
  const location =
    sec < 19
      ? 'Thighbone'
      : sec < 39
        ? 'Red marrow'
        : sec < 116
          ? 'Nucleus'
          : sec < 280
            ? 'Chromatin'
            : sec < 406
              ? 'Nucleus'
              : sec < 671
                ? 'Spindle'
                : sec < 743
                  ? 'Cell waist'
                  : 'Daughters'
  change($('place'), location)
  $('pin').setAttribute('cx', sec < 406 ? 45 : sec < 671 ? 57 : sec < 743 ? 60 : 88)
  $('pin').setAttribute('cy', sec < 406 ? 44 : 50)
  const { nmUnit, pixels } = frame
  const max = innerWidth <= 720 ? 94 : Math.min(174, innerWidth * 0.17)
  if (nmUnit) {
    const target = (max * nmUnit) / pixels,
      step = 10 ** Math.floor(Math.log10(target)),
      len = step * (target / step >= 5 ? 5 : target / step >= 2 ? 2 : 1)
    change($('dimension'), len.toLocaleString('en-US', { maximumFractionDigits: 3 }) + ' nm')
    change($('subject'), '')
    $('ticks').hidden = false
    $('ticks').style.width = (len * pixels) / nmUnit + 'px'
    change(
      $('scaleCaption'),
      (sec > 176 && sec < 278) || (sec > 490 && sec < 540)
        ? 'Diagram · reference scale'
        : 'At focus · nanometers (nm)',
    )
  } else {
    change($('dimension'), sec < 39 ? 'Upper femur' : sec > 605 ? 'Dividing cell' : 'Magnification')
    change($('subject'), '')
    $('ticks').hidden = true
    change($('scaleCaption'), 'Schematic view')
  }
  const f = trial
    ? ['Comparison · 5×', 'Relative to film playback']
    : sec >= 280 && sec < 301
      ? ['Thousands of sites', 'Cultured cells · sample shown']
      : [b.fact, b.detail]
  if ($('rate').dataset.value !== f.join()) {
    $('rate').dataset.value = f.join()
    $('rate').innerHTML = icon(factIcon(f[0])) + '<div>' + f[0] + '<span>' + f[1] + '</span></div>'
  }
  counter(shownTime())
  for (const [i, el] of Array.from($('chapters').children).entries())
    el.setAttribute('aria-current', String(i === index))
  $('prev').disabled = index === 0
  $('next').disabled = index === beats.length - 1
  $('scrub').value = sec
  $('scrub').setAttribute('aria-valuetext', b.short + ' ' + fmt(sec))
  change($('time'), fmt(sec))
  dirty = false
}
function tick(now) {
  if (playing) {
    if (settle) {
      const r = reduce ? 0 : 1 - ease(now - settle.at, 0, 850)
      yaw = settle.yaw * r
      pitch = settle.pitch * r
      zoom = 1 + (settle.zoom - 1) * r
      if (!r) settle = null
    }
    const trial = trials[experiment],
      end = trial?.end ?? duration
    seek(
      Math.min(
        end,
        sec + Math.min(0.15, (now - last) / 1000) * parseFloat($('speed').value) * (trial ? 5 : 1),
      ),
    )
    if (sec >= end) play(false)
  }
  if (dirty) draw()
  last = now
  requestAnimationFrame(tick)
}
$('scrub').max = duration
$('duration').textContent = fmt(duration)
player({
  button,
  resize,
  refresh,
  reset,
  play,
  cinema,
  sources: () => showSources(),
  state: () => ({ yaw, pitch, playing, mode }),
  flight() {
    reduce = !reduce
    reset()
    $('flight').setAttribute('aria-pressed', String(!reduce))
  },
  step: (d) => jump(index + d),
  zoom(f) {
    play(false)
    zoom = clamp(zoom * f, 0.5, 2.85)
    refresh()
  },
  orbit(y, p) {
    yaw = y
    pitch = p
    refresh()
  },
  scrub(t) {
    ui.close(false)
    play(false)
    leave()
    seek(t)
  },
  exit() {
    if (mode) cinema(0)
    else if (termKey || experiment || studyLabel) back()
  },
})
$('back').onclick = back
resize()
const linked = connect({
  id: 'cycle',
  duration,
  ui,
  seek,
  play,
  state: () => ({ sec, yaw, pitch, zoom, reduce }),
  restore(o) {
    ;({ yaw, pitch, zoom, reduce } = o)
    refresh()
  },
})
$('flight').setAttribute('aria-pressed', String(!reduce))
play(!linked && !reduce)
last = performance.now()
draw()
requestAnimationFrame(tick)
