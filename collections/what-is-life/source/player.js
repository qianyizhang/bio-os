import { directedFilm } from '../../../journeys/source/shared/directed.js'

// Chapter offsets are relative to their own cut. Read and Explore carry only
// resolved local destinations. A comparison is a detour, never a saved claim.
export function play(story, builders, plan) {
  addEventListener('hashchange', () => location.reload())
  const params = new URLSearchParams(location.hash.slice(1))
  const back = params.get('read')
  const title = document.getElementById('companion')
  title.innerHTML =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6C9 4 5 4 2 5v14c4-1 8-1 10 1 2-2 6-2 10-1V5c-3-1-7-1-10 1v14"/></svg><span>Essay</span>'
  title.setAttribute('aria-label', 'Read this passage')
  const beats = story.beats.map((b, i) => ({ ...b, ...plan.chapters[i] }))
  function essay(b, sec, anchor) {
    const query = new URLSearchParams({
      back: story.id + '.html#chapter=' + b.key,
      offset: String(Math.max(0, sec - b.start)),
    })
    return 'essay.html?' + query + '#' + anchor
  }
  const cover = document.querySelector('.brand')
  const onward = document.createElement('a')
  onward.id = 'onward'
  onward.href = plan.next ? plan.next.stem + '.html' : 'essay.html#10.ai'
  onward.textContent = plan.next
    ? plan.next.id + ' · ' + plan.next.title + ' →'
    : 'Return to the closing passage →'
  document.getElementById('story').append(onward)
  function connect({ seek, state, play }) {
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
    '<details><summary>Geometry & credits</summary><p>' +
    story.credits +
    ' Three.js is bundled with its license.</p></details>'
  directedFilm({ ...story, beats }, builders, story.prepare ?? [], {
    connect,
    heading: plan.series,
    locator: 'Chapter locator',
    levels: false,
    credits,
    environment: false,
    scaleNote:
      'The views change scale. Colors, counts and layout are schematic unless a measurement is identified. ',
    pin: (b) => [9 + 10 * b.index, 10],
    onCue(b, c) {
      onward.hidden = b !== beats.at(-1) || c !== b.cues.at(-1)
      const destination = b.refs.includes(back) ? back : b.refs[0]
      title.title = 'Read · ' + plan.passageLabels[destination]
      title.setAttribute('aria-label', title.title)
      document
        .getElementById('map')
        .setAttribute(
          'aria-label',
          'Chapter ' + (b.index + 1) + ' · ' + b.title + '. Open the route map',
        )
    },
    onNotes(notes, b, sec) {
      const box = document.createElement('p')
      box.className = 'passage-links'
      const label = document.createElement('small')
      label.textContent = b.extra ? 'Beyond the essay · starting point' : 'Related reading'
      box.append(label)
      for (const id of b.refs) {
        const a = document.createElement('a')
        a.href = essay(b, sec, id)
        a.textContent = plan.passageLabels[id]
        box.append(a)
      }
      notes.querySelector('p').after(box)
    },
  })
}
