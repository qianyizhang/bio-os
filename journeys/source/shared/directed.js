import { stage } from '../metabolism/stage.js'
import { advance } from './runtime/clock.ts'
import { guidedView } from './camera/orbit.ts'
import { player, cinemaMode, updateTip } from './player.ts'
import { exploration } from './explore.js'
import { sourceLink, ruler, placeLabel } from './presentation/overlay.ts'
import { clamp } from './geometry.js'
const $ = (id) => document.getElementById(id)
const icon = (path) => '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' + path + '"/></svg>'
const fmt = (t) => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0')
const colors = {
  p: '#ff8fbe',
  a: '#ffc258',
  c: '#66dae9',
  g: '#65e6b5',
  r: '#ff897e',
  b: '#8abbff',
  v: '#c6a0ff',
}
const locations = {
  mouth: [52, 20],
  chest: [52, 43],
  stomach: [61, 62],
  gut: [57, 82],
  liver: [40, 65],
  portal: [47, 71],
  pancreas: [56, 70],
  blood: [59, 50],
  muscle: [63, 110],
  fat: [69, 89],
  arm: [81, 61],
  brain: [51, 11],
}
function setButton(id, label, path, action, caption = '') {
  const b = $(id)
  b.title = label
  b.setAttribute('aria-label', label)
  b.innerHTML = icon(path) + (caption ? '<span>' + caption + '</span>' : '')
  b.onclick = action
}

export function directedFilm(filmData, builders, prepare, presentation) {
  const { id, beats, terms, targets, refs, duration, scope } = filmData
  const film = $('film')
  const t = presentation.text ?? ((label) => label)
  const button = (id, label, path, action, caption) =>
    setButton(id, t(label), path, action, caption && t(caption))
  let view
  try {
    view = stage($('world'), builders, prepare)
  } catch (e) {
    $('error').hidden = false
    throw e
  }
  let sec = 0,
    index = 0,
    mode = 0,
    playing = false,
    zoom = 1,
    yaw = 0,
    pitch = 0,
    reduce = matchMedia('(prefers-reduced-motion: reduce)').matches,
    settle = null,
    last = 0,
    dirty = true,
    term = null,
    experiment = false,
    variant = 0
  const chapter = () => beats[index]
  const cue = () => chapter().cues.findLast((c) => c.at <= sec - chapter().start)
  const refresh = () => {
    dirty = true
  }
  function reset() {
    zoom = 1
    yaw = pitch = 0
    settle = null
    refresh()
  }
  const buttons = beats.map((b, i) => {
    const el = document.createElement('button')
    el.innerHTML = '<b>' + String(i + 1).padStart(2, '0') + '</b>' + b.short
    el.title = b.title + ' · ' + fmt(b.start)
    el.onclick = () => jump(i)
    $('chapters').append(el)
    return el
  })
  $('duration').textContent = fmt(duration)
  $('scrub').max = duration
  function seek(s) {
    sec = clamp(s, 0, duration)
    index = beats.findLastIndex((b) => b.start <= sec)
    refresh()
  }
  function jump(i) {
    if (!beats[i]) return
    reset()
    scrub(beats[i].start)
  }
  function scrub(s) {
    ui.close(false)
    ui.cancel()
    play(false)
    if (term || experiment) reset()
    term = null
    experiment = false
    variant = 0
    seek(s)
  }
  function play(on) {
    if (on) {
      ui.close(false)
      if (term || experiment) ui.resume()
      if (sec >= duration) seek(0)
      settle = { yaw, pitch, zoom, at: performance.now() }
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
  function cinema(n) {
    ui.close(false)
    if (n && (term || experiment)) ui.resume()
    mode = n
    cinemaMode(n, t)
    resize()
  }
  function inspect(key, time) {
    play(false)
    term = key
    experiment = false
    variant = 0
    if (time !== undefined) {
      reset()
      seek(time)
    }
    refresh()
  }
  function compare() {
    if (!chapter().compare || term || experiment) return sources()
    ui.enter('experiment')
    play(false)
    ui.close(false)
    experiment = true
    variant = 0
    reset()
    seek(chapter().start + chapter().compare.at)
    presentChoices()
    $('choices').firstChild.focus()
  }
  function presentChoices() {
    const comp = chapter().compare
    $('trialName').textContent = comp.name
    $('choices').replaceChildren()
    for (const [i, opt] of comp.options.entries()) {
      const b = document.createElement('button')
      b.textContent = opt.name
      b.onclick = () => {
        variant = i
        refresh()
      }
      $('choices').append(b)
    }
    $('trial').hidden = false
  }
  function sources() {
    play(false)
    ui.close(false)
    const b = chapter(),
      c = cue()
    const keys = [
      term && terms[term].ref,
      experiment && b.compare.options[variant].source,
      c.source,
      ...c.focus.split(' ').map((key) => terms[key].ref),
      b.sources,
    ]
      .filter(Boolean)
      .join(' ')
      .split(' ')
    $('notes').innerHTML =
      '<small>' +
      b.place +
      ' · ' +
      fmt(sec) +
      '</small><h2>' + t('Sources & limits') + '</h2>' +
      '<h3>' +
      (term ? terms[term].name : experiment ? b.compare.name : c.title) +
      '</h3><p>' +
      b.scope +
      '</p>' +
      (experiment ? '<p>' + b.compare.limit + '</p>' : '') +
      [...new Set(keys)].map((k) => sourceLink(refs[k])).join('') +
      '<details><summary>' + t('Film scope & controls') + '</summary><p>' +
      scope +
      '</p><p>' + t('Playback seconds are editorial. ') +
      presentation.scaleNote +
      t('Dots and paths are illustrative. Use Space to play or pause, G for the glossary, D for layers, M for a steady view, L for labels and C for cinema. Escape returns one step.') + '</p></details>' +
      presentation.credits
    presentation.onNotes?.($('notes'), b, sec)
    filmData.modelNotes?.($('notes'), b, c, experiment ? variant : null)
    $('info').showModal()
    $('info').scrollTop = 0
  }
  $('close').onclick = () => $('info').close()
  $('scale').title = t('Evidence, scale and model limits')
  $('scale').onclick = sources
  $('rate').onclick = compare
  function resize() {
    view.resize()
    refresh()
  }
  const ui = exploration({
    $,
    film,
    icon,
    button,
    beats,
    terms,
    refs,
    play,
    jump,
    sources,
    refresh,
    cinema,
    route: {
      text: t,
      heading: '<small>' + presentation.heading + '</small><h2>' + filmData.title + '</h2>',
      places: beats.map((b) => b.place),
      locator: presentation.locator,
      levels: presentation.levels,
      environment: presentation.environment,
      overlay: 'Action caption',
      get canReveal() {
        return chapter().reveal
      },
      get extraLayers() {
        return chapter().protein ? [['surface', 'Protein envelope']] : []
      },
      get closeUp() {
        return cue().focus.split(' ')[0]
      },
      termTarget(key) {
        const b = chapter()
        const here = b.cues.find((c) => c.focus.split(' ').includes(key))
        return here ? { time: b.start + (here.at + here.end) / 2, title: b.short } : targets[key]
      },
      details(panel) {
        const d = document.createElement('details')
        d.innerHTML = '<summary>' + t('What is schematic?') + '</summary><p>' + chapter().scope + '</p>'
        panel.append(d)
      },
    },
    get: () => ({ index, sec, actors: () => [], mode }),
    openTerm: ({ time }, _, key) => inspect(key, time),
    capture: () => ({ sec, yaw, pitch, zoom, reduce, term, experiment, variant }),
    restore(saved) {
      ;({ yaw, pitch, zoom, reduce, term, experiment, variant } = saved)
      settle = null
      seek(saved.sec)
      $('flight').setAttribute('aria-pressed', String(!reduce))
      if (experiment) presentChoices()
    },
  })
  function makeTag() {
    const b = document.createElement('button')
    b.className = 'tag'
    const l = document.createElementNS('http://www.w3.org/2000/svg', 'g')
    l.innerHTML =
      '<path opacity=".85" fill="none"/><circle stroke="#051824" stroke-width="1.3" r="3.9"/>'
    $('leaders').append(l)
    $('tags').append(b)
    b.onclick = () => {
      if (term === b.dataset.key) return ui.back()
      ui.enter()
      const key = b.dataset.key
      inspect(key, experiment ? targets[key].time : undefined)
      $('back').focus()
    }
    return { b, l }
  }
  const tags = [makeTag(), makeTag()]
  function labels(frame, keys) {
    const { anchors, width: w, height: h } = frame
    const small = w <= 720
    const active = keys.filter((k) => anchors[k]).slice(0, playing || term || experiment ? 1 : 2)
    active.sort((a, b) => anchors[a][1] - anchors[b][1])
    for (const [i, { b, l }] of tags.entries()) {
      const key = active[i]
      b.hidden = !key
      l.style.display = key ? '' : 'none'
      if (!key) continue
      const item = terms[key],
        color = colors[item.color]
      if (b.dataset.key !== key) {
        b.dataset.key = key
        b.innerHTML = '<i></i>' + item.label
        b.style.setProperty('--c', color)
        b.title = item.name
        l.firstChild.setAttribute('stroke', color)
        l.lastChild.setAttribute('fill', color)
      }
      b.setAttribute('aria-pressed', String(key === term))
      const [x, y] = anchors[key],
        size = b.getBoundingClientRect()
      const top = active.length > 1 ? i === 0 : y < h * 0.49
      const left = x > w * (small ? 0.52 : 0.64)
      const bx = clamp(
        x + (left ? -1 : 1) * w * 0.135,
        (small ? 5 : w * 0.365) + size.width / 2,
        (top
          ? small
            ? w * 0.79
            : Math.min(w * 0.87, ($('map').getBoundingClientRect().left || w) - 10)
          : w * 0.964) -
          size.width / 2,
      )
      const by = small
        ? (top ? 0.09 : experiment ? 0.68 : 0.85) * h
        : top
          ? clamp(y - h * 0.16, h * 0.16, h * 0.34)
          : clamp(y + h * 0.17, h * 0.57, h * (experiment ? 0.55 : 0.673))
      placeLabel(b, l, x, y, bx, frame.labelRow && !small ? frame.labelRow * h : by, w, h, size)
    }
    updateTip(active.length > 0, false, t)
  }
  let lastCue = null
  function draw() {
    const b = chapter(),
      c = cue(),
      test = experiment && b.compare,
      choice = test && test.options[variant]
    // Every take starts on a cue. Keep the scale in sync on seeks and detours too.
    const scale = b.takes?.findLast((take) => take.at <= c.at)?.scale ?? b.scale
    const frame = view.render(
      b,
      sec,
      { zoom, yaw, pitch, mode, term, experiment, variant, reduce, settings: ui.settings },
      beats[index + 1],
    )
    const keys = term ? [term] : choice?.focus ? [choice.focus] : frame.focus || c.focus.split(' ')
    const pin = frame.pin || presentation.pin?.(b) || locations[frame.site || b.site]
    $('where').setAttribute('transform', 'translate(' + pin[0] + ' ' + pin[1] + ')')
    if ($('place').textContent !== b.place) $('place').textContent = b.place
    labels(frame, keys)
    $('trial').hidden = !test
    if (test)
      for (const [i, el] of Array.from($('choices').children).entries())
        el.setAttribute('aria-pressed', String(variant === i))
    film.classList.toggle('detail', !!term || experiment)
    const caption = term || test ? null : c
    if (!caption || lastCue !== caption) {
      presentation.onCue?.(b, c)
      lastCue = caption
      $('eyebrow').textContent =
        (term ? t('Inspect') : test ? t('Compare') : String(index + 1).padStart(2, '0')) +
        '  /  ' +
        b.place
      $('heading').textContent = term ? terms[term].name : test ? test.question : c.title
      $('copy').innerHTML = ui.marked(
        term ? terms[term].description : choice ? choice.result : c.text,
      )
      $('back').hidden = !term && !test
      ruler(scale, '')
      $('scaleCaption').textContent = test
        ? test.limit
        : t(term ? 'Schematic · inspection' : 'Schematic · select for evidence')
      const available = b.compare && !term && !experiment
      $('rate').classList.toggle('gated', !!available)
      $('rate').innerHTML = available
        ? icon('M3 5h7v14H3zM14 5h7v14h-7z') + b.compare.name
        : icon('M4 4h16v16H4zM8 8h8M8 12h5') + t('Sources & limits')
      $('rate').title = available ? t('Compare the same scene') : t('Sources & limits')
      $('prev').disabled = !index
      $('next').disabled = index === beats.length - 1
      buttons.forEach((el, i) => el.setAttribute('aria-current', String(index === i)))
    }
    if (frame.pxPerNm && !test) {
      const bar = [0.1, 0.25, 0.5, 1, 2, 5, 10, 20, 50, 100]
        .filter((n) => n * frame.pxPerNm < (frame.width < 721 ? 88 : 150))
        .at(-1)
      if (bar) {
        ruler(bar + ' nm', '', frame.pxPerNm * bar)
        $('scaleCaption').textContent = t('Protein · model at focus')
      }
    } else if (!$('ticks').hidden) {
      ruler(scale, '')
      $('scaleCaption').textContent = t('Schematic · select for evidence')
    }
    const tail = t(frame.strip || '')
    $('strip').hidden = !tail || !!term || !!test
    if ($('strip').textContent !== tail) $('strip').textContent = tail
    buttons[index].style.setProperty('--progress', (100 * (sec - b.start)) / b.seconds + '%')
    $('time').textContent = fmt(sec)
    $('scrub').value = String(sec)
    $('scrub').setAttribute('aria-valuetext', b.short + ' ' + fmt(sec))
    dirty = false
  }
  player({
    text: t,
    button,
    play,
    cinema,
    resize,
    reset,
    refresh,
    sources,
    scrub,
    state: () => ({ yaw, pitch, mode, playing }),
    flight() {
      reduce = !reduce
      reset()
      $('flight').setAttribute('aria-pressed', String(!reduce))
    },
    zoom(f) {
      play(false)
      zoom = clamp(zoom * f, 0.5, 3.25)
      refresh()
    },
    orbit(y, p) {
      yaw = y
      pitch = p
      refresh()
    },
    step: (d) => jump(index + d),
    exit() {
      if (mode) cinema(0)
      else if (term || experiment) ui.back()
    },
  })
  $('back').onclick = () => ui.back()
  const linked = presentation.connect({
    id,
    duration,
    ui,
    seek,
    play,
    state: () => ({ sec, zoom, yaw, pitch, reduce, playing, term, experiment, variant, chapter: chapter() }),
    restore(s) {
      ;({ zoom, yaw, pitch, reduce } = s)
    },
  })
  $('flight').setAttribute('aria-pressed', String(!reduce))
  resize()
  play(!linked && !reduce && !document.hidden)
  // A collection link can open a named comparison at its authored moment.
  // Back goes to the same shot, with no extra state in browser storage.
  const visit = new URLSearchParams(location.hash.slice(1))
  if (linked && visit.get('compare') === '1' && chapter().compare && !visit.has('from')) compare()
  presentation.onReady?.({
    inspect(key) {
      if (!Object.hasOwn(terms, key) || !chapter().vocab.split(' ').includes(key)) return
      ui.enter()
      inspect(key)
    },
    selectOption(i) {
      if (experiment && Number.isInteger(i) && chapter().compare.options[i]) variant = i
    },
  })
  function tick(now) {
    if (playing) {
      if (settle) ({ yaw, pitch, zoom, settle } = guidedView(settle, now, 740, reduce))
      const t = advance(sec, now - last, parseFloat($('speed').value))
      const end = experiment ? chapter().end - 0.02 : duration
      seek(Math.min(end, t))
      if (t >= end) play(false)
    }
    last = now
    if (dirty) draw()
    requestAnimationFrame(tick)
  }
  draw()
  requestAnimationFrame(tick)
}
