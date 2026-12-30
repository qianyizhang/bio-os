import { directedFilm } from '../../../journeys/source/shared/directed.js'

import { zh, link, choose } from './language.js'
import { text, filmLanguage } from './film-language.js'
import { localize } from './localize.mjs'

// Chapter offsets are relative to their own cut. Read and Explore carry only
// resolved local destinations. A comparison is a detour, never a saved claim.
export function play(original, builders, editorial, locale, detours) {
  const plan = zh ? editorial.zh : editorial
  const story = zh
    ? { ...localize(original, locale), title: plan.title, number: plan.id }
    : original
  addEventListener('hashchange', () => location.reload())
  const params = new URLSearchParams(location.hash.slice(1))
  const back = params.get('read')
  let current
  const title = document.getElementById('companion')
  const button = document.createElement('button')
  button.id = 'language'
  title.before(button)
  filmLanguage(story, () => current(), back)
  title.innerHTML =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6C9 4 5 4 2 5v14c4-1 8-1 10 1 2-2 6-2 10-1V5c-3-1-7-1-10 1v14"/></svg><span>' +
    choose('Essay', '阅读') +
    '</span>'
  title.setAttribute('aria-label', choose('Read this passage', '阅读本段'))
  const beats = story.beats.map((b, i) => ({ ...b, ...plan.chapters[i] }))
  function essay(b, sec, anchor) {
    const query = new URLSearchParams({
      back: story.id + '.html#chapter=' + b.key,
      offset: String(Math.max(0, sec - b.start)),
    })
    return link('essay.html?' + query + '#' + anchor)
  }
  const cover = document.querySelector('.brand')
  const visit = detours?.(choose('Resume journey', '返回旅程'))
  const onward = document.createElement('a')
  onward.id = 'onward'
  onward.href = link(plan.next ? plan.next.stem + '.html' : 'essay.html#10.ai')
  onward.textContent = plan.next
    ? plan.next.id + ' · ' + plan.next.title + ' →'
    : choose('Return to the closing passage →', '回到结尾的段落 →')
  if (plan.related) {
    onward.href = link(plan.related.stem + '.html')
    onward.textContent = choose('Related · ', '相关问题 · ') + plan.related.title + ' ↗'
    visit(onward)
    if (zh) cover.querySelector('span').textContent = plan.title
  }
  document.getElementById('story').append(onward)
  function connect({ seek, state, play }) {
    current = state
    title.onclick = () => {
      play(false)
      const { chapter, sec } = state()
      const to = chapter.refs.includes(back) ? back : chapter.refs[0]
      location.assign(essay(chapter, sec, to))
    }
    cover.onclick = onward.onclick = () => play(false)
    if (!params.has('chapter')) return false
    const beat = beats.find((b) => b.key === params.get('chapter'))
    if (!beat) {
      document.getElementById('stale').hidden = false
      return true
    }
    const offset = Number(params.get('offset'))
    const atEnd = beat === beats.at(-1) && offset === beat.seconds
    seek(beat.start + (offset >= 0 && (offset < beat.seconds || atEnd) ? offset : 0))
    return true
  }
  const credits =
    '<details><summary>' +
    choose('Geometry & credits', '模型与致谢') +
    '</summary><p>' +
    story.credits +
    choose(' Three.js is bundled with its license.', '影片附有 Three.js 及其许可。') +
    '</p></details>'
  directedFilm({ ...story, beats }, builders, story.prepare ?? [], {
    connect,
    text,
    onReady({ inspect, selectOption }) {
      if (!document.getElementById('stale').hidden) return
      if (params.get('compare') === '1') selectOption(Number(params.get('choice')))
      else if (params.has('inspect')) inspect(params.get('inspect'))
    },
    heading: plan.series,
    locator: 'Chapter locator',
    levels: false,
    credits,
    environment: false,
    scaleNote: choose(
      'The views change scale. Colors, counts and layout are schematic unless a measurement is identified. ',
      '画面会切换尺度。除明确标注的测量值外，颜色、数量和布局均为示意。',
    ),
    pin: (b) => [9 + 10 * b.index, 10],
    onCue(b, c) {
      onward.hidden = b !== beats.at(-1) || c !== b.cues.at(-1)
      const destination = b.refs.includes(back) ? back : b.refs[0]
      title.title = choose('Read · ', '阅读 · ') + plan.passageLabels[destination]
      title.setAttribute('aria-label', title.title)
      document
        .getElementById('map')
        .setAttribute(
          'aria-label',
          choose(
            'Chapter ' + (b.index + 1) + ' · ' + b.title + '. Open the route map',
            '第 ' + (b.index + 1) + ' 章 · ' + b.title + '。打开章节列表',
          ),
        )
    },
    onNotes(notes, b, sec) {
      const box = document.createElement('p')
      box.className = 'passage-links'
      const label = document.createElement('small')
      label.textContent = b.extra
        ? choose('Beyond the essay · starting point', '延伸 · 原文起点')
        : choose('Related reading', '相关阅读')
      box.append(label)
      for (const id of b.refs) {
        const a = document.createElement('a')
        a.href = essay(b, sec, id)
        a.textContent = plan.passageLabels[id]
        box.append(a)
      }
      notes.querySelector('p').after(box)
      function invitation(href, text) {
        const anchor = document.createElement('a')
        anchor.className = 'related'
        anchor.textContent = text + ' ↗'
        anchor.href = link(href)
        box.after(anchor)
        visit(anchor)
      }
      if (plan.counterpart)
        invitation(plan.counterpart, choose('See this moment in Watch', '观看主片对应片段'))
      if (plan.extra) invitation(plan.extra.href, plan.extra.title)
      if (plan.related) invitation(plan.related.stem + '.html', plan.related.title)
    },
  })
}
