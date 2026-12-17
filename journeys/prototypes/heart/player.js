import { earlierWall } from './earlier.js'
import { loadSection } from '../../source/rbc/section.js'
import { cutawayDefaults } from '../../source/shared/reveal.js'
import { stage } from '../../source/rbc/stage.js'
import { journeyState } from '../../source/rbc/circuit.js'
import { blood } from '../../source/shared/timeline.ts'
import { routeAt } from '../../source/rbc/route.js'

const $ = (id) => document.getElementById(id)
const canvas = $('world'),
  scrub = $('time')
const clips = [
  [275, 319],
  [416, 455],
]
const state = {
  mode: 2,
  zoom: 1,
  yaw: 0,
  pitch: 0,
  reduce: matchMedia('(prefers-reduced-motion: reduce)').matches,
  settings: { opacity: 20, activity: true, anatomy: true, ...cutawayDefaults, surface: true },
  sickle: null,
  selected: null,
}
let view,
  index = 0,
  t = 275,
  play = false,
  previous = 0,
  dirty = true
const clock = (t) => Math.floor(t / 60) + ':' + String(Math.floor(t) % 60).padStart(2, '0')
function draw() {
  const p = blood.sample(t),
    frame = routeAt(p.track, p)
  frame.trip = journeyState(p)
  view.render(frame, state)
  $('heading').textContent = frame.trip.cue[1]
  $('stamp').textContent = clock(t)
  $('place').textContent = frame.trip.cue[3]
  scrub.value = t
  scrub.style.setProperty(
    '--along',
    (100 * (t - clips[index][0])) / (clips[index][1] - clips[index][0]) + '%',
  )
  dirty = false
}
function seek(sec) {
  t = Math.max(clips[index][0], Math.min(clips[index][1], sec))
  dirty = true
}
function run(value) {
  if (value && t >= clips[index][1]) seek(clips[index][0])
  play = value
  $('play').textContent = value ? 'Pause' : 'Play'
}
function select(i, sec = clips[i][0]) {
  index = i
  for (const k of [0, 1]) $('leg' + k).setAttribute('aria-pressed', String(k === i))
  scrub.min = clips[i][0]
  scrub.max = clips[i][1]
  $('end').textContent = clock(+scrub.max)
  seek(sec)
}
function mode(old) {
  state.settings.previous = old
  state.settings.reveal = old || $('reveal').checked
  $('old').setAttribute('aria-pressed', String(old))
  $('new').setAttribute('aria-pressed', String(!old))
  $('switches').disabled = old
  dirty = true
}
function reset() {
  state.yaw = state.pitch = 0
  state.zoom = 1
  dirty = true
}
function size() {
  view.resize(canvas.clientWidth, canvas.clientHeight)
  dirty = true
}
function tick(now) {
  if (play) {
    seek(t + Math.min(0.1, (now - previous) / 1000) * Number($('speed').value))
    if (t >= clips[index][1]) run(false)
  }
  if (dirty) draw()
  previous = now
  requestAnimationFrame(tick)
}
async function start() {
  await loadSection()
  view = stage(canvas, earlierWall)
  size()
  $('about').onclick = () => {
    run(false)
    $('notes').showModal()
  }
  $('close').onclick = () => $('notes').close()
  $('play').onclick = () => run(!play)
  $('old').onclick = () => mode(true)
  $('new').onclick = () => mode(false)
  for (const key of Object.keys(cutawayDefaults)) {
    $(key).onchange = () => {
      state.settings[key] = $(key).checked
      dirty = true
    }
  }
  $('steady').checked = state.reduce
  $('steady').onchange = () => {
    state.reduce = $('steady').checked
    reset()
  }
  for (const i of [0, 1])
    $('leg' + i).onclick = () => {
      select(i)
      reset()
      run(true)
    }
  $('reset').onclick = reset
  $('replay').onclick = () => {
    select(index)
    reset()
    run(true)
  }
  scrub.oninput = () => {
    run(false)
    seek(+scrub.value)
  }
  let grasp
  canvas.onpointerdown = (e) => {
    run(false)
    canvas.setPointerCapture(e.pointerId)
    grasp = [e.clientX, e.clientY, state.yaw, state.pitch]
  }
  canvas.onpointermove = (e) => {
    if (grasp) {
      state.yaw = grasp[2] + 0.009 * (e.clientX - grasp[0])
      state.pitch = Math.max(-1.45, Math.min(1.45, grasp[3] + 0.009 * (e.clientY - grasp[1])))
      dirty = true
    }
  }
  canvas.onlostpointercapture = () => {
    grasp = null
  }
  canvas.onwheel = (e) => {
    e.preventDefault()
    state.zoom = Math.min(2.4, Math.max(0.6, state.zoom * Math.exp(-0.001 * e.deltaY)))
    dirty = true
  }
  document.addEventListener('keydown', (e) => {
    if ($('notes').open) return
    if (e.altKey || e.ctrlKey || e.metaKey) return
    if (e.key === 'Escape') {
      document.body.classList.remove('clean')
      size()
    }
    if (e.key.toLowerCase() === 'c') {
      document.body.classList.toggle('clean')
      size()
    }
    if (e.key === ' ' && !e.target.matches('button,input,select')) {
      e.preventDefault()
      run(!play)
    }
    if (e.target === canvas && e.key.startsWith('Arrow')) {
      e.preventDefault()
      run(false)
      state.yaw += e.key === 'ArrowLeft' ? -0.12 : e.key === 'ArrowRight' ? 0.12 : 0
      state.pitch = Math.max(
        -1.45,
        Math.min(
          1.45,
          state.pitch + (e.key === 'ArrowUp' ? -0.12 : e.key === 'ArrowDown' ? 0.12 : 0),
        ),
      )
      dirty = true
    }
  })
  window.onresize = size
  document.onvisibilitychange = () => {
    if (document.hidden) run(false)
  }
  select(0)
  mode(false)
  run(!state.reduce)
  $('loading').hidden = true
  draw()
  requestAnimationFrame(tick)
}
start().catch((e) => {
  $('loading').textContent = e.message
  console.error(e)
})
