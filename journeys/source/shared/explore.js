import { session } from './runtime/session.ts'
import { cutawayDefaults } from './reveal.js'
import { nameOfLevel } from './detail.ts'
const normalize = (s) =>
  s
    .normalize('NFKC')
    .toLowerCase()
    .replaceAll('β', 'beta')
    .replaceAll('α', 'alpha')
    .replaceAll('μ', 'u')
    .replace(/[‐‑‒–—−]/g, '-')
    .replace(/([a-z])-(?=\d)/g, '$1')
export function exploration({
  beats,
  terms,
  mechanism,
  route,
  $,
  film,
  icon,
  button,
  get,
  openTerm,
  restore,
  capture,
  play,
  jump,
  sources,
  refs,
  refresh,
  cinema,
}) {
  const t = route?.text ?? ((label) => label)
  const settings = {
    anatomy: true,
    surface: true,
    ...cutawayDefaults,
    activity: true,
    opacity: 20,
    code: true,
    scale: true,
    map: true,
    rate: true,
  }
  const drawer = $('drawer'),
    panel = $('panel')
  let owner = '',
    drawerWasPlaying = false
  const history = session(
    () => ({
      running: owner ? drawerWasPlaying : film.classList.contains('running'),
      scene: capture(),
      settings: { ...settings },
      speed: $('speed').selectedIndex,
      labels: $('labels').getAttribute('aria-pressed'),
    }),
    (saved) => {
      play(false)
      Object.assign(settings, saved.settings)
      applyLayers()
      $('speed').selectedIndex = saved.speed
      if (saved.labels !== $('labels').getAttribute('aria-pressed')) $('labels').click()
      restore(saved.scene)
      refresh()
    },
  )
  function applyLayers() {
    for (const [item, cls] of Object.entries({
      code: 'noCode',
      map: 'noMap',
      rate: 'noRate',
      scale: 'noScale',
    }))
      film.classList.toggle(cls, !settings[item])
  }
  function controls() {
    $('back').textContent = history.depth > 1 ? t('← Back') : t('← Back to film')
    $('resume').hidden = !history.depth
    film.dataset.activity = history.mode
  }
  function enter(mode = 'inspect') {
    history.enter(mode)
    controls()
  }
  function cancel() {
    history.cancel()
    controls()
  }
  function resume() {
    history.resume()
    controls()
  }
  function back() {
    const saved = history.back()
    controls()
    if (saved?.running && !document.hidden) play(true)
    const target = history.depth && !$('back').hidden ? 'back' : 'glossary'
    $(target).focus()
  }
  $('resume').onclick = () => {
    resume()
    play(true)
    $('play').focus()
  }
  controls()
  const marked = (s) =>
    s.replace(/<([brgacv])>/g, '<strong class="$1">').replace(/<\/[brgacv]>/g, '</strong>')
  const goButton = (label, action, cls = '') => {
    let b = document.createElement('button')
    b.innerHTML = label
    b.className = cls
    b.onclick = action
    return b
  }
  function close(focus = true) {
    drawer.hidden = true
    film.classList.remove('panel')
    if (owner) {
      $(owner).setAttribute('aria-expanded', 'false')
      if (focus) $(owner).focus()
    }
    owner = ''
  }
  function show(id) {
    if (id === owner) {
      close()
      return
    }
    if (!owner) drawerWasPlaying = film.classList.contains('running')
    play(false)
    close(false)
    owner = id
    if (get().mode) cinema(0)
    const { index } = get()
    drawer.hidden = false
    film.classList.add('panel')
    $(id).setAttribute('aria-expanded', 'true')
    panel.replaceChildren()
    if (id === 'glossary') glossary(index)
    if (id === 'layers') layers(index)
    if (id === 'map') map(index)
    drawer.scrollTop = 0
    $('dismiss').focus()
  }
  // Resolve the button text and its destination together. Some terms
  // point to a timed insert that has no selectable actor in a chapter.
  function target(key, index) {
    const insert = route.termTarget?.(key)
    if (insert) return { ...insert, label: t('See in ') + insert.title + ' →' }
    const { labels } = terms[key]
    const matches = (i) =>
      get()
        .actors(i)
        .some((a) => labels.includes(a.name))
    const chapter = matches(index) ? index : beats.findIndex((_, i) => matches(i))
    if (chapter < 0) return null
    return {
      chapter,
      label:
        chapter === index && !route.current
          ? 'Inspect model →'
          : t('See in ') + beats[chapter].short + ' →',
    }
  }
  function follow(key, dest) {
    enter()
    close(false)
    openTerm(dest, terms[key], key)
    $('back').focus()
  }
  function glossary(index) {
    const scene = route.current ?? beats[index]
    panel.innerHTML =
      '<small>' +
      scene.short +
      '</small><h2>' + t('Glossary') + '</h2><nav></nav>' +
      '<input id=filter type=search autocomplete=off aria-label="' + t('Search terms') +
      '" placeholder="' + t('Find a term') + '"><section></section>'
    const nav = panel.querySelector('nav'),
      list = panel.querySelector('section')
    let all = false
    function results() {
      const search = normalize($('filter').value.trim())
      const matches = (k) => {
        const { name, description, label } = terms[k]
        const text = normalize([name, label, description, terms[k].alias, k].join(' '))
        return text.includes(search) || text.replaceAll('ribonucleic acid', 'rna').includes(search)
      }
      let names = Object.keys(terms)
      const thisScene = scene.vocab.split(' ')
      const known = new Set(beats.slice(0, index).flatMap((x) => x.vocab.split(' ')))
      let groups = all
        ? [[t('All terms'), names.sort((a, b) => terms[a].name.localeCompare(terms[b].name))]]
        : [
            [t('New here'), thisScene.filter((x) => !known.has(x))],
            [t('Seen earlier'), thisScene.filter((x) => known.has(x))],
          ]
      list.replaceChildren()
      for (let [title, ids] of groups) {
        let active = ids.filter(matches)
        if (search)
          active.sort(
            (a, b) =>
              Number(terms[b].name.toLowerCase().includes(search)) -
              Number(terms[a].name.toLowerCase().includes(search)),
          )
        if (!active.length) continue
        let h = document.createElement('h3')
        h.textContent = title
        list.append(h)
        for (let k of active) {
          const { name, color, description, ref } = terms[k]
          let d = document.createElement('div')
          d.className = 'def'
          d.innerHTML = '<strong class="' + color + '">' + name + '</strong><p>' + description + '</p>'
          const dest = target(k, index)
          if (dest) d.append(goButton(dest.label, () => follow(k, dest)))
          let link = document.createElement('a')
          link.href = refs[ref].url
          link.target = '_blank'
          link.rel = 'noopener'
          link.textContent = t('Source ↗')
          d.append(link)
          list.append(d)
        }
      }
      if (search && !all) {
        const elsewhere = names.filter((k) => !thisScene.includes(k) && matches(k))
        if (elsewhere.length && !list.childElementCount) {
          all = true
          results()
          return
        }
        if (elsewhere.length) {
          const btn = goButton(t('Search all scenes ({n} more) →').replace('{n}', elsewhere.length), () => {
            all = true
            results()
          })
          list.append(btn)
        }
      }
      if (!list.childElementCount)
        list.textContent = all ? t('No matching terms.') : t('No match in this scene. Try All terms.')
      for (let [i, b] of [...nav.children].entries())
        b.setAttribute('aria-pressed', String(Boolean(i) === all))
    }
    nav.append(
      goButton(
        t('This scene'),
        () => {
          all = false
          results()
        },
        'tab',
      ),
      goButton(
        t('All terms'),
        () => {
          all = true
          results()
        },
        'tab',
      ),
    )
    $('filter').oninput = results
    results()
  }
  function map(index) {
    panel.innerHTML = route.heading
    if (route.restart)
      panel.append(
        goButton('From the body →', () => {
          close()
          cancel()
          route.restart()
        }),
      )
    for (let [i, b] of beats.entries()) {
      const loc = route.places[i]
      const row = goButton(
        '<span class=loc>' + loc + '</span>' + b.title + '<em>→</em>',
        () => {
          close()
          cancel()
          jump(i)
        },
        'row',
      )
      if (i === index) row.classList.add('current')
      panel.append(row)
    }
  }
  function layers(index) {
    let b = route.current ?? beats[index]
    panel.innerHTML =
      '<small>' +
      b.place +
      '</small><h2>' + t('Layers') + '</h2><div class=readout>' +
      ['Who', 'Input', 'Output']
        .map((k, i) => '<span>' + t(k) + '</span><p>' + (b.mechanism ?? mechanism[index])[i] + '</p>')
        .join('') +
      '</div>'
    const key = route.closeUp
    if (key && terms[key]) {
      const { name, color, description } = terms[key]
      const info = document.createElement('details')
      info.className = 'closeUp'
      info.innerHTML =
        '<summary>' + t('Look closer') + ' · <strong class="' +
        color +
        '">' +
        name +
        '</strong></summary><p>' +
        description +
        '</p>'
      const subject = {
        valves: 'body',
        struts: 'marrow',
        nucleus: 'cell',
        template: 'helix',
        trna: 'reader',
        heme: 'protein',
      }[key]
      if (subject && route.levels !== false) {
        const levels = document.createElement('p')
        levels.className = 'depth'
        levels.textContent = ['context', 'teaching', 'close']
          .map((level) => nameOfLevel(subject, level))
          .join(' → ')
        info.prepend(levels)
        info.prepend(info.querySelector('summary'))
      }
      const dest = target(key, index)
      if (dest) info.append(goButton(dest.label, () => follow(key, dest), 'row'))
      panel.append(info)
    }
    for (let [key, name] of [
      ...(route.surface ? [['surface', 'Globin surface']] : []),
      ...(route.canReveal ? [['reveal', 'See through obstructions']] : []),
      ...(route.heartSection
        ? [
            ['interior', 'Interior detail'],
            ['timing', 'Open ahead'],
          ]
        : []),
      ...(route.extraLayers ?? []),
      ['anatomy', 'Surrounding anatomy'],
      ...(route.environment === false ? [] : [['opacity', 'Environment']]),
      ['activity', 'Background activity'],
      ['map', route?.locator || 'Cell locator'],
      ['scale', 'Scale and dimensions'],
      ['rate', 'Study and timing'],
      ['code', route?.overlay || 'Sequence strip'],
    ]) {
      let l = document.createElement('label')
      l.textContent = t(name)
      let input = document.createElement('input')
      input.type = key === 'opacity' ? 'range' : 'checkbox'
      if (input.type === 'range') {
        input.min = 0
        input.max = 75
        input.value = settings.opacity
        l.firstChild.textContent = 'Environment · ' + input.value + '%'
      } else input.checked = settings[key]
      input.oninput = () => {
        settings[key] = input.type === 'range' ? +input.value : input.checked
        if (key === 'opacity') l.firstChild.textContent = 'Environment · ' + input.value + '%'
        applyLayers()
        refresh()
      }
      l.append(input)
      panel.append(l)
    }
    route?.details(panel, index)
    panel.append(
      goButton(t('Sources & model limits ↗'), () => {
        close()
        sources()
      }),
    )
  }
  $('dismiss').onclick = () => close()
  for (let id of ['map', 'layers', 'glossary']) {
    $(id).setAttribute('aria-expanded', 'false')
    $(id).setAttribute('aria-controls', 'drawer')
  }
  $('map').onclick = () => show('map')
  button(
    'layers',
    'Layers (D)',
    'M2 8l10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5',
    () => show('layers'),
    'Layers',
  )
  button(
    'glossary',
    'Glossary (G)',
    'M3 3h15a2 2 0 0 1 2 2v16H5a2 2 0 0 1-2-2zM3 17h17M7 7h9M7 11h5',
    () => show('glossary'),
    'Glossary',
  )
  document.addEventListener(
    'keydown',
    (e) => {
      if (document.querySelector('dialog[open]') || e.metaKey || e.ctrlKey || e.altKey) return
      if (owner && e.key === 'Escape') {
        e.preventDefault()
        e.stopImmediatePropagation()
        close()
        return
      }
      if (e.target.id === 'filter') {
        e.stopImmediatePropagation()
        return
      }
      let id = { g: 'glossary', d: 'layers' }[e.key.toLowerCase()]
      if (id) {
        e.stopImmediatePropagation()
        show(id)
      }
    },
    true,
  )
  return {
    settings,
    marked,
    close,
    enter,
    resume,
    cancel,
    back,
  }
}
