import { advance } from '../../../journeys/source/shared/runtime/clock.ts'
import { zh, link, choose, languageSwitch } from '../source/language.js'
import { lens } from './lens.js'
import * as production from './scenes.js'
import { lettering } from './lettering.js'

const get = (id) => document.getElementById(id)
const local = (pair) => pair[zh ? 1 : 0]
const clock = (time) => Math.floor(time / 60) + ':' + String(Math.floor(time % 60)).padStart(2, '0')

function label(id, text) {
  const el = get(id)
  el.title = text
  el.setAttribute('aria-label', text)
}
function add(parent, tag, text) {
  const el = document.createElement(tag)
  el.textContent = text
  parent.append(el)
  return el
}

export function screen({ chapters, segments, duration, refs, credits }) {
  const name = choose('What Is Life?', '生命是什么？')
  document.title = name + ' · Bio OS'
  const desc = document.querySelector('meta[name="description"]')
  if (zh && desc?.dataset.zhContent) desc.setAttribute('content', desc.dataset.zhContent)
  get('home').href = link('index.html')
  get('home').lastElementChild.textContent = name
  label('home', choose('Back to the collection', '返回影片集'))
  get('sources').textContent = choose('Sources', '来源')
  get('deeper').firstElementChild.textContent = choose('Go deeper', '深入探索')
  get('read').textContent = choose('Read', '阅读')
  get('resume').textContent = choose('← Resume film', '← 继续观看')
  get('close').textContent = choose('Close', '关闭')
  get('replay').textContent = choose('Watch again', '再看一次')
  document.querySelector('#story h1').textContent = name
  label('prev', choose('Previous chapter', '上一章'))
  label('next', choose('Next chapter', '下一章'))
  label('speed', choose('Film speed', '播放速度'))
  label('scrub', choose('Film position', '播放进度'))
  label('map', choose('Chapters', '章节'))
  label('steady', choose('Steady camera', '固定镜头'))
  const full = get('full')
  full.hidden = !document.fullscreenEnabled
  label('full', choose('Full screen', '全屏'))
  const message = get('feedback')
  let dismiss
  document.addEventListener('fullscreenchange', () => {
    message.hidden = true
    label(
      'full',
      document.fullscreenElement
        ? choose('Exit full screen', '退出全屏')
        : choose('Full screen', '全屏'),
    )
  })
  full.onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      message.textContent = choose(
        'This window couldn’t switch full-screen mode.',
        '此窗口无法切换全屏模式。',
      )
      message.hidden = false
      clearTimeout(dismiss)
      dismiss = setTimeout(() => {
        message.hidden = true
      }, 3600)
    }
  }
  const scrub = get('scrub')
  scrub.max = duration
  get('duration').textContent = clock(duration)
  for (const p of chapters.slice(1)) {
    const mark = add(get('marks'), 'i', '')
    mark.style.left = (100 * p.start) / duration + '%'
  }

  let sec = 0,
    index = 0,
    playing = false,
    last = 0,
    previous = null,
    line = null,
    hide
  const panel = get('panel'),
    visit = get('visit')
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  let reduced = motion.matches
  const current = () => chapters[index]
  const chapterEnd = (i) => chapters[i + 1]?.start ?? duration
  const subject = () => segments.findLast((s) => s.start <= sec)
  languageSwitch((url) => {
    url.hash = new URLSearchParams({
      chapter: current().key,
      offset: String(sec - current().start),
    })
    if (playing) url.searchParams.set('play', '1')
    else url.searchParams.delete('play')
    url.searchParams.set('steady', reduced ? '1' : '0')
    url.searchParams.set('speed', String(parseFloat(get('speed').value)))
  })
  const query = new URLSearchParams(location.search)
  if (query.has('steady')) reduced = query.get('steady') === '1'

  const speed = get('speed')
  const saved = Array.from(speed.options).find(
    (o) => parseFloat(o.value) === Number(query.get('speed')),
  )
  if (saved) speed.value = saved.value
  const print = lettering(get('print'))
  const film = get('film')
  function wake() {
    clearTimeout(hide)
    film.classList.remove('quiet')
    if (playing)
      hide = setTimeout(() => {
        if (playing && !film.matches(':has(:focus-visible)')) film.classList.add('quiet')
      }, 3100)
  }
  for (const event of ['pointermove', 'pointerdown', 'focusin', 'keydown'])
    document.addEventListener(event, wake)
  speed.onchange = wake
  const notes = get('notes')
  const transcript = (parent, i) => {
    for (const f of segments) {
      if (f.start < chapters[i].start || f.start >= chapterEnd(i)) continue
      for (const cue of f.cues) add(parent, 'p', clock(cue.at) + ' · ' + local(cue.text))
    }
  }
  const canvas = get('world')
  let view
  try {
    view = lens(canvas, production)
  } catch {
    get('notice').hidden = false
    get('notice').textContent = choose(
      'This film requires WebGL 2. Enable hardware acceleration and reload.',
      '播放需要 WebGL 2。请开启硬件加速后重新加载。',
    )
    // Keep the authored words and the essay available even when this
    // browser refuses the graphics context. Hide inert transport controls.
    film.querySelector('footer').hidden = true
    get('sources').hidden = get('deeper').hidden = true
    get('read').onclick = () => location.assign(link('essay.html'))
    get('close').onclick = () => panel.close()
    add(get('notice'), 'button', choose('Read the film transcript', '阅读主片字幕')).onclick =
      () => {
        get('title').textContent = name
        notes.replaceChildren()
        chapters.forEach((chapter, i) => {
          add(notes, 'h3', local(chapter.title))
          transcript(notes, i)
        })
        panel.showModal()
      }
    return
  }
  function play(on) {
    if (on) get('notice').hidden = true
    playing = on
    wake()
    if (on && sec >= duration) seek(0)
    last = performance.now()
    label('play', on ? choose('Pause', '暂停') : choose('Play', '播放'))
    get('play')
      .querySelector('path')
      .setAttribute('d', on ? 'M6 4H10V20H6ZM14 4H18V20H14Z' : 'M7 3L21 12L7 21Z')
  }
  function draw() {
    const s = current(),
      segment = subject()
    const cue = segment.cues.find((c) => sec >= c.at && sec < c.out)
    if (line !== cue) {
      line = cue
      get('copy').textContent = cue ? local(cue.text) : ''
    }
    if (previous !== segment) {
      previous = segment
      get('subject').textContent = local(segment.label)
      get('map').lastElementChild.textContent = local(s.title)
      get('prev').disabled = index === 0
      get('next').disabled = index === chapters.length - 1
      const invite = local(segment.invitation?.title ?? segment.title)
      get('deeper').hidden = !segment.invitation
      label('deeper', choose('Go deeper · ', '深入探索 · ') + invite)
      get('deeper').lastElementChild.textContent = invite
      label('read', choose('Read Wang’s passage', '阅读王晓东的原文段落'))
    }
    get('time').textContent = clock(sec)
    scrub.value = String(sec)
    scrub.setAttribute('aria-valuetext', local(s.title) + ' ' + clock(sec))
    get('marks').style.setProperty('--progress', (100 * sec) / duration + '%')
    get('replay').hidden = sec < duration
    view.render(sec, reduced)
    print.draw(sec, s, index, segment, cue)
  }
  function seek(time) {
    sec = Math.max(0, Math.min(duration, time))
    index = chapters.findLastIndex((p) => p.start <= sec)
    draw()
  }
  function jump(time) {
    play(false)
    get('notice').hidden = true
    seek(time)
  }
  function resize() {
    view.resize()
    print.resize()
    draw()
  }
  function steady(value) {
    reduced = value
    get('steady').setAttribute('aria-pressed', String(value))
    draw()
  }
  get('steady').onclick = () => steady(!reduced)
  motion.addEventListener('change', () => {
    play(false)
    steady(motion.matches)
  })
  scrub.oninput = () => jump(scrub.valueAsNumber)
  get('play').onclick = () => play(!playing)
  canvas.onclick = (e) => {
    if (e.pointerType !== 'mouse' && playing && canvas.dataset.woken === 'yes') return
    play(!playing)
  }
  canvas.onpointerdown = () => {
    canvas.dataset.woken = film.classList.contains('quiet') ? 'yes' : 'no'
  }
  get('replay').onclick = (event) => {
    event.preventDefault()
    play(true)
  }
  get('prev').onclick = () => jump(chapters[index - 1].start)
  get('next').onclick = () => jump(chapters[index + 1].start)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) play(false)
  })
  document.addEventListener('keydown', (event) => {
    if (panel.open || visit.open || event.metaKey || event.altKey || event.ctrlKey) return
    if (event.target.matches('select')) return
    if (event.key === ' ' && !event.target.closest('button,a')) {
      event.preventDefault()
      play(!playing)
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault()
      jump(sec + (event.key === 'ArrowLeft' ? -10 : 10))
    }
  })

  let continuing = false
  function open(title) {
    continuing = playing
    play(false)
    get('title').textContent = title
    notes.replaceChildren()
    panel.showModal()
    panel.scrollTop = 0
  }
  get('close').onclick = () => panel.close()
  panel.onclose = () => {
    if (!visit.open) {
      play(continuing)
      continuing = false
    }
  }
  get('map').onclick = () => {
    open(choose('Chapters', '章节'))
    chapters.forEach((p, i) => {
      const b = add(notes, 'button', '')
      add(b, 'time', clock(p.start))
      add(b, 'span', local(p.title))
      if (i === index) b.setAttribute('aria-current', 'true')
      b.onclick = () => {
        panel.close()
        jump(p.start)
      }
    })
  }
  get('sources').onclick = () => {
    const source = subject()
    open(choose('Sources and limits', '来源与局限'))
    add(notes, 'small', clock(sec) + ' · ' + local(current().title))
    add(notes, 'h3', local(source.label))
    if (line) add(notes, 'p', local(line.text))
    add(
      notes,
      'p',
      choose(
        'Teaching illustration. Sizes, colors and timing are editorial. ',
        '教学示意。大小、色彩与时间均为演示安排。',
      ) + local(source.scope),
    )
    for (const id of source.ids) {
      const ref = refs[id]
      const a = add(notes, 'a', ref.title + ' ↗')
      a.href = ref.url
      a.target = '_blank'
      a.rel = 'noopener noreferrer'
      add(notes, 'p', local(ref.note))
    }
    const article = add(notes, 'button', choose('Read Wang’s passage', '阅读王晓东的原文段落'))
    article.onclick = () => {
      panel.close()
      get('read').click()
    }
    const related = add(notes, 'button', choose('Related · ', '相关片段 · ') + local(source.title))
    related.id = 'related'
    related.onclick = () => {
      panel.close()
      detour(source.href, local(source.title))
    }
    const script = add(notes, 'details', '')
    add(script, 'summary', choose('Chapter transcript', '本章字幕'))
    transcript(script, index)
    const info = add(notes, 'details', '')
    add(info, 'summary', choose('Film credits', '影片致谢'))
    for (const text of credits) add(info, 'p', local(text))
  }

  // A detour keeps the actual 3D view, local language and clock in place.
  // Destinations come only from the validated edit, never from URL input.
  function detour(href, title) {
    continuing = continuing || playing
    play(false)
    const frame = document.createElement('iframe')
    frame.title = title
    frame.src = link(href)
    get('destination').textContent = title
    visit.append(frame)
    visit.showModal()
    get('resume').focus()
  }
  get('resume').onclick = () => visit.close()
  visit.onclose = () => {
    visit.querySelector('iframe')?.remove()
    if (continuing) play(true)
    continuing = false
  }
  get('read').onclick = () =>
    detour('essay.html#' + subject().passage, choose('Essay · Wang Xiaodong', '原文 · 王晓东'))
  get('deeper').onclick = () => {
    const invite = subject().invitation
    if (invite) detour(invite.href, local(invite.title))
  }

  function arrive() {
    const params = new URLSearchParams(location.hash.slice(1))
    const i = chapters.findIndex((p) => p.key === params.get('chapter'))
    const delta = Number(params.get('offset'))
    const ok =
      i >= 0 &&
      delta >= 0 &&
      Number.isFinite(delta) &&
      (chapters[i].start + delta < chapterEnd(i) ||
        (i === chapters.length - 1 && chapters[i].start + delta === duration))
    jump(ok ? chapters[i].start + delta : 0)
    if (location.hash && !ok) {
      get('notice').hidden = false
      get('notice').textContent = choose('This position is unavailable. ', '此位置不可用。')
      add(get('notice'), 'button', choose('Choose a chapter', '选择章节')).onclick = () =>
        get('map').click()
    }
    play(
      (!location.hash || (ok && query.get('play') === '1')) && !motion.matches && !document.hidden,
    )
  }
  view.resize()
  print.resize()
  arrive()
  get('steady').setAttribute('aria-pressed', String(reduced))
  new ResizeObserver(resize).observe(canvas)
  window.addEventListener('hashchange', arrive)
  function tick(now) {
    if (playing) {
      const next = advance(sec, now - last, parseFloat(get('speed').value))
      last = now
      seek(next)
      if (sec >= duration) play(false)
    }
    requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
}
