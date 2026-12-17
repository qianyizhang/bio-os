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
  inspect,
  pause,
  jump,
  sources,
  refs,
  refresh,
  cinema,
}) {
  const settings = {
    anatomy: true,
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
    origin = null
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
    pause()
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
  function follow(key) {
    let { index, sec } = get(),
      dest = find(key, index)
    const t = terms[key]
    if (origin === null) origin = sec
    close(false)
    openTerm(dest, t, key)
    $('back').focus()
  }
  function find(key, index) {
    let labels = terms[key][3].split('|')
    const inChapter = (i) =>
      get()
        .actors(i)
        .some((a) => labels.includes(a.name))
    if (inChapter(index)) return index
    return beats.findIndex((b, i) => inChapter(i))
  }
  function glossary(index) {
    panel.innerHTML =
      '<small>' +
      beats[index][3] +
      '</small><h2>Glossary</h2><nav></nav><input id=filter type=search autocomplete=off aria-label="Search terms" placeholder="Find a term"><section></section>'
    const nav = panel.querySelector('nav'),
      list = panel.querySelector('section')
    let all = false
    function results() {
      const search = $('filter').value.trim().toLowerCase()
      const matches = (k) => {
        const text = (terms[k].slice(0, 3).join(' ') + ' ' + k).toLowerCase()
        return text.includes(search) || text.replaceAll('ribonucleic acid', 'rna').includes(search)
      }
      let names = Object.keys(terms)
      const thisScene = beats[index][10].split(' ')
      const known = new Set(beats.slice(0, index).flatMap((x) => x[10].split(' ')))
      let groups = all
        ? [['All terms', names.sort((a, b) => terms[a][0].localeCompare(terms[b][0]))]]
        : [
            ['New here', thisScene.filter((x) => !known.has(x))],
            ['Seen earlier', thisScene.filter((x) => known.has(x))],
          ]
      list.replaceChildren()
      for (let [title, ids] of groups) {
        let active = ids.filter(matches)
        if (search)
          active.sort(
            (a, b) =>
              Number(terms[b][0].toLowerCase().includes(search)) -
              Number(terms[a][0].toLowerCase().includes(search)),
          )
        if (!active.length) continue
        let h = document.createElement('h3')
        h.textContent = title
        list.append(h)
        for (let k of active) {
          let [name, color, description, labels, ref] = terms[k]
          let d = document.createElement('div')
          d.className = 'def'
          d.innerHTML =
            '<strong class="' + color + '">' + name + '</strong><p>' + description + '</p>'
          let dest = find(k, index)
          if (dest >= 0)
            d.append(
              goButton(dest === index ? 'Inspect model →' : 'See in ' + beats[dest][3] + ' →', () =>
                follow(k),
              ),
            )
          let link = document.createElement('a')
          link.href = refs[ref][1]
          link.target = '_blank'
          link.rel = 'noopener'
          link.textContent = 'Source ↗'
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
          const btn = goButton('Search all scenes (' + elsewhere.length + ' more) →', () => {
            all = true
            results()
          })
          list.append(btn)
        }
      }
      if (!list.childElementCount)
        list.textContent = all ? 'No matching terms.' : 'No match in this scene. Try All terms.'
      for (let [i, b] of [...nav.children].entries())
        b.setAttribute('aria-pressed', String(Boolean(i) === all))
    }
    nav.append(
      goButton(
        'This scene',
        () => {
          all = false
          results()
        },
        'tab',
      ),
      goButton(
        'All terms',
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
    panel.innerHTML =
      route?.heading ||
      '<small>Developing red cell</small><h2>Follow the route</h2><p>Choose a site to visit it. The marker shows a compartment, not a tracked position.</p>'
    for (let [i, b] of beats.entries()) {
      let loc =
        route?.places[i] ||
        [
          'Whole cell',
          'Nucleus',
          'Nucleus',
          'Nucleus',
          'Pore',
          'Cytoplasm',
          'Cytoplasm',
          'Cytoplasm',
          'Cytoplasm',
          'Cytoplasm',
          'Cytoplasm',
          'Whole cell',
        ][i]
      const row = goButton(
        '<span class=loc>' + loc + '</span>' + b[5] + '<em>→</em>',
        () => {
          close()
          origin = null
          jump(i)
        },
        'row',
      )
      if (i === index) row.classList.add('current')
      panel.append(row)
    }
  }
  function layers(index) {
    let b = beats[index]
    panel.innerHTML =
      '<small>' +
      b[4] +
      '</small><h2>Layers</h2><div class=readout>' +
      ['Who', 'Input', 'Output']
        .map((k, i) => '<span>' + k + '</span><p>' + mechanism[index][i] + '</p>')
        .join('') +
      '</div>'
    for (let [key, name] of [
      ['anatomy', 'Surrounding anatomy'],
      ['opacity', 'Environment'],
      ['activity', 'Background activity'],
      ['map', route?.locator || 'Cell locator'],
      ['scale', 'Scale and dimensions'],
      ['rate', 'Study and timing'],
      ['code', route?.overlay || 'Sequence strip'],
    ]) {
      let l = document.createElement('label')
      l.textContent = name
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
        for (let [item, cls] of Object.entries({
          code: 'noCode',
          map: 'noMap',
          rate: 'noRate',
          scale: 'noScale',
        }))
          film.classList.toggle(cls, !settings[item])
        refresh()
      }
      l.append(input)
      panel.append(l)
    }
    if (!route && [2, 3, 4, 6, 7].includes(index)) {
      const study = document.createElement('details')
      study.innerHTML =
        '<summary>What was measured?</summary><p>' +
        refs[{ 2: 'pol', 3: 'pol', 4: 'export', 6: 'humanSpeed', 7: 'poly' }[index]][2] +
        '</p>'
      panel.append(study)
    }
    route?.details(panel, index)
    panel.append(
      goButton('Sources & model limits ↗', () => {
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
    resume: () => {
      if (origin !== null) {
        let t = origin
        origin = null
        restore(t)
      }
    },
    cancel: () => {
      origin = null
    },
    back: () => {
      let t = origin
      origin = null
      inspect(null)
      if (t !== null) restore(t)
      $('glossary').focus()
    },
  }
}
