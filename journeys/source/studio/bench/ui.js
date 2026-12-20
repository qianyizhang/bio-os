// Both canvases get the same event offset and user camera. A pinned build
// resolves the event in its own cut, including after chapter retiming.
const $ = (id) => document.getElementById(id)
const { library, viewport } = Current
const before = typeof Pinned === 'undefined' ? null : Pinned
const flat = library.flatMap((item) => item.samples.map((sample) => ({ item, sample })))
const button = (parent, label, action) => {
  const b = document.createElement('button')
  b.textContent = label
  b.onclick = action
  parent.append(b)
  return b
}
const link = (label, href) => {
  const a = document.createElement('a')
  a.href = href
  a.textContent = label
  $('uses').append(a)
  return a
}
const pressed = (el, value) => el.setAttribute('aria-pressed', String(value))
const fmt = (v) => Math.floor(v / 60) + ':' + String(Math.floor(v % 60)).padStart(2, '0')
const state = { yaw: 0, pitch: 0, zoom: 1, light: true, activity: true, layer: true }
let item,
  sample,
  pinned,
  playing = false,
  comparing = false,
  animation,
  previous,
  elapsed,
  focus
let current, reference, revision
const live = $('live')
const left = $('left').querySelector('canvas')
const diff = $('diff')
const startAt = (s) => Math.max(s.start ?? 0, s.at - s.length / 2)
function paint() {
  const test = comparing && diff.value
  const shared = test && test !== 'revision' ? { ...state, [test]: true } : state
  current.render(sample.id, startAt(sample) + elapsed, shared)
  if (test === 'revision') {
    if (!revision) {
      revision = before.viewport($('past'))
      revision.resize()
    }
    revision.render(sample.id, pinned.at + (startAt(sample) + elapsed - sample.at), shared)
  } else if (test) {
    reference ??= viewport(left)
    if (!left.width || left.clientWidth !== leftWidth || left.clientHeight !== leftHeight)
      sizeLeft()
    reference.render(sample.id, startAt(sample) + elapsed, { ...state, [test]: false })
  }
  $('time').value = elapsed
  $('clock').value = fmt(elapsed)
}
let leftWidth, leftHeight
function sizeLeft() {
  leftWidth = left.clientWidth
  leftHeight = left.clientHeight
  reference.resize()
}
function resize() {
  current.resize()
  if (comparing && revision && !$('past').hidden) revision.resize()
  if (comparing && reference && !left.hidden) sizeLeft()
  paint()
}
function updateComparison() {
  const test = comparing && diff.value
  $('left').hidden = $('choice').hidden = $('now').hidden = !comparing
  pressed($('compare'), comparing)
  left.hidden = test === 'revision'
  if (before) $('past').hidden = test !== 'revision'
  $('old').textContent = test === 'revision' ? 'A · ' + before.version : 'A · Off'
  $('now').textContent = test === 'revision' ? 'B · ' + Current.version : 'B · On'
  for (const key of ['layer', 'light']) $(key).parentElement.hidden = test === key
  resize()
}
function play(on) {
  cancelAnimationFrame(animation)
  playing = on
  if (on) {
    previous = performance.now()
    animation = requestAnimationFrame(tick)
  }
  $('play').setAttribute('aria-label', on ? 'Pause' : 'Play')
  $('play').innerHTML =
    '<svg aria-hidden="true" viewBox="0 0 20 20"><path d="' +
    (on ? 'M4 3h4v14H4zM12 3h4v14h-4z' : 'M5 3v14l12-7z') +
    '"/></svg>'
}
function tick(now) {
  if (!playing) return
  elapsed = (elapsed + Math.min(now - previous, 100) / 1000) % sample.length
  previous = now
  paint()
  animation = requestAnimationFrame(tick)
}
function reset() {
  Object.assign(state, { yaw: 0, pitch: 0, zoom: 1 })
  paint()
}
function show() {
  play(false)
  const key = location.hash.slice(1)
  const selected = flat.find((e) => e.sample.id === key) ?? flat[0]
  item = selected.item
  sample = selected.sample
  pinned = before?.library.flatMap((i) => i.samples).find((s) => s.id === sample.id)
  if (before) {
    const option = diff.querySelector('[value="revision"]')
    option.disabled = !pinned || pinned.length !== sample.length
    if (option.disabled && diff.value === 'revision') diff.value = 'light'
  }
  elapsed = sample.at - startAt(sample)
  $('time').max = sample.length
  $('end').textContent = fmt(sample.length)
  $('title').textContent = item.name
  $('cue').textContent = item.note
  $('credit').textContent = item.credit
  $('file').textContent = item.source
  $('ref').hidden = !item.reference
  if (item.reference) {
    $('ref').href = item.reference
    $('ref').textContent = item.id === 'earth' ? 'Coastline source ↗' : 'Structure record ↗'
  }
  $('layerTitle').textContent = diff.options[1].textContent = sample.layer || 'Surroundings'
  $('layer').checked = state.layer = true
  for (const [i, el] of Array.from($('subjects').children).entries())
    pressed(el, library[i] === item)
  $('views').replaceChildren()
  $('uses').replaceChildren()
  for (const s of item.samples) {
    const b = button($('views'), s.label, () => {
      if (s !== sample) {
        focus = true
        location.hash = s.id
      }
    })
    pressed(b, s === sample)
    if (s === sample && focus) b.focus({ preventScroll: true })
    if (s.href) {
      const a = link(s.film + ' ↗', s.href)
      const sub = document.createElement('small')
      sub.textContent = fmt(s.at) + ' · ' + s.label
      a.append(sub)
    }
  }
  focus = false
  for (const [name, url] of item.links || []) link(name + ' ↗', url)
  Object.assign(state, { yaw: 0, pitch: 0, zoom: 1 })
  updateComparison()
}
function init() {
  if (before) {
    const past = left.cloneNode()
    past.id = 'past'
    left.after(past)
    diff.add(new Option('Saved revision', 'revision'))
    diff.value = 'revision'
    comparing = true
  }
  for (const item of library) {
    const b = button($('subjects'), item.name, () => {
      location.hash = item.id
    })
    const small = document.createElement('small')
    small.textContent = item.type
    b.append(small)
  }
  for (const name of ['activity', 'layer', 'light'])
    $(name).onchange = (e) => {
      state[name] = e.target.checked
      paint()
    }
  $('play').onclick = () => play(!playing)
  $('reset').onclick = reset
  $('compare').onclick = () => {
    comparing = !comparing
    updateComparison()
  }
  $('time').oninput = (e) => {
    play(false)
    elapsed = Number(e.target.value)
    paint()
  }
  diff.onchange = updateComparison
  const pitch = (p) => Math.min(1.48, Math.max(-1.48, p))
  const zoom = (k) => {
    state.zoom = Math.min(4, Math.max(0.42, state.zoom * k))
    paint()
  }
  for (const canvas of document.querySelectorAll('canvas')) {
    let drag
    canvas.onpointerdown = (e) => {
      canvas.setPointerCapture(e.pointerId)
      drag = { x: e.clientX, y: e.clientY, ...state }
    }
    canvas.onlostpointercapture = () => {
      drag = null
    }
    canvas.onpointermove = (e) => {
      if (!drag) return
      state.yaw = drag.yaw + (e.clientX - drag.x) * 0.009
      state.pitch = pitch(drag.pitch + (e.clientY - drag.y) * 0.009)
      paint()
    }
    canvas.onwheel = (e) => {
      e.preventDefault()
      zoom(Math.exp(-e.deltaY * 0.001))
    }
    canvas.ondblclick = reset
    canvas.onkeydown = (e) => {
      if (e.key.startsWith('Arrow')) {
        e.preventDefault()
        state.yaw += e.key === 'ArrowRight' ? 0.12 : e.key === 'ArrowLeft' ? -0.12 : 0
        state.pitch = pitch(
          state.pitch + (e.key === 'ArrowDown' ? 0.12 : e.key === 'ArrowUp' ? -0.12 : 0),
        )
        paint()
      }
    }
  }
  document.onkeydown = (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.target.matches('input,select,button,a')) return
    if (e.key === ' ') {
      e.preventDefault()
      play(!playing)
    }
    if (e.key === '+' || e.key === '-') zoom(e.key === '+' ? 1.2 : 1 / 1.2)
  }
  document.onvisibilitychange = () => {
    if (document.hidden) play(false)
  }
  window.onhashchange = show
  try {
    current = viewport(live)
    show()
    new ResizeObserver(resize).observe($('fields'))
  } catch (error) {
    $('failure').hidden = false
    throw error
  }
}
init()
