import { stage } from '../../../journeys/source/metabolism/stage.js'
import { advance } from '../../../journeys/source/shared/runtime/clock.ts'
import { cutawayDefaults } from '../../../journeys/source/shared/reveal.js'
import { zh, link, choose, languageSwitch } from '../source/language.js'
import { sceneLanguage } from '../source/scene-text.js'
import lettering from '../source/scene.zh.json'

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

export function screen({ paths, cuts, duration, evidence, credits }, fields) {
  if (zh) sceneLanguage(lettering)
  const name = choose('What Is Life?', '生命是什么？')
  document.title = name + ' · Bio OS'
  get('home').href = link('index.html')
  get('home').lastElementChild.textContent = name
  label('home', choose('Back to the collection', '返回作品集'))
  get('sources').textContent = choose('Sources', '来源与依据')
  get('deeper').textContent = choose('Go deeper', '深入探索')
  get('read').textContent = choose('Read', '阅读')
  get('resume').textContent = choose('← Resume film', '← 继续观看')
  get('close').textContent = choose('Close', '关闭')
  get('replay').textContent = choose('Watch again', '再看一次')
  get('credit').querySelector('h1').textContent = name
  get('credit').querySelector('p').textContent = choose(
    'A Bio OS film after Wang Xiaodong’s essay in The Intellectual',
    'Bio OS 主片 · 源自王晓东发表于《知识分子》的文章',
  )
  label('prev', choose('Previous chapter', '上一章'))
  label('next', choose('Next chapter', '下一章'))
  label('speed', choose('Film speed', '播放速度'))
  label('scrub', choose('Film position', '播放进度'))
  label('map', choose('Chapters', '章节'))
  label('steady', choose('Steady camera', '固定镜头'))
  label('full', choose('Full screen', '全屏'))
  if (!document.fullscreenEnabled) get('full').hidden = true
  get('full').onclick = () =>
    document.fullscreenElement
      ? document.exitFullscreen()
      : document.documentElement.requestFullscreen()
  const scrub = get('scrub')
  scrub.max = duration
  get('duration').textContent = clock(duration)
  for (const p of paths.slice(1)) {
    const mark = add(get('marks'), 'i', '')
    mark.style.left = (100 * p.start) / duration + '%'
  }

  let sec = 0,
    index = 0,
    playing = false,
    last = 0,
    previous = null
  const panel = get('panel'),
    visit = get('visit')
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const options = {
    mode: 2,
    fit: 1.45,
    zoom: 1,
    yaw: 0,
    pitch: 0,
    reduce: motion.matches,
    variant: 0,
    experiment: false,
    settings: { ...cutawayDefaults, anatomy: true, surface: true, activity: true, opacity: 20 },
  }
  const current = () => paths[index]
  const chapterEnd = (i) => paths[i + 1]?.start ?? duration
  const cueIndex = () => cuts.findLastIndex((c) => c.start <= sec)
  languageSwitch((url) => {
    url.hash = new URLSearchParams({
      chapter: current().key,
      offset: String(sec - current().start),
    })
    if (playing) url.searchParams.set('play', '1')
    else url.searchParams.delete('play')
    url.searchParams.set('steady', options.reduce ? '1' : '0')
  })
  const query = new URLSearchParams(location.search)
  if (query.has('steady')) options.reduce = query.get('steady') === '1'

  // Cache by set, not by caption. Retiming only changes the scene clock.
  const builders = {}
  for (const [name, build] of Object.entries(fields)) {
    builders[name] = (root) => {
      const pose = build(root)
      return (t, state) => {
        const { from, to, seconds } = state.chapter
        return pose(from + (to - from) * (t / seconds), state)
      }
    }
  }
  const canvas = get('world')
  let view
  try {
    view = stage(canvas, builders)
  } catch {
    get('notice').hidden = false
    get('notice').textContent = choose(
      'This film requires WebGL 2. Enable hardware acceleration and reload.',
      '播放需要 WebGL 2。请开启硬件加速后重新加载。',
    )
    return
  }
  function play(on) {
    if (on) get('notice').hidden = true
    playing = on
    if (on && sec >= duration) seek(0)
    last = performance.now()
    label('play', on ? choose('Pause', '暂停') : choose('Play', '播放'))
    get('play')
      .querySelector('path')
      .setAttribute('d', on ? 'M6 4H10V20H6ZM14 4H18V20H14Z' : 'M7 3L21 12L7 21Z')
  }
  function draw() {
    const i = cueIndex()
    const cut = cuts[i]
    const s = current()
    if (previous !== cut) {
      previous = cut
      get('copy').textContent = i === cuts.length - 1 ? '' : local(cut.text)
      get('map').lastElementChild.textContent = local(s.title)
      get('prev').disabled = index === 0
      get('next').disabled = index === paths.length - 1
      get('deeper').title = local(s.invitation)
    }
    get('time').textContent = clock(sec)
    scrub.value = String(sec)
    scrub.setAttribute('aria-valuetext', local(s.title) + ' ' + clock(sec))
    get('marks').style.setProperty('--progress', (100 * sec) / duration + '%')
    get('credit').hidden = i !== cuts.length - 1
    get('replay').hidden = sec < duration
    view.render(cut, sec, options, cuts[i + 1])
  }
  function seek(time) {
    sec = Math.max(0, Math.min(duration, time))
    index = paths.findLastIndex((p) => p.start <= sec)
    draw()
  }
  function jump(time) {
    play(false)
    get('notice').hidden = true
    seek(time)
  }
  function resize() {
    view.resize()
    draw()
  }
  function steady(value) {
    options.reduce = value
    get('steady').setAttribute('aria-pressed', String(value))
    draw()
  }
  get('steady').onclick = () => steady(!options.reduce)
  motion.addEventListener('change', () => {
    play(false)
    steady(motion.matches)
  })
  scrub.oninput = () => jump(scrub.valueAsNumber)
  get('play').onclick = canvas.onclick = () => play(!playing)
  get('replay').onclick = (event) => {
    event.preventDefault()
    play(true)
  }
  get('prev').onclick = () => jump(paths[index - 1].start)
  get('next').onclick = () => jump(paths[index + 1].start)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) play(false)
  })
  document.addEventListener('keydown', (event) => {
    if (panel.open || visit.open || event.metaKey || event.altKey || event.ctrlKey) return
    if (event.target.matches('select,input')) return
    if (event.key === ' ' && !event.target.closest('button,a')) {
      event.preventDefault()
      play(!playing)
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault()
      jump(sec + (event.key === 'ArrowLeft' ? -10 : 10))
    }
  })

  const notes = get('notes')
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
    paths.forEach((p, i) => {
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
    const cut = cuts[cueIndex()]
    const source = evidence[cut.key]
    open(choose('Sources and limits', '来源与依据'))
    add(notes, 'small', clock(sec) + ' · ' + local(current().title))
    add(notes, 'h3', local(source.title))
    add(notes, 'p', local(cut.text))
    add(
      notes,
      'p',
      choose(
        'Teaching illustration. Sizes, colors and timing are editorial. ',
        '教学示意。大小、色彩与时间均为演示安排。',
      ) + local(source.scope),
    )
    for (const ref of source.refs) {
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
    const info = add(notes, 'details', '')
    add(info, 'summary', choose('Film and source scene credits', '影片及素材场景致谢'))
    add(
      info,
      'p',
      choose(
        'Based on Wang Xiaodong’s essay in The Intellectual, 20 December 2026. Script, illustrations and original motion by Bio OS. Rendered with Three.js.',
        '根据王晓东 2026 年 12 月 20 日发表于《知识分子》的文章改编。文稿、示意与动画由 Bio OS 制作。使用 Three.js 渲染。',
      ),
    )
    for (const text of Object.values(credits)) add(info, 'p', local(text))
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
    detour(
      'essay.html#' + evidence[cuts[cueIndex()].key].passage,
      choose('Essay · Wang Xiaodong', '原文 · 王晓东'),
    )
  get('deeper').onclick = () => detour(current().href, local(current().invitation))

  function arrive() {
    const params = new URLSearchParams(location.hash.slice(1))
    const i = paths.findIndex((p) => p.key === params.get('chapter'))
    const delta = Number(params.get('offset'))
    const ok =
      i >= 0 &&
      delta >= 0 &&
      Number.isFinite(delta) &&
      (paths[i].start + delta < chapterEnd(i) ||
        (i === paths.length - 1 && paths[i].start + delta === duration))
    jump(ok ? paths[i].start + delta : 0)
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
  arrive()
  steady(options.reduce)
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
